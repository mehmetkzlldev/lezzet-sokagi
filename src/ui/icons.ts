import { sprites } from './atlas.ts';
import { SHOPS } from '../game/data.ts';

const O = '#3b2a20'; // kontur
const SW = 2.6;

function svg(body: string, vb = 48): string {
  return `<svg class="ico" viewBox="0 0 ${vb} ${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
}

const shine = (x: number, y: number, w: number, h: number) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="#fff" opacity=".45"/>`;

export const ICONS: Record<string, string> = {
  // --- menü ---
  s_ramazan: svg(`
    <path d="M30 5 A17 17 0 1 0 42 30 A13 13 0 0 1 30 5 Z" fill="#f7c331" stroke="${O}" stroke-width="${SW}"/>
    <path d="M36 9 l1.5 3.2 3.5 .4 -2.6 2.4 .7 3.5 -3.1 -1.7 -3.1 1.7 .7 -3.5 -2.6 -2.4 3.5 -.4 Z" fill="#fff6e8" stroke="${O}" stroke-width="1.5"/>
    ${shine(11, 16, 3, 10)}`),
  s_kis: svg(`
    <circle cx="24" cy="24" r="19" fill="#cfe8ff" stroke="${O}" stroke-width="${SW}"/>
    <path d="M24 8 V40 M10 16 L38 32 M38 16 L10 32" stroke="#2b6cb0" stroke-width="3"/>
    <path d="M20 11 l4 4 4 -4 M20 37 l4 -4 4 4 M11 21 l5 -1 -1 -5 M37 27 l-5 1 1 5 M37 21 l-5 -1 1 -5 M11 27 l5 1 -1 5" stroke="#2b6cb0" stroke-width="2.2" fill="none"/>`),
  s_bahar: svg(`
    <path d="M24 26 V44" stroke="#3f8f3a" stroke-width="3.4"/>
    <path d="M24 40 Q14 40 11 30 Q20 30 24 40 Z M24 38 Q34 37 37 28 Q28 29 24 38 Z" fill="#6aa84f" stroke="${O}" stroke-width="2"/>
    <path d="M13 8 Q18 12 24 6 Q30 12 35 8 Q38 24 24 28 Q10 24 13 8 Z" fill="#e94f64" stroke="${O}" stroke-width="${SW}"/>
    <path d="M24 8 V26" stroke="#b5304a" stroke-width="1.8"/>
    ${shine(16, 12, 3, 8)}`),
  s_yaz: svg(`
    <circle cx="24" cy="20" r="10" fill="#f7c331" stroke="${O}" stroke-width="${SW}"/>
    <path d="M24 3 V7 M9 9 l3 3 M39 9 l-3 3 M5 22 H9 M39 22 H43" stroke="#f08a4b" stroke-width="3"/>
    <path d="M3 38 Q9 31 15 38 T27 38 T39 38 T47 36 V46 H3 Z" fill="#2f8fb5" stroke="${O}" stroke-width="${SW}"/>
    <path d="M8 42 q4 -3 8 0 M24 42 q4 -3 8 0" stroke="#bfe6f5" stroke-width="2" fill="none"/>`),
  s_sonbahar: svg(`
    <path d="M24 12 Q22 6 27 4" stroke="#3f8f3a" stroke-width="3.4" fill="none"/>
    <ellipse cx="24" cy="28" rx="19" ry="15" fill="#f08a2b" stroke="${O}" stroke-width="${SW}"/>
    <path d="M24 13 Q15 28 24 43 M24 13 Q33 28 24 43 M14 16 Q7 28 14 40 M34 16 Q41 28 34 40" stroke="#b85c12" stroke-width="2" fill="none"/>
    ${shine(11, 20, 3.4, 10)}`),
  walker: svg(`
    <circle cx="26" cy="9" r="5" fill="#f1c27d" stroke="${O}" stroke-width="${SW}"/>
    <path d="M26 16 L22 29 L28 31 Z" fill="#e84a3b" stroke="${O}" stroke-width="${SW}"/>
    <path d="M23 18 L15 24 M27 18 L33 25 M23 29 L17 42 M27 30 L33 42" stroke="${O}" stroke-width="3.4" fill="none"/>`),
  d_bench: svg(`
    <rect x="6" y="14" width="36" height="5" rx="2" fill="#b98250" stroke="${O}" stroke-width="${SW}"/>
    <rect x="6" y="21" width="36" height="5" rx="2" fill="#b98250" stroke="${O}" stroke-width="${SW}"/>
    <rect x="4" y="29" width="40" height="6" rx="2.5" fill="#c9925c" stroke="${O}" stroke-width="${SW}"/>
    <path d="M10 14 V42 M38 14 V42" stroke="${O}" stroke-width="3.6"/>`),
  d_flowers: svg(`
    <path d="M13 28 H35 L32 43 H16 Z" fill="#c1693c" stroke="${O}" stroke-width="${SW}"/>
    <rect x="11" y="25" width="26" height="5" rx="2" fill="#d9834f" stroke="${O}" stroke-width="${SW}"/>
    <path d="M24 26 V14 M17 26 Q15 18 18 13 M31 26 Q33 18 30 13" stroke="#4f8a3b" stroke-width="3" fill="none"/>
    <circle cx="24" cy="11" r="5.5" fill="#e84a5f" stroke="${O}" stroke-width="2"/><circle cx="24" cy="11" r="2" fill="#ffd166"/>
    <circle cx="16" cy="12" r="4.5" fill="#ffb3c1" stroke="${O}" stroke-width="2"/><circle cx="16" cy="12" r="1.6" fill="#ffd166"/>
    <circle cx="32" cy="12" r="4.5" fill="#ffd166" stroke="${O}" stroke-width="2"/><circle cx="32" cy="12" r="1.6" fill="#f08a4b"/>`),
  d_lamps: svg(`
    <path d="M24 22 V42 M17 44 H31" stroke="${O}" stroke-width="5"/>
    <path d="M24 22 V42" stroke="#2f6b52" stroke-width="2.4"/>
    <path d="M16 6 H32 L29 22 H19 Z" fill="#ffe08a" stroke="${O}" stroke-width="${SW}"/>
    <path d="M14 6 H34 L31 2.5 H17 Z" fill="#2f6b52" stroke="${O}" stroke-width="2.2"/>
    <circle cx="24" cy="14" r="3.5" fill="#fff" opacity=".8"/>
    <path d="M9 12 l-4 -1 M9 17 l-4 1 M39 12 l4 -1 M39 17 l4 1" stroke="#f2b632" stroke-width="2.6"/>`),
  d_fountain: svg(`
    <path d="M6 34 H42 L38 43 H10 Z" fill="#d9d2c5" stroke="${O}" stroke-width="${SW}"/>
    <ellipse cx="24" cy="34" rx="18" ry="4" fill="#7cc3f2" stroke="${O}" stroke-width="${SW}"/>
    <rect x="21" y="18" width="6" height="16" fill="#d9d2c5" stroke="${O}" stroke-width="${SW}"/>
    <ellipse cx="24" cy="18" rx="9" ry="3" fill="#7cc3f2" stroke="${O}" stroke-width="${SW}"/>
    <path d="M24 15 V7 M24 8 Q17 8 15 16 M24 8 Q31 8 33 16" stroke="#5aa9f5" stroke-width="2.6" fill="none"/>`),
  d_trees: svg(`
    <rect x="21" y="26" width="6" height="16" rx="2" fill="#8a5a3a" stroke="${O}" stroke-width="${SW}"/>
    <path d="M24 3 L37 16 H31 L40 27 H8 L17 16 H11 Z" fill="#5ea14a" stroke="${O}" stroke-width="${SW}"/>
    <path d="M24 8 L30 15" stroke="#8fcf78" stroke-width="2.6"/>
    <path d="M8 42 H40" stroke="${O}" stroke-width="${SW}"/>`),
  d_musician: svg(`
    <path d="M17 8 C10 10 10 18 16 20 C10 24 11 36 20 39 C29 42 36 34 32 27 C38 24 37 14 30 13 Z" fill="#b5651d" stroke="${O}" stroke-width="${SW}"/>
    <path d="M28 5 L40 2 L42 6 L31 12 Z" fill="#6e4a2c" stroke="${O}" stroke-width="2"/>
    <path d="M19 31 L34 9" stroke="#fff6e8" stroke-width="1.6"/>
    <path d="M20 22 q2 -2 4 0 M22 28 q2 -2 4 0" stroke="${O}" stroke-width="1.8" fill="none"/>
    <path d="M6 30 L40 44" stroke="${O}" stroke-width="2.6"/>`),
  d_lights: svg(`
    <path d="M3 10 Q24 24 45 10" stroke="${O}" stroke-width="2.4" fill="none"/>
    ${[[9, 16, '#ffd166'], [17, 21, '#ff8fa3'], [25, 22, '#8fd3ff'], [33, 20, '#b8ff8f'], [40, 15, '#ffd166']].map(([x, y, c]) => `<path d="M${x} ${Number(y) - 4} v3" stroke="${O}" stroke-width="2"/><ellipse cx="${x}" cy="${Number(y) + 4}" rx="4" ry="5.5" fill="${c}" stroke="${O}" stroke-width="2"/>`).join('')}
    <path d="M10 36 l-3 3 M24 38 v4 M38 36 l3 3" stroke="#f2b632" stroke-width="2.4"/>`),
  d_tram: svg(`
    <path d="M24 4 V10 M17 4 H31" stroke="${O}" stroke-width="2.6"/>
    <rect x="6" y="10" width="36" height="26" rx="5" fill="#e84a3b" stroke="${O}" stroke-width="${SW}"/>
    <rect x="6" y="24" width="36" height="5" fill="#fff6e8" stroke="${O}" stroke-width="2"/>
    <rect x="10" y="14" width="8" height="8" rx="1.5" fill="#bfe3ff" stroke="${O}" stroke-width="2"/>
    <rect x="20" y="14" width="8" height="8" rx="1.5" fill="#bfe3ff" stroke="${O}" stroke-width="2"/>
    <rect x="30" y="14" width="8" height="8" rx="1.5" fill="#bfe3ff" stroke="${O}" stroke-width="2"/>
    <circle cx="14" cy="39" r="4" fill="#3b2a20"/><circle cx="34" cy="39" r="4" fill="#3b2a20"/>
    <circle cx="24" cy="32.5" r="1.8" fill="#ffe08a"/>`),
  d_balloons: svg(`
    <path d="M15 22 L23 44 M26 20 L24 44 M35 24 L25 44" stroke="${O}" stroke-width="1.8"/>
    <ellipse cx="14" cy="14" rx="7.5" ry="9" fill="#e84a3b" stroke="${O}" stroke-width="${SW}"/>
    <ellipse cx="35" cy="16" rx="7.5" ry="9" fill="#2f6fa3" stroke="${O}" stroke-width="${SW}"/>
    <ellipse cx="25" cy="11" rx="7.5" ry="9" fill="#f7c331" stroke="${O}" stroke-width="${SW}"/>
    ${shine(21, 5, 3, 6)}`),
  d_gulls: svg(`
    <path d="M4 20 Q12 8 22 18 Q24 20 26 18 Q36 8 44 20 Q34 16 27 25 Q24 29 21 25 Q14 16 4 20 Z" fill="#fff" stroke="${O}" stroke-width="${SW}"/>
    <path d="M4 20 l5 -3 M44 20 l-5 -3" stroke="#3b3f47" stroke-width="3.4"/>
    <path d="M23 27 l1 5 l1 -5" fill="#f5b301" stroke="${O}" stroke-width="1.6"/>
    <path d="M8 40 q4 -3 8 0 t8 0 t8 0 t8 0" stroke="#5aa9f5" stroke-width="2.6" fill="none"/>`),
  d_fireworks: svg(`
    ${[0, 45, 90, 135, 180, 225, 270, 315].map((a, k) => `<path d="M24 14 V5" transform="rotate(${a} 24 20)" stroke="${['#e84a3b', '#f7c331', '#23a38f', '#2f6fa3'][k % 4]}" stroke-width="3.4"/>`).join('')}
    <circle cx="24" cy="20" r="4" fill="#fff" stroke="${O}" stroke-width="2"/>
    <path d="M24 44 Q22 34 24 28" stroke="${O}" stroke-width="2.4" fill="none" stroke-dasharray="2 3"/>
    <circle cx="9" cy="34" r="2" fill="#f7c331"/><circle cx="39" cy="33" r="2" fill="#e84a3b"/><circle cx="37" cy="8" r="1.6" fill="#23a38f"/>`),
  // --- geliştirme türleri ---
  u_demand: svg(`
    <circle cx="16" cy="13" r="6" fill="#f1c27d" stroke="${O}" stroke-width="${SW}"/>
    <path d="M5 38 Q6 23 16 23 Q26 23 27 38 Z" fill="#e84a3b" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="33" cy="16" r="5" fill="#f1c27d" stroke="${O}" stroke-width="${SW}"/>
    <path d="M25 40 Q26 26 33 26 Q41 26 43 40 Z" fill="#2f6fa3" stroke="${O}" stroke-width="${SW}"/>
    <path d="M22 6 l3 -4 l3 4" fill="none" stroke="#23a38f" stroke-width="3"/>`),
  u_register: svg(`
    <rect x="6" y="20" width="36" height="22" rx="3" fill="#8e9aa6" stroke="${O}" stroke-width="${SW}"/>
    <rect x="12" y="6" width="24" height="12" rx="2" fill="#dfe6ee" stroke="${O}" stroke-width="${SW}"/>
    <path d="M16 12 H32" stroke="#23a38f" stroke-width="3"/>
    <rect x="11" y="25" width="26" height="6" rx="1.5" fill="#3b2a20"/>
    <circle cx="24" cy="36.5" r="2.4" fill="#f7c331" stroke="${O}" stroke-width="1.6"/>`),
  u_offline: svg(`
    <path d="M30 6 A18 18 0 1 0 42 30 A14 14 0 1 1 30 6 Z" fill="#2c3e66" stroke="${O}" stroke-width="${SW}"/>
    <path d="M30 8 h8 l-8 9 h8" fill="none" stroke="#ffe08a" stroke-width="2.8"/>
    <circle cx="17" cy="27" r="1.6" fill="#ffe08a"/><circle cx="23" cy="35" r="1.2" fill="#ffe08a"/>`),
  u_tap: svg(`
    <path d="M24 42 C10 32 5 24 5 16 A9 9 0 0 1 24 13 A9 9 0 0 1 43 16 C43 24 38 32 24 42 Z" fill="#ff5e78" stroke="${O}" stroke-width="${SW}"/>
    ${shine(11, 12, 7, 4)}`),
  sun: svg(`<circle cx="24" cy="24" r="9" fill="#f7c331" stroke="${O}" stroke-width="${SW}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M24 6 V10" transform="rotate(${a} 24 24)" stroke="#f2a516" stroke-width="3.4"/>`).join('')}`),
  moon: svg(`<path d="M30 6 A18 18 0 1 0 42 30 A14 14 0 1 1 30 6 Z" fill="#ffe08a" stroke="${O}" stroke-width="${SW}"/><circle cx="34" cy="12" r="1.5" fill="#fff"/><circle cx="40" cy="18" r="1" fill="#fff"/>`),
  cloud: svg(`<path d="M12 36 a8 8 0 0 1 1 -16 a11 11 0 0 1 21 -2 a8 8 0 0 1 2 18 Z" fill="#fff" stroke="${O}" stroke-width="${SW}"/>`),
  snow: svg(`<path d="M12 26 a8 8 0 0 1 1 -16 a11 11 0 0 1 21 -2 a8 8 0 0 1 2 18 Z" fill="#eef3f8" stroke="${O}" stroke-width="${SW}"/>${[[15, 35], [24, 39], [33, 35]].map(([x, y]) => `<g stroke="#5aa9f5" stroke-width="2.2"><path d="M${x - 4} ${y} H${x + 4}"/><path d="M${x - 2.6} ${y - 3.4} L${x + 2.6} ${y + 3.4}"/><path d="M${x - 2.6} ${y + 3.4} L${x + 2.6} ${y - 3.4}"/></g>`).join('')}`),
  rain: svg(`<path d="M12 28 a8 8 0 0 1 1 -16 a11 11 0 0 1 21 -2 a8 8 0 0 1 2 18 Z" fill="#dfe6ee" stroke="${O}" stroke-width="${SW}"/><path d="M16 33 l-2 6 M24 33 l-2 6 M32 33 l-2 6" stroke="#2f6fa3" stroke-width="3"/>`),
};


export function icon(name: string, cls = ''): string {
  const s = sprites.get(name) ?? ICONS[name] ?? '';
  return cls ? s.replace('class="ico', `class="ico ${cls}`) : s;
}

export function shopIcon(i: number, cls = ''): string {
  return icon(SHOPS[i]?.id ?? '', cls);
}

/** Mevsim etkinliği ikonu */
export function seasonIcon(id: string, cls = ''): string {
  return icon(`s_${id}`, cls);
}

/** Süs kimliğinden ikon */
export function decorIcon(id: string, cls = ''): string {
  return icon(`d_${id}`, cls);
}

/** Geliştirme etkisinden ikon */
export function upgradeIcon(kind: string, shop: number, cls = ''): string {
  if (kind === 'income') return shop >= 0 ? shopIcon(shop, cls) : icon('coin', cls);
  const map: Record<string, string> = { speed: 'u_speed', demand: 'u_demand', register: 'u_register', offline: 'u_offline', tap: 'u_tap' };
  return icon(map[kind] ?? 'star', cls);
}
