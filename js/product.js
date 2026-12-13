/* Página de produto */
CATALOG_READY.then(() => {
  const p = getProduct(params.get('id'));
  // Link antigo ou de produto retirado do site: avisa em vez de mostrar outro produto
  if (!p) {
    document.title = 'Produto indisponível · L&H Cosméticos';
    $('#pdpRoot').innerHTML = `
      <div class="empty" style="padding:72px 0;text-align:center">
        <h3>Este produto não está mais disponível</h3>
        <p>Ele pode ter saído da loja ou o link está incompleto.</p>
        <a href="catalogo.html" class="btn" style="margin-top:12px">Ver produtos disponíveis</a>
      </div>`;
    return;
  }
  const cat = getCategory(p.category);
  const off = discountPct(p);
  let qty = 1;

  document.title = `${p.name} · L&H Cosméticos`;
  $('meta[name=description]').content = p.short;

  const soon = !!p.comingSoon;
  const canBuy = isBuyable(p);
  const stockHTML = soon
    ? '<span class="stock is-soon">Novidade em breve · avisamos você no lançamento</span>'
    : p.stock <= 0
      ? '<span class="stock is-out">Esgotado no momento</span>'
      : p.stock <= 5
      ? `<span class="stock is-low">Últimas ${p.stock} unidades em estoque</span>`
      : '<span class="stock">Em estoque · pronta entrega</span>';

  const installment = installmentValue(p.price);
  const pix = p.price * (1 - STORE.pixDiscount);

  const pyramid = p.notes
    ? `<div class="pyramid">
        <div class="pyramid__row"><span>Topo</span><p>${p.notes.top.join(', ')}</p></div>
        <div class="pyramid__row"><span>Coração</span><p>${p.notes.heart.join(', ')}</p></div>
        <div class="pyramid__row"><span>Fundo</span><p>${p.notes.base.join(', ')}</p></div>
      </div>`
    : '';
  const specs = `<table class="specs">${Object.entries(p.specs).map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table>`;

  $('#pdpRoot').innerHTML = `
    <div class="pdp">
      <div class="gallery ${p.images.length < 2 ? 'gallery--single' : ''}">
        <div class="gallery__thumbs">
          ${p.images.map((img, i) => `<button class="${i === 0 ? 'is-active' : ''}" data-thumb="${i}" aria-label="Ver imagem ${i + 1}"><img src="${IMG(img, 200)}" alt="" loading="lazy"></button>`).join('')}
        </div>
        <div class="gallery__main" id="galleryMain">
          <div class="gallery__track" id="galleryTrack">
            ${p.images.map((img, i) => `<div class="gallery__slide ${i === 0 ? 'is-active' : ''}"><img src="${IMG(img, 1200)}" ${srcsetAttr(img, '(max-width:900px) 100vw, 55vw')} alt="${escapeHTML(p.name)} — foto ${i + 1}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></div>`).join('')}
          </div>
          <span class="gallery__hint">${ICONS.zoom}</span>
          <div class="gallery__dots">${p.images.map((_, i) => `<span class="${i === 0 ? 'is-active' : ''}"></span>`).join('')}</div>
        </div>
      </div>

      <div class="pdp__info">
        <nav class="breadcrumb fade-seq" aria-label="Navegação">
          <a href="index.html">Início</a><span aria-hidden="true">/</span>
          <a href="catalogo.html?categoria=${cat.slug}">${cat.name}</a><span aria-hidden="true">/</span>
          <span>${p.name}</span>
        </nav>
        <span class="pdp__brand fade-seq" style="animation-delay:.05s">${p.brand}</span>
        <h1 class="fade-seq" style="animation-delay:.1s">${p.name}</h1>
        <div class="pdp__vol fade-seq" style="animation-delay:.15s">${p.volume}</div>
        <p class="pdp__short fade-seq" style="animation-delay:.2s">${p.short}</p>

        <div class="pdp__price fade-seq" style="animation-delay:.25s">
          <div class="price">
            <span>${BRL(p.price)}</span>
            ${p.oldPrice ? `<s>${BRL(p.oldPrice)}</s>` : ''}
            ${off ? `<span class="off">−${off}%</span>` : ''}
          </div>
          <p class="pdp__installments">${STORE.installments > 1
            ? `ou <b>${STORE.installments}x de ${BRL(installment)}</b>${STORE.interestRate ? '' : ' sem juros'} · <b>${BRL(pix)}</b> no Pix`
            : `À vista no <b>Pix</b>${STORE.pixDiscount ? ` · ${Math.round(STORE.pixDiscount * 100)}% de desconto` : ''}`}</p>
          ${stockHTML}
        </div>

        <div class="pdp__buy fade-seq" style="animation-delay:.3s">
          <div class="qty qty--lg" aria-label="Quantidade">
            <button type="button" id="qtyMinus" aria-label="Diminuir">−</button>
            <input type="number" id="qtyInput" value="1" min="1" max="${Math.max(1, p.stock)}" aria-label="Quantidade">
            <button type="button" id="qtyPlus" aria-label="Aumentar">+</button>
          </div>
          <button class="btn" id="addBtn" ${canBuy ? '' : 'disabled'}>${ICONS.bag} ${soon ? 'Em breve' : 'Comprar'}</button>
          <a class="btn btn--whatsapp" id="waBtn" target="_blank" rel="noopener">${ICONS.whatsapp} ${soon ? 'Quero ser avisada no lançamento' : p.stock <= 0 ? 'Avise-me pelo WhatsApp' : 'Comprar pelo WhatsApp'}</a>
          <button class="pdp__share" id="shareBtn" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 3 10.5l7 3 3 7.5L21 3Z"/><path d="m10 13.5 4-4"/></svg> Compartilhar com uma amiga</button>
        </div>

        <div class="pdp__perks fade-seq" style="animation-delay:.35s">
          <div class="seal"><span class="seal__ico">${ICONS.truck}</span><strong>Envio para todo o Brasil</strong><small>Postagem em até ${SHIPPING.handlingDays || 1} dia útil</small></div>
          <div class="seal"><span class="seal__ico">${ICONS.shield}</span><strong>Produto original</strong><small>Importado</small></div>
          <a class="seal" href="entrega.html#trocas"><span class="seal__ico">${ICONS.return}</span><strong>Troca em até 7 dias</strong><small>Ver política</small></a>
        </div>

        <div class="pdp__ship fade-seq" style="animation-delay:.4s" id="pdpShip" data-shipcalc></div>

        <div class="accordion">
          <details open><summary>Descrição <i></i></summary><div class="accordion__content"><p>${p.description}</p></div></details>
          ${p.notes ? `<details><summary>Notas olfativas <i></i></summary><div class="accordion__content">${pyramid}</div></details>` : ''}
          <details><summary>Características <i></i></summary><div class="accordion__content">${specs}</div></details>
          <details><summary>Modo de uso <i></i></summary><div class="accordion__content"><p>${p.howTo}</p></div></details>
          <details><summary>Entrega e envio <i></i></summary><div class="accordion__content">
            <p>Enviamos para todo o Brasil pelos Correios e transportadoras parceiras. Pedidos confirmados até as 14h são despachados no mesmo dia útil. Calcule o valor e o prazo para a sua região digitando o CEP logo acima.</p>
            <p><a href="entrega.html" class="link-arrow">Política de entrega</a></p>
          </div></details>
        </div>
      </div>
    </div>`;

  /* Faixa de notas olfativas */
  if (p.notes) {
    $('#notesBand').innerHTML = `
      <section class="section notes-band">
        <div class="container">
          <div class="section-head section-head--center reveal">
            <span class="eyebrow">Pirâmide olfativa</span>
            <h2>A composição de <em>${p.name}</em></h2>
          </div>
          <div class="notes-band__grid">
            ${[['Notas de topo', p.notes.top, 'A primeira impressão, nos minutos iniciais.'],
               ['Notas de coração', p.notes.heart, 'A alma da fragrância, que se revela em seguida.'],
               ['Notas de fundo', p.notes.base, 'O rastro que permanece na pele por horas.']]
              .map(([t, n, d], i) => `<div class="notes-band__item reveal" style="--d:${i * 0.12}s"><span>${t}</span><h3>${n.join(' · ')}</h3><p>${d}</p></div>`).join('')}
          </div>
        </div>
      </section>`;
  }

  /* Relacionados: mesma categoria primeiro, depois os demais */
  const related = [
    ...PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id),
    ...PRODUCTS.filter((x) => x.category !== p.category),
  ].slice(0, 4);
  $('#related').innerHTML = related.map((x, i) => productCard(x, { delay: i * 0.08 })).join('');

  /* Quantidade + compra */
  const qtyInput = $('#qtyInput');
  const maxQty = Math.max(1, Math.min(p.stock, 99));
  const setQty = (n) => {
    qty = Math.max(1, Math.min(maxQty, Number(n) || 1));
    qtyInput.value = qty;
    updateWa();
    const sc = $('#pdpShip'); if (sc && sc._shipRender) sc._shipRender();
  };
  const updateWa = () => {
    const url = new URL(location.href);
    const msg = soon
      ? `Olá! Quero ser avisada(o) quando o ${p.name} (${p.volume}) chegar na loja.`
      : p.stock <= 0
      ? `Olá! Gostaria de ser avisada(o) quando o ${p.name} (${p.volume}) voltar ao estoque.`
      : `Olá, L&H Cosméticos! Tenho interesse em comprar:\n\n• ${qty}x ${p.name} (${p.volume}) — ${BRL(p.price * qty)}${shipText()}\n\n${url.origin.startsWith('http') ? url.href : ''}`;
    $$('#waBtn, #stickyWa').forEach((a) => (a.href = waLink(msg.trim())));
  };
  const shipText = () => {
    const s = Shipping.selected(qty, p.price * qty);
    return s && !s.pending ? `\nFrete ${s.name} (CEP ${s.cepLabel}): ${s.price ? BRL(s.price) : 'Grátis'} · ${s.days} dias úteis\nTotal: ${BRL(p.price * qty + s.price)}` : '';
  };
  mountShipCalc($('#pdpShip'), { getUnits: () => qty, getSubtotal: () => p.price * qty });
  document.addEventListener('shipping:change', () => updateWa());
  $('#qtyMinus').onclick = () => setQty(qty - 1);
  $('#qtyPlus').onclick = () => setQty(qty + 1);
  qtyInput.onchange = () => setQty(qtyInput.value);
  $('#addBtn').onclick = (e) => addToCart(p.id, qty, { from: e.currentTarget });

  // Selo de trocas: abre a política numa janela, sem sair do produto
  const returnsSeal = $('.pdp__perks a.seal');
  if (returnsSeal) returnsSeal.onclick = (e) => { e.preventDefault(); openReturnsPolicy(returnsSeal); };

  /* Compartilhar: quadro com WhatsApp, Instagram, Copiar link e Mais opções
     (no celular sobe de baixo, como o do Instagram; no computador abre no centro) */
  const shareUrl = new URL(`produto.html?id=${encodeURIComponent(p.id)}`, location.href).href;
  const shareText = `Olha esse ${p.name} na L&H Cosméticos:`;
  const canNativeShare = !!navigator.share;

  async function copyLink() {
    try { await navigator.clipboard.writeText(shareUrl); return true; } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = shareUrl; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, shareUrl.length);
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      return ok;
    }
  }
  /* Foto do produto para ir junto no menu do celular (aparece no topo do menu e chega para a amiga).
     É preparada antes do toque, porque o iPhone só abre o menu logo depois do clique. */
  let shareFile = null;
  async function prepareShareFile() {
    if (shareFile || !navigator.canShare) return;
    try {
      const blob = await (await fetch(IMG(p.images[0], 800))).blob();
      const bmp = await createImageBitmap(blob);
      const size = 1080, c = document.createElement('canvas');
      c.width = c.height = size;
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, size, size);
      const k = Math.min(size / bmp.width, size / bmp.height) * 0.9;
      g.drawImage(bmp, (size - bmp.width * k) / 2, (size - bmp.height * k) / 2, bmp.width * k, bmp.height * k);
      const jpg = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88));
      const file = new File([jpg], `${p.id}.jpg`, { type: 'image/jpeg' });
      if (navigator.canShare({ files: [file] })) shareFile = file;
    } catch (err) { shareFile = null; }
  }
  async function nativeShare() {
    try {
      if (shareFile) await navigator.share({ files: [shareFile], title: p.name, text: `${shareText} ${shareUrl}` });
      else await navigator.share({ title: p.name, text: shareText, url: shareUrl });
    } catch (err) { /* cancelou */ }
  }

  const SHARE_ICONS = {
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>',
  };
  const shareSheet = () => `
    <div class="share-sheet">
      <div class="share-sheet__product">
        <img src="${IMG(p.images[0], 200)}" alt="">
        <div><strong>${escapeHTML(p.name)}</strong><span>${BRL(p.price)}</span></div>
      </div>
      <div class="share-sheet__row">
        <button type="button" class="share-opt share-opt--wa" data-share="whatsapp"><span class="share-opt__ico">${ICONS.whatsapp}</span><span>WhatsApp</span></button>
        <button type="button" class="share-opt share-opt--ig" data-share="instagram"><span class="share-opt__ico">${ICONS.instagram}</span><span>Instagram</span></button>
        <button type="button" class="share-opt" data-share="copy"><span class="share-opt__ico">${SHARE_ICONS.link}</span><span>Copiar link</span></button>
        ${canNativeShare ? `<button type="button" class="share-opt" data-share="more"><span class="share-opt__ico">${ICONS.share}</span><span>Mais opções</span></button>` : ''}
      </div>
    </div>`;

  if (canNativeShare) {
    $('#shareBtn').addEventListener('pointerenter', prepareShareFile, { once: true });
    $('#shareBtn').addEventListener('touchstart', prepareShareFile, { once: true, passive: true });
  }
  $('#shareBtn').onclick = (e) => {
    if (canNativeShare) prepareShareFile();
    openModal({ title: 'Compartilhar', html: shareSheet(), origin: e.currentTarget });
    $$('#modal [data-share]').forEach((b) => {
      b.onclick = async () => {
        const kind = b.dataset.share;
        if (kind === 'whatsapp') {
          window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`, '_blank', 'noopener');
          closeModal();
        } else if (kind === 'more') {
          closeModal();
          nativeShare();
        } else if (kind === 'instagram') {
          // O site não abre o Direct sozinho: usa o menu do celular (onde o Instagram aparece) ou copia o link
          if (canNativeShare) { closeModal(); nativeShare(); return; }
          const ok = await copyLink();
          closeModal();
          toast(ok ? 'Link copiado! Cole no Direct da sua amiga no Instagram.' : 'Não foi possível copiar o link.', { type: ok ? 'success' : 'error' });
        } else if (kind === 'copy') {
          const ok = await copyLink();
          if (!ok) { closeModal(); toast('Não foi possível copiar o link.', { type: 'error' }); return; }
          swapContent(b.querySelector('.share-opt__ico'), CHECK_SVG.replace('width="16" height="16"', 'width="26" height="26"'));
          b.lastElementChild.textContent = 'Copiado!';
          setTimeout(closeModal, 900);
        }
      };
    });
  };

  /* Barra fixa (mobile) */
  $('#stickyBuy').innerHTML = `
    <div class="sticky-buy__info"><strong>${p.name}</strong><span>${BRL(p.price)}</span></div>
    <a class="btn btn--whatsapp" id="stickyWa" target="_blank" rel="noopener" aria-label="Comprar pelo WhatsApp">${ICONS.whatsapp}</a>
    <button class="btn" id="stickyAdd" ${canBuy ? '' : 'disabled'}>${soon ? 'Em breve' : 'Comprar'}</button>`;
  $('#stickyAdd').onclick = (e) => addToCart(p.id, qty, { from: e.currentTarget });
  updateWa();
  if (matchMedia('(max-width: 900px)').matches) {
    document.body.classList.add('has-sticky-buy');
    const buy = $('.pdp__buy');
    new IntersectionObserver(([e]) => {
      $('#stickyBuy').classList.toggle('is-visible', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(buy);
  }

  /* Galeria */
  const main = $('#galleryMain');
  const track = $('#galleryTrack');
  const slides = $$('.gallery__slide');
  const thumbs = $$('[data-thumb]');
  const dots = $$('.gallery__dots span');
  let current = 0;
  const go = (i) => {
    current = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === current));
    thumbs.forEach((t, k) => t.classList.toggle('is-active', k === current));
    dots.forEach((d, k) => d.classList.toggle('is-active', k === current));
  };
  thumbs.forEach((t) => t.addEventListener('click', () => go(Number(t.dataset.thumb))));

  // Zoom ao passar o mouse (desktop)
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine) {
    main.addEventListener('mousemove', (e) => {
      const r = main.getBoundingClientRect();
      const img = slides[current].querySelector('img');
      img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      main.classList.add('is-zooming');
    });
    main.addEventListener('mouseleave', () => main.classList.remove('is-zooming'));
  }

  // Swipe (mobile)
  let startX = null, moved = false;
  main.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; moved = false; }, { passive: true });
  main.addEventListener('touchmove', (e) => { if (startX !== null && Math.abs(e.touches[0].clientX - startX) > 10) moved = true; }, { passive: true });
  main.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1));
    startX = null;
  });
  main.addEventListener('click', () => { if (!moved) openLightbox(current); });

  /* Lightbox */
  const lb = $('#lightbox');
  const lbImg = $('#lbImg');
  $('#lbClose').innerHTML = ICONS.close;
  $('#lbPrev').innerHTML = ICONS.arrowL;
  $('#lbNext').innerHTML = ICONS.arrowR;
  let lbIndex = 0;
  const showLb = (i) => {
    lbIndex = (i + p.images.length) % p.images.length;
    lbImg.classList.remove('is-zoomed');
    lbImg.src = IMG(p.images[lbIndex], 1800);
    lbImg.alt = `${p.name} — foto ${lbIndex + 1}`;
    $('#lbCount').textContent = `${lbIndex + 1} / ${p.images.length}`;
  };
  function openLightbox(i) {
    showLb(i);
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }
  const closeLb = () => {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    go(lbIndex);
  };
  const single = p.images.length < 2;
  $('#lbPrev').hidden = $('#lbNext').hidden = single;
  $('#lbPrev').onclick = () => showLb(lbIndex - 1);
  $('#lbNext').onclick = () => showLb(lbIndex + 1);
  $('#lbClose').onclick = closeLb;
  lbImg.onclick = (e) => { e.stopPropagation(); lbImg.classList.toggle('is-zoomed'); };
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
    if (e.key === 'ArrowRight') showLb(lbIndex + 1);
  });
  let lbStart = null;
  lb.addEventListener('touchstart', (e) => (lbStart = e.touches[0].clientX), { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (lbStart === null) return;
    const dx = e.changedTouches[0].clientX - lbStart;
    if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1));
    lbStart = null;
  });
});
