/* =========================================================
   L&H Cosméticos — Núcleo do site
   Layout compartilhado, carrinho, WhatsApp e animações
   ========================================================= */

/* ---------- Ícones ---------- */
const ICONS = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 8h18M3 16h18"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  arrowR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>',
  arrowL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M20 12H4m6-6-6 6 6 6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 5v14M5 12h14"/></svg>',
  zoom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></svg>',
  filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
  gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8c-1-3-5-4-5-1.5S12 8 12 8Zm0 0c1-3 5-4 5-1.5S12 8 12 8Z"/></svg>',
  card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="2" y="5" width="20" height="14" rx="1"/><path d="M2 10h20M6 15h4"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 5h16v11H9l-5 4V5Z"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7Z"/></svg>',
  return: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  whatsapp: '<svg viewBox="0 0 32 32" fill="currentColor"><path d="M16 3C8.8 3 3 8.8 3 16c0 2.3.6 4.5 1.7 6.5L3 29l6.7-1.7c1.9 1 4.1 1.6 6.3 1.6 7.2 0 13-5.8 13-13S23.2 3 16 3Zm0 23.7c-2 0-3.9-.5-5.6-1.5l-.4-.2-4 1 1.1-3.9-.3-.4A10.6 10.6 0 0 1 5.3 16C5.3 10.1 10.1 5.3 16 5.3S26.7 10.1 26.7 16 21.9 26.7 16 26.7Zm5.9-8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6.3-.5c.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.2 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.2-.6-.4Z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.8 2.3 4.5 5 4.8"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8Z"/></svg>',
};

/* Selo "pix" do rodapé: fundo escuro, símbolo verde-água e a palavra pix */
const PIX_BADGE = `<span class="pay-badge" role="img" aria-label="Aceitamos Pix" title="Aceitamos Pix">
  <svg viewBox="0 0 76 30" width="76" height="30" aria-hidden="true">
    <rect width="76" height="30" rx="5" fill="#1C1819"/>
    <g transform="translate(17 15) rotate(45)" fill="#32BCAD">
      <rect x="-7.6" y="-7.6" width="7" height="7" rx="1.8"/><rect x="0.6" y="-7.6" width="7" height="7" rx="1.8"/>
      <rect x="-7.6" y="0.6" width="7" height="7" rx="1.8"/><rect x="0.6" y="0.6" width="7" height="7" rx="1.8"/>
    </g>
    <text x="33" y="20" fill="#fff" font-family="'DM Sans', Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="0.3">pix</text>
  </svg>
</span>`;

/* ---------- Utilitários ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const BRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const discountPct = (p) => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
const params = new URLSearchParams(location.search);
const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const isRemote = (src) => typeof src === 'string' && !src.startsWith('img/') && !src.startsWith('http') && !src.startsWith('data:');
const srcset = (id) => (isRemote(id) ? [480, 800, 1200].map((w) => `${IMG(id, w)} ${w}w`).join(', ') : '');
const srcsetAttr = (id, sizes) => (isRemote(id) ? `srcset="${srcset(id)}" sizes="${sizes}"` : '');
const LOGO = (size = '') => `
  <img class="logo__mark" src="img/logo-mark.svg" alt="" ${size}>
  <span class="logo__text"><span class="logo__name">L&amp;H</span><span class="logo__sub">Cosméticos</span></span>`;
const installmentHTML = (price) =>
  STORE.installments > 1
    ? `<span class="installment">ou ${STORE.installments}x de <b>${BRL(installmentValue(price))}</b>${STORE.interestRate ? '' : ' sem juros'}</span>`
    : `<span class="installment">à vista no <b>Pix</b></span>`;

const waLink = (text) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;

/* ---------- Carrinho (localStorage) ----------
   Estrutura pronta para integrar um gateway de pagamento:
   Cart.items() devolve [{ product, qty, total }] e Cart.subtotal() o valor. */
const Cart = {
  key: 'lh_cart_v1',
  read() {
    try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; }
  },
  write(lines) {
    try { localStorage.setItem(this.key, JSON.stringify(lines)); } catch {}
    document.dispatchEvent(new CustomEvent('cart:change'));
  },
  /* Só itens que ainda dá para comprar (não esgotados, não "Em breve",
     não ocultos), com a quantidade limitada ao estoque atual. */
  items() {
    return this.read()
      .map((l) => ({ product: getProduct(l.id), qty: l.qty }))
      .filter((l) => l.product && isBuyable(l.product))
      .map((l) => ({ ...l, qty: Math.min(l.qty, l.product.stock) }))
      .map((l) => ({ ...l, total: l.product.price * l.qty }));
  },
  count() { return this.items().reduce((n, l) => n + l.qty, 0); },
  subtotal() { return this.items().reduce((s, l) => s + l.total, 0); },
  /* Depois que o estoque do painel carrega: tira da sacola o que ficou
     indisponível e ajusta quantidades acima do estoque, avisando a cliente. */
  sync() {
    const raw = this.read();
    const ok = this.items();
    const changed = raw.length !== ok.length || ok.some((l) => raw.find((r) => r.id === l.product.id).qty !== l.qty);
    if (!changed) return;
    this.write(ok.map((l) => ({ id: l.product.id, qty: l.qty })));
    toast('Alguns produtos da sua sacola esgotaram ou mudaram de quantidade. Atualizamos a sacola para você.');
  },
  add(id, qty = 1) {
    const lines = this.read();
    const line = lines.find((l) => l.id === id);
    if (line) line.qty = Math.min(line.qty + qty, 99);
    else lines.push({ id, qty });
    this.write(lines);
  },
  set(id, qty) {
    let lines = this.read();
    if (qty <= 0) lines = lines.filter((l) => l.id !== id);
    else lines.forEach((l) => { if (l.id === id) l.qty = Math.min(qty, 99); });
    this.write(lines);
  },
  remove(id) { this.set(id, 0); },
  clear() { this.write([]); },
  whatsappMessage(extra = '') {
    const items = this.items();
    const lines = items.map((l) => `• ${l.qty}x ${l.product.name} (${l.product.volume}) — ${BRL(l.total)}`);
    const sub = this.subtotal();
    const ship = Shipping.selected(this.count(), sub);
    const shipLine = ship && !ship.pending
      ? `\nFrete (${ship.name}, CEP ${ship.cepLabel}${ship.place ? ' · ' + ship.place : ''}): ${ship.price ? BRL(ship.price) : 'Grátis'} · ${ship.days} dias úteis\n*Total: ${BRL(sub + ship.price)}*`
      : '';
    return `Olá, L&H Cosméticos! Gostaria de finalizar meu pedido:\n\n${lines.join('\n')}\n\nSubtotal: ${BRL(sub)}${shipLine}${extra}`;
  },
};

/* ---------- Frete por CEP ----------
   Valores vêm de SHIPPING (data.js). A cidade é consultada no ViaCEP
   (opcional: se falhar, o cálculo continua pela tabela). */
const Shipping = {
  key: 'lh_ship_v1',
  get() { try { return JSON.parse(localStorage.getItem(this.key)); } catch { return null; } },
  save(v) {
    localStorage.setItem(this.key, JSON.stringify(v));
    document.dispatchEvent(new CustomEvent('shipping:change'));
  },
  clean: (cep) => String(cep || '').replace(/\D/g, '').slice(0, 8),
  fmt: (cep) => (cep.length > 5 ? `${cep.slice(0, 5)}-${cep.slice(5)}` : cep),
  days(range) {
    const h = SHIPPING.handlingDays || 0;
    return String(range).replace(/\d+/g, (n) => +n + h);
  },
  /* Pacote para N frascos: peso e altura multiplicam (frascos empilhados) */
  parcel(units = 1) {
    const p = SHIPPING.package;
    const n = Math.max(1, units);
    const dims = { height: p.heightCm * n, width: p.widthCm, length: p.lengthCm };
    const weight = p.weightKg * n;
    const cubic = (dims.height * dims.width * dims.length) / 6000;
    return { ...dims, weight, billable: Math.max(weight, cubic) };
  },
  /* Estimativa pela tabela (usada sem Melhor Envio ou se ele falhar) */
  estimate(cep, units = 1) {
    const z = SHIPPING.zones[cep.slice(0, 2)] || SHIPPING.zones[cep[0]];
    if (!z) return null;
    const kg = Math.max(0, this.parcel(units).billable - 0.5);
    const price = (base, perKg) => Math.round((base + perKg * kg) * 100) / 100;
    return [
      { id: 'pac', name: 'PAC', price: price(z[1], z[2]), days: this.days(z[3]) },
      { id: 'sedex', name: 'SEDEX', price: price(z[4], z[5]), days: this.days(z[6]) },
    ];
  },

  /* ---- Cotação real no Melhor Envio (função "frete" no Supabase) ---- */
  get live() { return !!SHIPPING.live && StockSource.configured; },
  cacheKey: 'lh_quotes_v1',
  ttl: 6 * 60 * 60 * 1000, // guarda a cotação por 6 horas
  inflight: {},
  readCache() { try { return JSON.parse(localStorage.getItem(this.cacheKey)) || {}; } catch { return {}; } },
  cached(cep, units) {
    const c = this.readCache()[`${cep}|${units}`];
    return c && Date.now() - c.ts < this.ttl ? c.options : null;
  },
  async fetchLive(cep, units) {
    const key = `${cep}|${units}`;
    if (this.inflight[key]) return this.inflight[key];
    const h = SHIPPING.handlingDays || 0;
    this.inflight[key] = (async () => {
      let options = null;
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 8000);
        const r = await fetch(`${SUPABASE.url}/functions/v1/frete`, {
          method: 'POST',
          headers: { apikey: SUPABASE.anonKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({ cep, units }),
          signal: ctrl.signal,
        });
        clearTimeout(t);
        const j = await r.json();
        if (r.ok && j.options?.length) {
          options = j.options.map((o) => ({ id: o.id, name: o.name, price: o.price, days: o.min === o.max ? `${o.min + h}` : `${o.min + h} a ${o.max + h}` }));
        }
      } catch { /* cai na estimativa */ }
      // Sem resposta válida: usa a tabela estimada (e não tenta de novo por alguns minutos)
      const all = this.readCache();
      // Limpa cotações vencidas para não acumular no navegador
      Object.keys(all).forEach((k) => { if (Date.now() - all[k].ts >= this.ttl) delete all[k]; });
      all[key] = options
        ? { ts: Date.now(), options }
        : { ts: Date.now() - this.ttl + 5 * 60 * 1000, options: this.estimate(cep, units) || [] };
      localStorage.setItem(this.cacheKey, JSON.stringify(all));
      delete this.inflight[key];
      document.dispatchEvent(new CustomEvent('shipping:change'));
    })();
    return this.inflight[key];
  },
  /* Garante a cotação antes de mostrar (usado ao clicar em Calcular) */
  /* A função de frete cota no máximo 20 frascos; acima disso usa a tabela
     (que escala pela quantidade) para não cobrar frete de 20 num pedido maior. */
  maxLiveUnits: 20,
  useLive(units) { return this.live && units <= this.maxLiveUnits; },
  async ensure(cep, units) {
    if (this.useLive(units) && !this.cached(cep, units)) await this.fetchLive(cep, units);
  },

  /* Opções finais: cotação real (ou estimativa) + taxa extra + frete grátis */
  options(cep, units = 1, subtotal = 0) {
    let base = null;
    let pending = false;
    if (this.useLive(units)) {
      base = this.cached(cep, units);
      if (!base) { pending = true; this.fetchLive(cep, units); base = this.estimate(cep, units); }
    } else base = this.estimate(cep, units);
    if (!base || !base.length) return null;
    const fee = SHIPPING.extraFee || 0;
    const free = STORE.freeShippingFrom > 0 && subtotal >= STORE.freeShippingFrom;
    const list = base.map((o) => ({ ...o, price: free && o.id === 'pac' ? 0 : Math.round((o.price + fee) * 100) / 100 }));
    list.pending = pending;
    return list;
  },
  async lookup(cep) {
    try {
      const ctrl = new AbortController();
      setTimeout(() => ctrl.abort(), 4000);
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: ctrl.signal });
      const j = await r.json();
      if (j.erro) return { invalid: true };
      return { place: `${j.localidade}/${j.uf}`, street: j.logradouro, district: j.bairro };
    } catch { return {}; }
  },
  /* Opção escolhida, recalculada para a quantidade atual */
  selected(units, subtotal) {
    const s = this.get();
    if (!s || !s.cep) return null;
    const opts = this.options(s.cep, units, subtotal);
    if (!opts) return null;
    const o = opts.find((x) => x.id === s.option) || opts[0];
    return { ...o, pending: opts.pending, cep: s.cep, cepLabel: this.fmt(s.cep), place: s.place || '' };
  },
};

/* Calculadora de frete reutilizável (produto, sacola, checkout).
   getUnits / getSubtotal: funções que retornam a quantidade e o valor atuais. */
function mountShipCalc(el, { getUnits = () => 1, getSubtotal = () => 0, title = 'Calcular frete e prazo' } = {}) {
  if (!el) return;
  const saved = Shipping.get();
  el.innerHTML = `
    <form class="shipcalc" novalidate>
      <label class="shipcalc__label" for="${el.id}-cep">${ICONS.truck} ${title}</label>
      <div class="shipcalc__row">
        <input id="${el.id}-cep" inputmode="numeric" autocomplete="postal-code" placeholder="Digite seu CEP" maxlength="9" value="${saved ? Shipping.fmt(saved.cep) : ''}">
        <button class="btn btn--outline" type="submit">Calcular</button>
      </div>
      <a class="shipcalc__help" href="https://buscacepinter.correios.com.br/app/endereco/index.php" target="_blank" rel="noopener">Não sei meu CEP</a>
      <div class="shipcalc__result" aria-live="polite"></div>
    </form>`;
  const form = $('form', el);
  const input = $('input', el);
  const out = $('.shipcalc__result', el);

  input.addEventListener('input', () => { input.value = Shipping.fmt(Shipping.clean(input.value)); });

  const render = () => {
    const s = Shipping.get();
    const opts = s && Shipping.options(s.cep, getUnits(), getSubtotal());
    if (!opts) { out.innerHTML = ''; return; }
    const chosen = opts.find((o) => o.id === s.option) ? s.option : opts[0].id;
    out.innerHTML = `
      ${s.place ? `<p class="shipcalc__place">Entrega para <b>${escapeHTML(s.place)}</b></p>` : ''}
      ${opts.pending
        ? '<p class="shipcalc__place">Atualizando valores do frete…</p>'
        : opts.map((o) => `
        <label class="shipcalc__opt">
          <input type="radio" name="${el.id}-opt" value="${o.id}" ${o.id === chosen ? 'checked' : ''}>
          <span><strong>${o.name}</strong><small>${o.days} ${o.days === '1' ? 'dia útil' : 'dias úteis'}</small></span>
          <b>${o.price ? BRL(o.price) : 'Grátis'}</b>
        </label>`).join('')}`;
    $$('input[type=radio]', out).forEach((r) => r.addEventListener('change', () => Shipping.save({ ...Shipping.get(), option: r.value })));
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cep = Shipping.clean(input.value);
    if (cep.length !== 8) { out.innerHTML = '<p class="shipcalc__err">Digite um CEP válido com 8 números.</p>'; input.focus(); return; }
    out.innerHTML = '<p class="shipcalc__place">Calculando…</p>';
    const [info] = await Promise.all([Shipping.lookup(cep), Shipping.ensure(cep, getUnits())]);
    // Se a cliente trocou o CEP enquanto calculava, ignora esta resposta antiga
    if (Shipping.clean(input.value) !== cep) return;
    if (info.invalid) { out.innerHTML = '<p class="shipcalc__err">CEP não encontrado. Confira os números.</p>'; return; }
    const prev = Shipping.get();
    Shipping.save({ cep, place: info.place || '', street: info.street || '', district: info.district || '', option: (prev && prev.option) || 'pac' });
  });

  render();
  el._shipRender = render;
}
document.addEventListener('shipping:change', () => $$('[data-shipcalc]').forEach((el) => el._shipRender && el._shipRender()));

/* ---------- Layout compartilhado ---------- */
/* Ícones das redes sociais (só as que têm link em STORE) */
function socialLinks() {
  return [['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['facebook', 'Facebook']]
    .filter(([k]) => STORE[k])
    .map(([k, label]) => `<a href="${STORE[k]}" target="_blank" rel="noopener" aria-label="${label}">${ICONS[k]}</a>`)
    .join('');
}

function navItems() {
  return [
    ...ACTIVE_CATEGORIES.map((c) => [`catalogo.html?categoria=${c.slug}`, c.short || c.name]),
    ...(HAS_PROMOS ? [['catalogo.html?promocao=1', 'Promoções', 'is-sale']] : []),
    ...(HAS_COMING_SOON ? [['catalogo.html?embreve=1', 'Em breve']] : []),
    ['catalogo.html', 'Ver tudo'],
    ['sobre.html', 'Nossa história'],
    ['contato.html', 'Contato'],
  ];
}

function renderHeader() {
  const here = (location.pathname.split('/').pop() || 'index.html') + location.search;
  const nav = navItems();
  const catLinks = nav
    .map(([href, label, cls = '']) => `<a href="${href}" class="${cls} ${href === here ? 'is-active' : ''}">${label}</a>`)
    .join('');
  const searchForm = (id) => `
    <form class="searchbox" action="catalogo.html" role="search">
      ${ICONS.search}
      <label class="visually-hidden" for="${id}">Buscar produtos</label>
      <input id="${id}" name="busca" type="search" placeholder="O que você está procurando?" autocomplete="off">
    </form>`;

  document.body.insertAdjacentHTML(
    'afterbegin',
    `
    <a class="visually-hidden" href="#main">Pular para o conteúdo</a>
    <div class="topbar">
      <div class="container">
        <span class="hide-sm">${ICONS.truck} ${STORE.freeShippingFrom ? `Frete grátis acima de ${BRL(STORE.freeShippingFrom)}` : 'Envio para todo o Brasil · calcule o frete pelo CEP'}</span>
        <span class="hide-sm">${ICONS.card} ${STORE.installments > 1 ? `Até ${STORE.installments}x no cartão${STORE.pixDiscount ? ` · ${Math.round(STORE.pixDiscount * 100)}% off no Pix` : ''}` : 'Pagamento via Pix · rápido e seguro'}</span>
        <a href="${waLink('Olá, L&H Cosméticos! Vim pelo site.')}" target="_blank" rel="noopener"><span class="wa-ico">${ICONS.whatsapp}</span> Fale com a L&amp;H</a>
      </div>
    </div>
    <header class="header" id="header">
      <div class="container header__main">
        <div class="header__left">
          <button class="icon-btn menu-toggle" data-open="menu" aria-label="Abrir menu">${ICONS.menu}</button>
          ${searchForm('q')}
        </div>
        <a href="index.html" class="logo" aria-label="L&amp;H Cosméticos — página inicial">${LOGO()}</a>
        <div class="header__actions">
          <button class="icon-btn search-toggle" data-open="search" aria-label="Buscar">${ICONS.search}</button>
          <a class="icon-btn icon-btn--account" href="contato.html" aria-label="Atendimento">${ICONS.user}</a>
          <button class="icon-btn" data-open="cart" aria-label="Abrir sacola">${ICONS.bag}<span class="cart-count" id="cartCount">0</span></button>
        </div>
      </div>
      <nav class="catnav" aria-label="Categorias"><div class="container">${catLinks}</div></nav>
    </header>

    <div class="mobile-menu" id="menu" aria-hidden="true">
      <div class="mobile-menu__head">
        <a href="index.html" class="logo">${LOGO()}</a>
        <button class="icon-btn" data-close aria-label="Fechar menu">${ICONS.close}</button>
      </div>
      <nav>
        <a href="index.html">Início ${ICONS.arrowR}</a>
        ${nav.map(([h, l]) => `<a href="${h}">${l} ${ICONS.arrowR}</a>`).join('')}
        <a href="faq.html">Dúvidas frequentes ${ICONS.arrowR}</a>
        <a href="entrega.html">Entrega e trocas ${ICONS.arrowR}</a>
      </nav>
      <div class="mobile-menu__foot">
        <a class="btn btn--whatsapp btn--block" href="${waLink('Olá! Vim pelo site da L&H Cosméticos.')}" target="_blank" rel="noopener">${ICONS.whatsapp} Falar no WhatsApp</a>
        <span>${STORE.email}</span>
      </div>
    </div>

    <div class="search-panel" id="search" aria-hidden="true">
      <div style="display:flex;gap:8px;align-items:center">
        ${searchForm('qm')}
        <button type="button" class="icon-btn" data-close aria-label="Fechar busca">${ICONS.close}</button>
      </div>
      <div class="search-panel__hints">
        <span>Sugestões:</span>
        ${ACTIVE_CATEGORIES.map((c) => `<a href="catalogo.html?categoria=${c.slug}">${c.short || c.name}</a>`).join('')}
        <a href="catalogo.html?busca=love%20spell">Love Spell</a>
        <a href="catalogo.html?busca=vanilla">Vanilla</a>
      </div>
    </div>

    <div class="overlay" id="overlay"></div>

    <aside class="drawer" id="cart" aria-label="Sacola de compras" aria-hidden="true">
      <div class="drawer__head">
        <h3>Sua sacola <small id="cartLabel"></small></h3>
        <button class="icon-btn" data-close aria-label="Fechar sacola">${ICONS.close}</button>
      </div>
      <div class="drawer__ship" id="cartShip"><div id="cartFree"></div><div id="cartShipCalc" data-shipcalc></div></div>
      <div class="drawer__body" id="cartBody"></div>
      <div class="drawer__foot" id="cartFoot"></div>
    </aside>
  `
  );
}

function renderFooter() {
  const cats = ACTIVE_CATEGORIES.map((c) => `<li><a href="catalogo.html?categoria=${c.slug}">${c.name}</a></li>`).join('');
  document.body.insertAdjacentHTML(
    'beforeend',
    `
    <footer class="footer">
      <div class="container">
        <div class="footer__top">
          <div>
            <a href="index.html" class="logo">${LOGO()}</a>
            <p style="max-width:36ch">Body splashes, hidratantes e beleza selecionados com cuidado. Produtos originais e atendimento próximo pelo WhatsApp.</p>
            <div class="socials" style="margin-top:20px">
              ${socialLinks()}
            </div>
          </div>
          <div><h4>Loja</h4><ul>${cats}${HAS_PROMOS ? '<li><a href="catalogo.html?promocao=1">Promoções</a></li>' : ''}<li><a href="catalogo.html">Ver tudo</a></li></ul></div>
          <div><h4>A L&amp;H</h4><ul>
            <li><a href="sobre.html">Nossa história</a></li>
            <li><a href="sobre.html#sobre">Sobre a L&amp;H Cosméticos</a></li>
            <li><a href="contato.html">Contato</a></li>
          </ul></div>
          <div><h4>Ajuda</h4><ul>
            <li><a href="faq.html">Perguntas frequentes</a></li>
            <li><a href="entrega.html">Entrega e envio</a></li>
            <li><a href="entrega.html#trocas">Trocas e devoluções</a></li>
            <li><a href="${waLink('Olá! Preciso de ajuda.')}" target="_blank" rel="noopener">Atendimento WhatsApp</a></li>
          </ul></div>
        </div>
        <div class="footer__bottom">
          <span>© ${new Date().getFullYear()} L&amp;H Cosméticos. Todos os direitos reservados.</span>
          <div class="payments"><span class="payments__label">Formas de pagamento</span>${PIX_BADGE}${STORE.installments > 1 ? ['Visa', 'Mastercard', 'Elo'].map((x) => `<span>${x}</span>`).join('') : ''}</div>
        </div>
      </div>
    </footer>

    <a class="wa-float" href="${waLink('Olá, L&H Cosméticos! Vim pelo site e gostaria de ajuda.')}" target="_blank" rel="noopener" aria-label="Fale conosco pelo WhatsApp">
      ${ICONS.whatsapp}<span class="wa-float__tip">Fale com a gente</span>
    </a>
    <div class="toast" id="toast" role="status"></div>
  `
  );
}

/* ---------- Painéis (menu, busca, sacola) ---------- */
let openPanel = null;
function open(id) {
  close();
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('is-open');
  el.setAttribute('aria-hidden', 'false');
  $('#overlay').classList.add('is-open');
  document.body.classList.add('no-scroll');
  openPanel = el;
  if (id === 'search') setTimeout(() => $('#qm').focus(), 350);
  if (id === 'cart') renderCart();
}
function close() {
  if (!openPanel) return;
  openPanel.classList.remove('is-open');
  openPanel.setAttribute('aria-hidden', 'true');
  $('#overlay').classList.remove('is-open');
  document.body.classList.remove('no-scroll');
  openPanel = null;
}

/* ---------- Sacola ---------- */
function renderCart() {
  const items = Cart.items();
  const count = Cart.count();
  const subtotal = Cart.subtotal();
  $('#cartLabel').textContent = count ? `(${count} ${count === 1 ? 'item' : 'itens'})` : '';

  const missing = STORE.freeShippingFrom - subtotal;
  const pct = Math.min(100, (subtotal / STORE.freeShippingFrom) * 100);
  $('#cartFree').innerHTML = items.length && STORE.freeShippingFrom
    ? `${missing > 0 ? `Faltam <b>${BRL(missing)}</b> para o frete grátis (PAC)` : '<b>Parabéns!</b> Você ganhou frete grátis (PAC)'}
       <div class="progress"><span style="width:${pct}%"></span></div>`
    : '';
  $('#cartShip').style.display = items.length ? '' : 'none';
  if (items.length) mountShipCalc($('#cartShipCalc'), { getUnits: () => Cart.count(), getSubtotal: () => Cart.subtotal() });

  if (!items.length) {
    $('#cartBody').innerHTML = `
      <div class="drawer-empty">
        ${ICONS.bag.replace('<svg', '<svg width="40" height="40" style="margin:0 auto;stroke-width:1"')}
        <h4>Sua sacola está vazia</h4>
        <p>Descubra body splashes e cuidados selecionados para você.</p>
        <a href="catalogo.html" class="btn btn--outline" style="margin-top:12px">Explorar a loja</a>
      </div>`;
    $('#cartFoot').style.display = 'none';
    return;
  }
  $('#cartFoot').style.display = '';
  $('#cartBody').innerHTML = items
    .map(
      ({ product: p, qty, total }) => `
      <div class="line-item">
        <a href="produto.html?id=${p.id}"><img src="${IMG(p.images[0], 200)}" alt="${escapeHTML(p.name)}" loading="lazy"></a>
        <div>
          <div class="line-item__top">
            <div><a class="line-item__name" href="produto.html?id=${p.id}">${p.name}</a><div class="line-item__meta">${p.volume}</div></div>
            <span>${BRL(total)}</span>
          </div>
          <div class="line-item__bottom">
            <div class="qty" aria-label="Quantidade">
              <button data-qty="${p.id}" data-delta="-1" aria-label="Diminuir">−</button><span>${qty}</span><button data-qty="${p.id}" data-delta="1" aria-label="Aumentar">+</button>
            </div>
            <button class="line-item__remove" data-remove="${p.id}">Remover</button>
          </div>
        </div>
      </div>`
    )
    .join('');
  renderCartFoot();
}

function renderCartFoot() {
  if (!Cart.count()) return;
  const subtotal = Cart.subtotal();
  const ship = Shipping.selected(Cart.count(), subtotal);
  $('#cartFoot').innerHTML = `
    <div class="drawer__line"><span>Subtotal</span><span>${BRL(subtotal)}</span></div>
    <div class="drawer__line"><span>Frete${ship ? ` (${ship.name})` : ''}</span><span>${!ship ? 'Informe o CEP' : ship.pending ? 'Calculando…' : ship.price ? BRL(ship.price) : 'Grátis'}</span></div>
    <div class="drawer__total"><span>Total</span><strong>${BRL(subtotal + (ship && !ship.pending ? ship.price : 0))}</strong></div>
    <a href="checkout.html" class="btn btn--block">Finalizar compra</a>
    <a href="${waLink(Cart.whatsappMessage())}" target="_blank" rel="noopener" class="btn btn--whatsapp btn--block">${ICONS.whatsapp} Pedir pelo WhatsApp</a>`;
}
document.addEventListener('shipping:change', renderCartFoot);

function updateCartCount(bump) {
  const n = Cart.count();
  ['#cartCount', '#appbarCount'].forEach((sel) => {
    const el = $(sel);
    if (!el) return;
    el.textContent = n;
    el.hidden = n === 0;
    if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  });
}

/* ---------- Barra de aplicativo (celular) ----------
   No celular, uma barra fixa embaixo, como em aplicativo de loja:
   Início · Body Splash · Loja (botão central) · Skincare · Sacola */
function mountAppBar() {
  if (/admin\.html/.test(location.pathname) || document.querySelector('.appbar')) return;
  const ico = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>',
    splash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="4" rx="1"/><path d="M8 6.5h8l1 3v10.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 20V9.5l1-3Z"/><path d="M10 13h4"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/></svg>',
    skin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c-2.5 3.5-6 6.6-6 10.5a6 6 0 0 0 12 0C18 9.6 14.5 6.5 12 3Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  };
  const here = location.pathname.split('/').pop() || 'index.html';
  const q = new URLSearchParams(location.search);
  const cat = q.get('categoria');
  const isCatalog = here === 'catalogo.html';
  const item = (href, icon, label, active) =>
    `<a class="appbar__item${active ? ' is-active' : ''}" href="${href}"${active ? ' aria-current="page"' : ''}>${icon}<span>${label}</span></a>`;
  const nav = document.createElement('nav');
  nav.className = 'appbar';
  nav.setAttribute('aria-label', 'Navegação principal');
  nav.innerHTML =
    item('index.html', ico.home, 'Início', here === 'index.html' || here === '') +
    item('catalogo.html?categoria=body-splash', ico.splash, 'Body Splash', isCatalog && cat === 'body-splash') +
    `<a class="appbar__item appbar__item--main${isCatalog && !cat ? ' is-active' : ''}" href="catalogo.html"><span class="appbar__main-ico">${ico.grid}</span><span>Loja</span></a>` +
    item('catalogo.html?categoria=skincare', ico.skin, 'Skincare', isCatalog && cat === 'skincare') +
    `<button class="appbar__item" type="button" data-open="cart" aria-label="Abrir sacola"><span class="appbar__bag">${ico.bag}<span class="appbar__count" id="appbarCount" hidden>0</span></span><span>Sacola</span></button>`;
  document.body.appendChild(nav);
  document.body.classList.add('has-appbar');
}

let toastTimer;
function toast(html) {
  const t = $('#toast');
  t.innerHTML = html;
  t.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('is-visible'), 3200);
}

function addToCart(id, qty = 1, { openDrawer = true } = {}) {
  const p = getProduct(id);
  if (!p) return;
  if (p.comingSoon) { toast(`${escapeHTML(p.name)} chega em breve! Toque no produto para ser avisada no lançamento.`); return; }
  if (p.stock <= 0) { toast(`${escapeHTML(p.name)} está esgotado no momento.`); return; }
  const inCart = (Cart.read().find((l) => l.id === id) || {}).qty || 0;
  const capped = inCart + qty > p.stock;
  const limitMsg = `Temos só ${p.stock} ${p.stock === 1 ? 'unidade' : 'unidades'} de ${escapeHTML(p.name)} em estoque.`;
  if (capped) {
    qty = p.stock - inCart;
    if (qty <= 0) { toast(`${limitMsg} Todas já estão na sua sacola.`); return; }
  }
  Cart.add(id, qty);
  updateCartCount(true);
  if (capped) { toast(`${limitMsg} Adicionamos ${qty} à sacola. <a href="#" data-open="cart">Ver sacola</a>`); if (openDrawer) open('cart'); return; }
  if (openDrawer) open('cart');
  else toast(`${escapeHTML(p.name)} foi adicionado à sacola <a href="#" data-open="cart">Ver sacola</a>`);
}

/* ---------- Card de produto ---------- */
function cardBadges(p) {
  const off = discountPct(p);
  if (p.comingSoon) return '<span class="badge badge--soon">Em breve</span>';
  if (p.stock <= 0) return '<span class="badge badge--out">Esgotado</span>';
  return [
    off ? `<span class="badge badge--sale">−${off}%</span>` : '',
    p.badges.includes('novo') ? '<span class="badge">Novo</span>' : '',
    p.badges.includes('mais-vendido') && !off ? '<span class="badge">Mais vendido</span>' : '',
  ].join('');
}

function productCard(p, { delay = 0 } = {}) {
  const soon = !!p.comingSoon;
  const out = !soon && p.stock <= 0;
  const badges = cardBadges(p);
  const alt = p.images[1] ? `<img class="alt" src="${IMG(p.images[1], 700)}" alt="" loading="lazy" aria-hidden="true">` : '';
  return `
    <article class="card reveal ${out ? 'is-out' : ''} ${soon ? 'is-soon' : ''}" style="--d:${delay}s">
      <a class="card__media" href="produto.html?id=${p.id}" aria-label="${escapeHTML(p.name)}">
        <img src="${IMG(p.images[0], 700)}" ${srcsetAttr(p.images[0], '(max-width:600px) 50vw, 25vw')} alt="${escapeHTML(p.name)}" loading="lazy">
        ${alt}
        <div class="card__badges">${badges}</div>
      </a>
      <div class="card__body">
        <span class="card__brand">${escapeHTML(p.brand)}</span>
        <a class="card__name" href="produto.html?id=${p.id}">${escapeHTML(p.name)}</a>
        ${priceHTML(p)}
        ${soon ? '<span class="installment">Lançamento em breve</span>' : installmentHTML(p.price)}
        <div class="card__actions">
          ${isBuyable(p)
            ? `<button class="btn btn--sm" type="button" data-add="${p.id}" data-buy aria-label="Comprar ${escapeHTML(p.name)}">Comprar</button>`
            : `<a class="btn btn--sm btn--outline" href="produto.html?id=${p.id}">${soon ? 'Quero ser avisada' : 'Avise-me'}</a>`}
        </div>
      </div>
    </article>`;
}

function priceHTML(p) {
  return p.oldPrice
    ? `<div class="price"><span class="now--sale">${BRL(p.price)}</span><s>${BRL(p.oldPrice)}</s></div>`
    : `<div class="price"><span>${BRL(p.price)}</span></div>`;
}

/* Faixa horizontal com setas */
function initRail(rail) {
  const wrap = rail.parentElement;
  const prev = wrap.querySelector('.rail-btn--prev');
  const next = wrap.querySelector('.rail-btn--next');
  if (!prev || !next) return;
  prev.innerHTML = ICONS.arrowL;
  next.innerHTML = ICONS.arrowR;
  const step = () => (rail.firstElementChild?.offsetWidth || 260) + 20;
  prev.onclick = () => rail.scrollBy({ left: -step(), behavior: 'smooth' });
  next.onclick = () => rail.scrollBy({ left: step(), behavior: 'smooth' });
  const update = () => {
    prev.hidden = rail.scrollLeft < 8;
    next.hidden = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8;
  };
  rail.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

/* ---------- Animações de rolagem ---------- */
let revealObserver;
function observeReveals(root = document) {
  if (!('IntersectionObserver' in window)) {
    $$('.reveal, .reveal-img', root).forEach((el) => el.classList.add('is-in'));
    return;
  }
  revealObserver ||= new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); revealObserver.unobserve(e.target); }
    }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  );
  $$('.reveal:not(.is-in), .reveal-img:not(.is-in)', root).forEach((el) => revealObserver.observe(el));
}

function initParallax() {
  const els = $$('[data-parallax]');
  if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let ticking = false;
  const update = () => {
    const vh = innerHeight;
    els.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const speed = parseFloat(el.dataset.parallax) || 0.12;
      const progress = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.transform = `translate3d(0, ${(-progress * speed * 100 - speed * 50).toFixed(2)}%, 0)`;
    });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  update();
}

function initHeader() {
  const header = $('#header');
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (y > 500 && y > last + 4 && !openPanel) header.classList.add('is-hidden');
    else if (y < last - 4 || y < 500) header.classList.remove('is-hidden');
    last = y;
  }, { passive: true });
}

/* ---------- Eventos globais ---------- */
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-open],[data-close],[data-add],[data-qty],[data-remove]');
  if (t === null) { if (e.target.id === 'overlay') close(); return; }
  if (t.dataset.open) { e.preventDefault(); open(t.dataset.open); }
  else if (t.hasAttribute('data-close')) close();
  // "Comprar" (data-buy) abre a sacola; o botão pequeno de sacola só avisa
  else if (t.dataset.add) { e.preventDefault(); addToCart(t.dataset.add, 1, { openDrawer: 'buy' in t.dataset }); }
  else if (t.dataset.qty) {
    const line = Cart.read().find((l) => l.id === t.dataset.qty);
    const p = getProduct(t.dataset.qty);
    if (!line || !p) return;
    const next = line.qty + Number(t.dataset.delta);
    if (next > p.stock) { toast(`Temos só ${p.stock} ${p.stock === 1 ? 'unidade' : 'unidades'} de ${escapeHTML(p.name)} em estoque.`); return; }
    Cart.set(line.id, next);
  } else if (t.dataset.remove) Cart.remove(t.dataset.remove);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
document.addEventListener('cart:change', () => { updateCartCount(); if (openPanel?.id === 'cart') renderCart(); });
addEventListener('storage', (e) => { if (e.key === Cart.key) { updateCartCount(); renderCart(); } });

/* ---------- Cartões de produto com inclinação 3D ----------
   Mouse: o cartão inclina seguindo o ponteiro e a foto "salta" para a frente.
   Celular: ao tocar, o cartão inclina para o lado do dedo e volta ao soltar. */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let active = null;
  const tilt = (card, x, y, lift) => {
    card.style.transform = `perspective(900px) rotateX(${(y - 0.5) * -10}deg) rotateY(${(x - 0.5) * 12}deg) translateY(${lift}px)`;
    card.classList.add('is-tilting');
  };
  const reset = (card) => { if (!card) return; card.style.transform = ''; card.classList.remove('is-tilting'); };
  const point = (card, e) => { const r = card.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const card = e.target.closest && e.target.closest('.card');
    if (active && active !== card) reset(active);
    active = card;
    if (card) { const [x, y] = point(card, e); tilt(card, x, y, -4); }
  }, { passive: true });
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const card = e.target.closest && e.target.closest('.card');
    if (!card) return;
    const [x, y] = point(card, e); tilt(card, x, y, 0);
    const end = () => { reset(card); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); };
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }, { passive: true });
  document.addEventListener('scroll', () => { if (active) { reset(active); active = null; } }, { passive: true });
})();

/* ---------- Título da aba: chama a cliente de volta quando ela troca de aba ---------- */
(() => {
  if (/admin\.html/.test(location.pathname)) return; // painel administrativo fica com o título normal
  // Frases curtas, alternando a cada 3 segundos enquanto a aba está em segundo plano
  const frases = ['Volte!', 'Não perca...'];
  let original = document.title;
  let timer = null;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      original = document.title; // guarda o título atual (algumas páginas mudam o título depois de carregar)
      let i = 0;
      document.title = frases[0];
      clearInterval(timer);
      timer = setInterval(() => { i = (i + 1) % frases.length; document.title = frases[i]; }, 3000);
    } else {
      clearInterval(timer);
      document.title = original;
    }
  });
})();

/* ---------- Inicialização ---------- */
renderHeader();
renderFooter();
initHeader();
updateCartCount();
document.addEventListener('DOMContentLoaded', () => {
  mountAppBar();
  // As páginas desenham os produtos depois de CATALOG_READY; observa depois disso
  CATALOG_READY.then(() => {
    Cart.sync();
    updateCartCount();
    setTimeout(() => { observeReveals(); initParallax(); }, 0);
  });
});
