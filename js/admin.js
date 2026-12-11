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

  async function showPanel() {
    $('#loginView').hidden = true;
    $('#panelView').hidden = false;
    $('#logoutBtn').hidden = DEMO;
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

  /* ---------- Início ---------- */
  $('#demoBanner').hidden = !DEMO;
  if (DEMO) showPanel();
  else Auth.token().then((t) => (t ? showPanel() : showLogin()));
})();
