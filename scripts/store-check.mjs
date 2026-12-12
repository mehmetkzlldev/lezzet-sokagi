// Mağaza metinlerini denetler (docs/store/listing-<dil>.md):
//  - her alanın karakter sınırı ve boş olmaması,
//  - metinde geçen sayıların ve adların oyunun verisiyle aynı olması,
//  - App Store anahtar kelime kuralları (boşluksuz, ad kelimeleri tekrarlanmaz).
// Kullanım: node scripts/store-check.mjs      Sorun varsa sorunları yazar ve 1 ile çıkar.
// Kaynak hikâye: production/epics/magaza-hazirligi/story-005-magaza-metinleri.md
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DISTRICTS, SEASONS, DECOR, UPGRADES, ACHIEVEMENTS } from '../src/game/data.ts';
import { KITCHENS, COOK_DAYS } from '../src/game/kitchens.ts';

/** Mağaza alan sınırları (karakter). App Store: name, subtitle, promo, description, keywords, whatsnew;
 *  Google Play: name (başlık), short, description. */
export const LIMITS = { name: 30, subtitle: 30, short: 80, promo: 170, description: 4000, keywords: 100, whatsnew: 4000 };
const LANGS = ['tr', 'en'];

/** Metindeki "N <şey>" iddiaları ve koddaki doğru değerleri */
const CLAIMS = [
  { what: 'mutfak', value: KITCHENS.length, tr: /(\d+) mutfak/g, en: /(\d+) kitchens/g },
  { what: 'mutfak başına gün', value: COOK_DAYS, tr: /(\d+) gün/g, en: /(\d+) days/g },
  { what: 'semt', value: DISTRICTS.length, tr: /(\d+) semt/g, en: /(\d+) districts/g },
  { what: 'mevsim etkinliği', value: SEASONS.length, tr: /(\d+) mevsim/g, en: /(\d+) seasonal/g },
  { what: 'sokak süsü', value: DECOR.length, tr: /(\d+) sokak süsü/g, en: /(\d+) street decorations/g },
  { what: 'Esnaf Defteri geliştirmesi', value: UPGRADES.length, tr: /(\d+) Esnaf Defteri/g, en: /(\d+) ledger upgrades/g },
  { what: 'başarım', value: ACHIEVEMENTS.length, tr: /(\d+) başarım/g, en: /(\d+) achievements/g },
];

/** `## anahtar` başlıklarına göre alanları ayırır; HTML yorumları atılır */
export function parseListing(md) {
  const out = {};
  const parts = md.split(/^## (\w+)[ \t]*\r?$/m);
  for (let i = 1; i < parts.length; i += 2) out[parts[i]] = parts[i + 1].replace(/<!--[\s\S]*?-->/g, '').trim();
  return out;
}

const len = (s) => [...s].length;

export function checkListing(lang, f) {
  const problems = [];
  for (const [key, max] of Object.entries(LIMITS)) {
    const v = f[key];
    if (!v) { problems.push(`${lang}.${key}: boş ya da yok`); continue; }
    if (len(v) > max) problems.push(`${lang}.${key}: ${len(v)} karakter, sınır ${max}`);
  }
  const all = Object.values(f).join('\n');
  for (const c of CLAIMS) {
    for (const m of all.matchAll(c[lang])) {
      if (Number(m[1]) !== c.value) problems.push(`${lang}: "${m[0]}" yazıyor, oyunda ${c.value} ${c.what} var`);
    }
  }
  const desc = f.description || '';
  for (const d of DISTRICTS) if (!desc.includes(d.name[lang])) problems.push(`${lang}.description: semt adı eksik: ${d.name[lang]}`);
  for (const s of SEASONS) if (!desc.includes(s.name[lang])) problems.push(`${lang}.description: etkinlik adı koddakiyle aynı değil ya da eksik: ${s.name[lang]}`);
  const kw = f.keywords || '';
  if (/\s/.test(kw)) problems.push(`${lang}.keywords: boşluk var (App Store virgülden sonraki boşluğu da sayar)`);
  const nameWords = (f.name || '').toLocaleLowerCase(lang).split(/\s+/);
  for (const w of kw.toLocaleLowerCase(lang).split(',')) if (nameWords.includes(w)) problems.push(`${lang}.keywords: "${w}" uygulama adında zaten var`);
  return problems;
}

// Doğrudan çalıştırıldıysa denetle ve raporla
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = new URL('../docs/store/', import.meta.url);
  let problems = [];
  for (const lang of LANGS) {
    const f = parseListing(readFileSync(new URL(`listing-${lang}.md`, root), 'utf8'));
    console.log(`\n${lang}: ` + Object.keys(LIMITS).map((k) => `${k} ${f[k] ? len(f[k]) : 0}/${LIMITS[k]}`).join(' · '));
    problems = problems.concat(checkListing(lang, f));
  }
  if (problems.length) {
    console.log('\nSORUN:\n' + problems.map((p) => '  - ' + p).join('\n'));
    process.exit(1);
  }
  console.log('\nMağaza metinleri temiz.');
}
