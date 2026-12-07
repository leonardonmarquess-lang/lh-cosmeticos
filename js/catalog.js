/* Catálogo com filtros */
CATALOG_READY.then(() => {
  const PRICE_RANGES = [
    { id: 'ate-100', label: 'Até R$ 100', min: 0, max: 100 },
    { id: '100-200', label: 'R$ 100 a R$ 200', min: 100, max: 200 },
    { id: '200-400', label: 'R$ 200 a R$ 400', min: 200, max: 400 },
    { id: '400', label: 'Acima de R$ 400', min: 400, max: Infinity },
  ];

  const state = {
    categories: new Set(params.get('categoria') ? params.get('categoria').split(',') : []),
    brands: new Set(params.get('marca') ? params.get('marca').split(',') : []),
    price: params.get('preco') || '',
    sale: params.get('promocao') === '1',
    soon: params.get('embreve') === '1',
    sort: params.get('ordem') || 'relevancia',
    q: (params.get('busca') || '').trim(),
  };

  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const count = (fn) => PRODUCTS.filter(fn).length;

  // Monta os filtros
  $('#fCategory').innerHTML = ACTIVE_CATEGORIES.map(
    (c) => `<label class="check"><input type="checkbox" name="cat" value="${c.slug}"><i></i>${c.name}<em>${count((p) => p.category === c.slug)}</em></label>`
  ).join('');
  $('#fBrand').innerHTML = BRANDS.map(
    (b) => `<label class="check"><input type="checkbox" name="brand" value="${escapeHTML(b)}"><i></i>${b}<em>${count((p) => p.brand === b)}</em></label>`
  ).join('');
  $('#fPrice').innerHTML =
    `<label class="check"><input type="radio" name="price" value=""><i></i>Todos os preços</label>` +
    PRICE_RANGES.map((r) => `<label class="check"><input type="radio" name="price" value="${r.id}"><i></i>${r.label}</label>`).join('');
  $('#filterToggle').innerHTML = `${ICONS.filter} Filtrar`;
  $('#filterToggle').dataset.open = 'filters';
  $('#filtersClose').innerHTML = ICONS.close;
  $('#filtersClose').setAttribute('data-close', '');

  function syncInputs() {
    $$('input[name=cat]').forEach((i) => (i.checked = state.categories.has(i.value)));
    $$('input[name=brand]').forEach((i) => (i.checked = state.brands.has(i.value)));
    $$('input[name=price]').forEach((i) => (i.checked = i.value === state.price));
    $('#fSale').checked = state.sale;
    $('#sort').value = state.sort;
  }

  function filtered() {
    const range = PRICE_RANGES.find((r) => r.id === state.price);
    const q = norm(state.q);
    let list = PRODUCTS.filter((p) =>
      (!state.categories.size || state.categories.has(p.category)) &&
      (!state.brands.size || state.brands.has(p.brand)) &&
      (!range || (p.price >= range.min && p.price < range.max)) &&
      (!state.sale || p.oldPrice) &&
      (!state.soon || p.comingSoon) &&
      (!q || norm([p.name, p.brand, p.short, p.category, ...(p.notes ? Object.values(p.notes).flat() : [])].join(' ')).includes(q))
    );
    const sorters = {
      novidades: (a, b) => b.badges.includes('novo') - a.badges.includes('novo'),
      menor: (a, b) => a.price - b.price,
      maior: (a, b) => b.price - a.price,
      desconto: (a, b) => discountPct(b) - discountPct(a),
      nome: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
      relevancia: (a, b) => b.badges.includes('mais-vendido') - a.badges.includes('mais-vendido'),
    };
    // Produtos à venda primeiro; esgotados e "em breve" no fim
    const rank = (p) => (p.comingSoon ? 2 : p.stock <= 0 ? 1 : 0);
    return [...list].sort((a, b) => rank(a) - rank(b) || (sorters[state.sort] || sorters.relevancia)(a, b));
  }

  function updateURL() {
    const p = new URLSearchParams();
    if (state.categories.size) p.set('categoria', [...state.categories].join(','));
    if (state.brands.size) p.set('marca', [...state.brands].join(','));
    if (state.price) p.set('preco', state.price);
    if (state.sale) p.set('promocao', '1');
    if (state.soon) p.set('embreve', '1');
    if (state.sort !== 'relevancia') p.set('ordem', state.sort);
    if (state.q) p.set('busca', state.q);
    history.replaceState(null, '', `${location.pathname}${p.toString() ? '?' + p : ''}`);
  }

  function updateHeading() {
    const single = state.categories.size === 1 ? getCategory([...state.categories][0]) : null;
    if (state.q) {
      $('#catEyebrow').textContent = 'Busca';
      $('#catTitle').innerHTML = `“${escapeHTML(state.q)}”`;
      $('#catLead').textContent = 'Resultados encontrados para a sua busca.';
    } else if (single) {
      $('#catEyebrow').textContent = single.tagline;
      $('#catTitle').textContent = single.name;
      $('#catLead').textContent = {
        perfumes: 'Assinaturas olfativas para cada momento — do frescor diurno à sensualidade da noite.',
        'body-splash': "Fragrance mists Victoria's Secret originais: brumas perfumadas para renovar o frescor ao longo do dia.",
        skincare: 'Skincare coreano original — Medicube e Celimax — para hidratar, tratar e iluminar a pele.',
        kits: 'Body splash e creme da mesma fragrância: hidrata, perfuma e é o presente perfeito.',
        hidratantes: 'Texturas sensoriais que nutrem, perfumam e transformam o cuidado em ritual.',
        beleza: 'Maquiagem e tratamento com alta performance e acabamento sofisticado.',
      }[single.slug];
    } else if (state.soon) {
      $('#catEyebrow').textContent = 'Novidades em breve';
      $('#catTitle').innerHTML = 'Chegando na <em>L&amp;H</em>';
      $('#catLead').textContent = 'Produtos que chegam em breve. Abra o produto e peça para ser avisada no WhatsApp.';
    } else if (state.sale) {
      $('#catEyebrow').textContent = 'Condições especiais';
      $('#catTitle').innerHTML = 'Promoções';
      $('#catLead').textContent = 'Selecionados com preços exclusivos por tempo limitado.';
    } else {
      $('#catEyebrow').textContent = 'A loja';
      $('#catTitle').textContent = 'Todos os produtos';
      $('#catLead').textContent = 'Perfumaria e skincare originais e importados, selecionados com carinho para você.';
    }
    document.title = `${$('#catTitle').textContent} · L&H Cosméticos`;
  }

  /* ---------- "Sobre a categoria" + perguntas frequentes ---------- */
  const listPT = (arr) => (arr.length > 1 ? `${arr.slice(0, -1).join(', ')} e ${arr[arr.length - 1]}` : arr[0] || '');
  const commonFaq = () => [
    ['Os produtos são originais?', 'Sim. A L&H trabalha só com produtos originais e importados. Se tiver qualquer dúvida sobre um item, fale com a gente pelo WhatsApp antes de comprar.'],
    ['Vocês enviam para todo o Brasil?', 'Sim, enviamos por PAC ou SEDEX para todo o Brasil. O valor e o prazo do frete aparecem assim que você informa o CEP, na página do produto, na sacola ou na finalização da compra.'],
    ['Quais são as formas de pagamento?', STORE.installments > 1
      ? `Pix, à vista, ou cartão de crédito em até ${STORE.installments}x. O valor de cada parcela aparece na página do produto.`
      : 'No momento, o pagamento é via Pix, à vista. Ao enviar o pedido, você recebe pelo WhatsApp a chave Pix e o valor total, já com o frete.'],
    ['E se eu quiser trocar ou devolver?', 'Você tem 7 dias após o recebimento para desistir da compra, com o produto lacrado. Se ele chegar com defeito ou avaria, avise em até 7 dias que fazemos a troca ou o reembolso sem custo para você. <a href="entrega.html#trocas">Ver a política completa</a>.'],
  ];

  function renderAbout() {
    const box = $('#catAbout');
    const slug = state.categories.size === 1 && !state.q ? [...state.categories][0] : null;
    const info = slug && CATEGORY_ABOUT[slug];
    if (!info) { box.hidden = true; box.innerHTML = ''; return; }
    const inCat = ALL_PRODUCTS.filter((p) => p.category === slug && !p.hidden);
    const names = inCat.map((p) => p.name.replace(/^Body Splash Victoria's Secret /i, ''));
    const fill = (t) => t.replace('{produtos}', listPT(names)).replace('{marcas}', listPT([...new Set(inCat.map((p) => p.brand))]));
    const faq = [...(info.faq || []), ...commonFaq()];
    box.innerHTML = `
      <div class="container">
        <h2 class="reveal">${info.title}</h2>
        <div class="cat-about__cols">
          ${info.columns.map(([h, t], i) => `<div class="reveal" style="--d:${i * 0.08}s"><h3>${h}</h3><p>${escapeHTML(fill(t))}</p></div>`).join('')}
        </div>
        <h3 class="cat-about__faq-title reveal">Perguntas frequentes</h3>
        <div class="accordion cat-about__faq reveal">
          ${faq.map(([q, a], i) => `<details ${i === 0 ? 'open' : ''}><summary>${q} <i></i></summary><div class="accordion__content"><p>${a}</p></div></details>`).join('')}
        </div>
      </div>`;
    box.hidden = false;
    observeReveals(box);
  }

  function renderChips() {
    const chip = (label, key, value) =>
      `<button class="chip" data-chip="${key}" data-value="${escapeHTML(value)}">${escapeHTML(label)} ${ICONS.close}</button>`;
    const chips = [
      ...[...state.categories].map((c) => chip(getCategory(c)?.name || c, 'cat', c)),
      ...[...state.brands].map((b) => chip(b, 'brand', b)),
      state.price ? chip(PRICE_RANGES.find((r) => r.id === state.price)?.label || '', 'price', '') : '',
      state.sale ? chip('Promoções', 'sale', '') : '',
      state.soon ? chip('Em breve', 'soon', '') : '',
      state.q ? chip(`Busca: ${state.q}`, 'q', '') : '',
    ].join('');
    $('#chips').innerHTML = chips;
    $('#chips').style.display = chips ? '' : 'none';
  }

  function render() {
    const list = filtered();
    $('#resultCount').textContent = `${list.length} ${list.length === 1 ? 'produto' : 'produtos'}`;
    $('#grid').innerHTML = list.length
      ? list.map((p, i) => productCard(p, { delay: (i % 3) * 0.08 })).join('')
      : `<div class="empty" style="grid-column:1/-1">
           <h3>Nenhum produto encontrado</h3>
           <p>Tente ajustar os filtros ou explore todas as categorias.</p>
           <button class="btn btn--outline" id="emptyClear" style="margin-top:12px">Limpar filtros</button>
         </div>`;
    renderChips();
    updateHeading();
    renderAbout();
    updateURL();
    observeReveals($('#grid'));
  }

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'cat') t.checked ? state.categories.add(t.value) : state.categories.delete(t.value);
    else if (t.name === 'brand') t.checked ? state.brands.add(t.value) : state.brands.delete(t.value);
    else if (t.name === 'price') state.price = t.value;
    else if (t.id === 'fSale') state.sale = t.checked;
    else if (t.id === 'sort') state.sort = t.value;
    else return;
    render();
  });

  const clearAll = () => {
    state.categories.clear(); state.brands.clear(); state.price = ''; state.sale = false; state.soon = false; state.q = '';
    syncInputs(); render();
  };
  $('#clearFilters').addEventListener('click', clearAll);
  document.addEventListener('click', (e) => {
    if (e.target.closest('#emptyClear')) return clearAll();
    const c = e.target.closest('[data-chip]');
    if (!c) return;
    const { chip, value } = c.dataset;
    if (chip === 'cat') state.categories.delete(value);
    if (chip === 'brand') state.brands.delete(value);
    if (chip === 'price') state.price = '';
    if (chip === 'sale') state.sale = false;
    if (chip === 'soon') state.soon = false;
    if (chip === 'q') state.q = '';
    syncInputs(); render();
  });

  if (state.q) $('#q').value = state.q;
  syncInputs();
  render();
});
