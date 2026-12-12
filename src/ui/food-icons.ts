// Mutfak ikonları: malzemeler, içecekler, cihazlar ve müşteri yüzleri.
// Ana ikon setiyle aynı çizgi: düz renk, kahverengi kontur, yumuşak parlama. Tümü kodla çizilir.
import { ICONS } from './icons.ts';

const O = '#3b2a20';
const SW = 2.6;
const svg = (body: string, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const shine = (x: number, y: number, w: number, h: number) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="#fff" opacity=".45"/>`;

// ---- parametrik şekiller ----
const cube = (c: string, holes = false) => svg(`
  <path d="M9 17 L26 10 L40 16 L40 32 L23 40 L9 33 Z" fill="${c}" stroke="${O}" stroke-width="${SW}"/>
  <path d="M23 23 L40 16 L40 32 L23 40 Z" fill="${O}" opacity=".16"/><path d="M9 17 L23 23 V40 L9 33 Z" fill="${O}" opacity=".07"/>
  <path d="M9 17 L23 23 L40 16 M23 23 V40" stroke="${O}" stroke-width="2" fill="none" opacity=".55"/>
  ${holes ? `<circle cx="16" cy="27" r="2.4" fill="${O}" opacity=".25"/><circle cx="31" cy="27" r="2" fill="${O}" opacity=".25"/><circle cx="27" cy="16.500" r="1.8" fill="${O}" opacity=".25"/>` : ''}
  ${shine(13, 15.5, 9, 2.6)}`);
const disc = (c: string, inner: string) => svg(`
  <circle cx="24" cy="24" r="16" fill="${c}" stroke="${O}" stroke-width="${SW}"/>${inner}${shine(13, 13, 8, 3)}`);
const leaf = (c: string, c2: string) => svg(`
  <path d="M6 30 Q8 10 26 8 Q42 8 42 22 Q40 38 22 40 Q10 40 6 30 Z" fill="${c}" stroke="${O}" stroke-width="${SW}"/>
  <path d="M12 31 Q22 22 36 15 M20 26 q0 -7 4 -11 M27 22 q6 1 9 5" stroke="${c2}" stroke-width="2.2" fill="none"/>`);
const bottle = (c: string, cap: string) => svg(`
  <rect x="19" y="4" width="10" height="8" rx="2" fill="${cap}" stroke="${O}" stroke-width="${SW}"/>
  <path d="M17 12 H31 Q36 20 36 26 V40 Q36 44 32 44 H16 Q12 44 12 40 V26 Q12 20 17 12 Z" fill="${c}" stroke="${O}" stroke-width="${SW}"/>
  <rect x="15" y="26" width="18" height="10" rx="2" fill="#fff6e8" opacity=".85"/>${shine(15, 17, 3, 7)}`);
const shaker = (c: string, cap: string) => svg(`
  <path d="M14 18 H34 L36 42 Q36 44 34 44 H14 Q12 44 12 42 Z" fill="${c}" stroke="${O}" stroke-width="${SW}"/>
  <path d="M13 18 Q13 6 24 6 Q35 6 35 18 Z" fill="${cap}" stroke="${O}" stroke-width="${SW}"/>
  <circle cx="20" cy="12" r="1.4" fill="${O}"/><circle cx="24" cy="10" r="1.4" fill="${O}"/><circle cx="28" cy="12" r="1.4" fill="${O}"/>${shine(16, 23, 3, 12)}`);
const glass = (c: string, foam = false) => svg(`
  <path d="M13 8 H35 L32 42 Q32 44 30 44 H18 Q16 44 16 42 Z" fill="#eef6f8" stroke="${O}" stroke-width="${SW}"/>
  <path d="M14.500 16 H33.500 L31.500 41 H16.500 Z" fill="${c}"/>
  ${foam ? `<path d="M14.200 16 q3 -4 6.500 0 q3 -4 6.500 0 q3 -4 6.500 0 l-.3 3 H14.500 Z" fill="#fff"/>` : ''}${shine(18, 19, 3, 14)}`);
const drop = (c: string) => svg(`
  <path d="M24 5 Q38 22 38 30 A14 14 0 0 1 10 30 Q10 22 24 5 Z" fill="${c}" stroke="${O}" stroke-width="${SW}"/>${shine(17, 24, 3.4, 9)}`);
const nuts = (c: string, c2: string) => svg(`
  ${[[14, 18, -20], [30, 14, 25], [23, 27, 0], [35, 29, -30], [13, 33, 20], [26, 38, -10]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="6.500" ry="4.300" transform="rotate(${r} ${x} ${y})" fill="${c}" stroke="${O}" stroke-width="2.200"/><path d="M${x - 3} ${y} h6" transform="rotate(${r} ${x} ${y})" stroke="${c2}" stroke-width="1.600"/>`).join('')}`);
const scoop = (c: string, c2: string) => svg(`
  <path d="M8 30 A16 16 0 0 1 40 30 Q40 36 34 35 Q30 40 24 36 Q18 40 14 35 Q8 36 8 30 Z" fill="${c}" stroke="${O}" stroke-width="${SW}"/>
  <path d="M16 24 q4 -6 10 -5" stroke="${c2}" stroke-width="2.400" fill="none"/>${shine(15, 19, 7, 3)}`);
const strips = (c: string, c2: string) => svg(`
  ${[[10, 0], [19, 4], [28, -2]].map(([y, dx]) => `<path d="M${6 + dx} ${y} q8 -5 16 0 t16 0 v8 q-8 5 -16 0 t-16 0 Z" fill="${c}" stroke="${O}" stroke-width="2.300"/><path d="M${10 + dx} ${y + 4} q6 -3 12 0 t12 0" stroke="${c2}" stroke-width="1.800" fill="none"/>`).join('')}`);
const capsule = (c: string, c2: string, bumps = false) => svg(`
  <rect x="5" y="15" width="38" height="18" rx="9" fill="${c}" stroke="${O}" stroke-width="${SW}" transform="rotate(-18 24 24)"/>
  ${bumps ? [[14, 27], [20, 22], [27, 25], [33, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.600" fill="${c2}"/>`).join('') : `<path d="M12 27 L36 19" stroke="${c2}" stroke-width="2.200" opacity=".7"/>`}`);
const ring = (c: string, c2: string) => svg(`
  <circle cx="24" cy="24" r="16" fill="${c}" stroke="${O}" stroke-width="${SW}"/><circle cx="24" cy="24" r="10.500" fill="none" stroke="${c2}" stroke-width="2.600"/>
  <circle cx="24" cy="24" r="5" fill="none" stroke="${c2}" stroke-width="2.200"/>`);

/** Malzeme, temel ve içecek ikonları (kimlik → SVG) */
const FOOD: Record<string, string> = {
  // temeller
  simit: ICONS.simit, misir: ICONS.misir, midyeDolma: ICONS.midye, lahmacun: ICONS.lahmacun, kunefe: ICONS.kunefe, baklava: ICONS.baklava, waffle: ICONS.waffle,
  tost: svg(`
    <rect x="7" y="10" width="34" height="28" rx="5" fill="#e2a85c" stroke="${O}" stroke-width="${SW}"/>
    <path d="M12 17 L36 31 M12 24 L30 34 M18 14 L36 24" stroke="#b97a2e" stroke-width="2.400"/>${shine(11, 13, 9, 2.6)}`),
  midyeTava: svg(`
    <path d="M24 3 V45" stroke="#b08a5a" stroke-width="3"/>
    ${[[24, 12], [24, 24], [24, 36]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="#e0a441" stroke="${O}" stroke-width="2.400"/><path d="M${x - 6} ${y - 1} q6 -4 12 0" stroke="#f7d27a" stroke-width="2" fill="none"/>`).join('')}`),
  ekmek: svg(`
    <path d="M5 30 Q4 14 24 12 Q44 14 43 30 Q43 38 24 38 Q5 38 5 30 Z" fill="#e2a85c" stroke="${O}" stroke-width="${SW}"/>
    <path d="M14 19 l4 8 M23 17 l3 9 M32 19 l2 8" stroke="#b97a2e" stroke-width="2.600"/>${shine(10, 31, 12, 3)}`),
  lavas: svg(`
    <ellipse cx="24" cy="25" rx="20" ry="15" fill="#f3dfb4" stroke="${O}" stroke-width="${SW}"/>
    ${[[15, 20], [27, 17], [33, 27], [20, 31], [25, 25]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.800" ry="1.900" fill="#c99a55" opacity=".8"/>`).join('')}`),
  patates: svg(`
    <ellipse cx="24" cy="26" rx="19" ry="13" fill="#9c6b3c" stroke="${O}" stroke-width="${SW}"/>
    <path d="M10 24 Q24 12 38 24 Q24 30 10 24 Z" fill="#fff3c4" stroke="${O}" stroke-width="2"/>
    <path d="M24 5 q-3 -3 0 -5 M31 7 q-3 -3 0 -5" stroke="#cfcfcf" stroke-width="2" fill="none" transform="translate(-4 6)"/>`),
  kase: svg(`
    <path d="M5 20 H43 Q43 40 24 41 Q5 40 5 20 Z" fill="#fff6e8" stroke="${O}" stroke-width="${SW}"/>
    <ellipse cx="24" cy="20" rx="19" ry="5" fill="#e8f1ff" stroke="${O}" stroke-width="${SW}"/>
    <path d="M10 28 q14 6 28 0" stroke="#4d95cf" stroke-width="2.400" fill="none"/>`),
  kulah: svg(`
    <path d="M12 12 H36 L24 46 Z" fill="#e2a85c" stroke="${O}" stroke-width="${SW}"/>
    <path d="M16 17 l12 14 M24 13 l8 9 M32 17 l-12 14 M24 13 l-8 9" stroke="#b97a2e" stroke-width="1.700"/>
    <ellipse cx="24" cy="12" rx="12" ry="3.500" fill="#f3c98a" stroke="${O}" stroke-width="2.200"/>`),
  // malzemeler
  peynir: cube('#fffaf0'), kasar: cube('#f7c331', true), tereyag: cube('#ffe59a'),
  domates: disc('#e84a3b', `<circle cx="24" cy="24" r="9" fill="#f47263"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="24" cy="17.500" rx="2" ry="3.200" transform="rotate(${a} 24 24)" fill="#ffd9a8"/>`).join('')}`),
  sucuk: disc('#8e2b1f', `${[[18, 19], [28, 18], [23, 26], [31, 28], [16, 29]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.200" fill="#f3d9c9"/>`).join('')}`),
  sogan: ring('#f3e3f7', '#a05fb8'),
  marul: leaf('#6fbf4b', '#3f8f3a'), lahana: leaf('#b06fc0', '#7a3b8c'),
  sos: bottle('#e23b2a', '#2f7a4f'), tarator: bottle('#f3ead2', '#c9a23a'), serbet: drop('#f2a516'), cikolata: drop('#6b3f24'),
  tuz: shaker('#f4f4f4', '#b9c2ca'), baharat: shaker('#e8662b', '#7a3b1d'),
  limon: svg(`
    <path d="M6 14 A20 20 0 0 0 42 14 Z" fill="#f7dc2f" stroke="${O}" stroke-width="${SW}"/>
    <path d="M10 15.500 A16 16 0 0 0 38 15.500 Z" fill="#fff6b0"/>
    <path d="M24 15 V31 M24 15 L14 27 M24 15 L34 27" stroke="#e0c020" stroke-width="2"/>`),
  sosis: capsule('#f08a7a', '#c0564a'), tursuT: capsule('#5d9a3a', '#3f6f24', true), biber: capsule('#e23b2a', '#f7b0a0'),
  misirT: nuts('#f7c331', '#e0a41c'), fistik: nuts('#8fce6a', '#4f8f3a'),
  kaymak: scoop('#fffaf0', '#e8dcc0'), sade: scoop('#fff3d6', '#e8d9a8'), cikoD: scoop('#7b4a2a', '#5a3320'), visne: scoop('#d4486a', '#a02a4a'),
  cilek: svg(`
    <path d="M24 44 Q6 30 9 16 Q14 8 24 12 Q34 8 39 16 Q42 30 24 44 Z" fill="#e84a3b" stroke="${O}" stroke-width="${SW}"/>
    <path d="M15 11 Q24 2 33 11 Q24 15 15 11 Z" fill="#5ea14a" stroke="${O}" stroke-width="2.200"/>
    ${[[17, 22], [24, 20], [31, 22], [20, 29], [28, 29], [24, 36]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.300" ry="1.900" fill="#ffe08a"/>`).join('')}`),
  muz: svg(`
    <path d="M8 12 Q10 36 34 40 Q42 40 42 34 Q22 32 16 10 Q11 7 8 12 Z" fill="#f7dc2f" stroke="${O}" stroke-width="${SW}"/>
    <path d="M13 14 Q17 32 37 37" stroke="#e0b820" stroke-width="2" fill="none"/>`),
  et: strips('#a5562a', '#6b3317'), kokorecEt: strips('#b8683a', '#e8a05c'),
  balikIz: svg(`
    <path d="M5 24 Q14 10 30 14 L43 8 L40 24 L43 40 L30 34 Q14 38 5 24 Z" fill="#c98a4a" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="13" cy="22" r="1.800" fill="${O}"/><path d="M19 15 L23 33 M26 14 L29 33" stroke="#6b3317" stroke-width="2.400"/>`),
  // içecekler
  cay: ICONS.cay, ayran: glass('#ffffff', true), limonata: glass('#f7e36a'), oralet: glass('#f79a3a'), salgam: glass('#8a2b5a'), tursuSuyu: glass('#f08ab0'),
};

/** Yiyecek ikonu; bilinmeyen kimlikte tabak çizer */
export function foodIcon(id: string): string {
  return FOOD[id] ?? ICONS[id] ?? svg(`<ellipse cx="24" cy="28" rx="18" ry="8" fill="#fff6e8" stroke="${O}" stroke-width="${SW}"/>`);
}

const APPLIANCE: Record<string, string> = {
  oven: svg(`
    <rect x="5" y="7" width="38" height="36" rx="5" fill="#c9652e" stroke="${O}" stroke-width="${SW}"/>
    <path d="M11 41 V24 Q11 14 24 14 Q37 14 37 24 V41 Z" fill="#3a2418" stroke="${O}" stroke-width="2.200"/>
    <path d="M17 41 Q16 31 21 27 Q21 33 24 33 Q24 26 28 23 Q33 31 31 41 Z" fill="#ff9a3c"/>`),
  grill: svg(`
    <path d="M5 18 H43 L39 34 Q38 37 35 37 H13 Q10 37 9 34 Z" fill="#4a4f55" stroke="${O}" stroke-width="${SW}"/>
    <path d="M9 23 H39 M10 28 H38" stroke="#ff9a3c" stroke-width="2.600"/>
    <path d="M13 37 L10 45 M35 37 L38 45" stroke="${O}" stroke-width="3"/>
    <path d="M17 13 q-3 -4 0 -8 M25 13 q-3 -4 0 -8 M33 13 q-3 -4 0 -8" stroke="#cfcfcf" stroke-width="2.200" fill="none"/>`),
  pan: svg(`
    <ellipse cx="20" cy="27" rx="16" ry="11" fill="#b8683a" stroke="${O}" stroke-width="${SW}"/>
    <ellipse cx="20" cy="25" rx="12" ry="7.500" fill="#7a4424"/>
    <rect x="33" y="22" width="14" height="6" rx="3" fill="#5a3a26" stroke="${O}" stroke-width="2.200" transform="rotate(-14 34 25)"/>`),
  spit: svg(`
    <path d="M24 3 V45" stroke="#9aa3ab" stroke-width="3"/>
    <path d="M15 12 Q24 8 33 12 L30 36 Q24 39 18 36 Z" fill="#a5562a" stroke="${O}" stroke-width="${SW}"/>
    <path d="M17 18 q7 -3 14 0 M17.500 25 q6.500 -3 13 0 M18 31 q6 -2 12 0" stroke="#6b3317" stroke-width="2" fill="none"/>
    <ellipse cx="24" cy="40" rx="13" ry="3.500" fill="#b9c2ca" stroke="${O}" stroke-width="2.200"/>`),
  press: svg(`
    <rect x="6" y="26" width="36" height="14" rx="4" fill="#4a4f55" stroke="${O}" stroke-width="${SW}"/>
    <rect x="6" y="10" width="36" height="12" rx="4" fill="#5c636b" stroke="${O}" stroke-width="${SW}" transform="rotate(-8 6 22)"/>
    <path d="M12 31 H36 M12 35 H36" stroke="#ff9a3c" stroke-width="2.200"/>`),
};

export function applianceIcon(kind: string): string {
  return APPLIANCE[kind] ?? APPLIANCE.oven;
}

export const TRASH_ICON = svg(`
  <path d="M12 16 H36 L33 42 Q33 44 31 44 H17 Q15 44 15 42 Z" fill="#b9c2ca" stroke="${O}" stroke-width="${SW}"/>
  <rect x="9" y="10" width="30" height="6" rx="2.500" fill="#8e99a3" stroke="${O}" stroke-width="${SW}"/>
  <rect x="20" y="5" width="8" height="5" rx="2" fill="#8e99a3" stroke="${O}" stroke-width="2.200"/>
  <path d="M19 22 V37 M24 22 V37 M29 22 V37" stroke="${O}" stroke-width="2" opacity=".5"/>`);

const SKIN = ['#f6d3b3', '#eebf98', '#d9a077', '#b97d54', '#8d5a3b'];
const HAIR = ['#2b1d14', '#5a3a22', '#8a5a2b', '#c98a3a', '#3a3a40', '#b9b9bd', '#a03a2a'];
const SHIRT = ['#e84a3b', '#2a66a0', '#23a38f', '#f2a516', '#8e44ad', '#e8662b', '#5ea14a', '#d4486a', '#4a3270', '#3f8f9f'];

/** Müşteri yüzü. `look` tohumdan ten, saç ve giysi seçer; `mood`: 0 mutlu, 1 sabırsız, 2 kızgın, 3 çok mutlu */
export function avatar(look: number, mood: 0 | 1 | 2 | 3): string {
  const pick = <T>(arr: T[], salt: number) => arr[Math.floor(look / salt) % arr.length];
  const skin = pick(SKIN, 1);
  const hair = pick(HAIR, 7);
  const shirt = pick(SHIRT, 53);
  const style = Math.floor(look / 331) % 5;
  const hairBack = style === 1
    ? `<path d="M9 26 Q7 8 24 7 Q41 8 39 26 L40 40 Q33 44 31 34 L17 34 Q15 44 8 40 Z" fill="${hair}" stroke="${O}" stroke-width="2.200"/>`
    : style === 4 ? `<path d="M8 30 Q4 6 24 5 Q44 6 40 30 Q42 42 34 44 H14 Q6 42 8 30 Z" fill="${shirt}" stroke="${O}" stroke-width="2.200" style="filter:brightness(1.25)"/>` : '';
  const hairTop = style === 0 ? `<path d="M11 21 Q10 8 24 7 Q38 8 37 21 Q30 13 24 14 Q18 13 11 21 Z" fill="${hair}" stroke="${O}" stroke-width="2.200"/>`
    : style === 1 ? `<path d="M11 22 Q12 9 24 9 Q36 9 37 22 Q31 15 24 15 Q17 15 11 22 Z" fill="${hair}"/>`
    : style === 2 ? `<path d="M10 20 Q9 6 24 6 Q39 6 38 20 Q34 12 24 12 Q14 12 10 20 Z" fill="${hair}" stroke="${O}" stroke-width="2.200"/><circle cx="24" cy="5.500" r="4.500" fill="${hair}" stroke="${O}" stroke-width="2.200"/>`
    : style === 3 ? `<path d="M10 17 Q24 3 38 17 L38 13 Q24 0 10 13 Z" fill="#3a3a40" stroke="${O}" stroke-width="2.200"/><rect x="9" y="14" width="30" height="5" rx="2.500" fill="#2b2b30" stroke="${O}" stroke-width="2"/>`
    : `<path d="M11 22 Q11 10 24 10 Q37 10 37 22 Q31 17 24 17 Q17 17 11 22 Z" fill="${shirt}" style="filter:brightness(1.25)"/>`;
  const eyes = mood === 3 ? `<path d="M16 23 q3 -3.500 6 0 M26 23 q3 -3.500 6 0" stroke="${O}" stroke-width="2.200" fill="none"/>`
    : `<circle cx="19" cy="23" r="2" fill="${O}"/><circle cx="29" cy="23" r="2" fill="${O}"/>${mood === 2 ? `<path d="M15 18.500 l7 2.500 M33 18.500 l-7 2.500" stroke="${O}" stroke-width="2.200"/>` : ''}`;
  const mouth = mood === 0 ? `<path d="M19 29 q5 4 10 0" stroke="${O}" stroke-width="2.200" fill="none"/>`
    : mood === 3 ? `<path d="M18 28 q6 7 12 0 Z" fill="#fff" stroke="${O}" stroke-width="2"/>`
    : mood === 1 ? `<path d="M20 30.500 h8" stroke="${O}" stroke-width="2.200"/>`
    : `<path d="M19 32 q5 -4 10 0" stroke="${O}" stroke-width="2.200" fill="none"/>`;
  const cheeks = mood === 2 ? `<circle cx="14.500" cy="27" r="2.600" fill="#e84a3b" opacity=".45"/><circle cx="33.500" cy="27" r="2.600" fill="#e84a3b" opacity=".45"/>` : `<circle cx="14.500" cy="27" r="2.400" fill="#f08a7a" opacity=".4"/><circle cx="33.500" cy="27" r="2.400" fill="#f08a7a" opacity=".4"/>`;
  return svg(`
    ${hairBack}
    <path d="M6 48 Q6 37 17 36 H31 Q42 37 42 48 Z" fill="${shirt}" stroke="${O}" stroke-width="${SW}"/>
    <rect x="20" y="31" width="8" height="7" fill="${skin}" stroke="${O}" stroke-width="2"/>
    <ellipse cx="24" cy="22" rx="13" ry="13.500" fill="${skin}" stroke="${O}" stroke-width="${SW}"/>
    ${hairTop}${eyes}${mouth}${cheeks}`, 'ico face');
}

// ==========================================================================
// Resimli mutfak: yemeğin üstünde görünen malzemeler, büyük müşteri portreleri, sahne arka planı.
// Elle çizilmiş his için çizimlere hafif bir titreme süzgeci uygulanır (bkz. CK_DEFS, .ck-art).
// ==========================================================================
const INK = '#4a3328';
const inner = (s: string) => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

/** Yemeğin üstündeki tek malzeme parçası (0,0 merkezli, ~4 birim) */
const PIECE: Record<string, string> = {
  peynir: `<path d="M-4 -2.500 L4 -3 L3.500 3 L-3.500 2.500 Z" fill="#fffaf0" stroke="${INK}" stroke-width="1"/>`,
  kasar: `<path d="M-4.500 -1 L4.500 -2.200 L4.500 1 L-4.500 2.200 Z" fill="#f7c331" stroke="${INK}" stroke-width="1"/>`,
  tereyag: `<rect x="-3.200" y="-2.600" width="6.400" height="5.200" rx="1.200" fill="#ffe98a" stroke="${INK}" stroke-width="1"/>`,
  domates: `<circle r="3.700" fill="#e84a3b" stroke="${INK}" stroke-width="1"/><circle r="1.700" fill="#f79a8a"/>`,
  sucuk: `<circle r="3.500" fill="#8e2b1f" stroke="${INK}" stroke-width="1"/><circle cx="-1" cy="-.800" r=".800" fill="#f3d9c9"/><circle cx="1.200" cy="1" r=".700" fill="#f3d9c9"/>`,
  sogan: `<circle r="3.300" fill="none" stroke="#b06fc0" stroke-width="1.500"/><circle r="1.500" fill="none" stroke="#d9a8e6" stroke-width="1"/>`,
  marul: `<path d="M-4.500 0 Q-3 -4 0 -3 Q3.500 -4.500 4.500 -.500 Q4 3.500 0 3 Q-4 4 -4.500 0 Z" fill="#6fbf4b" stroke="${INK}" stroke-width="1"/>`,
  lahana: `<path d="M-4.500 0 Q-3 -4 0 -3 Q3.500 -4.500 4.500 -.500 Q4 3.500 0 3 Q-4 4 -4.500 0 Z" fill="#b06fc0" stroke="${INK}" stroke-width="1"/>`,
  limon: `<path d="M-4 -1.500 A4.200 4.200 0 0 0 4 -1.500 Z" fill="#f7dc2f" stroke="${INK}" stroke-width="1"/>`,
  sosis: `<rect x="-4.500" y="-1.800" width="9" height="3.600" rx="1.800" fill="#f08a7a" stroke="${INK}" stroke-width="1"/>`,
  tursuT: `<circle r="3.300" fill="#74b34a" stroke="${INK}" stroke-width="1"/><circle r="1.300" fill="#b9dc8a"/>`,
  biber: `<path d="M-4.500 1 Q0 -4 4.500 -1 Q1 1 -4.500 1 Z" fill="#e23b2a" stroke="${INK}" stroke-width="1"/>`,
  misirT: `<circle cx="-1.800" r="1.900" fill="#f7c331" stroke="${INK}" stroke-width=".800"/><circle cx="1.800" cy=".600" r="1.900" fill="#f7c331" stroke="${INK}" stroke-width=".800"/>`,
  fistik: `<ellipse rx="2.300" ry="1.500" fill="#8fce6a" stroke="${INK}" stroke-width=".800"/>`,
  kaymak: `<path d="M-4.500 1.500 Q-4.500 -3 0 -3.500 Q4.500 -3 4.500 1.500 Q0 3.500 -4.500 1.500 Z" fill="#fffaf0" stroke="${INK}" stroke-width="1"/>`,
  cilek: `<path d="M0 4 Q-4.500 0 -3 -3 Q0 -4.500 3 -3 Q4.500 0 0 4 Z" fill="#e84a3b" stroke="${INK}" stroke-width="1"/>`,
  muz: `<circle r="3.300" fill="#fff0a8" stroke="${INK}" stroke-width="1"/><circle r=".900" fill="#d9b84a"/>`,
  et: `<path d="M-5 -1 q2.500 -2.500 5 0 t5 0 v2.400 q-2.500 2.500 -5 0 t-5 0 Z" fill="#a5562a" stroke="${INK}" stroke-width="1"/>`,
  kokorecEt: `<rect x="-2.600" y="-2.200" width="5.200" height="4.400" rx="1" fill="#b8683a" stroke="${INK}" stroke-width="1"/>`,
  balikIz: `<path d="M-6 0 Q-2 -4 3 -2.500 L6.500 -4 L5.500 0 L6.500 4 L3 2.500 Q-2 4 -6 0 Z" fill="#c98a4a" stroke="${INK}" stroke-width="1"/>`,
};
/** Sıvı ya da serpme malzemeler: yemeğin üstüne çizgi ya da nokta olarak düşer */
const DRIZZLE: Record<string, string> = { sos: '#e23b2a', tarator: '#f6efd8', serbet: '#f2a516', cikolata: '#5a3320' };
const DUST: Record<string, string> = { tuz: '#ffffff', baharat: '#d9412f' };
const SCOOP: Record<string, string> = { sade: '#fff3d6', cikoD: '#7b4a2a', visne: '#d4486a' };

/** Malzemelerin konduğu bölge (temele göre) */
const AREA: Record<string, [number, number, number, number]> = {
  simit: [24, 23, 12, 10], tost: [24, 24, 11, 9], misir: [24, 21, 4.5, 13], midyeDolma: [22, 24, 11, 7], midyeTava: [24, 24, 7, 13],
  ekmek: [24, 23, 13, 5], lavas: [24, 25, 13, 9], lahmacun: [24, 25, 13, 9], patates: [24, 22.500, 10, 4.500], kunefe: [24, 27, 12, 6],
  baklava: [24, 21, 8, 4.500], kase: [24, 18.500, 12, 4.500], waffle: [24, 23, 11, 11],
};

/** Bir yemeğin resmi: temel + üstünde gerçekten görünen malzemeler */
export function dishArt(base: string, toppings: string[], cls = ''): string {
  const [cx, cy, rx, ry] = AREA[base] ?? [24, 24, 11, 9];
  let layers = '';
  let scoops = 0;
  toppings.forEach((id, k) => {
    if (SCOOP[id]) {
      // külah: toplar üst üste
      const y = 11 - scoops * 6.500;
      const x = 24 + (scoops % 2 ? 3.500 : -3.500) * (scoops > 0 ? 1 : 0);
      layers += `<circle cx="${x}" cy="${y}" r="8.500" fill="${SCOOP[id]}" stroke="${INK}" stroke-width="2"/><path d="M${x - 4} ${y - 3} q3 -3 6 -2" stroke="#fff" stroke-width="1.600" fill="none" opacity=".6"/>`;
      scoops++;
      return;
    }
    if (DRIZZLE[id]) {
      const w = rx * 0.85, h = ry * 0.7, o = (k % 2) * 2 - 1;
      layers += `<path d="M${cx - w} ${cy - h * o} q${w / 4} ${h * o} ${w / 2} 0 t${w / 2} ${h * 0.6 * o} t${w / 2} ${-h * 0.6 * o} t${w / 2} 0" stroke="${DRIZZLE[id]}" stroke-width="2.400" fill="none" stroke-linecap="round"/>`;
      return;
    }
    if (DUST[id]) {
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4 + k, f = 0.25 + ((i * 37) % 60) / 100;
        layers += `<circle cx="${(cx + Math.cos(a) * rx * f).toFixed(1)}" cy="${(cy + Math.sin(a) * ry * f).toFixed(1)}" r="1.100" fill="${DUST[id]}" stroke="${INK}" stroke-width=".400"/>`;
      }
      return;
    }
    const piece = PIECE[id];
    if (!piece) return;
    const n = id === 'balikIz' || id === 'kaymak' ? 1 : id === 'et' || id === 'marul' || id === 'lahana' ? 3 : 4;
    for (let i = 0; i < n; i++) {
      const a = k * 1.3 + i * ((Math.PI * 2) / n) + 0.4;
      const f = n === 1 ? 0 : i % 2 ? 0.72 : 0.5;
      const x = scoops ? 24 + Math.cos(a) * 5 : cx + Math.cos(a) * rx * f;
      const y = scoops ? 9 - scoops * 5 + Math.sin(a) * 3 : cy + Math.sin(a) * ry * f;
      layers += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.round(a * 57) % 360}) scale(${scoops ? 0.8 : 1.05})">${piece}</g>`;
    }
  });
  return `<svg class="ico dish ${cls}" viewBox="0 -8 48 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${inner(foodIcon(base))}${layers}</svg>`;
}

const HAIRS = ['#2b1d14', '#4a2e1c', '#7a4a22', '#b9772e', '#2f2f36', '#c9c9cf', '#9a3626', '#e8c37a'];
const SHIRTS = ['#d9574a', '#3b6ea5', '#2f9a86', '#e0a02e', '#8452a8', '#d9703a', '#5e9a4f', '#c9537a', '#4f5d75', '#3f8f9f', '#b5533c', '#6b8e6b'];

/** Büyük müşteri portresi (omuzlara kadar). `mood`: 0 mutlu, 1 sabırsız, 2 kızgın, 3 çok mutlu */
export function portrait(look: number, mood: 0 | 1 | 2 | 3): string {
  const pick = <T>(arr: T[], salt: number) => arr[Math.floor(look / salt) % arr.length];
  const skin = pick(SKIN, 1);
  const hair = pick(HAIRS, 7);
  const shirt = pick(SHIRTS, 53);
  const style = Math.floor(look / 331) % 7;
  const extra = Math.floor(look / 1777) % 6;
  const wide = Math.floor(look / 97) % 3;
  const rx = 19 + wide;
  const skinD = '#00000018';
  // arka saç / başörtüsü
  let back = '';
  let top = '';
  if (style === 0) top = `<path d="M${40 - rx} 34 Q${38 - rx} 12 40 11 Q${42 + rx} 12 ${40 + rx} 34 Q${36 + rx} 22 40 22 Q${44 - rx} 22 ${40 - rx} 34 Z" fill="${hair}" stroke="${INK}" stroke-width="2.200"/>`;
  else if (style === 1) { back = `<path d="M${37 - rx} 40 Q${32 - rx} 8 40 8 Q${48 + rx} 8 ${43 + rx} 40 L${45 + rx} 70 Q60 74 58 56 L22 56 Q20 74 ${35 - rx} 70 Z" fill="${hair}" stroke="${INK}" stroke-width="2.200"/>`; top = `<path d="M${41 - rx} 36 Q${42 - rx} 14 40 14 Q${38 + rx} 14 ${39 + rx} 36 Q52 22 40 23 Q28 22 ${41 - rx} 36 Z" fill="${hair}"/>`; }
  else if (style === 2) top = `<path d="M${40 - rx} 32 Q${38 - rx} 12 40 12 Q${42 + rx} 12 ${40 + rx} 32 Q54 20 40 20 Q26 20 ${40 - rx} 32 Z" fill="${hair}" stroke="${INK}" stroke-width="2.200"/><circle cx="40" cy="9" r="7" fill="${hair}" stroke="${INK}" stroke-width="2.200"/>`;
  else if (style === 3) top = `<path d="M${39 - rx} 30 Q40 6 ${41 + rx} 30 L${41 + rx} 24 Q40 0 ${39 - rx} 24 Z" fill="#3d4654" stroke="${INK}" stroke-width="2.200"/><path d="M${36 - rx} 27 H${44 + rx} Q${46 + rx} 32 ${40 + rx} 32 H${40 - rx} Q${34 - rx} 32 ${36 - rx} 27 Z" fill="#2c3440" stroke="${INK}" stroke-width="2.200"/>`;
  else if (style === 4) { back = `<path d="M${36 - rx} 46 Q${28 - rx} 6 40 6 Q${52 + rx} 6 ${44 + rx} 46 Q${48 + rx} 66 62 72 H18 Q${32 - rx} 66 ${36 - rx} 46 Z" fill="${shirt}" stroke="${INK}" stroke-width="2.200" style="filter:brightness(1.18) saturate(.8)"/>`; top = `<path d="M${41 - rx} 38 Q${40 - rx} 15 40 15 Q${40 + rx} 15 ${39 + rx} 38 Q54 24 40 24 Q26 24 ${41 - rx} 38 Z" fill="${shirt}" style="filter:brightness(1.18) saturate(.8)"/>`; }
  else if (style === 5) top = `<path d="M${42 - rx} 30 Q${44 - rx} 18 40 17 Q${36 + rx} 18 ${38 + rx} 30" fill="none" stroke="${hair}" stroke-width="3.500"/>`;
  else top = `<path d="M${40 - rx} 36 Q${34 - rx} 10 40 10 Q${46 + rx} 10 ${40 + rx} 36 Q${40 + rx} 20 46 19 Q40 26 34 19 Q${40 - rx} 20 ${40 - rx} 36 Z" fill="${hair}" stroke="${INK}" stroke-width="2.200"/>`;
  const brows = mood === 2 ? `<path d="M27 30 l9 3.500 M53 30 l-9 3.500" stroke="${INK}" stroke-width="2.600"/>`
    : mood === 1 ? `<path d="M27 31.500 l8 -1 M53 31.500 l-8 -1" stroke="${INK}" stroke-width="2.200"/>`
    : `<path d="M27 31 q4 -3 8 -1 M53 31 q-4 -3 -8 -1" stroke="${INK}" stroke-width="2.200" fill="none"/>`;
  const eyes = mood === 3 ? `<path d="M28 38 q3.500 -4.500 7 0 M45 38 q3.500 -4.500 7 0" stroke="${INK}" stroke-width="2.600" fill="none"/>`
    : `<ellipse cx="31.500" cy="37.500" rx="2.600" ry="${mood === 1 ? 2 : 3}" fill="${INK}"/><ellipse cx="48.500" cy="37.500" rx="2.600" ry="${mood === 1 ? 2 : 3}" fill="${INK}"/><circle cx="32.300" cy="36.500" r=".900" fill="#fff"/><circle cx="49.300" cy="36.500" r=".900" fill="#fff"/>`;
  const mouth = mood === 0 ? `<path d="M33 49 q7 6 14 0" stroke="${INK}" stroke-width="2.400" fill="none"/>`
    : mood === 3 ? `<path d="M31 47 q9 11 18 0 Z" fill="#7a2a22" stroke="${INK}" stroke-width="2.200"/><path d="M35 52 q5 3 10 0" stroke="#f08a7a" stroke-width="2.400" fill="none"/>`
    : mood === 1 ? `<path d="M34 51 q6 -2 12 0" stroke="${INK}" stroke-width="2.400" fill="none"/>`
    : `<path d="M33 53 q7 -7 14 0" stroke="${INK}" stroke-width="2.600" fill="none"/>`;
  const cheeks = `<ellipse cx="25" cy="44" rx="4" ry="2.800" fill="${mood === 2 ? '#e84a3b' : '#f08a7a'}" opacity="${mood === 2 ? 0.55 : 0.38}"/><ellipse cx="55" cy="44" rx="4" ry="2.800" fill="${mood === 2 ? '#e84a3b' : '#f08a7a'}" opacity="${mood === 2 ? 0.55 : 0.38}"/>`;
  const acc = extra === 0 ? `<circle cx="31.500" cy="37.500" r="6" fill="#ffffff30" stroke="${INK}" stroke-width="2"/><circle cx="48.500" cy="37.500" r="6" fill="#ffffff30" stroke="${INK}" stroke-width="2"/><path d="M37.500 37 h5" stroke="${INK}" stroke-width="2"/>`
    : extra === 1 && style !== 4 && style !== 1 ? `<path d="M30 47 q5 -4 10 -1 q5 -3 10 1 q-5 3 -10 1 q-5 2 -10 -1 Z" fill="${hair}" stroke="${INK}" stroke-width="1.600"/>`
    : extra === 2 && (style === 1 || style === 2) ? `<circle cx="${40 - rx}" cy="47" r="2.400" fill="#f7c331" stroke="${INK}" stroke-width="1.400"/><circle cx="${40 + rx}" cy="47" r="2.400" fill="#f7c331" stroke="${INK}" stroke-width="1.400"/>`
    : extra === 3 && style !== 4 && style !== 1 && style !== 2 ? `<path d="M${42 - rx} 46 Q40 68 ${38 + rx} 46 Q${40 + rx} 58 40 62 Q${40 - rx} 58 ${42 - rx} 46 Z" fill="${hair}" opacity=".92" stroke="${INK}" stroke-width="1.800"/>` : '';
  const steam = mood === 2 ? `<path d="M12 22 q-4 -5 0 -9 M68 22 q4 -5 0 -9" stroke="#e84a3b" stroke-width="2.600" fill="none"/>` : mood === 3 ? `<path d="M10 18 l2 4 l4 1 l-4 2 l-1 4 l-2 -4 l-4 -1 l4 -2 Z M68 12 l1.500 3 l3 1 l-3 1.500 l-1 3 l-1.500 -3 l-3 -1 l3 -1.500 Z" fill="#ffd56b" stroke="${INK}" stroke-width="1.200"/>` : '';
  return `<svg class="ico portrait" viewBox="0 0 80 92" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
    ${back}
    <path d="M6 94 Q6 68 28 64 H52 Q74 68 74 94 Z" fill="${shirt}" stroke="${INK}" stroke-width="2.600"/>
    <path d="M30 64 Q40 76 50 64" fill="none" stroke="${INK}" stroke-width="2" opacity=".5"/>
    <path d="M33 56 H47 V66 Q40 72 33 66 Z" fill="${skin}" stroke="${INK}" stroke-width="2.200"/>
    <path d="M33 60 Q40 64 47 60 V57 H33 Z" fill="${skinD}"/>
    <ellipse cx="${40 - rx}" cy="40" rx="3.200" ry="4.500" fill="${skin}" stroke="${INK}" stroke-width="2"/><ellipse cx="${40 + rx}" cy="40" rx="3.200" ry="4.500" fill="${skin}" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="40" cy="38" rx="${rx}" ry="22" fill="${skin}" stroke="${INK}" stroke-width="2.600"/>
    ${top}${brows}${eyes}<path d="M40 40 q-2.500 5 .500 6.500" stroke="${INK}" stroke-width="1.800" fill="none" opacity=".55"/>${cheeks}${mouth}${acc}${steam}
  </svg>`;
}

/** Tezgâhın arkasındaki sokak: gökyüzü, uzak ve yakın binalar, bayraklar. Renkler sıcak ve soluk tutulur. */
export function sceneBackdrop(): string {
  const win = (x: number, y: number, c: string) => `<rect x="${x}" y="${y}" width="9" height="12" rx="1.500" fill="${c}" stroke="${INK}" stroke-width="1.400" opacity=".9"/>`;
  const house = (x: number, w: number, hgt: number, c: string, roof: string) => {
    const y = 150 - hgt;
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${hgt + 30}" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M${x - 3} ${y} H${x + w + 3} L${x + w - 4} ${y - 9} H${x + 4} Z" fill="${roof}" stroke="${INK}" stroke-width="2"/>`;
    for (let wy = y + 12; wy < 138; wy += 24) for (let wx = x + 8; wx < x + w - 12; wx += 19) s += win(wx, wy, '#fff3c9');
    return s;
  };
  return `<svg class="ck-backdrop" viewBox="0 0 400 180" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-linejoin="round">
    <defs><linearGradient id="ckSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3ee"/><stop offset=".7" stop-color="#fbe8c4"/><stop offset="1" stop-color="#f7d9a6"/></linearGradient></defs>
    <rect width="400" height="180" fill="url(#ckSky)"/>
    <circle cx="322" cy="38" r="20" fill="#fff6d8" opacity=".9"/>
    <g opacity=".5"><path d="M0 120 L30 96 L62 114 L96 84 L128 110 L160 92 L204 118 L240 88 L272 112 L308 94 L342 116 L372 98 L400 112 V180 H0 Z" fill="#c9b8a8"/></g>
    <g opacity=".85">${house(-12, 74, 78, '#e8b9a0', '#b5654a')}${house(66, 58, 96, '#c9d6c2', '#7f9a82')}${house(128, 82, 66, '#f1d9a8', '#c79a4a')}${house(214, 60, 104, '#d9b8c4', '#a8667a')}${house(278, 78, 72, '#bcd0dc', '#6f8fa3')}${house(360, 60, 92, '#ecc7a0', '#b5754a')}</g>
    <path d="M0 26 Q100 50 200 28 T400 30" fill="none" stroke="${INK}" stroke-width="1.400"/>
    ${[18, 52, 86, 120, 154, 188, 222, 256, 290, 324, 358, 390].map((x, i) => { const y = 30 + Math.sin(x / 62) * 9 + (x > 200 ? -2 : 4); return `<path d="M${x - 6} ${y} L${x + 6} ${y} L${x} ${y + 12} Z" fill="${['#d9574a', '#e0a02e', '#3b6ea5', '#5e9a4f'][i % 4]}" stroke="${INK}" stroke-width="1.200"/>`; }).join('')}
    <rect y="158" width="400" height="22" fill="#b9a48c"/><path d="M0 158 H400" stroke="${INK}" stroke-width="2"/>
  </svg>`;
}

/** Elle çizilmiş his veren süzgeçler: çizgi titremesi. Mutfak kökünde bir kez yer alır. */
export const CK_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <filter id="ck-wobble" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.400" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs></svg>`;
