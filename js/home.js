/* Página inicial */
CATALOG_READY.then(() => {
  const available = (slug) => PRODUCTS.filter((p) => p.category === slug && !p.comingSoon);
  const comingSoon = PRODUCTS.filter((p) => p.comingSoon);

  /* ---------- Fachada (vitrine) ---------- */
  const brands = [...new Set(PRODUCTS.map((p) => p.brand))];
  $('#showcaseBrands').textContent = brands.join(' · ');
  $('#showcaseCtas').innerHTML = [
    ...ACTIVE_CATEGORIES.map((c, i) => `<a class="btn ${i ? 'btn--outline' : ''}" href="catalogo.html?categoria=${c.slug}">${c.short || c.name} ${ICONS.arrowR}</a>`),
    `<a class="btn btn--whatsapp" href="${waLink('Olá, L&H Cosméticos! Vim pelo site.')}" target="_blank" rel="noopener">${ICONS.whatsapp} WhatsApp</a>`,
  ].join('');

  /* ---------- Vantagens ---------- */
  $('#perks').innerHTML = [
    [ICONS.shield, 'Produtos originais', 'Procedência garantida'],
    [ICONS.truck, 'Envio para todo o Brasil', STORE.freeShippingFrom ? `Grátis acima de ${BRL(STORE.freeShippingFrom)}` : 'Calcule o frete pelo CEP'],
    STORE.installments > 1
      ? [ICONS.card, `Até ${STORE.installments}x no cartão`, STORE.pixDiscount ? `ou ${Math.round(STORE.pixDiscount * 100)}% off no Pix` : 'ou à vista no Pix']
      : [ICONS.card, 'Pagamento via Pix', 'Rápido, simples e seguro'],
    [ICONS.chat, 'Atendimento próximo', 'Fale com a gente no WhatsApp'],
  ].map(([i, t, d]) => `<div class="perk">${i}<div><strong>${t}</strong><span>${d}</span></div></div>`).join('');

  /* ---------- Uma faixa por categoria (só produtos à venda) ---------- */
  const railSection = ({ eyebrow, title, href, items, alt, id = '', lead = '' }) => `
    <section class="section ${alt ? 'section--alt' : ''}" ${id ? `id="${id}"` : ''}>
      <div class="container">
        <div class="section-head reveal">
          <div><span class="eyebrow">${eyebrow}</span><h2>${title}</h2></div>
          ${href ? `<a class="see-all" href="${href}">Ver todos</a>` : ''}
        </div>
        ${lead ? `<p class="lead soon-lead reveal">${lead}</p>` : ''}
        <div class="rail-wrap">
          <button class="rail-btn rail-btn--prev" aria-label="Anterior"></button>
          <div class="rail">${items.map((p, i) => productCard(p, { delay: Math.min(i, 3) * 0.08 })).join('')}</div>
          <button class="rail-btn rail-btn--next" aria-label="Próximo"></button>
        </div>
      </div>
    </section>`;

  const rows = ACTIVE_CATEGORIES.filter((c) => available(c.slug).length);
  $('#categoryRows').innerHTML = rows
    .map((c, k) => railSection({ eyebrow: c.tagline, title: c.name, href: `catalogo.html?categoria=${c.slug}`, items: available(c.slug), alt: k % 2 === 1 }))
    .join('');

  /* ---------- Novidades em breve ---------- */
  $('#comingSoon').innerHTML = comingSoon.length
    ? railSection({
        id: 'em-breve',
        eyebrow: 'Novidades em breve',
        title: 'Chegando na <em>L&amp;H</em>',
        href: 'catalogo.html?embreve=1',
        items: comingSoon,
        alt: rows.length % 2 === 1,
        lead: 'Toque no produto e peça para ser avisada no WhatsApp assim que ele chegar.',
      })
    : '';

  $$('#categoryRows .rail, #comingSoon .rail').forEach(initRail);
  $$('.see-all').forEach((a) => a.insertAdjacentHTML('beforeend', ICONS.arrowR));

  /* ---------- Promo duplo ---------- */
  $('#promos').innerHTML = [
    { eyebrow: 'Aconchegante', title: 'Bare Vanilla', text: 'Baunilha cremosa e cashmere: o perfume de pele mais gostoso para o dia a dia.', href: 'produto.html?id=splash-bare-vanilla', image: 'img/produtos/splash-bare-vanilla.webp' },
    { eyebrow: 'Marcante', title: 'Pure Seduction', text: 'Ameixa vermelha e frésia em uma fragrância frutada que chama atenção.', href: 'produto.html?id=splash-pure-seduction', image: 'img/produtos/splash-pure-seduction.webp' },
  ].filter((p) => getProduct(p.href.split('=')[1])).map((p, i) => `
    <a class="promo reveal" style="--d:${i * 0.1}s" href="${p.href}">
      <div>
        <span class="eyebrow">${p.eyebrow}</span>
        <h3>${p.title}</h3>
        <p>${p.text}</p>
        <span class="link-arrow">Conferir ${ICONS.arrowR.replace('<svg', '<svg width="16" height="16"')}</span>
      </div>
      <img src="${IMG(p.image)}" alt="" loading="lazy">
    </a>`).join('');

  /* ---------- Confiança ---------- */
  $('#trust').innerHTML = [
    [ICONS.sparkle, 'Sua seleção de importados', 'Perfumaria e skincare originais', 'Trabalhamos apenas com produtos originais, com procedência garantida.'],
    [ICONS.whatsapp, 'Atendimento próximo', 'Fale com a gente pelo WhatsApp', 'Tire dúvidas, peça indicações e acompanhe seu pedido.'],
  ].map(([i, s, t, d], k) => `<div class="trust__item reveal" style="--d:${k * 0.1}s">${i}<small>${s}</small><h3>${t}</h3><p>${d}</p></div>`).join('');

  /* ---------- Clube ---------- */
  $('#clubForm').addEventListener('submit', (e) => {
    e.preventDefault();
    e.target.reset();
    toast('Obrigado! Você receberá nossas novidades em primeira mão.');
  });
});
