/* Página inicial */

/* ---------- Carrossel da entrada: arrastar, setas, bolinhas e troca automática ---------- */
(() => {
  const track = document.getElementById('heroTrack');
  if (!track) return;
  const slides = [...track.children];
  const dots = [...document.querySelectorAll('#heroDots button')];
  const current = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = (i) => track.scrollTo({ left: ((i + slides.length) % slides.length) * track.clientWidth });
  const sync = () => { const i = current(); dots.forEach((d, n) => d.setAttribute('aria-current', n === i ? 'true' : 'false')); };
  track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });

  // Giro 3D: enquanto o banner é arrastado, ele gira em perspectiva como a face de um cubo
  const calm3d = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm3d) {
    const spin = () => {
      const w = track.clientWidth || 1;
      slides.forEach((s, n) => {
        const off = Math.max(-1, Math.min(1, (n * w - track.scrollLeft) / w)); // -1 (saiu à esquerda) a 1 (entrando pela direita)
        s.style.transformOrigin = off < 0 ? '100% 50%' : '0% 50%';
        s.style.transform = off === 0 ? '' : `rotateY(${off * -38}deg)`;
        s.style.opacity = String(1 - Math.abs(off) * 0.35);
      });
    };
    track.addEventListener('scroll', () => requestAnimationFrame(spin), { passive: true });
    spin();

    // No computador, a foto dos produtos acompanha o mouse (efeito de profundidade)
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      slides.forEach((s) => {
        const art = s.querySelector('.hero-slide__art');
        if (!art) return;
        s.addEventListener('pointermove', (e) => {
          const r = s.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          // Desliza de leve na direção do mouse, com um zoom pequeno (sem girar: girar cortava a foto na diagonal)
          art.style.transform = `translate(${x * 14}px, ${y * 10}px) scale(1.03)`;
        });
        s.addEventListener('pointerleave', () => { art.style.transform = ''; });
      });
    }
  }
  dots.forEach((d, n) => d.addEventListener('click', () => { go(n); restart(); }));
  document.querySelector('.hero-nav--prev').addEventListener('click', () => { go(current() - 1); restart(); });
  document.querySelector('.hero-nav--next').addEventListener('click', () => { go(current() + 1); restart(); });
  // Troca sozinho a cada 6 segundos; para enquanto a pessoa mexe e quando pede menos movimento
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = null, paused = false;
  const restart = () => { clearInterval(timer); if (!calm) timer = setInterval(() => { if (!paused && !document.hidden) go(current() + 1); }, 6000); };
  const hero = track.parentElement;
  hero.addEventListener('mouseenter', () => (paused = true));
  hero.addEventListener('mouseleave', () => (paused = false));
  hero.addEventListener('touchstart', () => { paused = true; restart(); setTimeout(() => (paused = false), 8000); }, { passive: true });
  hero.addEventListener('focusin', () => (paused = true));
  hero.addEventListener('focusout', () => (paused = false));
  restart();
})();
CATALOG_READY.then(() => {
  const available = (slug) => PRODUCTS.filter((p) => p.category === slug && !p.comingSoon);
  const comingSoon = PRODUCTS.filter((p) => p.comingSoon);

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

  /* Com 1 ou 2 produtos à venda, a categoria vira um destaque grande
     (um cartão pequeno sozinho deixava a faixa vazia) */
  const featureCard = (p) => {
    const url = `produto.html?id=${p.id}`;
    const action = isBuyable(p)
      ? `<button class="btn" data-add="${p.id}" data-buy>${ICONS.bag} Comprar</button>`
      : `<a class="btn" href="${url}">${p.comingSoon ? 'Quero ser avisada' : 'Avise-me'}</a>`;
    return `
      <article class="feature reveal">
        <a class="feature__media" href="${url}" aria-label="${escapeHTML(p.name)}">
          <img src="${IMG(p.images[0], 900)}" ${srcsetAttr(p.images[0], '(max-width:900px) 100vw, 40vw')} alt="${escapeHTML(p.name)}" loading="lazy">
          <div class="card__badges">${cardBadges(p)}</div>
        </a>
        <div class="feature__body">
          <span class="card__brand">${escapeHTML(p.brand)}</span>
          <h3><a href="${url}">${escapeHTML(p.name)}</a></h3>
          <span class="feature__vol">${escapeHTML(p.volume || '')}</span>
          <p>${p.short || ''}</p>
          ${priceHTML(p)}
          ${p.comingSoon ? '<span class="installment">Lançamento em breve</span>' : installmentHTML(p.price)}
          <div class="feature__actions">
            ${action}
            <a class="btn btn--outline" href="${url}">Ver detalhes</a>
          </div>
        </div>
      </article>`;
  };

  const featureSection = ({ eyebrow, title, href, items, alt }) => `
    <section class="section ${alt ? 'section--alt' : ''}">
      <div class="container">
        <div class="section-head reveal">
          <div><span class="eyebrow">${eyebrow}</span><h2>${title}</h2></div>
          ${href ? `<a class="see-all" href="${href}">Ver todos</a>` : ''}
        </div>
        <div class="feature-grid ${items.length > 1 ? 'feature-grid--two' : ''}">${items.map(featureCard).join('')}</div>
      </div>
    </section>`;

  const rows = ACTIVE_CATEGORIES.filter((c) => available(c.slug).length);
  $('#categoryRows').innerHTML = rows
    .map((c, k) => {
      const items = available(c.slug);
      const opts = { eyebrow: c.tagline, title: c.name, href: `catalogo.html?categoria=${c.slug}`, items, alt: k % 2 === 1 };
      return items.length <= 2 ? featureSection(opts) : railSection(opts);
    })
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

  /* ---------- Promo duplo ----------
     Só entram fragrâncias que estão à venda; com menos de 2, a seção some
     (assim nunca convida a "Conferir" um produto que não dá para comprar). */
  const promos = [
    { id: 'splash-bare-vanilla', eyebrow: 'Aconchegante', title: 'Bare Vanilla', text: 'Baunilha cremosa e cashmere: o perfume de pele mais gostoso para o dia a dia.' },
    { id: 'splash-pure-seduction', eyebrow: 'Marcante', title: 'Pure Seduction', text: 'Ameixa vermelha e frésia em uma fragrância frutada que chama atenção.' },
    { id: 'splash-love-spell', eyebrow: 'Clássico', title: 'Love Spell', text: 'Flor de cerejeira e pêssego: a fragrância mais famosa da Victoria’s Secret.' },
    { id: 'splash-love-spell-shimmer', eyebrow: 'Com brilho', title: 'Love Spell Shimmer', text: 'O Love Spell de sempre, com um brilho delicado que ilumina a pele.' },
  ].map((x) => ({ ...x, p: getProduct(x.id) })).filter((x) => x.p && isBuyable(x.p)).slice(0, 2);

  $('#promoSection').hidden = promos.length < 2;
  $('#promos').innerHTML = promos.length < 2 ? '' : promos.map((x, i) => `
    <a class="promo reveal" style="--d:${i * 0.1}s" href="produto.html?id=${x.id}">
      <div>
        <span class="eyebrow">${x.eyebrow}</span>
        <h3>${x.title}</h3>
        <p>${x.text}</p>
        <span class="link-arrow">Conferir ${ICONS.arrowR.replace('<svg', '<svg width="16" height="16"')}</span>
      </div>
      <img src="${IMG(x.p.images[0])}" alt="" loading="lazy">
    </a>`).join('');

  /* ---------- Clube ---------- */
  $('#clubForm').addEventListener('submit', (e) => {
    e.preventDefault();
    e.target.reset();
    toast('Obrigado! Você receberá nossas novidades em primeira mão.', { type: 'success' });
  });
});
