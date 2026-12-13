/* Minha conta: entrar, criar conta, recuperar senha, meus pedidos, meus dados
   e acompanhamento de pedido sem conta (código + WhatsApp). */
(() => {
  const root = $('#accountRoot');
  // Veio do checkout ("Entre para acompanhar"): depois de entrar, volta para finalizar
  const backToCheckout = new URLSearchParams(location.search).get('voltar') === 'checkout';
  const title = (html, lead) => { $('#accTitle').innerHTML = html; $('#accLead').textContent = lead; };
  const fmtDate = (d) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  const digits = (v) => String(v || '').replace(/\D/g, '');
  const fmtPhone = (v) => {
    const d = digits(v).replace(/^55(?=\d{10,11}$)/, '');
    return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : v || '';
  };
  const busy = (form, on) => { const b = form.querySelector('button[type=submit]'); b.disabled = on; b.classList.toggle('is-loading', on); };
  const errorBox = (form, msg) => {
    let el = form.querySelector('.acc-error');
    if (!el) { el = document.createElement('p'); el.className = 'acc-error'; el.setAttribute('role', 'alert'); form.querySelector('button[type=submit]').before(el); }
    el.textContent = msg || '';
    el.hidden = !msg;
  };

  /* ---------- Volta do e-mail (confirmação de cadastro ou nova senha) ---------- */
  async function handleEmailLink() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get('error_description')) {
      history.replaceState(null, '', location.pathname);
      toast(/expired|invalid/i.test(h.get('error_description')) ? 'Esse link expirou. Peça um novo.' : 'Não foi possível abrir o link.', { type: 'warn' });
      return false;
    }
    const token = h.get('access_token');
    if (!token) return false;
    history.replaceState(null, '', location.pathname);
    try {
      const user = await Account.auth('user', { method: 'GET', token });
      Account.keep({ access_token: token, refresh_token: h.get('refresh_token'), expires_in: Number(h.get('expires_in')) || 3600, user });
    } catch { toast('Esse link expirou. Peça um novo.', { type: 'warn' }); return false; }
    if (h.get('type') === 'recovery') { renderNewPassword(); return true; }
    toast('E-mail confirmado! Sua conta está pronta.', { type: 'success' });
    return false;
  }

  /* ---------- Sem login: Entrar / Criar conta ---------- */
  function renderAuth(tab = 'entrar') {
    title('Seus <em>pedidos</em>', 'Entre para acompanhar seus pedidos e o rastreio da entrega.');
    root.innerHTML = `
      <div class="acc-card">
        <div class="acc-tabs" role="tablist">
          <button type="button" role="tab" data-tab="entrar" aria-selected="${tab === 'entrar'}">Entrar</button>
          <button type="button" role="tab" data-tab="criar" aria-selected="${tab === 'criar'}">Criar conta</button>
        </div>
        ${tab === 'entrar' ? `
        <form class="form" id="loginForm" novalidate>
          <div class="field"><label for="aEmail">E-mail</label><input id="aEmail" type="email" autocomplete="email" required></div>
          <div class="field"><label for="aPass">Senha</label><input id="aPass" type="password" autocomplete="current-password" required></div>
          <label class="check acc-remember"><input type="checkbox" id="aRemember" checked><i></i><span>Continuar conectada</span></label>
          <button class="btn btn--block" type="submit">Entrar</button>
          <button class="acc-link" type="button" data-forgot>Esqueci minha senha</button>
        </form>` : `
        <form class="form" id="signupForm" novalidate>
          <div class="field"><label for="sName">Nome completo</label><input id="sName" autocomplete="name" required></div>
          <div class="field"><label for="sPhone">WhatsApp</label><input id="sPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(14) 99999-9999" required></div>
          <div class="field"><label for="sEmail">E-mail</label><input id="sEmail" type="email" autocomplete="email" required></div>
          <div class="field"><label for="sPass">Senha <span class="field__optional">(mínimo 6 caracteres)</span></label><input id="sPass" type="password" autocomplete="new-password" minlength="6" required></div>
          <label class="check acc-remember"><input type="checkbox" id="sRemember" checked><i></i><span>Continuar conectada</span></label>
          <label class="check acc-consent"><input type="checkbox" id="sTerms" required><i></i><span>Li e aceito a <a href="privacidade.html" target="_blank">Política de privacidade</a>.</span></label>
          <button class="btn btn--block" type="submit">Criar minha conta</button>
        </form>`}
        <p class="acc-note">Com a conta, você acompanha seus pedidos, vê o código de rastreio e não precisa digitar o endereço de novo.</p>
      </div>`;

    root.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => renderAuth(b.dataset.tab)));
    const fp = root.querySelector('[data-forgot]');
    if (fp) fp.onclick = () => renderForgot($('#aEmail').value);

    const lf = $('#loginForm');
    if (lf) lf.onsubmit = async (e) => {
      e.preventDefault();
      const email = $('#aEmail').value.trim(), pass = $('#aPass').value;
      if (!email || !pass) return errorBox(lf, 'Preencha e-mail e senha.');
      busy(lf, true); errorBox(lf, '');
      try {
        await Account.signIn(email, pass, $('#aRemember').checked);
        if (backToCheckout) { location.href = 'checkout.html'; return; }
        toast('Que bom te ver de novo!', { type: 'success' }); renderLogged();
      }
      catch (err) { errorBox(lf, err.message); }
      finally { busy(lf, false); }
    };

    const sf = $('#signupForm');
    if (sf) {
      $('#sPhone').oninput = (e) => { e.target.value = fmtPhone(e.target.value); };
      sf.onsubmit = async (e) => {
        e.preventDefault();
        const nome = $('#sName').value.trim(), telefone = digits($('#sPhone').value), email = $('#sEmail').value.trim(), password = $('#sPass').value;
        if (nome.length < 2) return errorBox(sf, 'Digite seu nome completo.');
        if (telefone.length < 10 || telefone.length > 11) return errorBox(sf, 'Confira o WhatsApp: DDD e número, por exemplo (14) 99999-9999.');
        if (!/^\S+@\S+\.\S+$/.test(email)) return errorBox(sf, 'Confira o e-mail digitado.');
        if (password.length < 6) return errorBox(sf, 'A senha precisa ter pelo menos 6 caracteres.');
        if (!$('#sTerms').checked) return errorBox(sf, 'Para criar a conta, aceite a Política de privacidade.');
        busy(sf, true); errorBox(sf, '');
        try {
          const r = await Account.signUp({ nome, telefone, email, password, remember: $('#sRemember').checked });
          if (r.confirm) {
            root.innerHTML = `<div class="acc-card acc-done">${CHECK_SVG.replace('width="16" height="16"', 'width="34" height="34"')}
              <h3>Confirme seu e-mail</h3><p>Enviamos um link para <b>${escapeHTML(email)}</b>. Abra o e-mail e toque no link para ativar a conta.</p>
              <button class="btn btn--outline" type="button" id="backLogin">Voltar para entrar</button></div>`;
            $('#backLogin').onclick = () => renderAuth('entrar');
            return;
          }
          await Account.saveProfile({ nome, telefone }).catch(() => {});
          if (backToCheckout) { location.href = 'checkout.html'; return; }
          toast('Conta criada! Bem-vinda à L&H.', { type: 'success' });
          renderLogged();
        } catch (err) { errorBox(sf, err.message); }
        finally { if (document.body.contains(sf)) busy(sf, false); }
      };
    }
  }

  function renderForgot(email = '') {
    title('Esqueci minha <em>senha</em>', 'Enviamos um link para você criar uma senha nova.');
    root.innerHTML = `
      <div class="acc-card">
        <form class="form" id="forgotForm" novalidate>
          <div class="field"><label for="fEmail">E-mail da conta</label><input id="fEmail" type="email" autocomplete="email" value="${escapeHTML(email)}" required></div>
          <button class="btn btn--block" type="submit">Enviar link</button>
          <button class="acc-link" type="button" id="backLogin">Voltar para entrar</button>
        </form>
      </div>`;
    $('#backLogin').onclick = () => renderAuth('entrar');
    const f = $('#forgotForm');
    f.onsubmit = async (e) => {
      e.preventDefault();
      const em = $('#fEmail').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(em)) return errorBox(f, 'Confira o e-mail digitado.');
      busy(f, true); errorBox(f, '');
      try {
        await Account.recover(em);
        root.innerHTML = `<div class="acc-card acc-done">${CHECK_SVG.replace('width="16" height="16"', 'width="34" height="34"')}
          <h3>Link enviado</h3><p>Se <b>${escapeHTML(em)}</b> tiver cadastro, você vai receber um e-mail com o link para criar a senha nova. Confira também o spam.</p>
          <button class="btn btn--outline" type="button" id="backLogin2">Voltar para entrar</button></div>`;
        $('#backLogin2').onclick = () => renderAuth('entrar');
      } catch (err) { errorBox(f, err.message); busy(f, false); }
    };
  }

  function renderNewPassword() {
    title('Nova <em>senha</em>', 'Escolha a senha que você vai usar para entrar.');
    root.innerHTML = `
      <div class="acc-card">
        <form class="form" id="newPassForm" novalidate>
          <div class="field"><label for="nPass">Nova senha <span class="field__optional">(mínimo 6 caracteres)</span></label><input id="nPass" type="password" autocomplete="new-password" minlength="6" required></div>
          <button class="btn btn--block" type="submit">Salvar senha</button>
        </form>
      </div>`;
    const f = $('#newPassForm');
    f.onsubmit = async (e) => {
      e.preventDefault();
      const pw = $('#nPass').value;
      if (pw.length < 6) return errorBox(f, 'A senha precisa ter pelo menos 6 caracteres.');
      busy(f, true);
      try { await Account.setPassword(await Account.token(), pw); toast('Senha nova salva!', { type: 'success' }); renderLogged(); }
      catch (err) { errorBox(f, err.message); busy(f, false); }
    };
  }

  /* ---------- Com login: pedidos e dados ---------- */
  function orderCard(o) {
    const items = (o.items || []).map((it) => `
      <li><img src="${escapeHTML(it.image || '')}" alt="" loading="lazy"><span>${it.qty}x ${escapeHTML(it.name)}</span><b>${BRL(it.price * it.qty)}</b></li>`).join('');
    return `
      <article class="order-card">
        <header class="order-card__head">
          <div><small>Pedido</small><strong>${escapeHTML(o.code)}</strong></div>
          <div><small>Data</small><span>${fmtDate(o.created_at)}</span></div>
          <div><small>Total</small><strong>${BRL(o.total)}</strong></div>
          <span class="order-badge order-badge--${o.status}">${ORDER_STATUS[o.status] ? ORDER_STATUS[o.status].label : o.status}</span>
        </header>
        ${orderTimeline(o)}
        ${trackingBlock(o)}
        <details class="order-card__items"><summary>Ver itens${o.frete_servico ? ` e entrega (${escapeHTML(o.frete_servico)})` : ''}</summary>
          <ul>${items}</ul>
          ${o.endereco ? `<p class="order-card__addr">Entrega: ${escapeHTML(o.endereco)}, nº ${escapeHTML(o.numero || '')}${o.complemento ? ` · ${escapeHTML(o.complemento)}` : ''} · ${escapeHTML(o.cidade || '')} · CEP ${escapeHTML(o.cep || '')}</p>` : ''}
        </details>
        <a class="order-card__help" href="${waLink(`Olá! Tenho uma dúvida sobre o pedido ${o.code}.`)}" target="_blank" rel="noopener">${ICONS.whatsapp} Dúvida sobre este pedido</a>
      </article>`;
  }

  async function renderLogged() {
    const u = Account.user;
    const first = (u.nome || '').split(' ')[0];
    title(`Olá${first ? `, <em>${escapeHTML(first)}</em>` : ''}`, 'Aqui você acompanha seus pedidos e o rastreio da entrega.');
    root.innerHTML = `
      <div class="acc-grid">
        <div>
          <h2 class="acc-h">Meus pedidos</h2>
          <div id="ordersList"><div class="skel skel--block"></div><div class="skel skel--block"></div></div>
        </div>
        <aside class="acc-card acc-side">
          <h2 class="acc-h">Meus dados</h2>
          <form class="form" id="profileForm" novalidate>
            <div class="field"><label for="pName">Nome</label><input id="pName" name="nome" autocomplete="name"></div>
            <div class="field"><label for="pPhone">WhatsApp</label><input id="pPhone" name="telefone" type="tel" inputmode="tel" autocomplete="tel"></div>
            <div class="form__row">
              <div class="field"><label for="pCep">CEP</label><input id="pCep" name="cep" inputmode="numeric" maxlength="9" autocomplete="postal-code"></div>
              <div class="field"><label for="pCity">Cidade / UF</label><input id="pCity" name="cidade" autocomplete="address-level2"></div>
            </div>
            <div class="form__row form__row--address">
              <div class="field"><label for="pAddr">Endereço</label><input id="pAddr" name="endereco" placeholder="Rua e bairro" autocomplete="address-line1"></div>
              <div class="field"><label for="pNum">Número</label><input id="pNum" name="numero" placeholder="Nº"></div>
            </div>
            <div class="field"><label for="pComp">Complemento <span class="field__optional">(opcional)</span></label><input id="pComp" name="complemento" autocomplete="address-line2"></div>
            <button class="btn btn--block btn--outline" type="submit">Salvar meus dados</button>
          </form>
          <p class="acc-email">Conta: ${escapeHTML(u.email || '')}</p>
          <button class="acc-link" type="button" id="logoutBtn">Sair da conta</button>
        </aside>
      </div>`;

    $('#logoutBtn').onclick = async () => { await Account.signOut(); toast('Você saiu da conta.', { type: 'info' }); renderAuth(); };
    $('#pPhone').oninput = (e) => { e.target.value = fmtPhone(e.target.value); };
    $('#pCep').oninput = (e) => { e.target.value = Shipping.fmt(Shipping.clean(e.target.value)); };

    // Dados salvos
    Account.profile().then((pr) => {
      const v = { nome: u.nome, telefone: u.telefone, ...(pr || {}) };
      const set = (id, val) => { if (val) $(id).value = val; };
      set('#pName', v.nome); set('#pPhone', fmtPhone(v.telefone)); set('#pCep', v.cep ? Shipping.fmt(v.cep) : '');
      set('#pCity', v.cidade); set('#pAddr', v.endereco); set('#pNum', v.numero); set('#pComp', v.complemento);
    }).catch(() => {});
    const pf = $('#profileForm');
    pf.onsubmit = async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(pf));
      d.telefone = digits(d.telefone); d.cep = Shipping.clean(d.cep);
      busy(pf, true);
      try { await Account.saveProfile(d); toast('Dados salvos. Eles já vão preenchidos no próximo pedido.', { type: 'success' }); }
      catch (err) { toast(err.message, { type: 'error' }); }
      finally { busy(pf, false); }
    };

    // Pedidos
    try {
      const orders = await Account.orders();
      $('#ordersList').innerHTML = orders.length
        ? orders.map(orderCard).join('')
        : `<div class="acc-card acc-empty"><h3>Nenhum pedido ainda</h3><p>Quando você fizer um pedido com a conta aberta, ele aparece aqui com o andamento e o rastreio.</p><a class="btn" href="catalogo.html">Ver produtos</a></div>`;
    } catch (err) {
      if (!Account.loggedIn) { renderAuth(); toast('Sua sessão expirou. Entre de novo.', { type: 'warn' }); return; }
      $('#ordersList').innerHTML = `<div class="acc-card acc-empty"><p>${escapeHTML(err.message)}</p></div>`;
    }
  }

  /* ---------- Acompanhar sem conta ---------- */
  const tf = $('#trackForm');
  $('#tPhone').oninput = (e) => { e.target.value = fmtPhone(e.target.value); };
  $('#tCode').oninput = (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  tf.onsubmit = async (e) => {
    e.preventDefault();
    const code = $('#tCode').value.trim(), phone = digits($('#tPhone').value);
    if (code.length < 4) return errorBox(tf, 'Digite o código do pedido (começa com LH).');
    if (phone.length < 10) return errorBox(tf, 'Digite o WhatsApp com DDD.');
    busy(tf, true); errorBox(tf, '');
    try {
      const o = await Account.track(code, phone);
      $('#trackResult').innerHTML = o
        ? `<div class="track-result"><div class="order-card__head"><div><small>Pedido</small><strong>${escapeHTML(o.code)}</strong></div><div><small>Data</small><span>${fmtDate(o.created_at)}</span></div><span class="order-badge order-badge--${o.status}">${ORDER_STATUS[o.status] ? ORDER_STATUS[o.status].label : o.status}</span></div>${orderTimeline(o)}${trackingBlock(o)}</div>`
        : '<p class="acc-error">Não encontramos esse pedido. Confira o código e o WhatsApp usados na compra.</p>';
    } catch (err) { errorBox(tf, err.message); }
    finally { busy(tf, false); }
  };
  // Link "Acompanhar pedido" com código: conta.html?pedido=LH...#acompanhar
  const qCode = new URLSearchParams(location.search).get('pedido');
  if (qCode) $('#tCode').value = qCode.toUpperCase();

  /* ---------- Início ---------- */
  root.innerHTML = '<div class="skel skel--block" style="height:280px"></div>';
  handleEmailLink().then((handled) => {
    if (handled) return;
    if (Account.loggedIn) Account.token().then((t) => (t ? renderLogged() : renderAuth()));
    else renderAuth(location.hash === '#criar' ? 'criar' : 'entrar');
  });
})();
