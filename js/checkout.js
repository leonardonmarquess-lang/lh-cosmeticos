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

  function submitOrder(data) {
    const extra =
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
        <p>Toque no botão abaixo para enviar o pedido pelo WhatsApp. Em seguida, enviamos a chave Pix e o valor total para você pagar.</p>
        <a class="btn btn--whatsapp btn--block order-ready__send" href="${url}" target="_blank" rel="noopener">${ICONS.whatsapp} Enviar pedido no WhatsApp</a>
        <a class="order-ready__back" href="index.html">Voltar para a loja</a>
      </div>`;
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
