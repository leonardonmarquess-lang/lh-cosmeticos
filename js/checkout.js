/* Checkout — hoje finaliza pelo WhatsApp.
   Para integrar um gateway (Mercado Pago, Pagar.me, Stripe…), substitua
   a função submitOrder() por uma chamada à API do gateway usando
   Cart.items() e os dados do formulário. */
CATALOG_READY.then(() => {
  const items = Cart.items();
  const root = $('#checkoutRoot');

  if (!items.length) {
    root.innerHTML = `
      <div class="empty" style="grid-column:1/-1">
        <h3>Sua sacola está vazia</h3>
        <p>Adicione produtos para finalizar a compra.</p>
        <a href="catalogo.html" class="btn" style="margin-top:12px">Ir para a loja</a>
      </div>`;
    return;
  }

  const subtotal = Cart.subtotal();

  $('#summaryItems').innerHTML = items
    .map(({ product: p, qty, total }) => `
      <div class="line-item" style="grid-template-columns:64px 1fr">
        <img src="${IMG(p.images[0], 160)}" alt="" style="width:64px;height:80px">
        <div>
          <div class="line-item__top"><span class="line-item__name" style="font-size:17px">${p.name}</span><span>${BRL(total)}</span></div>
          <div class="line-item__meta">${p.volume} · Qtd. ${qty}</div>
        </div>
      </div>`)
    .join('');
  const units = Cart.count();
  const updateTotals = () => {
    const ship = Shipping.selected(units, subtotal);
    $('#sSubtotal').textContent = BRL(subtotal);
    const ok = ship && !ship.pending;
    $('#sShipping').textContent = !ship ? 'Informe o CEP' : ship.pending ? 'Calculando…' : `${ship.price ? BRL(ship.price) : 'Grátis'} · ${ship.name}`;
    $('#sTotal').textContent = BRL(subtotal + (ok ? ship.price : 0));
    // Preenche o endereço de entrega com o CEP calculado
    const s = Shipping.get();
    if (s && s.cep) {
      if (Shipping.clean($('#cCep').value) !== s.cep) $('#cCep').value = Shipping.fmt(s.cep);
      // Só sobrescreve campos vazios ou que foram preenchidos automaticamente antes
      const fill = (el, val) => {
        if (!val || (el.value && el.value !== el.dataset.auto)) return;
        el.value = val;
        el.dataset.auto = val;
      };
      fill($('#cCity'), s.place);
      fill($('#cAddress'), s.street ? `${s.street}${s.district ? ', ' + s.district : ''}` : '');
    }
  };
  mountShipCalc($('#checkoutShip'), { getUnits: () => units, getSubtotal: () => subtotal, title: 'Frete e prazo de entrega' });
  document.addEventListener('shipping:change', updateTotals);
  updateTotals();
  $('#placeOrder').innerHTML = `${ICONS.whatsapp} Enviar pedido`;

  // CEP do formulário: máscara + cálculo automático do frete
  $('#cCep').addEventListener('input', (e) => {
    const v = Shipping.clean(e.target.value);
    e.target.value = Shipping.fmt(v);
    const s = Shipping.get();
    if (v.length === 8 && (!s || s.cep !== v)) {
      const calc = $('#checkoutShip input');
      calc.value = Shipping.fmt(v);
      $('#checkoutShip form').requestSubmit();
    }
  });

  /* ---------- Conta: preenche os dados salvos ou convida a entrar ---------- */
  const form = $('#checkoutForm');
  const fillIfEmpty = (name, val) => { const el = form.elements[name]; if (el && val && !el.value) el.value = val; };
  if (Account.loggedIn) {
    const u = Account.user;
    form.insertAdjacentHTML('afterbegin', `<div class="checkout-account">${ICONS.user}<span>Comprando como <b>${escapeHTML(u.nome || u.email)}</b>. O pedido fica salvo em <a href="conta.html">Minha conta</a>.</span></div>`);
    Account.profile().then((pr) => {
      const v = { nome: u.nome, telefone: u.telefone, email: u.email, ...(pr || {}) };
      const tel = String(v.telefone || '').replace(/\D/g, '');
      fillIfEmpty('nome', v.nome);
      fillIfEmpty('telefone', tel.length === 11 ? `(${tel.slice(0, 2)}) ${tel.slice(2, 7)}-${tel.slice(7)}` : tel);
      fillIfEmpty('email', u.email);
      if (v.cep && !form.elements.cep.value) { form.elements.cep.value = Shipping.fmt(v.cep); form.elements.cep.dispatchEvent(new Event('input')); }
      fillIfEmpty('cidade', v.cidade); fillIfEmpty('endereco', v.endereco); fillIfEmpty('numero', v.numero); fillIfEmpty('complemento', v.complemento);
    }).catch(() => {});
  } else {
    form.insertAdjacentHTML('afterbegin', `<div class="checkout-account">${ICONS.user}<span>Tem conta? <a href="conta.html?voltar=checkout">Entre</a> para acompanhar o pedido e o rastreio. Ou continue sem conta: você recebe um código para acompanhar.</span></div>`);
  }

  // Salva o pedido no banco e devolve o código (LH...). Se falhar, a compra segue pelo WhatsApp mesmo assim.
  async function saveOrder(data) {
    const sel = Shipping.selected(units, subtotal);
    const payload = {
      nome: data.nome, telefone: data.telefone, email: data.email || '', cep: Shipping.clean(data.cep), cidade: data.cidade,
      endereco: data.endereco, numero: data.numero, complemento: (data.complemento || '').trim(), pagamento: data.pagamento,
      frete_servico: sel ? sel.name : '', frete_prazo: sel && sel.days ? `${sel.days} dias úteis` : '', frete_valor: sel ? sel.price : 0,
      items: items.map(({ product: p, qty }) => ({ id: p.id, name: p.name, volume: p.volume, image: IMG(p.images[0], 200), qty, price: p.price })),
    };
    try {
      const code = await Promise.race([Account.createOrder(payload), new Promise((_, rej) => setTimeout(() => rej(new Error('tempo')), 8000))]);
      if (Account.loggedIn) Account.saveProfile({ nome: data.nome, telefone: payload.telefone.replace(/\D/g, ''), cep: payload.cep, cidade: data.cidade, endereco: data.endereco, numero: data.numero, complemento: payload.complemento }).catch(() => {});
      return typeof code === 'string' ? code : null;
    } catch { return null; }
  }

  async function submitOrder(data) {
    const btn = $('#placeOrder');
    btn.disabled = true;
    btn.innerHTML = '<span class="swap">Salvando pedido…</span>';
    const code = await saveOrder(data);
    const extra =
      (code ? `\n\n*Código do pedido: ${code}*` : '') +
      `\n\n*Dados para entrega*\nNome: ${data.nome}\nWhatsApp: ${data.telefone}` +
      (data.email ? `\nE-mail: ${data.email}` : '') +
      `\nEndereço: ${data.endereco}, nº ${data.numero}` +
      (data.complemento && data.complemento.trim() ? `\nComplemento: ${data.complemento.trim()}` : '') +
      `\nCidade: ${data.cidade}\nCEP: ${data.cep}` +
      `\nPagamento: ${data.pagamento}`;
    const url = waLink(Cart.whatsappMessage(extra));

    // Tela de confirmação com botão de envio (funciona mesmo quando o celular
    // bloqueia a abertura automática do WhatsApp)
    root.innerHTML = `
      <div class="order-ready is-celebrating" style="grid-column:1/-1">
        <span class="order-check" aria-hidden="true">
          <svg viewBox="0 0 84 84"><circle class="order-check__ring" cx="42" cy="42" r="36"/><circle class="order-check__fill" cx="42" cy="42" r="31"/><path class="order-check__tick" d="M29 43 38.5 52.5 56 34"/></svg>
          ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<i class="order-check__spark" style="--a:${a}deg"></i>`).join('')}
        </span>
        <h2>Seu pedido está pronto!</h2>
        ${code ? `<div class="order-ready__code"><small>Código do pedido</small><strong>${code}</strong></div>` : ''}
        <p>Toque no botão abaixo para enviar o pedido pelo WhatsApp. Em seguida, enviamos a chave Pix e o valor total para você pagar.</p>
        <a class="btn btn--whatsapp btn--block order-ready__send" href="${url}" target="_blank" rel="noopener">${ICONS.whatsapp} Enviar pedido no WhatsApp</a>
        ${code ? (Account.loggedIn
          ? '<p class="order-ready__follow">Acompanhe o andamento e o rastreio em <a href="conta.html">Minha conta</a>.</p>'
          : `<p class="order-ready__follow">Para acompanhar, use o código e o seu WhatsApp em <a href="conta.html?pedido=${code}#acompanhar">Acompanhar pedido</a>.</p>`) : ''}
        <a class="order-ready__back" href="index.html">Voltar para a loja</a>
      </div>`;
    // Pedido salvo no banco: a sacola já pode ser esvaziada
    if (code) { Cart.clear(); updateCartCount(); }
    scrollTo({ top: 0, behavior: 'smooth' });
    // Quando a cliente volta do WhatsApp, o check se desenha de novo: o fim fica marcado
    document.addEventListener('visibilitychange', () => {
      const c = $('.order-check');
      if (c && document.visibilityState === 'visible') c.replaceWith(c.cloneNode(true));
    });
    $('.order-ready__send').addEventListener('click', () => {
      // Pedido enviado: esvazia a sacola
      setTimeout(() => { Cart.clear(); updateCartCount(); }, 300);
    });

    // Tenta abrir direto; se o navegador bloquear, a pessoa usa o botão
    const w = window.open(url, '_blank');
    if (w) { w.opener = null; Cart.clear(); updateCartCount(); }
  }

  $('#checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const invalid = $$('[required]', form).find((i) => !i.value.trim());
    if (invalid) {
      invalid.focus();
      invalid.style.borderColor = 'var(--sale)';
      setTimeout(() => (invalid.style.borderColor = ''), 2000);
      toast('Preencha os campos obrigatórios para continuar.');
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    const phone = String(data.telefone || '').replace(/\D/g, '');
    if (phone.length < 10 || phone.length > 13) {
      const el = form.elements.telefone;
      if (el) el.focus();
      toast('Confira o seu WhatsApp: digite o DDD e o número, por exemplo (14) 99999-9999.');
      return;
    }
    const sel = Shipping.selected(units, subtotal);
    if (sel && sel.pending) { toast('Aguarde um instante: estamos calculando o frete.'); return; }
    if (!sel) {
      $('#checkoutShip input').focus();
      toast('Calcule o frete com o seu CEP para continuar.');
      return;
    }
    // O CEP do endereço precisa ser o mesmo usado no cálculo do frete
    if (Shipping.clean(data.cep) !== sel.cep) {
      $('#checkoutShip input').focus();
      toast(`O CEP do endereço é diferente do CEP do frete (${sel.cepLabel}). Calcule o frete de novo com o CEP certo.`);
      return;
    }
    submitOrder(data);
  });
});
