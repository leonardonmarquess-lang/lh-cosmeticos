/* =========================================================
   Painel de estoque — L&H Cosméticos
   Lê e grava a tabela "products" do Supabase (ver supabase/setup.sql).
   Sem SUPABASE configurado, funciona em modo demonstração (localStorage).
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const BRL = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DEMO = !StockSource.configured;

  /* ---------- Sessão (Supabase Auth) ---------- */
  const Auth = {
    key: 'lh_admin_session',
    get() { try { return JSON.parse(localStorage.getItem(this.key)); } catch { return null; } },
    set(s) { s ? localStorage.setItem(this.key, JSON.stringify(s)) : localStorage.removeItem(this.key); },
    async request(body, grant) {
      const r = await fetch(`${SUPABASE.url}/auth/v1/token?grant_type=${grant}`, {
        method: 'POST',
        headers: { apikey: SUPABASE.anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error_description || j.msg || 'Não foi possível entrar.');
      const s = { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000, email: j.user?.email };
      this.set(s);
      return s;
    },
    login: (email, password) => Auth.request({ email, password }, 'password'),
    async token() {
      const s = this.get();
      if (!s) return null;
      if (Date.now() < s.exp) return s.access;
      try { return (await this.request({ refresh_token: s.refresh }, 'refresh_token')).access; } catch { this.set(null); return null; }
    },
  };

  /* ---------- Gravação ---------- */
  async function saveRow(row) {
    if (DEMO) {
      const rows = await StockSource.fetchRows();
      const i = rows.findIndex((r) => r.id === row.id);
      i >= 0 ? (rows[i] = row) : rows.push(row);
      localStorage.setItem(StockSource.demoKey, JSON.stringify(rows));
      return;
    }
    const token = await Auth.token();
    if (!token) { showLogin('Sua sessão expirou. Entre novamente.'); throw new Error('sessão'); }
    const r = await fetch(`${SUPABASE.url}/rest/v1/products`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE.anonKey,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({ ...row, updated_at: new Date().toISOString() }),
    });
    if (r.status === 401 || r.status === 403) throw new Error('Sem permissão para salvar. Confira se o seu e-mail está cadastrado como administradora.');
    if (!r.ok) throw new Error('Não foi possível salvar. Verifique a internet e tente de novo.');
  }

  const rowOf = (p) => ({ id: p.id, stock: Math.max(0, p.stock | 0), price: p.price, old_price: p.oldPrice || null, hidden: !!p.hidden, coming_soon: !!p.comingSoon });

  /* ---------- Status de salvamento ---------- */
  const status = $('#saveStatus');
  const setStatus = (t, cls = '') => { status.textContent = t; status.className = `adm-status ${cls}`; };

  const timers = {};
  function queueSave(p) {
    setStatus('Salvando…');
    clearTimeout(timers[p.id]);
    timers[p.id] = setTimeout(async () => {
      try { await saveRow(rowOf(p)); setStatus('Tudo salvo ✓', 'is-ok'); }
      catch (e) { setStatus(e.message, 'is-err'); }
    }, 500);
  }

  /* ---------- Lista de produtos ---------- */
  const stockLabel = (n) => (n <= 0 ? ['Esgotado', 'is-out'] : n <= 5 ? [`Últimas ${n} unid.`, 'is-low'] : ['Em estoque', 'is-ok']);

  function render() {
    const list = $('#list');
    list.innerHTML = ALL_PRODUCTS.map((p) => `
      <article class="adm-item ${p.hidden ? 'is-hidden' : ''}" data-id="${p.id}">
        <img src="${IMG(p.images[0], 200)}" alt="">
        <div class="adm-item__info">
          <strong>${esc(p.name)}</strong>
          <span class="adm-chip" data-chip></span>
        </div>
        <div class="adm-stock">
          <span class="adm-label">Estoque</span>
          <div class="adm-qty">
            <button type="button" data-step="-1" aria-label="Diminuir estoque">−</button>
            <input type="number" inputmode="numeric" min="0" data-field="stock" value="${Math.max(0, p.stock | 0)}" aria-label="Quantidade em estoque">
            <button type="button" data-step="1" aria-label="Aumentar estoque">+</button>
          </div>
          <button type="button" class="adm-soldout" data-soldout>Marcar esgotado</button>
        </div>
        <details class="adm-more">
          <summary>Preço, promoção e status</summary>
          <div class="adm-more__grid">
            <div class="field"><label>Preço (R$)</label><input type="number" inputmode="decimal" step="0.01" min="0" data-field="price" value="${p.price}"></div>
            <div class="field"><label>Preço "de" (promoção)</label><input type="number" inputmode="decimal" step="0.01" min="0" data-field="oldPrice" value="${p.oldPrice || ''}" placeholder="vazio = sem promoção"></div>
            <label class="adm-switch"><input type="checkbox" data-field="visible" ${p.hidden ? '' : 'checked'}><i></i><span>Mostrar no site</span></label>
            <label class="adm-switch"><input type="checkbox" data-field="soon" ${p.comingSoon ? 'checked' : ''}><i></i><span>Em breve (ainda não vende)</span></label>
          </div>
        </details>
      </article>`).join('');
    ALL_PRODUCTS.forEach(updateItem);
    updateSummary();
  }

  function updateItem(p) {
    const el = $(`.adm-item[data-id="${p.id}"]`);
    const [txt, cls] = p.hidden ? ['Oculto no site', 'is-hidden'] : p.comingSoon ? ['Em breve', 'is-soon'] : stockLabel(p.stock);
    const chip = $('[data-chip]', el);
    chip.textContent = txt;
    chip.className = `adm-chip ${cls}`;
    el.classList.toggle('is-hidden', !!p.hidden);
    $('[data-soldout]', el).disabled = p.stock <= 0;
  }

  function updateSummary() {
    const vis = ALL_PRODUCTS.filter((p) => !p.hidden);
    const out = vis.filter((p) => !p.comingSoon && p.stock <= 0).length;
    const soon = vis.filter((p) => p.comingSoon).length;
    const units = vis.reduce((s, p) => s + Math.max(0, p.stock | 0), 0);
    $('#summary').textContent = `${vis.length} produtos no site · ${units} unidades${soon ? ` · ${soon} em breve` : ''} · ${out ? `${out} esgotado${out > 1 ? 's' : ''}` : 'nenhum esgotado'}`;
  }

  function change(p, fn) {
    fn();
    updateItem(p);
    updateSummary();
    queueSave(p);
  }

  $('#list').addEventListener('click', (e) => {
    const item = e.target.closest('.adm-item');
    if (!item) return;
    const p = ALL_PRODUCTS.find((x) => x.id === item.dataset.id);
    const input = $('[data-field="stock"]', item);
    if (e.target.closest('[data-step]')) {
      change(p, () => { p.stock = Math.max(0, (p.stock | 0) + Number(e.target.closest('[data-step]').dataset.step)); input.value = p.stock; });
    } else if (e.target.closest('[data-soldout]')) {
      change(p, () => { p.stock = 0; input.value = 0; });
    }
  });

  $('#list').addEventListener('change', (e) => {
    const item = e.target.closest('.adm-item');
    const f = e.target.dataset.field;
    if (!item || !f) return;
    const p = ALL_PRODUCTS.find((x) => x.id === item.dataset.id);
    const v = e.target.value;
    if (f === 'stock') change(p, () => { p.stock = Math.max(0, parseInt(v, 10) || 0); e.target.value = p.stock; });
    if (f === 'price') {
      const n = parseFloat(v);
      if (!(n > 0)) { e.target.value = p.price; setStatus('Informe um preço válido.', 'is-err'); return; }
      change(p, () => { p.price = Math.round(n * 100) / 100; });
    }
    if (f === 'oldPrice') {
      const n = parseFloat(v);
      if (n && n <= p.price) { setStatus('O preço "de" precisa ser maior que o preço atual.', 'is-err'); e.target.value = p.oldPrice || ''; return; }
      change(p, () => { p.oldPrice = n > 0 ? Math.round(n * 100) / 100 : undefined; });
    }
    if (f === 'visible') change(p, () => { p.hidden = !e.target.checked; });
    if (f === 'soon') change(p, () => { p.comingSoon = e.target.checked; });
  });

  /* ---------- Telas ---------- */
  function showLogin(msg) {
    $('#panelView').hidden = true;
    $('#logoutBtn').hidden = true;
    $('#loginView').hidden = false;
    const err = $('#loginError');
    err.hidden = !msg;
    err.textContent = msg || '';
  }

  // Só e-mails da lista de administradoras entram no painel (contas de clientes são recusadas)
  async function checkAdmin() {
    if (DEMO) return true;
    try {
      const token = await Auth.token();
      const r = await fetch(`${SUPABASE.url}/rest/v1/rpc/is_admin`, {
        method: 'POST',
        headers: { apikey: SUPABASE.anonKey, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: '{}',
        cache: 'no-store',
      });
      if (!r.ok) return true; // sem como conferir agora: o banco continua bloqueando o que não for permitido
      return (await r.json()) === true;
    } catch { return true; }
  }

  async function showPanel() {
    if (!(await checkAdmin())) {
      const who = Auth.get()?.email;
      Auth.set(null);
      showLogin(`${who || 'Este e-mail'} não tem acesso ao painel. Entre com o e-mail de administradora da loja.`);
      return;
    }
    $('#loginView').hidden = true;
    $('#panelView').hidden = false;
    $('#logoutBtn').hidden = DEMO;
    const who = Auth.get()?.email;
    if (who && !DEMO) $('#logoutBtn').textContent = `Sair (${who})`;
    setStatus('Carregando…');
    let loaded = true;
    try {
      applyStockRows(await StockSource.fetchRows());
      setStatus('');
    } catch {
      loaded = false;
    }
    render();
    // Sem carregar os dados atuais, editar poderia sobrescrever preço e status
    // com valores antigos. Bloqueia a lista até recarregar com sucesso.
    const list = $('#list');
    list.inert = !loaded;
    list.style.opacity = loaded ? '' : '0.5';
    if (!loaded) setStatus('Não foi possível carregar o estoque. Verifique a internet e recarregue a página para editar.', 'is-err');
    // Já conta os pedidos novos para mostrar o número na aba
    if (!DEMO) loadOrders();
  }

  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('button[type=submit]', e.target);
    btn.disabled = true;
    try {
      await Auth.login($('#lEmail').value.trim(), $('#lPass').value);
      showPanel();
    } catch (err) {
      showLogin(err.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : err.message);
    } finally { btn.disabled = false; }
  });

  $('#logoutBtn').addEventListener('click', () => { Auth.set(null); showLogin(); });

  /* ---------- Pedidos ---------- */
  const STATUS = {
    recebido: 'Pedido recebido', pago: 'Pagamento confirmado', separando: 'Em separação',
    enviado: 'Enviado', entregue: 'Entregue', cancelado: 'Cancelado',
  };
  let orders = [];
  let filter = 'abertos';
  const fmtPhone = (d) => { d = String(d || '').replace(/^55(?=\d{10,11}$)/, ''); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d; };
  const waTo = (phone, text) => `https://wa.me/${String(phone).length <= 11 ? '55' + phone : phone}?text=${encodeURIComponent(text)}`;
  const when = (d) => new Date(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

  async function api(path, opts = {}) {
    const token = await Auth.token();
    if (!token) { showLogin('Sua sessão expirou. Entre novamente.'); throw new Error('sessão'); }
    const r = await fetch(`${SUPABASE.url}/rest/v1/${path}`, {
      method: opts.method || 'GET',
      headers: { apikey: SUPABASE.anonKey, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      cache: 'no-store',
    });
    if (r.status === 404) throw new Error('A tabela de pedidos ainda não foi criada. Rode o arquivo supabase/pedidos.sql no Supabase.');
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      const msg = (j && (j.message || j.hint)) || '';
      if (r.status === 401 || r.status === 403 || /sem permiss|permission denied/i.test(msg))
        throw new Error(`Sem permissão para alterar pedidos. Você entrou no painel como ${Auth.get()?.email || '?'}: esse e-mail precisa estar na lista de administradoras.`);
      throw new Error(`Não foi possível salvar (${r.status}${msg ? `: ${msg}` : ''}).`);
    }
    return r.status === 204 ? null : r.json().catch(() => null);
  }

  // Mensagem pronta para avisar a cliente no WhatsApp
  function notifyText(o) {
    const first = (o.nome || '').split(' ')[0];
    const base = `Olá, ${first}! Aqui é da L&H Cosméticos. Seu pedido ${o.code}`;
    if (o.status === 'pago') return `${base} teve o pagamento confirmado. Já vamos separar seus produtos!`;
    if (o.status === 'separando') return `${base} está em separação.`;
    if (o.status === 'enviado') return `${base} foi enviado!${o.tracking_code ? ` Código de rastreio: ${o.tracking_code}` : ''}\nVocê acompanha em https://lhcosmeticos.com.br/conta.html?pedido=${o.code}#acompanhar`;
    if (o.status === 'entregue') return `${base} consta como entregue. Esperamos que você ame! Qualquer coisa, estamos por aqui.`;
    if (o.status === 'cancelado') return `${base} foi cancelado. Se tiver dúvidas, é só responder esta mensagem.`;
    return `${base} foi recebido! Para pagar, use a chave Pix que vamos enviar. Total: ${BRL(o.total)}.`;
  }

  function orderHTML(o) {
    const items = (o.items || []).map((it) => `<li>${it.qty}x ${esc(it.name)} <b>${BRL(it.price * it.qty)}</b></li>`).join('');
    return `
      <article class="adm-order adm-order--${o.status}" data-id="${o.id}">
        <header class="adm-order__head">
          <div><strong>${esc(o.code)}</strong><small>${when(o.created_at)}</small></div>
          <span class="adm-chip is-${o.status}">${STATUS[o.status] || o.status}</span>
          <strong class="adm-order__total">${BRL(o.total)}</strong>
        </header>
        <div class="adm-order__body">
          <div class="adm-order__who">
            <b>${esc(o.nome)}</b>
            <a href="${waTo(o.telefone, `Olá, ${(o.nome || '').split(' ')[0]}! Aqui é da L&H Cosméticos, sobre o pedido ${o.code}.`)}" target="_blank" rel="noopener">${fmtPhone(o.telefone)}</a>
            ${o.email ? `<span>${esc(o.email)}</span>` : ''}
            <span>${esc(o.endereco || '')}, nº ${esc(o.numero || '')}${o.complemento ? ` · ${esc(o.complemento)}` : ''}</span>
            <span>${esc(o.cidade || '')} · CEP ${esc(o.cep || '')}</span>
            <span>${esc(o.frete_servico || '')}${o.frete_prazo ? ` · ${esc(o.frete_prazo)}` : ''} · Frete ${BRL(o.frete_valor)}</span>
            <span>${o.user_id ? 'Cliente com conta' : 'Compra sem conta'} · ${esc(o.pagamento || 'Pix')}</span>
          </div>
          <ul class="adm-order__items">${items}</ul>
        </div>
        <form class="adm-order__edit">
          <div class="field"><label>Status</label>
            <select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${k === o.status ? 'selected' : ''}>${v}</option>`).join('')}</select>
          </div>
          <div class="field"><label>Código de rastreio</label><input name="tracking" value="${esc(o.tracking_code || '')}" placeholder="Ex.: AB123456789BR" autocapitalize="characters"></div>
          <button class="btn btn--sm" type="submit">Salvar</button>
          <a class="btn btn--sm btn--whatsapp" data-notify href="${waTo(o.telefone, notifyText(o))}" target="_blank" rel="noopener">Avisar cliente</a>
        </form>
      </article>`;
  }

  function renderOrders() {
    const open = orders.filter((o) => !['entregue', 'cancelado'].includes(o.status));
    const groups = { abertos: open, recebido: orders.filter((o) => o.status === 'recebido'), enviado: orders.filter((o) => o.status === 'enviado'), todos: orders };
    const labels = { abertos: 'Em aberto', recebido: 'Novos', enviado: 'Enviados', todos: 'Todos' };
    $('#orderFilters').innerHTML = Object.keys(groups).map((k) => `<button type="button" data-filter="${k}" class="${k === filter ? 'is-active' : ''}">${labels[k]} <span>${groups[k].length}</span></button>`).join('');
    const list = groups[filter];
    $('#ordersList').innerHTML = list.length ? list.map(orderHTML).join('') : '<p class="adm-empty">Nenhum pedido aqui.</p>';
    const novos = groups.recebido.length;
    $('#ordersSummary').textContent = `${orders.length} pedido${orders.length === 1 ? '' : 's'} · ${open.length} em aberto`;
    const badge = $('#newOrdersCount');
    badge.hidden = !novos; badge.textContent = novos;
  }

  async function loadOrders() {
    if (DEMO) { $('#ordersList').innerHTML = '<p class="adm-empty">Os pedidos aparecem aqui quando o banco de dados estiver conectado.</p>'; return; }
    $('#ordersList').innerHTML = '<p class="adm-empty">Carregando pedidos…</p>';
    try { orders = (await api('orders?select=*&order=created_at.desc&limit=300')) || []; renderOrders(); }
    catch (e) { if (e.message !== 'sessão') $('#ordersList').innerHTML = `<p class="adm-empty is-err">${esc(e.message)}</p>`; }
  }

  $('#orderFilters').addEventListener('click', (e) => { const b = e.target.closest('[data-filter]'); if (b) { filter = b.dataset.filter; renderOrders(); } });
  $('#reloadOrders').addEventListener('click', loadOrders);
  $('#ordersList').addEventListener('submit', async (e) => {
    e.preventDefault();
    const card = e.target.closest('.adm-order');
    const o = orders.find((x) => String(x.id) === card.dataset.id);
    const f = e.target;
    const status = f.status.value, tracking = f.tracking.value.trim().toUpperCase();
    if (status === 'enviado' && !tracking && !confirm('Marcar como enviado sem código de rastreio?')) return;
    const btn = f.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Salvando…';
    try {
      await api('rpc/admin_update_order', { method: 'POST', body: { p_id: o.id, p_status: status, p_tracking: tracking } });
      if (o.status !== status) o.status_history = [...(o.status_history || []), { status, at: new Date().toISOString() }];
      o.status = status; o.tracking_code = tracking || null;
      renderOrders();
      const again = $(`.adm-order[data-id="${o.id}"]`);
      if (again) { again.classList.add('is-saved'); again.scrollIntoView({ block: 'nearest' }); }
    } catch (err) { alert(err.message); btn.disabled = false; btn.textContent = 'Salvar'; }
  });

  // Abas Estoque | Pedidos
  $('.adm-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (!b) return;
    document.querySelectorAll('.adm-tabs [data-view]').forEach((x) => x.setAttribute('aria-selected', x === b));
    $('#stockView').hidden = b.dataset.view !== 'stock';
    $('#ordersView').hidden = b.dataset.view !== 'orders';
    if (b.dataset.view === 'orders') loadOrders();
  });

  /* ---------- Início ---------- */
  $('#demoBanner').hidden = !DEMO;
  if (DEMO) showPanel();
  else Auth.token().then((t) => (t ? showPanel() : showLogin()));
})();
