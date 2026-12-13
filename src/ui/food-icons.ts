import { sprites } from './atlas.ts';

export function foodIcon(id: string): string {
  return sprites.get(id) ?? sprites.get('kase')!;
}

export function applianceIcon(kind: string): string {
  return sprites.get(kind) ?? sprites.get('oven')!;
}

const O = '#3b2a20';
const svg = (body: string, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
export const TRASH_ICON = svg(`
  <path d="M12 16 H36 L33 42 Q33 44 31 44 H17 Q15 44 15 42 Z" fill="#b9c2ca" stroke="${O}" stroke-width="2.6"/>
  <rect x="9" y="10" width="30" height="6" rx="2.500" fill="#8e99a3" stroke="${O}" stroke-width="2.6"/>
  <rect x="20" y="5" width="8" height="5" rx="2" fill="#8e99a3" stroke="${O}" stroke-width="2.200"/>
  <path d="M19 22 V37 M24 22 V37 M29 22 V37" stroke="${O}" stroke-width="2" opacity=".5"/>`);

const INK = '#4a3328';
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
  // Üst malzemeler ilk katmanın koordinatlarına göre çizilir.
  const overlay = layers ? `<svg viewBox="0 0 48 48" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${layers}</svg>` : '';
  return `<span class="ico dish ${cls}">${foodIcon(base)}${overlay}</span>`;
}
