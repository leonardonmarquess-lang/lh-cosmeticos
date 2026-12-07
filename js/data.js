/* =========================================================
   L&H Cosméticos — Dados da loja
   Edite este arquivo para trocar produtos, preços, fotos e
   informações de contato. Nenhuma outra alteração é necessária.
   ========================================================= */

const STORE = {
  name: 'L&H Cosméticos',
  // Número do WhatsApp com DDI + DDD, só dígitos (ex.: 5511999998888)
  whatsapp: '5514997063055',
  email: 'lhcosmeticosbs@gmail.com',
  phoneLabel: '(14) 99706-3055',
  address: 'Atendimento online · Envio para todo o Brasil',
  hours: 'Seg a Sex, 9h às 19h · Sáb, 9h às 14h',
  // Redes sociais: deixe vazio ('') para esconder o ícone
  instagram: '',
  tiktok: 'https://www.tiktok.com/@lh_cosmeticos',
  facebook: '',
  // Frete grátis a partir de um valor (0 = desativado)
  freeShippingFrom: 0,
  // Parcelas no cartão. 1 = somente Pix (o site esconde o parcelamento).
  // Quando aceitar cartão, troque para 12.
  installments: 1,
  // Juros ao mês no parcelamento (0 = sem juros). Ex.: 0.0299 para 2,99% a.m.
  interestRate: 0,
  // Desconto no Pix (0 = sem desconto; 0.05 = 5%)
  pixDiscount: 0,
};

/* ---------------------------------------------------------
   Frete (calculadora por CEP)
   Envio pelo Melhor Envio (PAC e SEDEX) a partir do CEP de origem.
   Origem e embalagem da cotação real ficam em supabase/functions/frete/index.ts
   (mantenha os dois iguais). Sem a cotação real, o site estima
   o valor por região de destino e pelo peso do pacote:
     valor = base (até 0,5 kg) + porKg × (peso − 0,5 kg)
   O peso considerado é o maior entre o peso real e o cúbico (A×L×C ÷ 6000).
   --------------------------------------------------------- */
const SHIPPING = {
  // true = consulta o Melhor Envio (função "frete" no Supabase) quando o SUPABASE
  // estiver configurado. A tabela abaixo vira plano B se a consulta falhar.
  live: true,
  // Valor somado a todo frete (ex.: 2 para cobrir a embalagem). 0 = nada.
  extraFee: 0,
  originCep: '17511325',
  handlingDays: 1, // dias para postar o pedido (somado ao prazo)
  // Embalagem pronta com 1 frasco. Para mais frascos, peso e altura multiplicam.
  package: { weightKg: 0.36, heightCm: 5, widthCm: 10, lengthCm: 20 },
  // Prefixo do CEP de destino (o mais específico vale):
  // [região, PAC base, PAC por kg, PAC prazo, SEDEX base, SEDEX por kg, SEDEX prazo]
  zones: {
    17: ['Região de Marília', 14.9, 2.5, '2 a 4', 17.9, 3.5, '1 a 2'],
    18: ['Oeste paulista', 14.9, 2.5, '2 a 4', 17.9, 3.5, '1 a 2'],
    19: ['Oeste paulista', 14.9, 2.5, '2 a 4', 17.9, 3.5, '1 a 2'],
    1: ['Interior de São Paulo', 16.9, 3, '3 a 5', 19.9, 4.5, '1 a 3'],
    0: ['Grande São Paulo', 17.9, 3, '3 a 5', 21.9, 5, '1 a 2'],
    2: ['Rio de Janeiro e Espírito Santo', 21.9, 5, '5 a 8', 33.9, 9, '2 a 4'],
    3: ['Minas Gerais', 20.9, 5, '4 a 7', 31.9, 8, '2 a 3'],
    4: ['Bahia e Sergipe', 28.9, 9, '7 a 11', 49.9, 16, '3 a 5'],
    5: ['Pernambuco, Alagoas, Paraíba e Rio Grande do Norte', 31.9, 10, '8 a 12', 54.9, 18, '3 a 6'],
    6: ['Norte, Ceará, Piauí e Maranhão', 36.9, 12, '9 a 14', 64.9, 22, '4 a 7'],
    7: ['Centro-Oeste, Tocantins e Rondônia', 24.9, 7, '5 a 9', 39.9, 12, '2 a 4'],
    8: ['Paraná e Santa Catarina', 20.9, 5, '4 a 7', 30.9, 8, '2 a 3'],
    9: ['Rio Grande do Sul', 23.9, 6, '5 a 8', 36.9, 10, '2 a 4'],
  },
};

/* ---------------------------------------------------------
   Imagens
   - Foto própria: 'img/produtos/nome-da-foto.jpg'
   - Ilustração automática (enquanto não há foto): { art: {...} }
   --------------------------------------------------------- */
const IMG = (src, w = 900) => {
  if (src && typeof src === 'object') return artSVG(src.art);
  if (src.startsWith('img/') || src.startsWith('http') || src.startsWith('data:')) return src;
  return `https://images.unsplash.com/photo-${src}?auto=format&fit=crop&w=${w}&q=80`;
};

/* Ilustração de frasco (body splash, creme ou kit) em SVG.
   color: cor do líquido · label: nome no rótulo · type: 'mist' | 'lotion' | 'kit' | 'oil' */
function artSVG({ color = '#c9a6e0', label = '', type = 'mist', bg }) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const words = esc(label).toUpperCase().split(' ');
  const half = Math.ceil(words.length / 2);
  const l1 = words.slice(0, half).join(' ');
  const l2 = words.slice(half).join(' ');
  const tint = bg || '#ffffff';
  const gold = `<linearGradient id="gd" x1="0" x2="1"><stop offset="0" stop-color="#a8743e"/><stop offset=".35" stop-color="#f3d9a4"/><stop offset=".6" stop-color="#d4a660"/><stop offset="1" stop-color="#9c6a36"/></linearGradient>`;
  const liquid = `<linearGradient id="lq" x1="0" x2="1"><stop offset="0" stop-color="${color}" stop-opacity=".95"/><stop offset=".45" stop-color="${color}" stop-opacity=".7"/><stop offset="1" stop-color="${color}" stop-opacity="1"/></linearGradient>`;
  const text = (x, y, size = 15) => `
    <text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${size}" letter-spacing="2" fill="#fff" opacity=".95">${l1}</text>
    ${l2 ? `<text x="${x}" y="${y + size + 6}" text-anchor="middle" font-family="Georgia, serif" font-size="${size}" letter-spacing="2" fill="#fff" opacity=".95">${l2}</text>` : ''}
    <text x="${x}" y="${y - size - 10}" text-anchor="middle" font-family="Arial, sans-serif" font-size="8" letter-spacing="3" fill="#fff" opacity=".75">L&amp;H</text>`;

  const mist = (x, s = 1) => `
    <g transform="translate(${x} 0) scale(${s})" transform-origin="0 470">
      <rect x="-14" y="92" width="28" height="18" rx="3" fill="url(#gd)"/>
      <rect x="-34" y="108" width="68" height="62" rx="5" fill="url(#gd)"/>
      <rect x="-30" y="114" width="6" height="50" rx="3" fill="#fff" opacity=".35"/>
      <rect x="-62" y="168" width="124" height="290" rx="22" fill="url(#lq)"/>
      <rect x="-62" y="168" width="124" height="290" rx="22" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>
      <rect x="-50" y="182" width="10" height="250" rx="5" fill="#fff" opacity=".28"/>
      <line x1="0" y1="170" x2="0" y2="440" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
      <rect x="-46" y="262" width="92" height="96" rx="3" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity=".6"/>
      ${text(0, 312)}
    </g>`;
  const lotion = (x, s = 1) => `
    <g transform="translate(${x} 0) scale(${s})" transform-origin="0 470">
      <path d="M-58 80 H58 L64 92 L54 398 H-54 L-64 92 Z" fill="${color}"/>
      <path d="M-58 80 H58 L64 92 L54 398 H-54 L-64 92 Z" fill="url(#sh)"/>
      <rect x="-60" y="74" width="120" height="12" rx="2" fill="${color}" style="filter:brightness(.9)"/>
      <rect x="-50" y="96" width="10" height="290" rx="5" fill="#fff" opacity=".3"/>
      <rect x="-56" y="396" width="112" height="64" rx="6" fill="url(#gd)"/>
      ${text(0, 236, 17)}
    </g>`;
  const oil = (x) => `
    <g transform="translate(${x} 0)">
      <rect x="-12" y="96" width="24" height="56" rx="10" fill="#2a211a"/>
      <rect x="-26" y="148" width="52" height="40" rx="4" fill="url(#gd)"/>
      <path d="M-70 200 Q-70 186 -56 186 H56 Q70 186 70 200 V444 Q70 458 56 458 H-56 Q-70 458 -70 444 Z" fill="url(#lq)"/>
      <rect x="-58" y="200" width="10" height="240" rx="5" fill="#fff" opacity=".3"/>
      <rect x="-50" y="276" width="100" height="96" rx="3" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity=".6"/>
      ${text(0, 326)}
    </g>`;

  let body;
  if (type === 'kit') body = lotion(150, 0.92) + mist(262, 0.86);
  else if (type === 'lotion') body = lotion(200);
  else if (type === 'oil') body = oil(200);
  else body = mist(200);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
    <defs>${gold}${liquid}
      <linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
      <radialGradient id="bg" cx=".5" cy=".55" r=".7"><stop offset="0" stop-color="${color}" stop-opacity=".22"/><stop offset="1" stop-color="${tint}" stop-opacity="0"/></radialGradient>
    </defs>
    ${tint === 'transparent' ? '' : `<rect width="400" height="500" fill="${tint}"/><rect width="400" height="500" fill="url(#bg)"/>`}
    <ellipse cx="200" cy="468" rx="150" ry="10" fill="#000" opacity="${tint === 'transparent' ? '.35' : '.08'}"/>
    ${body}
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
const art = (color, label, type = 'mist', bg) => ({ art: { color, label, type, bg } });

/* ---------------------------------------------------------
   Categorias — as que não têm produtos ficam ocultas no site
   --------------------------------------------------------- */
const CATEGORIES = [
  { slug: 'body-splash', name: 'Body Splash', tagline: 'Frescor perfumado o dia todo', image: 'img/produtos/splash-love-spell.webp' },
  { slug: 'skincare', name: 'Skincare', tagline: 'Cuidados coreanos com resultado', image: 'img/produtos/medicube-jelly-cream.png' },
  { slug: 'kits', name: 'Kits Splash + Creme', short: 'Kits', tagline: 'O par perfeito para presentear', image: art('#f2a7b8', 'Kit', 'kit') },
  { slug: 'hidratantes', name: 'Hidratantes', tagline: 'Pele nutrida e perfumada', image: art('#e9c48f', 'Creme', 'lotion') },
  { slug: 'perfumes', name: 'Perfumes', tagline: 'Assinaturas olfativas', image: art('#d39a4a', 'Parfum') },
  { slug: 'beleza', name: 'Beleza', tagline: 'Maquiagem e cuidados', image: art('#e7a4a0', 'Beauty', 'oil') },
];

/* ---------------------------------------------------------
   Texto "Sobre…" no fim da página de cada categoria
   {produtos} = nomes dos produtos da categoria · {marcas} = marcas
   As perguntas comuns (originais, envio, pagamento, trocas) entram
   automaticamente depois das perguntas da categoria.
   --------------------------------------------------------- */
const CATEGORY_ABOUT = {
  'body-splash': {
    title: 'Sobre os body splashes da <em>L&amp;H</em>',
    columns: [
      ["Victoria's Secret originais", 'Os body splashes da Victoria’s Secret, chamados de Fragrance Mist, são brumas perfumadas de 250 ml para usar no corpo a qualquer hora do dia. Na L&H você encontra {produtos}.'],
      ['Como usar', 'Borrife a cerca de 20 cm da pele, de preferência logo após o banho, e reaplique sempre que quiser renovar o perfume. Para o cheiro durar mais, aplique sobre a pele hidratada.'],
    ],
    faq: [
      ['Qual a diferença entre body splash e perfume?', 'O body splash tem menor concentração de fragrância, por isso é mais leve e refrescante e pode ser reaplicado várias vezes ao dia. O perfume é mais concentrado e dura mais com poucas borrifadas.'],
      ['Quanto tempo o cheiro dura na pele?', 'Em média de 2 a 4 horas, dependendo da pele e do clima. Aplicar sobre a pele hidratada ajuda a fixar por mais tempo.'],
    ],
  },
  skincare: {
    title: 'Sobre o skincare coreano da <em>L&amp;H</em>',
    columns: [
      ['Cosméticos coreanos', 'O skincare coreano ficou famoso pelas rotinas em etapas e por ativos que cuidam da pele com delicadeza. Na L&H você encontra marcas como {marcas}, com pads, séruns, boosters e hidratantes originais.'],
      ['Um ativo para cada objetivo', 'PDRN e colágeno, como no Peptide Serum e no Collagen Jelly Cream da Medicube, focam em hidratação, firmeza e viço. O retinal do Celimax Retinal Shot atua em firmeza e linhas finas. Os pads com AHA e BHA, como o Zero Pore Pad, ajudam na textura e na oleosidade.'],
      ['Monte sua rotina', 'Uma rotina simples tem limpeza, tratamento e hidratação, com protetor solar durante o dia. Ativos como retinal e ácidos costumam ficar para a noite. Comece com um produto novo de cada vez e, se a pele for sensível, teste antes numa área pequena.'],
    ],
    faq: [
      ['Qual a ordem de aplicação?', 'Do mais leve para o mais denso: pad ou tônico, depois sérum ou booster e, por último, o hidratante. De manhã, finalize sempre com protetor solar.'],
      ['Posso usar retinal e ácidos juntos?', 'O ideal é alternar: use o retinal em uma noite e os pads com AHA e BHA em outra, sempre com protetor solar durante o dia. Se tiver pele sensível ou alguma dúvida, consulte um dermatologista.'],
    ],
  },
};

/* ---------------------------------------------------------
   Produtos
   id, name, brand, category, volume, price, oldPrice (opcional = promoção),
   stock, badges ('novo' | 'mais-vendido'), images[], short, description,
   notes { top, heart, base }, specs { rótulo: valor }, howTo,
   comingSoon: true → aparece como "Em breve" (sem compra, com aviso pelo WhatsApp)
   exemplo: true  → produto de demonstração (substituir pelos reais)
   --------------------------------------------------------- */
const PRODUCTS = [
  {
    id: 'splash-love-spell',
    name: "Body Splash Victoria's Secret Love Spell",
    brand: "Victoria's Secret",
    category: 'body-splash',
    volume: 'Fragrance Mist · 250 ml',
    price: 129.9,
    stock: 10,
    badges: ['mais-vendido'],
    images: ['img/produtos/splash-love-spell.webp'],
    short: 'O clássico da Victoria’s Secret: flor de cerejeira e pêssego em uma bruma floral frutada irresistível.',
    description:
      'Love Spell é uma das fragrâncias mais amadas da Victoria’s Secret. A combinação de flor de cerejeira e pêssego suculento deixa a pele perfumada de um jeito doce, feminino e envolvente. Ideal para usar após o banho e reaplicar ao longo do dia. Produto original e importado.',
    notes: { top: ['Pêssego'], heart: ['Flor de cerejeira'], base: ['Notas frutadas suaves'] },
    specs: { Marca: "Victoria's Secret", Fragrância: 'Love Spell', Tipo: 'Fragrance Mist (body splash)', Volume: '250 ml', 'Família olfativa': 'Floral frutada', Procedência: 'Importado · original' },
    howTo: 'Borrife sobre o corpo a cerca de 20 cm da pele, de preferência após o banho. Reaplique quando quiser renovar o perfume.',
  },
  {
    id: 'splash-love-spell-shimmer',
    name: "Body Splash Victoria's Secret Love Spell Shimmer",
    brand: "Victoria's Secret",
    category: 'body-splash',
    volume: 'Shimmer Fragrance Mist · 250 ml',
    price: 129.9,
    stock: 10,
    badges: ['novo'],
    images: ['img/produtos/splash-love-spell-shimmer.webp'],
    short: 'A fragrância Love Spell com partículas de brilho que deixam a pele perfumada e iluminada.',
    description:
      'A versão Shimmer do icônico Love Spell: a mesma combinação de flor de cerejeira e pêssego, agora com um brilho delicado que ilumina a pele. Perfeito para noites, festas e dias de sol. Produto original e importado.',
    notes: { top: ['Pêssego'], heart: ['Flor de cerejeira'], base: ['Notas frutadas suaves'] },
    specs: { Marca: "Victoria's Secret", Fragrância: 'Love Spell Shimmer', Tipo: 'Shimmer Fragrance Mist (com brilho)', Volume: '250 ml', 'Família olfativa': 'Floral frutada', Procedência: 'Importado · original' },
    howTo: 'Agite antes de usar. Borrife sobre o corpo a cerca de 20 cm da pele. Evite roupas muito claras logo após a aplicação.',
  },
  {
    id: 'splash-bare-vanilla',
    name: "Body Splash Victoria's Secret Bare Vanilla",
    brand: "Victoria's Secret",
    category: 'body-splash',
    volume: 'Fragrance Mist · 250 ml',
    price: 129.9,
    stock: 10,
    badges: ['mais-vendido'],
    images: ['img/produtos/splash-bare-vanilla.webp'],
    short: 'Baunilha cremosa e cashmere macio: um perfume aconchegante e sofisticado para todos os dias.',
    description:
      'Bare Vanilla traz a delicadeza da baunilha batida com o toque macio do cashmere. Uma fragrância quentinha, elegante e fácil de usar, que combina com qualquer momento do dia. Produto original e importado.',
    notes: { top: ['Baunilha batida'], heart: ['Cashmere'], base: ['Almíscar suave'] },
    specs: { Marca: "Victoria's Secret", Fragrância: 'Bare Vanilla', Tipo: 'Fragrance Mist (body splash)', Volume: '250 ml', 'Família olfativa': 'Gourmand', Procedência: 'Importado · original' },
    howTo: 'Borrife sobre o corpo a cerca de 20 cm da pele, de preferência após o banho. Reaplique quando quiser renovar o perfume.',
  },
  {
    id: 'splash-pure-seduction',
    name: "Body Splash Victoria's Secret Pure Seduction",
    brand: "Victoria's Secret",
    category: 'body-splash',
    volume: 'Fragrance Mist · 250 ml',
    price: 129.9,
    stock: 10,
    badges: [],
    images: ['img/produtos/splash-pure-seduction.webp'],
    short: 'Ameixa vermelha e frésia em uma fragrância frutada, marcante e sedutora.',
    description:
      'Pure Seduction combina a suculência da ameixa vermelha com a frésia, criando um perfume frutado, intenso e feminino. Uma escolha certeira para quem gosta de fragrâncias que chamam atenção. Produto original e importado.',
    notes: { top: ['Ameixa vermelha'], heart: ['Frésia'], base: ['Notas frutadas doces'] },
    specs: { Marca: "Victoria's Secret", Fragrância: 'Pure Seduction', Tipo: 'Fragrance Mist (body splash)', Volume: '250 ml', 'Família olfativa': 'Frutada floral', Procedência: 'Importado · original' },
    howTo: 'Borrife sobre o corpo a cerca de 20 cm da pele, de preferência após o banho. Reaplique quando quiser renovar o perfume.',
  },

  /* ---------- Skincare ---------- */
  {
    id: 'medicube-pdrn-toner-pad',
    name: 'Medicube PDRN Pink Collagen Toner Pad',
    brand: 'Medicube',
    category: 'skincare',
    volume: '120 ml · 70 discos',
    price: 134.9,
    stock: 10,
    comingSoon: true,
    badges: ['novo'],
    images: ['img/produtos/medicube-toner-pad.png'],
    short: 'Discos tonificantes com PDRN e colágeno para uma pele hidratada, uniforme e com brilho saudável.',
    description:
      'Os toner pads PDRN Pink Collagen da Medicube são discos embebidos em gel tonificante com PDRN de salmão (99%) e colágeno. Preparam a pele para o restante da rotina, ajudam a hidratar, suavizar a textura e deixar o rosto com aspecto mais viçoso. Práticos para o dia a dia. Produto original e importado da Coreia do Sul.',
    specs: { Marca: 'Medicube', Tipo: 'Toner pad (discos tonificantes)', Conteúdo: '120 ml · 70 discos', Destaques: 'PDRN de salmão 99%, colágeno', 'Tipo de pele': 'Todos os tipos', Procedência: 'Importado · Coreia do Sul' },
    howTo: 'Após a limpeza, passe um disco suavemente no rosto, no sentido do crescimento do pelo. Se quiser, deixe o disco por alguns minutos nas áreas mais secas, como uma máscara. Em seguida, aplique sérum e hidratante.',
  },
  {
    id: 'celimax-retinal-shot',
    name: 'Celimax Retinal Shot Tightening Booster',
    brand: 'Celimax',
    category: 'skincare',
    volume: '15 ml',
    price: 119.9,
    stock: 10,
    comingSoon: true,
    badges: ['novo'],
    images: ['img/produtos/celimax-retinal-shot.png'],
    short: 'Booster com retinal para firmeza, linhas finas e textura mais lisa, em formato de bisnaga com bico aplicador.',
    description:
      'O Retinal Shot Tightening Booster da Celimax concentra retinal, um derivado da vitamina A de ação eficiente, para ajudar a melhorar a firmeza, suavizar linhas finas e refinar a textura da pele. A embalagem com bico aplicador facilita a dosagem. Produto original e importado da Coreia do Sul.',
    specs: { Marca: 'Celimax', Tipo: 'Booster / sérum', Conteúdo: '15 ml', Destaques: 'Retinal (derivado da vitamina A)', Uso: 'Noturno', Procedência: 'Importado · Coreia do Sul' },
    howTo: 'Use à noite, sobre a pele limpa e seca: aplique uma pequena quantidade e espalhe pelo rosto, evitando a área dos olhos e lábios. Comece com 2 a 3 vezes por semana. Durante o dia, use protetor solar. Não recomendado para gestantes e lactantes.',
  },
  {
    id: 'medicube-collagen-jelly-cream',
    name: 'Medicube Collagen Jelly Cream',
    brand: 'Medicube',
    category: 'skincare',
    volume: '50 ml',
    price: 129.9,
    stock: 10,
    comingSoon: true,
    badges: ['novo'],
    images: ['img/produtos/medicube-jelly-cream.png'],
    short: 'Hidratante em gel com três tipos de colágeno: textura leve, efeito glow e pele macia o dia todo.',
    description:
      'O Collagen Jelly Cream da Medicube tem textura de gelatina que derrete na pele. A fórmula com colágeno, colágeno solúvel e colágeno hidrolisado hidrata profundamente, ajuda a manter a elasticidade e deixa o rosto com acabamento luminoso, sem pesar. Produto original e importado da Coreia do Sul.',
    specs: { Marca: 'Medicube', Tipo: 'Creme hidratante em gel', Conteúdo: '50 ml', Destaques: 'Colágeno, colágeno solúvel e hidrolisado', 'Tipo de pele': 'Todos os tipos', Procedência: 'Importado · Coreia do Sul' },
    howTo: 'Como última etapa da rotina, de manhã e à noite, aplique uma camada fina no rosto e no pescoço com movimentos suaves até absorver.',
  },
  {
    id: 'medicube-zero-pore-pad',
    name: 'Medicube Zero Pore Pad',
    brand: 'Medicube',
    category: 'skincare',
    volume: '155 g · 70 discos',
    price: 149.9,
    stock: 10,
    comingSoon: true,
    badges: ['mais-vendido'],
    images: ['img/produtos/medicube-zero-pore-pad.png'],
    short: 'Discos esfoliantes com AHA e BHA que limpam os poros, controlam a oleosidade e uniformizam a textura.',
    description:
      'Os Zero Pore Pads da Medicube combinam AHA e BHA para uma esfoliação suave, ajudando a desobstruir os poros e controlar a oleosidade. Pantenol, alantoína e hialuronato de sódio acalmam e hidratam. Cada disco tem dois lados: um texturizado, para esfoliar, e um liso, para acalmar. Produto original e importado da Coreia do Sul.',
    specs: { Marca: 'Medicube', Tipo: 'Pad esfoliante', Conteúdo: '155 g · 70 discos', Ativos: 'AHA, BHA, pantenol, alantoína, hialuronato de sódio', 'Tipo de pele': 'Oleosa, mista e com poros dilatados', Procedência: 'Importado · Coreia do Sul' },
    howTo: 'Após a limpeza, passe o lado texturizado no rosto, insistindo na zona T, e finalize com o lado liso. Comece usando 3 vezes por semana. Use protetor solar durante o dia.',
  },
  {
    id: 'medicube-pdrn-peptide-serum',
    name: 'Medicube PDRN Pink Peptide Serum',
    brand: 'Medicube',
    category: 'skincare',
    volume: '30 ml',
    price: 159.9,
    stock: 10,
    comingSoon: true,
    badges: ['novo'],
    images: ['img/produtos/medicube-peptide-serum.png'],
    short: 'Sérum com PDRN 1% e cinco tipos de peptídeos para firmeza, elasticidade e pele com aspecto renovado.',
    description:
      'O PDRN Pink Peptide Serum da Medicube reúne PDRN (sodium DNA) a 1% e um complexo de 5 tipos de peptídeos. A textura leve absorve rápido e ajuda a deixar a pele mais firme, elástica e com aparência descansada. Produto original e importado da Coreia do Sul.',
    specs: { Marca: 'Medicube', Tipo: 'Sérum facial', Conteúdo: '30 ml', Destaques: 'PDRN (sodium DNA) 1%, complexo de 5 peptídeos', 'Tipo de pele': 'Todos os tipos', Procedência: 'Importado · Coreia do Sul' },
    howTo: 'Após o tônico, aplique 2 a 3 gotas no rosto e espalhe com leves batidinhas até absorver. Finalize com hidratante. Pode ser usado de manhã e à noite.',
  },
];

/* ---------------------------------------------------------
   Painel de estoque (admin.html)
   Estoque, preço, preço "de" e visibilidade são controlados pelo
   painel e guardados no Supabase. Os valores acima (stock, price…)
   valem só até o produto ser salvo pela primeira vez no painel.
   Sem url/anonKey o painel funciona em modo demonstração
   (as alterações valem só no navegador onde foram feitas).
   --------------------------------------------------------- */
const SUPABASE = {
  url: '', // ex.: 'https://abcdefgh.supabase.co'
  anonKey: '', // chave pública "anon" (Project Settings → API)
};

/* ---------- Helpers ---------- */
const ALL_PRODUCTS = PRODUCTS.slice(); // inclui os ocultos (usado pelo painel)
let BRANDS, ACTIVE_CATEGORIES, HAS_PROMOS, HAS_COMING_SOON;
/* Pode ser comprado agora? (não está esgotado nem "em breve") */
const isBuyable = (p) => !p.comingSoon && p.stock > 0;
const getProduct = (id) => PRODUCTS.find((p) => p.id === id);
const getCategory = (slug) => CATEGORIES.find((c) => c.slug === slug);
function refreshCatalog() {
  PRODUCTS.splice(0, PRODUCTS.length, ...ALL_PRODUCTS.filter((p) => !p.hidden));
  BRANDS = [...new Set(PRODUCTS.map((p) => p.brand))].sort();
  ACTIVE_CATEGORIES = CATEGORIES.filter((c) => PRODUCTS.some((p) => p.category === c.slug));
  HAS_PROMOS = PRODUCTS.some((p) => p.oldPrice && !p.comingSoon);
  HAS_COMING_SOON = PRODUCTS.some((p) => p.comingSoon);
}

/* Aplica os dados do painel: [{ id, stock, price, old_price, hidden }] */
function applyStockRows(rows) {
  (rows || []).forEach((r) => {
    const p = ALL_PRODUCTS.find((x) => x.id === r.id);
    if (!p) return;
    if (r.stock !== null && r.stock !== undefined) p.stock = Number(r.stock);
    if (r.price) p.price = Number(r.price);
    if ('old_price' in r) p.oldPrice = r.old_price && Number(r.old_price) > p.price ? Number(r.old_price) : undefined;
    p.hidden = !!r.hidden;
    if ('coming_soon' in r && r.coming_soon !== null) p.comingSoon = !!r.coming_soon;
  });
  refreshCatalog();
}

const StockSource = {
  cacheKey: 'lh_stock_cache',
  demoKey: 'lh_stock_demo',
  get configured() { return !!(SUPABASE.url && SUPABASE.anonKey); },
  async fetchRows() {
    if (!this.configured) {
      try { return JSON.parse(localStorage.getItem(this.demoKey)) || []; } catch { return []; }
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2500);
    try {
      const r = await fetch(`${SUPABASE.url}/rest/v1/products?select=*`, {
        headers: { apikey: SUPABASE.anonKey, Authorization: `Bearer ${SUPABASE.anonKey}` },
        signal: ctrl.signal,
        cache: 'no-store',
      });
      if (!r.ok) throw new Error(r.status);
      const rows = await r.json();
      localStorage.setItem(this.cacheKey, JSON.stringify(rows));
      return rows;
    } finally { clearTimeout(t); }
  },
};

// 1) Aplica a última versão conhecida na hora (sem atraso no cabeçalho)
try { applyStockRows(JSON.parse(localStorage.getItem(StockSource.configured ? StockSource.cacheKey : StockSource.demoKey))); } catch { refreshCatalog(); }
if (!BRANDS) refreshCatalog();
// 2) As páginas esperam a versão atualizada (ou seguem com a anterior se falhar)
const CATALOG_READY = StockSource.fetchRows().then(applyStockRows).catch(() => {});

/* Valor da parcela (com ou sem juros, conforme STORE.interestRate) */
function installmentValue(price) {
  const n = STORE.installments;
  const i = STORE.interestRate;
  return i > 0 ? (price * i) / (1 - Math.pow(1 + i, -n)) : price / n;
}
