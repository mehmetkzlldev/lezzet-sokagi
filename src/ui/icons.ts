// Lezzet Sokağı özgün ikon seti: düz renk, kalın kahverengi kontur, yumuşak parlama.
// Tümü elle yazılmış SVG; dışarıdan görsel kullanılmaz.

import { SHOPS } from '../game/data.ts';

const O = '#3b2a20'; // kontur
const SW = 2.6;

function svg(body: string, vb = 48): string {
  return `<svg class="ico" viewBox="0 0 ${vb} ${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
}

const shine = (x: number, y: number, w: number, h: number) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="#fff" opacity=".45"/>`;

export const ICONS: Record<string, string> = {
  // --- menü ---
  shop: svg(`
    <rect x="7" y="20" width="34" height="21" rx="3" fill="#fff3dc" stroke="${O}" stroke-width="${SW}"/>
    <rect x="12" y="26" width="10" height="15" rx="1.5" fill="#2f6fa3" stroke="${O}" stroke-width="${SW}"/>
    <rect x="26" y="26" width="10" height="8" rx="1.5" fill="#bfe3ff" stroke="${O}" stroke-width="${SW}"/>
    <path d="M5 12 L9 6 H39 L43 12 V17 a4.5 4.5 0 0 1 -9.5 0 a4.5 4.5 0 0 1 -9.5 0 a4.5 4.5 0 0 1 -9.5 0 a4.5 4.5 0 0 1 -9.5 0 Z" fill="#e84a3b" stroke="${O}" stroke-width="${SW}"/>
    <path d="M14.5 6 L14.5 17 M24 6 V17 M33.5 6 V17" stroke="#fff6e8" stroke-width="4.2"/>
    <path d="M5 12 L9 6 H39 L43 12 V17 a4.5 4.5 0 0 1 -9.5 0 a4.5 4.5 0 0 1 -9.5 0 a4.5 4.5 0 0 1 -9.5 0 a4.5 4.5 0 0 1 -9.5 0 Z" fill="none" stroke="${O}" stroke-width="${SW}"/>`),
  street: svg(`
    <rect x="21" y="26" width="6" height="16" rx="2" fill="#8a5a3a" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="16" cy="22" r="9" fill="#5ea14a" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="32" cy="22" r="9" fill="#5ea14a" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="24" cy="14" r="10" fill="#77b95c" stroke="${O}" stroke-width="${SW}"/>
    ${shine(18, 8, 7, 4)}
    <circle cx="13" cy="20" r="1.8" fill="#ff8fa3"/><circle cx="30" cy="12" r="1.8" fill="#ffd166"/><circle cx="34" cy="24" r="1.8" fill="#ff8fa3"/>
    <path d="M6 42 H42" stroke="${O}" stroke-width="${SW}"/>`),
  ledger: svg(`
    <rect x="9" y="5" width="30" height="38" rx="4" fill="#2f9e8f" stroke="${O}" stroke-width="${SW}"/>
    <rect x="13" y="5" width="26" height="38" rx="3" fill="#fff6e8" stroke="${O}" stroke-width="${SW}"/>
    <path d="M18 15 H33 M18 21 H33 M18 27 H28" stroke="#b9a27a" stroke-width="2.6"/>
    <path d="M29 5 V18 L32 15.5 L35 18 V5" fill="#e84a3b" stroke="${O}" stroke-width="2"/>
    <circle cx="11" cy="14" r="1.6" fill="${O}"/><circle cx="11" cy="24" r="1.6" fill="${O}"/><circle cx="11" cy="34" r="1.6" fill="${O}"/>`),
  tasks: svg(`
    <rect x="9" y="8" width="30" height="35" rx="4" fill="#fff6e8" stroke="${O}" stroke-width="${SW}"/>
    <rect x="17" y="4" width="14" height="8" rx="3" fill="#f2b632" stroke="${O}" stroke-width="${SW}"/>
    <path d="M15 22 l4 4 l8 -9" fill="none" stroke="#23a38f" stroke-width="3.6"/>
    <path d="M15 34 H33" stroke="#b9a27a" stroke-width="2.6"/>`),
  move: svg(`
    <rect x="4" y="14" width="24" height="20" rx="3" fill="#e84a3b" stroke="${O}" stroke-width="${SW}"/>
    <path d="M28 20 H36 L43 27 V34 H28 Z" fill="#fff3dc" stroke="${O}" stroke-width="${SW}"/>
    <path d="M31 22 H35 L39 27 H31 Z" fill="#bfe3ff" stroke="${O}" stroke-width="2"/>
    <circle cx="13" cy="36" r="5" fill="#3b2a20" stroke="${O}" stroke-width="${SW}"/><circle cx="13" cy="36" r="2" fill="#ddd"/>
    <circle cx="35" cy="36" r="5" fill="#3b2a20" stroke="${O}" stroke-width="${SW}"/><circle cx="35" cy="36" r="2" fill="#ddd"/>
    ${shine(8, 17, 12, 3.5)}
    <path d="M10 25 l3 -4 l3 4 M13 21 v8" stroke="#fff6e8" stroke-width="2.4" fill="none"/>`),
  // --- HUD ---
  gem: svg(`
    <circle cx="24" cy="24" r="19" fill="#1f5fae" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="24" cy="24" r="12.5" fill="#fff"/>
    <circle cx="24" cy="24" r="8.5" fill="#7cc3f2"/>
    <circle cx="24" cy="24" r="4.5" fill="#14233a"/>
    ${shine(13, 10, 9, 5)}`),
  star: svg(`
    <path d="M24 4 L29.5 16.5 L43 17.8 L32.8 26.8 L35.8 40.2 L24 33.2 L12.2 40.2 L15.2 26.8 L5 17.8 L18.5 16.5 Z" fill="#f7c331" stroke="${O}" stroke-width="${SW}"/>
    <path d="M24 10 L27.5 18.5 L19.5 19.5 Z" fill="#fff" opacity=".5"/>`),
  gear: svg(`
    <path d="M24 6 l3.5 .6 .9 4.4 a14 14 0 0 1 3.6 2.1 l4.2 -1.6 2.5 2.5 -1.6 4.2 a14 14 0 0 1 2.1 3.6 l4.4 .9 .6 3.5 -.6 3.5 -4.4 .9 a14 14 0 0 1 -2.1 3.6 l1.6 4.2 -2.5 2.5 -4.2 -1.6 a14 14 0 0 1 -3.6 2.1 l-.9 4.4 -3.5 .6 -3.5 -.6 -.9 -4.4 a14 14 0 0 1 -3.6 -2.1 l-4.2 1.6 -2.5 -2.5 1.6 -4.2 a14 14 0 0 1 -2.1 -3.6 l-4.4 -.9 -.6 -3.5 .6 -3.5 4.4 -.9 a14 14 0 0 1 2.1 -3.6 l-1.6 -4.2 2.5 -2.5 4.2 1.6 a14 14 0 0 1 3.6 -2.1 l.9 -4.4 Z" fill="#e7dccb" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="24" cy="24" r="6" fill="#8a7a66" stroke="${O}" stroke-width="${SW}"/>`),
  coin: svg(`
    <circle cx="24" cy="25.5" r="17" fill="#c48d17" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="24" cy="23" r="17" fill="#f7c331" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="24" cy="23" r="12" fill="none" stroke="#e0a41c" stroke-width="2.4"/>
    <path d="M21 14 V31 c5 0 8 -3 8 -7 M17 20 l9 -3 M17 25 l9 -3" fill="none" stroke="#8a5a0e" stroke-width="2.8"/>
    ${shine(12, 11, 8, 4)}`),
  boost: svg(`
    <path d="M24 44 V20" stroke="#b98a2c" stroke-width="3.2"/>
    <path d="M24 44 L15 26 M24 44 L33 26" stroke="#b98a2c" stroke-width="3"/>
    ${[0, 1, 2, 3].map((k) => `<ellipse cx="${20.5}" cy="${10 + k * 5}" rx="3" ry="4.6" transform="rotate(-25 20.5 ${10 + k * 5})" fill="#f2c94c" stroke="${O}" stroke-width="1.8"/><ellipse cx="${27.5}" cy="${10 + k * 5}" rx="3" ry="4.6" transform="rotate(25 27.5 ${10 + k * 5})" fill="#f2c94c" stroke="${O}" stroke-width="1.8"/>`).join('')}
    <ellipse cx="24" cy="7" rx="3" ry="4.6" fill="#f7d774" stroke="${O}" stroke-width="1.8"/>
    <path d="M14 34 Q24 30 34 34 L32 38 Q24 35 16 38 Z" fill="#e84a3b" stroke="${O}" stroke-width="2"/>`),
  manager: svg(`
    <circle cx="24" cy="15" r="9" fill="#f1c27d" stroke="${O}" stroke-width="${SW}"/>
    <path d="M15 12 Q24 2 33 12 Q30 8 24 8 Q18 8 15 12 Z" fill="#3b2a20"/>
    <path d="M8 44 Q9 27 24 27 Q39 27 40 44 Z" fill="#2c3e66" stroke="${O}" stroke-width="${SW}"/>
    <path d="M24 27 L21 31 L24 42 L27 31 Z" fill="#e84a3b" stroke="${O}" stroke-width="1.8"/>
    <circle cx="20.5" cy="15" r="1.3" fill="${O}"/><circle cx="27.5" cy="15" r="1.3" fill="${O}"/>`),
  staff: svg(`
    <path d="M13 17 a6 6 0 0 1 4 -10 a7 7 0 0 1 14 0 a6 6 0 0 1 4 10 Z" fill="#fff" stroke="${O}" stroke-width="${SW}"/>
    <rect x="14" y="16" width="20" height="5" rx="1.5" fill="#fff" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="24" cy="28" r="8" fill="#f1c27d" stroke="${O}" stroke-width="${SW}"/>
    <path d="M9 46 Q10 36 24 36 Q38 36 39 46" fill="#fff" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="21" cy="28" r="1.2" fill="${O}"/><circle cx="27" cy="28" r="1.2" fill="${O}"/>
    <path d="M21.5 31.5 q2.5 2 5 0" stroke="${O}" stroke-width="1.6" fill="none"/>`),
  level: svg(`
    <path d="M24 5 L40 23 H31 V42 H17 V23 H8 Z" fill="#23a38f" stroke="${O}" stroke-width="${SW}"/>
    ${shine(19, 24, 4, 14)}`),
  // --- yiyecekler ---
  simit: svg(`
    <ellipse cx="24" cy="38" rx="17" ry="4" fill="#000" opacity=".12"/>
    <circle cx="24" cy="23" r="15" fill="#c7752c" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="24" cy="23" r="6" fill="#fff6e8" stroke="${O}" stroke-width="${SW}"/>
    <path d="M12 17 a14 14 0 0 1 10 -8" stroke="#f0b062" stroke-width="4" fill="none"/>
    ${[[14, 27], [17, 33], [30, 33], [35, 25], [32, 14], [20, 12], [12, 21], [26, 35], [36, 19], [24, 10]].map(([x, y], k) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry=".9" transform="rotate(${k * 37} ${x} ${y})" fill="#fff3d6"/>`).join('')}`),
  cay: svg(`
    <ellipse cx="24" cy="40" rx="15" ry="4.5" fill="#e84a3b" stroke="${O}" stroke-width="${SW}"/>
    <path d="M15 8 H33 C33 16 27 19 28 24 C29 30 31 34 30 37 H18 C17 34 19 30 20 24 C21 19 15 16 15 8 Z" fill="#c2410c" stroke="${O}" stroke-width="${SW}"/>
    <path d="M15 8 H33 C33 11 32 12.5 31 13.5 H17 C16 12.5 15 11 15 8 Z" fill="#fff" opacity=".55"/>
    ${shine(18.5, 16, 3, 12)}`),
  misir: svg(`
    <path d="M14 42 Q10 28 17 18 L22 30 Z" fill="#7cb342" stroke="${O}" stroke-width="${SW}"/>
    <path d="M34 42 Q38 28 31 18 L26 30 Z" fill="#6aa84f" stroke="${O}" stroke-width="${SW}"/>
    <rect x="17" y="5" width="14" height="33" rx="7" fill="#f7c331" stroke="${O}" stroke-width="${SW}"/>
    ${[9, 14, 19, 24, 29, 34].map((y) => `<path d="M18 ${y} H30" stroke="#e0a41c" stroke-width="1.6"/>`).join('')}
    <path d="M24 6 V37" stroke="#e0a41c" stroke-width="1.6"/>
    <path d="M14 42 Q24 38 34 42" stroke="${O}" stroke-width="${SW}" fill="none"/>
    ${shine(19.5, 8, 3, 12)}`),
  midye: svg(`
    <path d="M6 30 Q8 10 30 9 Q42 12 42 24 Q40 36 22 38 Q8 38 6 30 Z" fill="#23283a" stroke="${O}" stroke-width="${SW}"/>
    <path d="M11 28 Q14 15 30 14 Q37 16 37 24 Q34 32 22 33 Q13 33 11 28 Z" fill="#f08a4b" stroke="${O}" stroke-width="2"/>
    ${[[18, 22], [24, 20], [30, 22], [22, 27], [28, 27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#a0522d"/>`).join('')}
    <path d="M34 36 a8 8 0 0 1 10 -6 L40 40 Z" fill="#f7dc2f" stroke="${O}" stroke-width="2"/>
    ${shine(14, 12, 8, 3)}`),
  doner: svg(`
    <path d="M12 8 Q24 4 36 8 L30 42 Q24 45 18 42 Z" fill="#f3e1b7" stroke="${O}" stroke-width="${SW}"/>
    <path d="M14 9 Q24 6 34 9 L33 15 Q24 13 15 15 Z" fill="#9c4a1a" stroke="${O}" stroke-width="2"/>
    <path d="M15 13 l3 -5 M21 12 l2 -6 M27 12 l1 -6 M32 13 l1 -5" stroke="#6aa84f" stroke-width="2.6"/>
    <circle cx="19" cy="12" r="2" fill="#e84a3b"/><circle cx="29" cy="11" r="2" fill="#e84a3b"/>
    <path d="M17 24 Q24 22 31 24 M18 32 Q24 30 30 32" stroke="#d9c08f" stroke-width="2" fill="none"/>`),
  lahmacun: svg(`
    <ellipse cx="24" cy="26" rx="20" ry="15" fill="#e8b46a" stroke="${O}" stroke-width="${SW}"/>
    <ellipse cx="24" cy="25" rx="16" ry="11.5" fill="#d8662f"/>
    ${[[16, 22], [24, 19], [31, 23], [20, 29], [28, 30], [24, 25]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#9c3a14"/>`).join('')}
    <path d="M14 18 l4 2 M30 17 l-3 3 M33 29 l-4 -1 M17 32 l3 -2" stroke="#5ea14a" stroke-width="2.6"/>
    <path d="M34 8 a7 7 0 0 1 9 7 L36 15 Z" fill="#f7dc2f" stroke="${O}" stroke-width="2"/>`),
  kumpir: svg(`
    <ellipse cx="24" cy="39" rx="19" ry="5" fill="#cfd6dd" stroke="${O}" stroke-width="${SW}"/>
    <ellipse cx="24" cy="28" rx="18" ry="11" fill="#9c6b3c" stroke="${O}" stroke-width="${SW}"/>
    <ellipse cx="24" cy="24" rx="14" ry="7" fill="#fff3c4" stroke="${O}" stroke-width="2"/>
    <rect x="15" y="19" width="5" height="4" rx="1" fill="#e84a3b"/><rect x="22" y="17" width="5" height="4" rx="1" fill="#5ea14a"/>
    <rect x="29" y="20" width="4" height="4" rx="1" fill="#f7c331"/><circle cx="19" cy="26" r="2" fill="#8e44ad"/><circle cx="28" cy="26" r="2" fill="#e67e22"/>`),
  kunefe: svg(`
    <ellipse cx="24" cy="31" rx="20" ry="11" fill="#b8683a" stroke="${O}" stroke-width="${SW}"/>
    <ellipse cx="24" cy="27" rx="17" ry="8.5" fill="#e8922f" stroke="${O}" stroke-width="2"/>
    <path d="M11 26 Q24 20 37 26" stroke="#f7b955" stroke-width="2.2" fill="none"/>
    ${[[16, 26], [21, 24], [27, 25], [32, 27], [24, 29], [19, 30], [29, 30]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2.6" height="2" rx=".6" fill="#6abf4b"/>`).join('')}
    <path d="M18 12 q-3 -4 0 -7 M24 12 q-3 -4 0 -7 M30 12 q-3 -4 0 -7" stroke="#cfcfcf" stroke-width="2.2" fill="none"/>`),
  // --- semte özel lezzetler ---
  balik: svg(`
    <path d="M5 30 Q6 20 24 19 Q42 20 43 30 Q42 40 24 40 Q6 40 5 30 Z" fill="#e8b46a" stroke="${O}" stroke-width="${SW}"/>
    <path d="M8 27 Q24 20 40 27 L39 31 Q24 26 9 31 Z" fill="#6aa84f" stroke="${O}" stroke-width="2"/>
    <path d="M10 22 Q22 10 36 18 L43 13 L41 22 L43 29 L36 25 Q22 30 10 22 Z" fill="#9fb4c4" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="17" cy="20" r="1.7" fill="${O}"/>
    <path d="M23 17 q2 3 0 7 M28 16.5 q2 3.5 0 8" stroke="#6f8797" stroke-width="1.8" fill="none"/>
    <circle cx="33" cy="31" r="3" fill="#e84a3b" stroke="${O}" stroke-width="1.6"/>
    ${shine(13, 33, 10, 3)}`),
  kokorec: svg(`
    <path d="M6 30 Q5 17 24 15 Q43 17 42 30 Q41 38 24 38 Q7 38 6 30 Z" fill="#e2a85c" stroke="${O}" stroke-width="${SW}"/>
    <path d="M9 28 Q24 16 39 28 Q24 33 9 28 Z" fill="#8a4a22" stroke="${O}" stroke-width="2"/>
    ${[[15, 26], [20, 23], [25, 26], [30, 23], [34, 27], [22, 28], [28, 29]].map(([x, y], k) => `<rect x="${x - 1.6}" y="${y - 1.4}" width="3.4" height="2.8" rx=".8" fill="${k % 3 === 0 ? '#e84a3b' : k % 3 === 1 ? '#c2703a' : '#5ea14a'}"/>`).join('')}
    <path d="M12 12 q-3 -4 0 -7 M24 10 q-3 -4 0 -7 M36 12 q-3 -4 0 -7" stroke="#cfcfcf" stroke-width="2.2" fill="none"/>
    ${shine(12, 33, 12, 3)}`),
  baklava: svg(`
    <ellipse cx="24" cy="38" rx="19" ry="5" fill="#b9c2ca" stroke="${O}" stroke-width="${SW}"/>
    <path d="M24 8 L42 24 L24 38 L6 24 Z" fill="#d9952b" stroke="${O}" stroke-width="${SW}"/>
    <path d="M24 8 L42 24 L24 30 L6 24 Z" fill="#f2c058" stroke="${O}" stroke-width="2"/>
    <path d="M11 26.5 L24 33 L37 26.5 M9 29 L24 36 L39 29" stroke="#a86a16" stroke-width="1.6" fill="none"/>
    <ellipse cx="24" cy="21" rx="6" ry="3.6" fill="#6abf4b" stroke="${O}" stroke-width="1.8"/>
    ${shine(13, 19, 6, 2.6)}`),
  tursu: svg(`
    <rect x="13" y="4" width="22" height="8" rx="3" fill="#e84a3b" stroke="${O}" stroke-width="${SW}"/>
    <path d="M11 16 Q11 12 15 12 H33 Q37 12 37 16 V39 Q37 44 32 44 H16 Q11 44 11 39 Z" fill="#cfeec0" stroke="${O}" stroke-width="${SW}"/>
    <rect x="15" y="19" width="6" height="21" rx="3" fill="#5d9a3a" stroke="${O}" stroke-width="1.8"/>
    <rect x="23" y="22" width="6" height="18" rx="3" fill="#74b34a" stroke="${O}" stroke-width="1.8"/>
    <circle cx="33" cy="26" r="2.6" fill="#e84a3b" stroke="${O}" stroke-width="1.6"/>
    <circle cx="33" cy="35" r="2.6" fill="#f08a4b" stroke="${O}" stroke-width="1.6"/>
    ${shine(14, 15, 3, 10)}`),
  dondurma: svg(`
    <path d="M14 24 H34 L24 46 Z" fill="#e2a85c" stroke="${O}" stroke-width="${SW}"/>
    <path d="M18 27 l10 10 M24 25 l7 7 M30 27 l-10 10 M24 25 l-6 6" stroke="#b97a2e" stroke-width="1.5"/>
    <circle cx="17" cy="19" r="8" fill="#f7a8c0" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="31" cy="19" r="8" fill="#fff3d6" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="24" cy="11" r="8" fill="#9ad6a3" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="27" cy="4.5" r="2.6" fill="#e84a3b" stroke="${O}" stroke-width="1.6"/>
    ${shine(19, 7, 5, 2.6)}`),
  waffle: svg(`
    <ellipse cx="24" cy="40" rx="19" ry="4.5" fill="#cfd6dd" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="24" cy="23" r="17" fill="#e0a441" stroke="${O}" stroke-width="${SW}"/>
    <path d="M12 12 L36 34 M18 8 L40 28 M8 18 L30 38 M36 12 L12 34 M30 8 L8 28 M40 18 L18 38" stroke="#b97a2e" stroke-width="2"/>
    <path d="M13 22 Q16 14 24 16 Q33 13 35 21 Q37 28 29 28 Q24 33 18 28 Q12 28 13 22 Z" fill="#5a3320" stroke="${O}" stroke-width="2"/>
    <circle cx="20" cy="21" r="3" fill="#e84a3b" stroke="${O}" stroke-width="1.5"/>
    <circle cx="28" cy="22" r="3" fill="#f7dc2f" stroke="${O}" stroke-width="1.5"/>
    <circle cx="24" cy="26" r="2.4" fill="#fff6e8" stroke="${O}" stroke-width="1.4"/>`),
  // --- ustalık ve mevsimler ---
  mastery: svg(`
    <path d="M12 26 Q4 24 6 15 Q8 8 16 10 Q18 3 26 4 Q33 4 34 10 Q42 9 43 17 Q44 25 36 26 V36 H12 Z" fill="#fff6e8" stroke="${O}" stroke-width="${SW}"/>
    <rect x="12" y="34" width="24" height="8" rx="2.5" fill="#f7c331" stroke="${O}" stroke-width="${SW}"/>
    <path d="M24 13 l2.3 4.8 5.2 .7 -3.8 3.6 .9 5.2 -4.6 -2.5 -4.6 2.5 .9 -5.2 -3.8 -3.6 5.2 -.7 Z" fill="#f08a4b" stroke="${O}" stroke-width="1.6"/>`),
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
  camera: svg(`
    <path d="M6 16 a4 4 0 0 1 4 -4 H16 L19 7 H29 L32 12 H38 a4 4 0 0 1 4 4 V36 a4 4 0 0 1 -4 4 H10 a4 4 0 0 1 -4 -4 Z" fill="#2f6fa3" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="24" cy="26" r="9" fill="#fff6e8" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="24" cy="26" r="5" fill="#14233a"/>
    <circle cx="22" cy="24" r="1.6" fill="#fff"/>
    <circle cx="36" cy="17" r="2" fill="#f7c331"/>`),
  // --- sokak süsleri ---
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
  d_cathouse: svg(`
    <path d="M6 22 L24 6 L42 22 Z" fill="#e84a3b" stroke="${O}" stroke-width="${SW}"/>
    <rect x="10" y="22" width="28" height="20" rx="2" fill="#e0a96d" stroke="${O}" stroke-width="${SW}"/>
    <path d="M18 42 V33 a6 6 0 0 1 12 0 V42 Z" fill="#3b2a20"/>
    <path d="M20.5 34 l1.5 -3 l1.5 3 M24.5 34 l1.5 -3 l1.5 3" fill="#f2b632" stroke="#f2b632" stroke-width="1"/>
    <circle cx="22" cy="37" r="1" fill="#9fe3a0"/><circle cx="26" cy="37" r="1" fill="#9fe3a0"/>`),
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
  u_speed: svg(`<path d="M27 4 L10 27 H22 L19 44 L38 20 H26 Z" fill="#f7c331" stroke="${O}" stroke-width="${SW}"/>${shine(22, 10, 3, 9)}`),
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
  trophy: svg(`
    <path d="M14 6 H34 V18 a10 10 0 0 1 -20 0 Z" fill="#f7c331" stroke="${O}" stroke-width="${SW}"/>
    <path d="M14 9 H7 a7 7 0 0 0 8 10 M34 9 H41 a7 7 0 0 1 -8 10" fill="none" stroke="${O}" stroke-width="${SW}"/>
    <rect x="21" y="27" width="6" height="8" fill="#e0a41c" stroke="${O}" stroke-width="${SW}"/>
    <rect x="14" y="35" width="20" height="7" rx="2" fill="#8a5a3a" stroke="${O}" stroke-width="${SW}"/>
    ${shine(18, 9, 3, 9)}`),
  lock: svg(`
    <path d="M15 22 V15 a9 9 0 0 1 18 0 V22" fill="none" stroke="${O}" stroke-width="5"/>
    <path d="M15 22 V15 a9 9 0 0 1 18 0 V22" fill="none" stroke="#b7aa98" stroke-width="2"/>
    <rect x="9" y="21" width="30" height="22" rx="4" fill="#b7aa98" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="24" cy="31" r="3" fill="${O}"/><path d="M24 31 V37" stroke="${O}" stroke-width="3"/>`),
  // --- maskot: Usta ---
  mascot: svg(`
    <circle cx="32" cy="34" r="26" fill="#ffe08a" stroke="${O}" stroke-width="${SW}"/>
    <path d="M12 58 Q14 44 32 44 Q50 44 52 58" fill="#fff" stroke="${O}" stroke-width="${SW}"/>
    <path d="M27 44 L32 50 L37 44" fill="#e84a3b" stroke="${O}" stroke-width="2"/>
    <circle cx="32" cy="30" r="14" fill="#f1c27d" stroke="${O}" stroke-width="${SW}"/>
    <circle cx="18.5" cy="31" r="3" fill="#f1c27d" stroke="${O}" stroke-width="2"/>
    <circle cx="45.5" cy="31" r="3" fill="#f1c27d" stroke="${O}" stroke-width="2"/>
    <path d="M18 22 Q18 8 32 8 Q46 8 46 22 Z" fill="#fff" stroke="${O}" stroke-width="${SW}"/>
    <path d="M17 22 H47" stroke="${O}" stroke-width="${SW}"/>
    <path d="M22 13 Q32 10 42 13" stroke="#e84a3b" stroke-width="3" fill="none"/>
    <circle cx="27" cy="28" r="1.9" fill="${O}"/><circle cx="37" cy="28" r="1.9" fill="${O}"/>
    <circle cx="27.6" cy="27.3" r=".6" fill="#fff"/><circle cx="37.6" cy="27.3" r=".6" fill="#fff"/>
    <path d="M24 24 q3 -2 6 0 M34 24 q3 -2 6 0" stroke="${O}" stroke-width="1.8" fill="none"/>
    <path d="M32 31 q-2 2 0 3" stroke="#c98a5a" stroke-width="2" fill="none"/>
    <path d="M22 36 Q27 32 32 35 Q37 32 42 36 Q38 39 32 37 Q26 39 22 36 Z" fill="#4a2c17" stroke="${O}" stroke-width="1.6"/>
    <path d="M28 40 q4 3 8 0" stroke="${O}" stroke-width="1.8" fill="none"/>
    <circle cx="23" cy="33" r="2.2" fill="#ff8fa3" opacity=".6"/><circle cx="41" cy="33" r="2.2" fill="#ff8fa3" opacity=".6"/>
  `, 64),
  // --- hava ---
  sun: svg(`<circle cx="24" cy="24" r="9" fill="#f7c331" stroke="${O}" stroke-width="${SW}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M24 6 V10" transform="rotate(${a} 24 24)" stroke="#f2a516" stroke-width="3.4"/>`).join('')}`),
  moon: svg(`<path d="M30 6 A18 18 0 1 0 42 30 A14 14 0 1 1 30 6 Z" fill="#ffe08a" stroke="${O}" stroke-width="${SW}"/><circle cx="34" cy="12" r="1.5" fill="#fff"/><circle cx="40" cy="18" r="1" fill="#fff"/>`),
  cloud: svg(`<path d="M12 36 a8 8 0 0 1 1 -16 a11 11 0 0 1 21 -2 a8 8 0 0 1 2 18 Z" fill="#fff" stroke="${O}" stroke-width="${SW}"/>`),
  snow: svg(`<path d="M12 26 a8 8 0 0 1 1 -16 a11 11 0 0 1 21 -2 a8 8 0 0 1 2 18 Z" fill="#eef3f8" stroke="${O}" stroke-width="${SW}"/>${[[15, 35], [24, 39], [33, 35]].map(([x, y]) => `<g stroke="#5aa9f5" stroke-width="2.2"><path d="M${x - 4} ${y} H${x + 4}"/><path d="M${x - 2.6} ${y - 3.4} L${x + 2.6} ${y + 3.4}"/><path d="M${x - 2.6} ${y + 3.4} L${x + 2.6} ${y - 3.4}"/></g>`).join('')}`),
  rain: svg(`<path d="M12 28 a8 8 0 0 1 1 -16 a11 11 0 0 1 21 -2 a8 8 0 0 1 2 18 Z" fill="#dfe6ee" stroke="${O}" stroke-width="${SW}"/><path d="M16 33 l-2 6 M24 33 l-2 6 M32 33 l-2 6" stroke="#2f6fa3" stroke-width="3"/>`),
};


export function icon(name: string, cls = ''): string {
  const s = ICONS[name] ?? '';
  return cls ? s.replace('class="ico"', `class="ico ${cls}"`) : s;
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
