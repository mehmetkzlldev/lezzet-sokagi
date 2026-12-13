// Ana görseller 4×4, liman görseli 2×2 hücreden oluşur.
// Yollar style.css içinde tutulur. Tek dosyalık sürümde de her görsel bir kez gömülür.
const sheets = {
  buttons: [
    'shop', 'street', 'ledger', 'tasks',
    'move', 'gear', 'camera', 'boost',
    'staff', 'manager', 'level', 'mastery',
    'gift', 'trophy', 'lock', 'block',
  ],
  base: [
    'simit', 'tost', 'misir', 'midyeDolma',
    'midyeTava', 'ekmek', 'lavas', 'lahmacun',
    'patates', 'kunefe', 'baklava', 'waffle',
    'kase', 'kulah', 'cay', 'ayran',
  ],
  extras: [
    'peynir', 'domates', 'marul', 'limon',
    'kasar', 'sucuk', 'tereyag', 'tuz',
    'sos', 'et', 'tursuT', 'misirT',
    'fistik', 'kaymak', 'serbet', 'limonata',
  ],
  special: [
    'sogan', 'lahana', 'tarator', 'cikolata',
    'baharat', 'sosis', 'biber', 'sade',
    'cikoD', 'visne', 'cilek', 'muz',
    'kokorecEt', 'balikIz', 'oralet', 'salgam',
  ],
  shops: [
    'doner', 'kumpir', 'balik', 'kokorec',
    'tursu', 'dondurma', 'midye', 'tursuSuyu',
    'oven', 'press', 'grill', 'pan',
    'spit', 'coin', 'star', 'gem',
  ],
};

function cell(sheet: string, index: number, size = 4): string {
  const x = index % size * 100 / (size - 1);
  const y = Math.floor(index / size) * 100 / (size - 1);
  return `<span class="ico sprite art-${sheet}" aria-hidden="true" style="background-position:${x}% ${y}%"></span>`;
}

export const sprites = new Map<string, string>();
for (const [sheet, names] of Object.entries(sheets)) {
  names.forEach((name, i) => sprites.set(name, cell(sheet, i)));
}

['ferry', 'mascot', 'd_cathouse', 'u_speed'].forEach((name, i) => sprites.set(name, cell('harbor', i, 2)));

export const portraitCount = 8;
export function portrait(person: number, mood: 0 | 1 | 2 | 3): string {
  return cell(person < 4 ? 'people' : 'people2', (person % 4) * 4 + mood);
}
