// Oyun verileri: dükkânlar, süslemeler, geliştirmeler, semtler, görevler, başarımlar.
// Ekonomi sayıları scripts/balance.ts ile ayarlandı.

export type Lang = 'tr' | 'en';
export type L10n = { tr: string; en: string };

/** Günün dört bölümü için talep çarpanları: sabah, öğle, akşam, gece */
export type DayCurve = [number, number, number, number];

export interface ShopDef {
  id: string;
  name: L10n;
  item: L10n;
  icon: string;
  /** Bir müşteri başına fiyat (seviye 1) */
  price: number;
  /** Bir çalışanın bir müşteriye hizmet süresi (sn) */
  prep: number;
  /** Temel talep (müşteri / sn) */
  demand: number;
  /** İlk seviyenin (açılışın) maliyeti; sonraki seviyeler bunun üstel artışı */
  cost: number;
  growth: number;
  /** 2. çalışanın maliyeti; sonrakiler ×staffGrowth */
  staffCost: number;
  managerCost: number;
  curve: DayCurve;
  /** Hava durumuna göre çarpanlar */
  rain: number;
  /** Kar yağarken talep çarpanı */
  snow: number;
  sun: number;
  color: number;
  awning: [string, string];
}

export const MAX_STAFF = 8;
/** Elle servis: çalışanların yetişemediği müşteriler tezgâhta bekler, oyuncu dokunarak servis eder */
export const HAND = {
  /** Bir müşterinin bekleme sabrı (sn) */
  patience: 14,
  /** Bir tezgâhta aynı anda bekleyebilecek müşteri */
  maxWaiting: 4,
  /** Bir tezgâha elle servis için gelen en çok müşteri (müşteri/sn) */
  maxRate: 0.7,
  /** Hiç bekletmeden servis edilince bahşiş (fiyatın oranı); bekledikçe azalır */
  tipMax: 0.5,
  /** Kombo: bu süre içinde art arda servis edilirse sayaç artar (sn) */
  comboWindow: 3,
  /** Kombo başına ek kazanç ve en yüksek kombo */
  comboStep: 0.1,
  comboMax: 10,
};
/** Fiyat politikası: ucuz talebi artırır, pahalı müşteri başına kazancı artırır.
 *  Çalışanlar yetişemiyorsa (kuyruk) pahalı, boşta kalıyorsa ucuz daha kârlıdır. */
export type PriceTier = 0 | 1 | 2;
export const PRICE_TIERS: { id: 'cheap' | 'normal' | 'premium'; price: number; demand: number }[] = [
  { id: 'cheap', price: 0.8, demand: 1.35 },
  { id: 'normal', price: 1, demand: 1 },
  { id: 'premium', price: 1.3, demand: 0.72 },
];

/** Müşteri memnuniyeti (0..100): talebi ×0,85 ile ×1,15 arasında etkiler */
export const SATISFACTION = {
  start: 70,
  /** Hızlı (bahşişli) elle servis başına artış */
  fastServe: 0.6,
  /** Sabrı bitip giden müşteri başına düşüş */
  lost: 4,
  /** Dakikada başlangıç değerine doğru kayma */
  driftPerMin: 1.5,
  /** Talep çarpanı: min + aralık × memnuniyet/100 */
  demandMin: 0.85,
  demandRange: 0.3,
};

/** Tarif sırasına göre fiyat çarpanı (1., 2., 3. tarif) */
export const RECIPE_PRICE = [1, 1.4, 2];

/** Usta eğitimi: her kademe hizmet hızını ve fiyatı kalıcı (o semt için) artırır */
export const MAX_MASTERY = 5;
export const MASTERY_SPEED = 0.15;
export const MASTERY_PRICE = 0.08;
export const MASTERY_TITLES: L10n[] = [
  { tr: 'Çırak', en: 'Apprentice' },
  { tr: 'Kalfa', en: 'Journeyman' },
  { tr: 'Usta', en: 'Master' },
  { tr: 'Baş Usta', en: 'Head Master' },
  { tr: 'Üstat', en: 'Grand Master' },
  { tr: 'Efsane Usta', en: 'Legendary Master' },
];
export const STAFF_GROWTH = 4.2;
export const MILESTONES = [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];

export const SHOPS: ShopDef[] = [
  {
    id: 'simit', name: { tr: 'Simit Tezgâhı', en: 'Simit Stand' }, item: { tr: 'simit', en: 'simit' }, icon: '🥯',
    price: 1.5, prep: 1.2, demand: 1.2, cost: 4, growth: 1.07, staffCost: 25, managerCost: 900,
    curve: [1.7, 1.0, 0.75, 0.55], rain: 0.9, snow: 0.95, sun: 1.05, color: 0xd9822b, awning: ['#e84a3b', '#fff6e8'],
  },
  {
    id: 'cay', name: { tr: 'Çay Ocağı', en: 'Tea House' }, item: { tr: 'çay', en: 'tea' }, icon: '🍵',
    price: 22, prep: 2, demand: 0.9, cost: 60, growth: 1.15, staffCost: 400, managerCost: 12000,
    curve: [1.45, 1.0, 1.15, 0.6], rain: 1.7, snow: 2.1, sun: 0.9, color: 0x8b2e1f, awning: ['#2f7a4f', '#fff6e8'],
  },
  {
    id: 'misir', name: { tr: 'Mısır Arabası', en: 'Corn Cart' }, item: { tr: 'mısır', en: 'corn' }, icon: '🌽',
    price: 150, prep: 3, demand: 0.6, cost: 720, growth: 1.14, staffCost: 4800, managerCost: 90000,
    curve: [0.6, 1.2, 1.4, 0.8], rain: 0.7, snow: 0.85, sun: 1.3, color: 0xf2c230, awning: ['#f2a516', '#fff6e8'],
  },
  {
    id: 'midye', name: { tr: 'Midyeci', en: 'Mussel Stall' }, item: { tr: 'midye', en: 'mussel' }, icon: '🦪',
    price: 720, prep: 4, demand: 0.5, cost: 8640, growth: 1.13, staffCost: 58000, managerCost: 480000,
    curve: [0.45, 0.8, 1.3, 1.65], rain: 0.8, snow: 0.6, sun: 1.2, color: 0x2c3e66, awning: ['#2b6cb0', '#fff6e8'],
  },
  {
    id: 'doner', name: { tr: 'Dönerci', en: 'Döner Shop' }, item: { tr: 'döner', en: 'döner' }, icon: '🥙',
    price: 5400, prep: 5, demand: 0.4, cost: 1.35e5, growth: 1.12, staffCost: 9e5, managerCost: 1.2e6,
    curve: [0.6, 1.65, 1.1, 0.85], rain: 1.0, snow: 1.15, sun: 1.0, color: 0x9c4a1a, awning: ['#c0392b', '#ffd35c'],
  },
  {
    id: 'lahmacun', name: { tr: 'Lahmacun Fırını', en: 'Lahmacun Oven' }, item: { tr: 'lahmacun', en: 'lahmacun' }, icon: '🫓',
    price: 21600, prep: 6, demand: 0.3, cost: 2e6, growth: 1.11, staffCost: 1.3e7, managerCost: 1e7,
    curve: [0.55, 1.5, 1.25, 0.7], rain: 1.1, snow: 1.2, sun: 0.95, color: 0xb5651d, awning: ['#8e44ad', '#fff6e8'],
  },
  {
    id: 'kumpir', name: { tr: 'Kumpirci', en: 'Kumpir Stand' }, item: { tr: 'kumpir', en: 'kumpir' }, icon: '🥔',
    price: 77700, prep: 7, demand: 0.25, cost: 3e7, growth: 1.1, staffCost: 2e8, managerCost: 1.11e8,
    curve: [0.4, 1.0, 1.5, 1.1], rain: 0.85, snow: 1.25, sun: 1.15, color: 0xc9a227, awning: ['#16a085', '#fff6e8'],
  },
  {
    id: 'kunefe', name: { tr: 'Künefeci', en: 'Künefe Shop' }, item: { tr: 'künefe', en: 'künefe' }, icon: '🍮',
    price: 291500, prep: 8, demand: 0.2, cost: 4.5e8, growth: 1.09, staffCost: 3e9, managerCost: 5.55e8,
    curve: [0.35, 0.85, 1.5, 1.3], rain: 1.25, snow: 1.6, sun: 0.9, color: 0xe67e22, awning: ['#d35400', '#ffe9a8'],
  },
];

/** Tarif defteri: dükkân seviye atladıkça menüsüne yeni tarifler girer, her yeni tarif talebi artırır */
export const RECIPE_LEVELS = [1, 15, 60];
export const RECIPE_DEMAND = 0.1;
export function recipeCount(level: number): number {
  let c = 0;
  for (const l of RECIPE_LEVELS) if (level >= l) c++;
  return c;
}

/** Dükkân menüleri (tarifler). Sıra RECIPE_LEVELS ile aynıdır. */
export const MENU: Record<string, { tr: string[]; en: string[] }> = {
  simit: { tr: ['Simit', 'Poğaça', 'Açma'], en: ['Simit', 'Pastry', 'Soft bun'] },
  cay: { tr: ['Çay', 'Oralet', 'Salep'], en: ['Tea', 'Orange tea', 'Salep'] },
  misir: { tr: ['Közde', 'Haşlama', 'Kestane'], en: ['Grilled', 'Boiled', 'Chestnuts'] },
  midye: { tr: ['Dolma', 'Tava', 'Limonlu'], en: ['Stuffed', 'Fried', 'With lemon'] },
  doner: { tr: ['Dürüm', 'Ekmek arası', 'Porsiyon'], en: ['Wrap', 'Sandwich', 'Plate'] },
  lahmacun: { tr: ['Acılı', 'Acısız', 'Ayran'], en: ['Spicy', 'Mild', 'Ayran'] },
  kumpir: { tr: ['Kaşarlı', 'Karışık', 'Sosisli'], en: ['Cheese', 'Mixed', 'Sausage'] },
  kunefe: { tr: ['Sade', 'Fıstıklı', 'Kaymaklı'], en: ['Plain', 'Pistachio', 'With cream'] },
  balik: { tr: ['Balık ekmek', 'Hamsi tava', 'Turşu suyu'], en: ['Fish bread', 'Fried anchovy', 'Pickle juice'] },
  kokorec: { tr: ['Çeyrek', 'Yarım', 'Porsiyon'], en: ['Quarter', 'Half', 'Plate'] },
  baklava: { tr: ['Fıstıklı', 'Cevizli', 'Şöbiyet'], en: ['Pistachio', 'Walnut', 'Şöbiyet'] },
  tursu: { tr: ['Karışık', 'Acılı', 'Turşu suyu'], en: ['Mixed', 'Spicy', 'Pickle juice'] },
  dondurma: { tr: ['Sade', 'Çikolata', 'Vişne'], en: ['Plain', 'Chocolate', 'Sour cherry'] },
  waffle: { tr: ['Çikolatalı', 'Meyveli', 'Karışık'], en: ['Chocolate', 'Fruit', 'Mixed'] },
};

/** Semte özel dükkânların ortak ekonomisi (9. sıra). Hepsi aynı maliyet eğrisini kullanır;
 *  farkları gün eğrisi, hava duyarlılığı ve görünümdür. */
const DS = { price: 1.09e6, prep: 9, demand: 0.16, cost: 6.75e9, growth: 1.08, staffCost: 4.5e10, managerCost: 2.8e9 };

/** Her semtin kendine has dükkânı. Sıra DISTRICTS ile aynıdır. */
export const DISTRICT_SHOPS: ShopDef[] = [
  { ...DS, id: 'balik', name: { tr: 'Balık Ekmekçi', en: 'Fish Sandwich Boat' }, item: { tr: 'balık ekmek', en: 'fish sandwich' }, icon: '🐟',
    curve: [0.5, 1.5, 1.35, 0.65], rain: 0.8, snow: 0.75, sun: 1.25, color: 0x2a7fa8, awning: ['#1f6fa3', '#fff6e8'] },
  { ...DS, id: 'kokorec', name: { tr: 'Kokoreççi', en: 'Kokoreç Grill' }, item: { tr: 'kokoreç', en: 'kokoreç' }, icon: '🌯',
    curve: [0.3, 0.8, 1.3, 1.6], rain: 0.95, snow: 1.1, sun: 1.0, color: 0x7a3b1d, awning: ['#2d3436', '#ffd35c'] },
  { ...DS, id: 'baklava', name: { tr: 'Baklavacı', en: 'Baklava Shop' }, item: { tr: 'baklava', en: 'baklava' }, icon: '🍯',
    curve: [0.6, 1.2, 1.4, 0.8], rain: 1.15, snow: 1.3, sun: 0.95, color: 0xc9902b, awning: ['#1e7d4f', '#ffe9a8'] },
  { ...DS, id: 'tursu', name: { tr: 'Turşucu', en: 'Pickle Shop' }, item: { tr: 'turşu suyu', en: 'pickle juice' }, icon: '🥒',
    curve: [0.7, 1.35, 1.25, 0.7], rain: 1.0, snow: 1.2, sun: 1.1, color: 0x5d8a3a, awning: ['#e94f64', '#fff6e8'] },
  { ...DS, id: 'dondurma', name: { tr: 'Dondurmacı', en: 'Ice Cream Parlor' }, item: { tr: 'dondurma', en: 'ice cream' }, icon: '🍦',
    curve: [0.4, 1.4, 1.5, 0.7], rain: 0.6, snow: 0.45, sun: 1.6, color: 0xf2a0b5, awning: ['#f48fb1', '#fff6e8'] },
  { ...DS, id: 'waffle', name: { tr: 'Waffle Büfesi', en: 'Waffle Kiosk' }, item: { tr: 'waffle', en: 'waffle' }, icon: '🧇',
    curve: [0.45, 0.95, 1.55, 1.05], rain: 0.9, snow: 1.15, sun: 1.1, color: 0xd9a441, awning: ['#c1121f', '#fff6e8'] },
];

/** Semte özel dükkânın SHOPS içindeki sırası */
export const DISTRICT_SLOT = SHOPS.length;
SHOPS.push({ ...DISTRICT_SHOPS[0] });

export interface DecorDef {
  id: string;
  name: L10n;
  icon: string;
  cost: number;
  /** Tüm talebe çarpımsal bonus */
  demand: number;
  /** Ek etki */
  nightBonus?: number;
  cats?: number;
}

export const DECOR: DecorDef[] = [
  { id: 'bench', name: { tr: 'Bankler', en: 'Benches' }, icon: '🪑', cost: 6000, demand: 0.12 },
  { id: 'flowers', name: { tr: 'Çiçek Saksıları', en: 'Flower Pots' }, icon: '🌷', cost: 75000, demand: 0.12 },
  { id: 'lamps', name: { tr: 'Sokak Fenerleri', en: 'Street Lamps' }, icon: '🏮', cost: 7.2e5, demand: 0.15, nightBonus: 0.4 },
  { id: 'cathouse', name: { tr: 'Kedi Evi', en: 'Cat House' }, icon: '🐈', cost: 5.7e6, demand: 0.15, cats: 3 },
  { id: 'fountain', name: { tr: 'Çeşme', en: 'Fountain' }, icon: '⛲', cost: 4.8e7, demand: 0.2, cats: 1 },
  { id: 'trees', name: { tr: 'Çınar Ağaçları', en: 'Plane Trees' }, icon: '🌳', cost: 4.2e8, demand: 0.2, cats: 1 },
  { id: 'musician', name: { tr: 'Sokak Müzisyeni', en: 'Street Musician' }, icon: '🎻', cost: 3.9e9, demand: 0.25, cats: 1 },
  { id: 'lights', name: { tr: 'Işık Zinciri', en: 'String Lights' }, icon: '💡', cost: 3.6e10, demand: 0.25, nightBonus: 0.5 },
  { id: 'tram', name: { tr: 'Nostaljik Tramvay', en: 'Heritage Tram' }, icon: '🚋', cost: 3.75e11, demand: 0.3 },
  { id: 'balloons', name: { tr: 'Balon Satıcısı', en: 'Balloon Seller' }, icon: '🎈', cost: 4.5e12, demand: 0.3, cats: 1 },
  { id: 'gulls', name: { tr: 'Martı Yemliği', en: 'Gull Feeder' }, icon: '🕊️', cost: 6e13, demand: 0.35, cats: 1 },
  { id: 'fireworks', name: { tr: 'Havai Fişek', en: 'Fireworks' }, icon: '🎆', cost: 9e14, demand: 0.5, nightBonus: 0.5 },
];

export type UpgradeEffect =
  | { kind: 'income'; shop: number | -1; mult: number }
  | { kind: 'speed'; shop: number | -1; mult: number }
  | { kind: 'demand'; shop: number | -1; mult: number }
  | { kind: 'register'; mult: number }
  | { kind: 'offline'; hours: number }
  | { kind: 'tap'; mult: number };

export interface UpgradeDef {
  id: string;
  name: L10n;
  desc: L10n;
  icon: string;
  cost: number;
  effect: UpgradeEffect;
}

const shopUpgradeNames: Record<string, [L10n, L10n, L10n]> = {
  simit: [
    { tr: 'Bol Susam', en: 'Extra Sesame' },
    { tr: 'Taş Fırın', en: 'Stone Oven' },
    { tr: 'Pekmezli Tarif', en: 'Molasses Recipe' },
  ],
  cay: [
    { tr: 'Semaver', en: 'Samovar' },
    { tr: 'İnce Belli Bardak', en: 'Tulip Glasses' },
    { tr: 'Doğu Karadeniz Çayı', en: 'Black Sea Leaves' },
  ],
  misir: [
    { tr: 'Köz Ateşi', en: 'Charcoal Grill' },
    { tr: 'Tereyağı Sürme', en: 'Butter Brush' },
    { tr: 'Baharat Rafı', en: 'Spice Rack' },
  ],
  midye: [
    { tr: 'Limon Kasası', en: 'Lemon Crate' },
    { tr: 'Usta Dolgu', en: 'Master Stuffing' },
    { tr: 'Taze Avlanmış', en: 'Fresh Catch' },
  ],
  doner: [
    { tr: 'Çift Şiş', en: 'Double Spit' },
    { tr: 'Gizli Sos', en: 'Secret Sauce' },
    { tr: 'Odun Közü', en: 'Wood Fire' },
  ],
  lahmacun: [
    { tr: 'Taş Fırın', en: 'Stone Oven' },
    { tr: 'İnce Hamur', en: 'Thin Dough' },
    { tr: 'Antep Usulü', en: 'Antep Style' },
  ],
  kumpir: [
    { tr: 'Dev Patates', en: 'Giant Potatoes' },
    { tr: 'Kaşar Yağmuru', en: 'Cheese Shower' },
    { tr: '20 Çeşit Malzeme', en: '20 Toppings' },
  ],
  kunefe: [
    { tr: 'Bakır Tepsi', en: 'Copper Tray' },
    { tr: 'Antep Fıstığı', en: 'Pistachio Crumble' },
    { tr: 'Hatay Peyniri', en: 'Hatay Cheese' },
  ],
  balik: [
    { tr: 'Köz Izgara', en: 'Charcoal Grill' },
    { tr: 'Günlük Palamut', en: 'Daily Bonito' },
    { tr: 'Tekne Tezgâhı', en: 'Boat Counter' },
  ],
  kokorec: [
    { tr: 'Odun Ateşi', en: 'Wood Fire' },
    { tr: 'Bol Kekik', en: 'Extra Thyme' },
    { tr: 'Çeyrek Ekmek Ustası', en: 'Quarter Loaf Master' },
  ],
  baklava: [
    { tr: 'Kırk Kat Yufka', en: 'Forty Layers' },
    { tr: 'Sade Tereyağı', en: 'Clarified Butter' },
    { tr: 'Boz Fıstık', en: 'Early Pistachio' },
  ],
  tursu: [
    { tr: 'Meşe Fıçı', en: 'Oak Barrels' },
    { tr: 'Kaya Tuzu', en: 'Rock Salt' },
    { tr: 'Dede Tarifi', en: 'Grandpa’s Recipe' },
  ],
  dondurma: [
    { tr: 'Uzun Kepçe', en: 'Long Paddle' },
    { tr: 'Keçi Sütü', en: 'Goat Milk' },
    { tr: 'Salepli Dövme', en: 'Salep Churn' },
  ],
  waffle: [
    { tr: 'Çift Demir', en: 'Double Iron' },
    { tr: 'Çikolata Çeşmesi', en: 'Chocolate Fountain' },
    { tr: 'Taze Meyve Barı', en: 'Fresh Fruit Bar' },
  ],
};

function buildUpgrades(): UpgradeDef[] {
  const list: UpgradeDef[] = [];
  const tierCost = [6e4, 6e8, 6e12];
  SHOPS.forEach((s, i) => {
    const names = shopUpgradeNames[s.id];
    names.forEach((n, t) => {
      list.push({
        // semte özel dükkânın geliştirmeleri semtten bağımsız kimlik taşır
        id: i === DISTRICT_SLOT ? `ozel-${t}` : `${s.id}-${t}`,
        name: n,
        desc: { tr: `${s.name.tr} kazancı ×3`, en: `${s.name.en} profit ×3` },
        icon: s.icon,
        cost: s.cost * tierCost[t] * Math.pow(3, i * 0.15),
        effect: { kind: 'income', shop: i, mult: 3 },
      });
    });
  });
  const extra: UpgradeDef[] = [
    { id: 'apron', name: { tr: 'Yeni Önlükler', en: 'New Aprons' }, desc: { tr: 'Tüm hizmet hızı +25%', en: 'All service speed +25%' }, icon: '🧑‍🍳', cost: 1e5, effect: { kind: 'speed', shop: -1, mult: 1.25 } },
    { id: 'safe', name: { tr: 'Çelik Kasa', en: 'Steel Safe' }, desc: { tr: 'Kasa kapasitesi ×2', en: 'Register capacity ×2' }, icon: '🧰', cost: 2.4e5, effect: { kind: 'register', mult: 2 } },
    { id: 'watch1', name: { tr: 'Gece Bekçisi', en: 'Night Watchman' }, desc: { tr: 'Çevrimdışı kazanç süresi +2 saat', en: 'Offline earnings +2 hours' }, icon: '🔦', cost: 1.6e6, effect: { kind: 'offline', hours: 2 } },
    { id: 'sign', name: { tr: 'Neon Tabelalar', en: 'Neon Signs' }, desc: { tr: 'Tüm talep +30%', en: 'All demand +30%' }, icon: '🪧', cost: 6e6, effect: { kind: 'demand', shop: -1, mult: 1.3 } },
    { id: 'tap1', name: { tr: 'Güler Yüz', en: 'Warm Smile' }, desc: { tr: 'Dokunma ödülleri ×2', en: 'Tap rewards ×2' }, icon: '😊', cost: 1e7, effect: { kind: 'tap', mult: 2 } },
    { id: 'all1', name: { tr: 'Esnaf Birliği', en: 'Merchants Guild' }, desc: { tr: 'Tüm kazanç ×2', en: 'All profit ×2' }, icon: '🤝', cost: 8e7, effect: { kind: 'income', shop: -1, mult: 2 } },
    { id: 'speed2', name: { tr: 'Usta Çırak Okulu', en: 'Apprentice School' }, desc: { tr: 'Tüm hizmet hızı +50%', en: 'All service speed +50%' }, icon: '🎓', cost: 1.2e9, effect: { kind: 'speed', shop: -1, mult: 1.5 } },
    { id: 'watch2', name: { tr: 'Güvenlik Kamerası', en: 'Security Camera' }, desc: { tr: 'Çevrimdışı kazanç süresi +4 saat', en: 'Offline earnings +4 hours' }, icon: '📹', cost: 3.2e9, effect: { kind: 'offline', hours: 4 } },
    { id: 'social', name: { tr: 'Sosyal Medya', en: 'Social Media' }, desc: { tr: 'Tüm talep +50%', en: 'All demand +50%' }, icon: '📱', cost: 2e10, effect: { kind: 'demand', shop: -1, mult: 1.5 } },
    { id: 'all2', name: { tr: 'Lezzet Festivali', en: 'Food Festival' }, desc: { tr: 'Tüm kazanç ×3', en: 'All profit ×3' }, icon: '🎪', cost: 4e11, effect: { kind: 'income', shop: -1, mult: 3 } },
    { id: 'safe2', name: { tr: 'Banka Hesabı', en: 'Bank Account' }, desc: { tr: 'Kasa kapasitesi ×3', en: 'Register capacity ×3' }, icon: '🏦', cost: 8e11, effect: { kind: 'register', mult: 3 } },
    { id: 'speed3', name: { tr: 'Mutfak Robotu', en: 'Kitchen Robot' }, desc: { tr: 'Tüm hizmet hızı ×2', en: 'All service speed ×2' }, icon: '🤖', cost: 1.6e13, effect: { kind: 'speed', shop: -1, mult: 2 } },
    { id: 'tv', name: { tr: 'Televizyon Programı', en: 'TV Feature' }, desc: { tr: 'Tüm talep ×2', en: 'All demand ×2' }, icon: '📺', cost: 2.4e14, effect: { kind: 'demand', shop: -1, mult: 2 } },
    { id: 'all3', name: { tr: 'Gurme Rüyası', en: 'Gourmet Dream' }, desc: { tr: 'Tüm kazanç ×5', en: 'All profit ×5' }, icon: '⭐', cost: 8e15, effect: { kind: 'income', shop: -1, mult: 5 } },
    { id: 'tap2', name: { tr: 'Mahalle Sevgisi', en: 'Neighborhood Love' }, desc: { tr: 'Dokunma ödülleri ×3', en: 'Tap rewards ×3' }, icon: '💞', cost: 2e16, effect: { kind: 'tap', mult: 3 } },
    { id: 'all4', name: { tr: 'Dünya Markası', en: 'Global Brand' }, desc: { tr: 'Tüm kazanç ×10', en: 'All profit ×10' }, icon: '🌍', cost: 2e18, effect: { kind: 'income', shop: -1, mult: 10 } },
  ];
  return [...list, ...extra].sort((a, b) => a.cost - b.cost);
}

export const UPGRADES: UpgradeDef[] = buildUpgrades();

/** Bulunulan semtin özel dükkânını 9. sıraya yerleştirir (taşınınca değişir).
 *  Maliyetler ortak olduğundan yalnızca isim, eğri ve görünüm değişir. */
export function setDistrictShop(district: number): ShopDef {
  const n = DISTRICT_SHOPS.length;
  const def = DISTRICT_SHOPS[((Math.floor(district) % n) + n) % n];
  Object.assign(SHOPS[DISTRICT_SLOT], def);
  const names = shopUpgradeNames[def.id];
  for (const u of UPGRADES) {
    const m = /^ozel-(\d)$/.exec(u.id);
    if (!m) continue;
    u.name = names[Number(m[1])];
    u.desc = { tr: `${def.name.tr} kazancı ×3`, en: `${def.name.en} profit ×3` };
    u.icon = def.icon;
  }
  return SHOPS[DISTRICT_SLOT];
}

export interface DistrictDef {
  id: string;
  name: L10n;
  /** Gökyüzü/ışık tonu ve bina renk paleti */
  palette: string[];
  water: number;
  ground: number;
}

export const DISTRICTS: DistrictDef[] = [
  { id: 'kadikoy', name: { tr: 'Kadıköy', en: 'Kadıköy' }, palette: ['#f4d6a0', '#e9967a', '#9fc5a8', '#f7e7ce', '#d98c5f', '#b5c9e2'], water: 0x2f8fb5, ground: 0x9a8f86 },
  { id: 'besiktas', name: { tr: 'Beşiktaş', en: 'Beşiktaş' }, palette: ['#e5e5e5', '#c9d6df', '#f2c6b4', '#a8b7c7', '#f9f1dc', '#d4a5a5'], water: 0x2a7fa8, ground: 0x8f8a85 },
  { id: 'karakoy', name: { tr: 'Karaköy', en: 'Karaköy' }, palette: ['#c97b63', '#e8c07d', '#6b8f71', '#f3e1c7', '#a05f4b', '#d9b89c'], water: 0x2b7896, ground: 0x857b72 },
  { id: 'balat', name: { tr: 'Balat', en: 'Balat' }, palette: ['#e94f64', '#f6c445', '#4fb0c6', '#7bc47f', '#f08a4b', '#b084cc'], water: 0x3a86a6, ground: 0x968c82 },
  { id: 'uskudar', name: { tr: 'Üsküdar', en: 'Üsküdar' }, palette: ['#f1e3c6', '#c9a66b', '#8fb9a8', '#f4c095', '#d6e5e3', '#b08968'], water: 0x2e88b0, ground: 0x9b9189 },
  { id: 'ortakoy', name: { tr: 'Ortaköy', en: 'Ortaköy' }, palette: ['#fdf0d5', '#c1121f', '#669bbc', '#f6bd60', '#e0e1dd', '#a3b18a'], water: 0x2d8ab8, ground: 0x8e867e },
];

export type TaskKind = 'serve' | 'levels' | 'staff' | 'collect' | 'cats' | 'earn' | 'decor' | 'events' | 'orders' | 'train' | 'hand' | 'shift';

export interface TaskDef {
  id: string;
  kind: TaskKind;
  target: number;
  text: L10n;
  reward: number;
}

export const TASK_POOL: TaskDef[] = [
  { id: 'serve200', kind: 'serve', target: 200, text: { tr: '200 müşteriye hizmet et', en: 'Serve 200 customers' }, reward: 4 },
  { id: 'serve1000', kind: 'serve', target: 1000, text: { tr: '1.000 müşteriye hizmet et', en: 'Serve 1,000 customers' }, reward: 6 },
  { id: 'levels20', kind: 'levels', target: 20, text: { tr: '20 seviye yükselt', en: 'Buy 20 levels' }, reward: 4 },
  { id: 'levels75', kind: 'levels', target: 75, text: { tr: '75 seviye yükselt', en: 'Buy 75 levels' }, reward: 6 },
  { id: 'staff2', kind: 'staff', target: 2, text: { tr: '2 çalışan işe al', en: 'Hire 2 workers' }, reward: 5 },
  { id: 'collect15', kind: 'collect', target: 15, text: { tr: 'Kasayı 15 kez topla', en: 'Collect registers 15 times' }, reward: 4 },
  { id: 'cats5', kind: 'cats', target: 5, text: { tr: '5 kez kedi sev', en: 'Pet cats 5 times' }, reward: 4 },
  { id: 'cats15', kind: 'cats', target: 15, text: { tr: '15 kez kedi sev', en: 'Pet cats 15 times' }, reward: 6 },
  { id: 'events2', kind: 'events', target: 2, text: { tr: '2 özel müşteriyi yakala', en: 'Catch 2 special guests' }, reward: 6 },
  { id: 'orders2', kind: 'orders', target: 2, text: { tr: '2 siparişi yetiştir', en: 'Complete 2 orders' }, reward: 6 },
  { id: 'hand30', kind: 'hand', target: 30, text: { tr: '30 müşteriye elle servis yap', en: 'Serve 30 customers by hand' }, reward: 5 },
  { id: 'shift2', kind: 'shift', target: 2, text: { tr: '2 mesai tamamla', en: 'Complete 2 shifts' }, reward: 6 },
  { id: 'train1', kind: 'train', target: 1, text: { tr: '1 usta eğitimi al', en: 'Buy 1 mastery training' }, reward: 5 },
  { id: 'decor1', kind: 'decor', target: 1, text: { tr: 'Sokağa 1 süs al', en: 'Buy 1 street decoration' }, reward: 5 },
];

export interface AchDef {
  id: string;
  name: L10n;
  desc: L10n;
  icon: string;
  reward: number;
  stat: 'totalEarned' | 'shopsOwned' | 'managers' | 'prestiges' | 'catPets' | 'decor' | 'served' | 'maxLevel' | 'critics' | 'catsMet' | 'orders' | 'streak' | 'maxMastery' | 'badges' | 'recipes' | 'handServed' | 'bestCombo' | 'cookStars' | 'shifts';
  target: number;
}

export const ACHIEVEMENTS: AchDef[] = [
  { id: 'first100', name: { tr: 'İlk Siftah', en: 'First Sale' }, desc: { tr: '₺100 kazan', en: 'Earn ₺100' }, icon: '🪙', reward: 3, stat: 'totalEarned', target: 100 },
  { id: 'earn1m', name: { tr: 'Milyoner Esnaf', en: 'Millionaire' }, desc: { tr: '₺1 Mn kazan', en: 'Earn ₺1M' }, icon: '💰', reward: 5, stat: 'totalEarned', target: 1e6 },
  { id: 'earn1b', name: { tr: 'Sokak Kralı', en: 'Street King' }, desc: { tr: '₺1 Mr kazan', en: 'Earn ₺1B' }, icon: '👑', reward: 10, stat: 'totalEarned', target: 1e9 },
  { id: 'earn1t', name: { tr: 'Efsane', en: 'Legend' }, desc: { tr: '₺1 Tn kazan', en: 'Earn ₺1T' }, icon: '🏆', reward: 20, stat: 'totalEarned', target: 1e12 },
  { id: 'shops3', name: { tr: 'Küçük Çarşı', en: 'Little Bazaar' }, desc: { tr: '3 dükkân aç', en: 'Open 3 shops' }, icon: '🏪', reward: 3, stat: 'shopsOwned', target: 3 },
  { id: 'shops8', name: { tr: 'Lezzet Sokağı', en: 'Flavor Street' }, desc: { tr: '8 dükkân aç', en: 'Open 8 shops' }, icon: '🛣️', reward: 15, stat: 'shopsOwned', target: 8 },
  { id: 'shops9', name: { tr: 'Semtin Gözdesi', en: 'Local Favorite' }, desc: { tr: 'Semte özel dükkânı aç', en: 'Open the district’s special shop' }, icon: '🏅', reward: 20, stat: 'shopsOwned', target: 9 },
  { id: 'mgr1', name: { tr: 'Patron', en: 'Boss' }, desc: { tr: 'İlk müdürü işe al', en: 'Hire your first manager' }, icon: '👔', reward: 3, stat: 'managers', target: 1 },
  { id: 'mgr8', name: { tr: 'Holding', en: 'Conglomerate' }, desc: { tr: '8 müdür', en: '8 managers' }, icon: '🏢', reward: 15, stat: 'managers', target: 8 },
  { id: 'lvl100', name: { tr: 'Usta', en: 'Master' }, desc: { tr: 'Bir dükkânı 100. seviyeye çıkar', en: 'Get a shop to level 100' }, icon: '💯', reward: 8, stat: 'maxLevel', target: 100 },
  { id: 'master1', name: { tr: 'El Becerisi', en: 'Skilled Hands' }, desc: { tr: 'Bir dükkânda usta eğitimi al', en: 'Train the staff of a shop' }, icon: '🎓', reward: 4, stat: 'maxMastery', target: 1 },
  { id: 'master5', name: { tr: 'Efsane Usta', en: 'Legendary Master' }, desc: { tr: 'Bir dükkânı son ustalık kademesine çıkar', en: 'Reach the final mastery rank in a shop' }, icon: '🥇', reward: 15, stat: 'maxMastery', target: 5 },
  { id: 'recipes9', name: { tr: 'Zengin Menü', en: 'Rich Menu' }, desc: { tr: '9 tarif aç', en: 'Unlock 9 recipes' }, icon: '📖', reward: 6, stat: 'recipes', target: 9 },
  { id: 'recipes27', name: { tr: 'Tarif Defteri Tamam', en: 'Cookbook Complete' }, desc: { tr: 'Semtteki 27 tarifin hepsini aç', en: 'Unlock all 27 recipes in a district' }, icon: '📚', reward: 20, stat: 'recipes', target: 27 },
  { id: 'badge1', name: { tr: 'Mevsim Rozeti', en: 'Season Badge' }, desc: { tr: 'Bir mevsim etkinliğinin son hedefine ulaş', en: 'Reach the final goal of a seasonal event' }, icon: '🎖️', reward: 10, stat: 'badges', target: 1 },
  { id: 'badge5', name: { tr: 'Dört Mevsim Esnafı', en: 'All-Season Vendor' }, desc: { tr: 'Beş mevsim rozetinin hepsini topla', en: 'Collect all five season badges' }, icon: '🏵️', reward: 40, stat: 'badges', target: 5 },
  { id: 'hand10', name: { tr: 'Tezgâhın Başında', en: 'Behind the Counter' }, desc: { tr: '10 müşteriye elle servis yap', en: 'Serve 10 customers by hand' }, icon: '🤲', reward: 3, stat: 'handServed', target: 10 },
  { id: 'hand500', name: { tr: 'Eli Çabuk', en: 'Quick Hands' }, desc: { tr: '500 müşteriye elle servis yap', en: 'Serve 500 customers by hand' }, icon: '⚡', reward: 12, stat: 'handServed', target: 500 },
  { id: 'combo10', name: { tr: 'Kombo Ustası', en: 'Combo Master' }, desc: { tr: '10\'lu kombo yap', en: 'Reach a 10x combo' }, icon: '🔥', reward: 8, stat: 'bestCombo', target: 10 },
  { id: 'shift1', name: { tr: 'İlk Mesai', en: 'First Shift' }, desc: { tr: 'Bir mesaiyi tamamla', en: 'Complete a shift' }, icon: '🍳', reward: 3, stat: 'shifts', target: 1 },
  { id: 'stars15', name: { tr: 'Parlayan Mutfak', en: 'Shining Kitchen' }, desc: { tr: 'Mutfaklarda 15 yıldız topla', en: 'Collect 15 kitchen stars' }, icon: '🌟', reward: 10, stat: 'cookStars', target: 15 },
  { id: 'stars60', name: { tr: 'Usta Şef', en: 'Master Chef' }, desc: { tr: 'Mutfaklarda 60 yıldız topla', en: 'Collect 60 kitchen stars' }, icon: '👨‍🍳', reward: 30, stat: 'cookStars', target: 60 },
  { id: 'cat10', name: { tr: 'Kedi Dostu', en: 'Cat Friend' }, desc: { tr: '10 kez kedi sev', en: 'Pet cats 10 times' }, icon: '🐱', reward: 4, stat: 'catPets', target: 10 },
  { id: 'cat100', name: { tr: 'Kedilerin Sultanı', en: 'Cat Sultan' }, desc: { tr: '100 kez kedi sev', en: 'Pet cats 100 times' }, icon: '😻', reward: 10, stat: 'catPets', target: 100 },
  { id: 'decor6', name: { tr: 'Süslü Sokak', en: 'Pretty Street' }, desc: { tr: '6 süs al', en: 'Buy 6 decorations' }, icon: '🌸', reward: 8, stat: 'decor', target: 6 },
  { id: 'serve10k', name: { tr: 'Doyuran Eller', en: 'Feeding Hands' }, desc: { tr: '10.000 müşteri', en: '10,000 customers' }, icon: '🍽️', reward: 6, stat: 'served', target: 10000 },
  { id: 'critic3', name: { tr: 'Eleştirmen Gözdesi', en: 'Critics’ Choice' }, desc: { tr: '3 eleştirmen ağırla', en: 'Host 3 critics' }, icon: '🧐', reward: 6, stat: 'critics', target: 3 },
  { id: 'catsall', name: { tr: 'Mahallenin Kedileri', en: 'Street Cats Club' }, desc: { tr: '10 kedinin hepsiyle tanış', en: 'Meet all 10 cats' }, icon: '🐾', reward: 15, stat: 'catsMet', target: 10 },
  { id: 'orders5', name: { tr: 'Sözünün Eri', en: 'Reliable' }, desc: { tr: '5 siparişi zamanında yetiştir', en: 'Complete 5 orders on time' }, icon: '📦', reward: 8, stat: 'orders', target: 5 },
  { id: 'orders25', name: { tr: 'Toptancı', en: 'Wholesaler' }, desc: { tr: '25 sipariş yetiştir', en: 'Complete 25 orders' }, icon: '🚛', reward: 15, stat: 'orders', target: 25 },
  { id: 'streak7', name: { tr: 'Müdavim', en: 'Regular' }, desc: { tr: '7 gün üst üste gel', en: 'Play 7 days in a row' }, icon: '📅', reward: 15, stat: 'streak', target: 7 },
  { id: 'prest1', name: { tr: 'Yeni Semt', en: 'New District' }, desc: { tr: 'İlk kez taşın', en: 'Move for the first time' }, icon: '🚚', reward: 10, stat: 'prestiges', target: 1 },
  { id: 'prest5', name: { tr: 'İstanbul Senin', en: 'Istanbul Is Yours' }, desc: { tr: '5 kez taşın', en: 'Move 5 times' }, icon: '🌉', reward: 25, stat: 'prestiges', target: 5 },
];

export type EventId = 'match' | 'tourists' | 'critic' | 'generous';

export interface EventDef {
  id: EventId;
  name: L10n;
  desc: L10n;
  icon: string;
  duration: number;
  demandMult: number;
  /** Dokunulabilen özel müşteri mi? */
  tappable: boolean;
}

export const EVENTS: EventDef[] = [
  { id: 'match', name: { tr: 'Maç Çıkışı!', en: 'Match Crowd!' }, desc: { tr: 'Talep ×2,5', en: 'Demand ×2.5' }, icon: '⚽', duration: 40, demandMult: 2.5, tappable: false },
  { id: 'tourists', name: { tr: 'Turist Kafilesi', en: 'Tour Group' }, desc: { tr: 'Talep ×2', en: 'Demand ×2' }, icon: '📸', duration: 60, demandMult: 2, tappable: false },
  { id: 'critic', name: { tr: 'Gurme Eleştirmen', en: 'Food Critic' }, desc: { tr: 'Yakala: büyük ödül', en: 'Tap: big reward' }, icon: '🧐', duration: 25, demandMult: 1, tappable: true },
  { id: 'generous', name: { tr: 'Cömert Müşteri', en: 'Generous Guest' }, desc: { tr: 'Yakala: bahşiş', en: 'Tap: big tip' }, icon: '🎩', duration: 20, demandMult: 1, tappable: true },
];

export const DAY_LENGTH = 360; // sn
export const BOOST_DURATION = 300; // Bereket ×2 süresi
export const BOOST_COOLDOWN = 900;
export const BASE_OFFLINE_HOURS = 2;
export const REGISTER_SECONDS = 30;
export const STAR_BONUS = 0.1;
export const GEM_COSTS = { warp1h: 20, boostExtend: 8, offlineDouble: 6 };

/** Sipariş türleri (isim + süre çarpanı) */
export const ORDER_KINDS: { name: L10n; icon: string }[] = [
  { name: { tr: 'Okul gezisi', en: 'School trip' }, icon: '🎒' },
  { name: { tr: 'Düğün siparişi', en: 'Wedding order' }, icon: '💍' },
  { name: { tr: 'Ofis toplantısı', en: 'Office meeting' }, icon: '💼' },
  { name: { tr: 'Futbol takımı', en: 'Football team' }, icon: '⚽' },
  { name: { tr: 'Vapur yolcuları', en: 'Ferry passengers' }, icon: '⛴️' },
  { name: { tr: 'Mahalle iftarı', en: 'Neighborhood dinner' }, icon: '🌙' },
  { name: { tr: 'Film ekibi', en: 'Film crew' }, icon: '🎬' },
  { name: { tr: 'Turist rehberi', en: 'Tour guide' }, icon: '🗺️' },
];

/** Sokak kedileri (albüm) */
export const CAT_NAMES: string[] = ['Tarçın', 'Pamuk', 'Duman', 'Zeytin', 'Lokum', 'Fıstık', 'Boncuk', 'Paşa', 'Mırmır', 'Karamel'];

/** 7 günlük giriş ödülleri */
export const LOGIN_REWARDS: { gems: number; cashSec: number; icon: string }[] = [
  { gems: 5, cashSec: 0, icon: '🧿' },
  { gems: 0, cashSec: 1800, icon: '💰' },
  { gems: 8, cashSec: 0, icon: '🧿' },
  { gems: 0, cashSec: 3600, icon: '💰' },
  { gems: 12, cashSec: 0, icon: '🧿' },
  { gems: 5, cashSec: 3600, icon: '🎁' },
  { gems: 25, cashSec: 7200, icon: '👑' },
];

// ---------- Mevsimlik etkinlikler ----------
export type SeasonId = 'ramazan' | 'kis' | 'bahar' | 'yaz' | 'sonbahar';

export interface SeasonDef {
  id: SeasonId;
  name: L10n;
  desc: L10n;
  icon: string;
  /** Tüm talebe çarpan */
  demand: number;
  /** Dükkâna özel talep çarpanları (dükkân kimliğiyle) */
  shops: Record<string, number>;
  /** Akşam/gece talebine ek bonus (0.5 = gece yarısında +%50) */
  night: number;
}

/** Mevsim hedefleri: etkinlik boyunca hizmet edilen müşteri sayısına göre ödül. Son hedef mevsim rozetini verir. */
export const SEASON_GOALS: { served: number; gems: number }[] = [
  { served: 500, gems: 5 },
  { served: 5000, gems: 10 },
  { served: 30000, gems: 25 },
];

/** Etkinliğin o yılki kimliği (kış etkinliği ocakta da bir önceki yılın etkinliğidir) */
export function seasonKey(id: SeasonId, date = new Date()): string {
  const y = id === 'kis' && date.getMonth() === 0 ? date.getFullYear() - 1 : date.getFullYear();
  return `${id}-${y}`;
}

export const SEASONS: SeasonDef[] = [
  {
    id: 'ramazan', name: { tr: 'Ramazan Akşamları', en: 'Ramadan Nights' }, icon: '🌙',
    desc: { tr: 'İftar kalabalığı: akşam ve gece talebi artar, tatlıcılar bayram eder.', en: 'Iftar crowds: evening and night demand rises, dessert shops thrive.' },
    demand: 1, night: 0.6, shops: { kunefe: 1.3, baklava: 1.3, cay: 1.2, lahmacun: 1.15 },
  },
  {
    id: 'kis', name: { tr: 'Kış Şenliği', en: 'Winter Fair' }, icon: '❄️',
    desc: { tr: 'Fenerler yandı: sıcak lezzetlere talep artar.', en: 'Lanterns are lit: warm treats are in demand.' },
    demand: 1.1, night: 0.2, shops: { cay: 1.3, kunefe: 1.2, kumpir: 1.15, kokorec: 1.15 },
  },
  {
    id: 'bahar', name: { tr: 'Bahar Şenliği', en: 'Spring Festival' }, icon: '🌷',
    desc: { tr: 'Sokak bayraklarla süslendi: herkes dışarıda.', en: 'Flags are up: everyone is out and about.' },
    demand: 1.15, night: 0, shops: { simit: 1.15, tursu: 1.15, waffle: 1.15 },
  },
  {
    id: 'yaz', name: { tr: 'Yaz Festivali', en: 'Summer Festival' }, icon: '☀️',
    desc: { tr: 'Sahil kalabalık: serin ve deniz lezzetleri kapış kapış.', en: 'The seaside is packed: cool and seaside treats fly off the counter.' },
    demand: 1.05, night: 0.3, shops: { misir: 1.3, midye: 1.3, dondurma: 1.4, balik: 1.25 },
  },
  {
    id: 'sonbahar', name: { tr: 'Hasat Zamanı', en: 'Harvest Time' }, icon: '🎃',
    desc: { tr: 'Tezgâhlar balkabağıyla doldu: doyurucu lezzetler öne çıkar.', en: 'Stalls are full of pumpkins: hearty food takes the lead.' },
    demand: 1.1, night: 0, shops: { kumpir: 1.25, misir: 1.2, doner: 1.15, baklava: 1.15 },
  },
];

/** Ramazan ayının yaklaşık başlangıç tarihleri [yıl, ay(1-12), gün]. Hicri takvim gözleme bağlı
 *  olduğundan gerçek tarih ±1 gün oynayabilir; oyun etkinliği için bu yeterlidir. */
const RAMAZAN_START: [number, number, number][] = [
  [2026, 2, 18], [2027, 2, 8], [2028, 1, 28], [2029, 1, 16], [2030, 1, 6], [2030, 12, 26], [2031, 12, 15],
];

/** Verilen tarihte süren mevsim etkinliği (yoksa null) */
export function seasonFor(date = new Date()): SeasonDef | null {
  const by = (id: SeasonId) => SEASONS.find((x) => x.id === id) ?? null;
  const t = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  for (const [y, m, d] of RAMAZAN_START) {
    const a = new Date(y, m - 1, d).getTime();
    if (t >= a && t < a + 30 * 86400000) return by('ramazan');
  }
  const md = (date.getMonth() + 1) * 100 + date.getDate();
  if (md >= 1215 || md <= 107) return by('kis');
  if (md >= 401 && md <= 515) return by('bahar');
  if (md >= 701 && md <= 831) return by('yaz');
  if (md >= 1001 && md <= 1115) return by('sonbahar');
  return null;
}
