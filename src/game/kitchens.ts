// Mutfak verileri: her dükkânın pişirme oyunundaki istasyonları, malzemeleri ve yemekleri.
// Kurallar src/game/cook.ts içindedir; burası yalnızca veridir.
import type { L10n } from './data.ts';

/** Pişirilerek hazırlanan malzemenin cihazı */
export interface CookDef {
  /** Pişme süresi (sn) */
  time: number;
  /** Aynı anda pişen adet */
  slots: number;
  appliance: L10n;
  /** Cihaz ikonu: oven | grill | pan | spit | press | pot */
  applianceIcon: string;
}

/** Tabağın temeli (ekmek, simit…) ya da üstüne konan malzeme */
export interface StationDef {
  id: string;
  name: L10n;
  /** Yoksa dokununca anında hazırdır; varsa önce pişer */
  cook?: CookDef;
}

export interface DrinkDef {
  id: string;
  name: L10n;
  /** Bir bardağın dolma süresi (sn) */
  time: number;
  slots: number;
  /** Açıldığı gün */
  unlock: number;
}

export interface DishDef {
  id: string;
  name: L10n;
  base: string;
  toppings: string[];
  /** Açıldığı gün (1'den başlar) */
  unlock: number;
}

export interface KitchenDef {
  /** Dükkân kimliği (SHOPS[].id) */
  shop: string;
  bases: StationDef[];
  toppings: StationDef[];
  drinks: DrinkDef[];
  /** Hazırlama tabağı sayısı */
  plates: number;
  dishes: DishDef[];
}

const n = (tr: string, en: string): L10n => ({ tr, en });
const oven = (time: number, slots: number, tr = 'Fırın', en = 'Oven'): CookDef => ({ time, slots, appliance: n(tr, en), applianceIcon: 'oven' });
const grill = (time: number, slots: number, tr = 'Izgara', en = 'Grill'): CookDef => ({ time, slots, appliance: n(tr, en), applianceIcon: 'grill' });
const pan = (time: number, slots: number, tr = 'Tava', en = 'Pan'): CookDef => ({ time, slots, appliance: n(tr, en), applianceIcon: 'pan' });
const spit = (time: number, slots: number, tr = 'Döner ocağı', en = 'Döner spit'): CookDef => ({ time, slots, appliance: n(tr, en), applianceIcon: 'spit' });
const press = (time: number, slots: number, tr = 'Tost makinesi', en = 'Toaster'): CookDef => ({ time, slots, appliance: n(tr, en), applianceIcon: 'press' });

/** Sık kullanılan malzemeler */
const T = {
  peynir: { id: 'peynir', name: n('Peynir', 'Cheese') },
  kasar: { id: 'kasar', name: n('Kaşar', 'Kashar') },
  domates: { id: 'domates', name: n('Domates', 'Tomato') },
  marul: { id: 'marul', name: n('Yeşillik', 'Greens') },
  sos: { id: 'sos', name: n('Acı sos', 'Hot sauce') },
  tuz: { id: 'tuz', name: n('Tuz', 'Salt') },
  tereyag: { id: 'tereyag', name: n('Tereyağı', 'Butter') },
  baharat: { id: 'baharat', name: n('Baharat', 'Spice') },
  limon: { id: 'limon', name: n('Limon', 'Lemon') },
  sogan: { id: 'sogan', name: n('Soğan', 'Onion') },
  sucuk: { id: 'sucuk', name: n('Sucuk', 'Sucuk') },
  sosis: { id: 'sosis', name: n('Sosis', 'Sausage') },
  misirT: { id: 'misirT', name: n('Mısır', 'Corn') },
  tursuT: { id: 'tursuT', name: n('Turşu', 'Pickle') },
  serbet: { id: 'serbet', name: n('Şerbet', 'Syrup') },
  fistik: { id: 'fistik', name: n('Fıstık', 'Pistachio') },
  kaymak: { id: 'kaymak', name: n('Kaymak', 'Clotted cream') },
  cikolata: { id: 'cikolata', name: n('Çikolata', 'Chocolate') },
  cilek: { id: 'cilek', name: n('Çilek', 'Strawberry') },
  muz: { id: 'muz', name: n('Muz', 'Banana') },
} satisfies Record<string, StationDef>;

const D = {
  cay: (unlock: number, slots = 2): DrinkDef => ({ id: 'cay', name: n('Çay', 'Tea'), time: 3.5, slots, unlock }),
  ayran: (unlock: number): DrinkDef => ({ id: 'ayran', name: n('Ayran', 'Ayran'), time: 3, slots: 2, unlock }),
  limonata: (unlock: number): DrinkDef => ({ id: 'limonata', name: n('Limonata', 'Lemonade'), time: 3, slots: 2, unlock }),
  oralet: (unlock: number): DrinkDef => ({ id: 'oralet', name: n('Oralet', 'Orange tea'), time: 4, slots: 2, unlock }),
  salgam: (unlock: number): DrinkDef => ({ id: 'salgam', name: n('Şalgam', 'Turnip juice'), time: 3, slots: 2, unlock }),
};

export const KITCHENS: KitchenDef[] = [
  {
    shop: 'simit', plates: 3,
    bases: [{ id: 'simit', name: n('Simit', 'Simit'), cook: oven(4, 2) }],
    toppings: [T.peynir, T.domates],
    drinks: [D.cay(2)],
    dishes: [
      { id: 'simit-sade', name: n('Sade simit', 'Plain simit'), base: 'simit', toppings: [], unlock: 1 },
      { id: 'simit-peynir', name: n('Peynirli simit', 'Simit with cheese'), base: 'simit', toppings: ['peynir'], unlock: 1 },
      { id: 'simit-sandvic', name: n('Simit sandviç', 'Simit sandwich'), base: 'simit', toppings: ['peynir', 'domates'], unlock: 4 },
    ],
  },
  {
    shop: 'cay', plates: 3,
    bases: [{ id: 'tost', name: n('Tost', 'Toast'), cook: press(4.5, 2) }],
    toppings: [T.kasar, T.sucuk, T.domates],
    drinks: [D.cay(1), D.oralet(3)],
    dishes: [
      { id: 'tost-kasar', name: n('Kaşarlı tost', 'Cheese toast'), base: 'tost', toppings: ['kasar'], unlock: 1 },
      { id: 'tost-karisik', name: n('Karışık tost', 'Mixed toast'), base: 'tost', toppings: ['kasar', 'sucuk'], unlock: 2 },
      { id: 'tost-ayvalik', name: n('Ayvalık tostu', 'Ayvalık toast'), base: 'tost', toppings: ['kasar', 'sucuk', 'domates'], unlock: 5 },
    ],
  },
  {
    shop: 'misir', plates: 3,
    bases: [{ id: 'misir', name: n('Közde mısır', 'Grilled corn'), cook: grill(5, 3) }],
    toppings: [T.tuz, T.tereyag, T.baharat],
    drinks: [D.limonata(3)],
    dishes: [
      { id: 'misir-tuz', name: n('Tuzlu mısır', 'Salted corn'), base: 'misir', toppings: ['tuz'], unlock: 1 },
      { id: 'misir-tereyag', name: n('Tereyağlı mısır', 'Buttered corn'), base: 'misir', toppings: ['tuz', 'tereyag'], unlock: 1 },
      { id: 'misir-aci', name: n('Acılı mısır', 'Spicy corn'), base: 'misir', toppings: ['tuz', 'baharat'], unlock: 3 },
      { id: 'misir-ozel', name: n('Özel mısır', 'Special corn'), base: 'misir', toppings: ['tuz', 'tereyag', 'baharat'], unlock: 6 },
    ],
  },
  {
    shop: 'midye', plates: 3,
    bases: [
      { id: 'midyeDolma', name: n('Midye dolma', 'Stuffed mussels') },
      { id: 'midyeTava', name: n('Midye tava', 'Fried mussels'), cook: pan(5, 2) },
    ],
    toppings: [T.limon, { id: 'tarator', name: n('Tarator', 'Tarator sauce') }],
    drinks: [D.salgam(3)],
    dishes: [
      { id: 'dolma-limon', name: n('Limonlu dolma', 'Mussels with lemon'), base: 'midyeDolma', toppings: ['limon'], unlock: 1 },
      { id: 'tava-sade', name: n('Midye tava', 'Fried mussels'), base: 'midyeTava', toppings: [], unlock: 1 },
      { id: 'tava-tarator', name: n('Taratorlu tava', 'Fried mussels with tarator'), base: 'midyeTava', toppings: ['tarator'], unlock: 2 },
      { id: 'tava-tam', name: n('Tava tabağı', 'Fried mussel plate'), base: 'midyeTava', toppings: ['tarator', 'limon'], unlock: 5 },
    ],
  },
  {
    shop: 'doner', plates: 3,
    bases: [{ id: 'ekmek', name: n('Ekmek', 'Bread') }, { id: 'lavas', name: n('Lavaş', 'Lavash') }],
    toppings: [{ id: 'et', name: n('Döner eti', 'Döner meat'), cook: spit(3.5, 3) }, T.domates, T.marul, T.sos],
    drinks: [D.ayran(2)],
    dishes: [
      { id: 'doner-ekmek', name: n('Ekmek arası döner', 'Döner sandwich'), base: 'ekmek', toppings: ['et'], unlock: 1 },
      { id: 'doner-ekmek-dom', name: n('Domatesli döner', 'Döner with tomato'), base: 'ekmek', toppings: ['et', 'domates'], unlock: 1 },
      { id: 'durum', name: n('Dürüm', 'Wrap'), base: 'lavas', toppings: ['et', 'marul'], unlock: 3 },
      { id: 'durum-aci', name: n('Acılı dürüm', 'Spicy wrap'), base: 'lavas', toppings: ['et', 'marul', 'sos'], unlock: 4 },
      { id: 'doner-tam', name: n('Tam döner', 'Full döner'), base: 'ekmek', toppings: ['et', 'domates', 'marul', 'sos'], unlock: 7 },
    ],
  },
  {
    shop: 'lahmacun', plates: 3,
    bases: [{ id: 'lahmacun', name: n('Lahmacun', 'Lahmacun'), cook: oven(5, 3, 'Taş fırın', 'Stone oven') }],
    toppings: [T.marul, T.limon, T.domates, T.sos],
    drinks: [D.ayran(2)],
    dishes: [
      { id: 'lah-sade', name: n('Sade lahmacun', 'Plain lahmacun'), base: 'lahmacun', toppings: [], unlock: 1 },
      { id: 'lah-yesil', name: n('Yeşillikli lahmacun', 'Lahmacun with greens'), base: 'lahmacun', toppings: ['marul', 'limon'], unlock: 1 },
      { id: 'lah-dom', name: n('Domatesli lahmacun', 'Lahmacun with tomato'), base: 'lahmacun', toppings: ['marul', 'domates'], unlock: 3 },
      { id: 'lah-aci', name: n('Acılı lahmacun', 'Spicy lahmacun'), base: 'lahmacun', toppings: ['marul', 'limon', 'sos'], unlock: 5 },
    ],
  },
  {
    shop: 'kumpir', plates: 3,
    bases: [{ id: 'patates', name: n('Fırın patates', 'Baked potato'), cook: oven(5.5, 3) }],
    toppings: [T.tereyag, T.kasar, T.misirT, T.sosis, T.tursuT],
    drinks: [D.limonata(3)],
    dishes: [
      { id: 'kumpir-sade', name: n('Kaşarlı kumpir', 'Cheese kumpir'), base: 'patates', toppings: ['tereyag', 'kasar'], unlock: 1 },
      { id: 'kumpir-misir', name: n('Mısırlı kumpir', 'Corn kumpir'), base: 'patates', toppings: ['tereyag', 'kasar', 'misirT'], unlock: 1 },
      { id: 'kumpir-sosis', name: n('Sosisli kumpir', 'Sausage kumpir'), base: 'patates', toppings: ['tereyag', 'kasar', 'sosis'], unlock: 3 },
      { id: 'kumpir-karisik', name: n('Karışık kumpir', 'Mixed kumpir'), base: 'patates', toppings: ['tereyag', 'kasar', 'misirT', 'sosis', 'tursuT'], unlock: 6 },
    ],
  },
  {
    shop: 'kunefe', plates: 3,
    bases: [{ id: 'kunefe', name: n('Künefe', 'Künefe'), cook: pan(6, 3, 'Ocak', 'Stove') }],
    toppings: [T.serbet, T.fistik, T.kaymak],
    drinks: [D.cay(2)],
    dishes: [
      { id: 'kunefe-sade', name: n('Sade künefe', 'Plain künefe'), base: 'kunefe', toppings: ['serbet'], unlock: 1 },
      { id: 'kunefe-fistik', name: n('Fıstıklı künefe', 'Pistachio künefe'), base: 'kunefe', toppings: ['serbet', 'fistik'], unlock: 1 },
      { id: 'kunefe-kaymak', name: n('Kaymaklı künefe', 'Künefe with cream'), base: 'kunefe', toppings: ['serbet', 'kaymak'], unlock: 3 },
      { id: 'kunefe-ozel', name: n('Özel künefe', 'Special künefe'), base: 'kunefe', toppings: ['serbet', 'fistik', 'kaymak'], unlock: 5 },
    ],
  },
  // ---- semte özel dükkânlar ----
  {
    shop: 'balik', plates: 3,
    bases: [{ id: 'ekmek', name: n('Ekmek', 'Bread') }],
    toppings: [{ id: 'balikIz', name: n('Izgara balık', 'Grilled fish'), cook: grill(5, 3) }, T.sogan, T.marul, T.limon],
    drinks: [D.salgam(2)],
    dishes: [
      { id: 'balik-sade', name: n('Balık ekmek', 'Fish sandwich'), base: 'ekmek', toppings: ['balikIz'], unlock: 1 },
      { id: 'balik-sogan', name: n('Soğanlı balık ekmek', 'Fish sandwich with onion'), base: 'ekmek', toppings: ['balikIz', 'sogan'], unlock: 1 },
      { id: 'balik-yesil', name: n('Yeşillikli balık ekmek', 'Fish sandwich with greens'), base: 'ekmek', toppings: ['balikIz', 'marul', 'limon'], unlock: 3 },
      { id: 'balik-tam', name: n('Tam balık ekmek', 'Full fish sandwich'), base: 'ekmek', toppings: ['balikIz', 'sogan', 'marul', 'limon'], unlock: 5 },
    ],
  },
  {
    shop: 'kokorec', plates: 3,
    bases: [{ id: 'ekmek', name: n('Ekmek', 'Bread') }],
    toppings: [{ id: 'kokorecEt', name: n('Kokoreç', 'Kokoreç'), cook: grill(4.5, 3, 'Köz', 'Charcoal') }, T.baharat, T.domates, T.sos],
    drinks: [D.ayran(2)],
    dishes: [
      { id: 'kok-sade', name: n('Kokoreç', 'Kokoreç'), base: 'ekmek', toppings: ['kokorecEt', 'baharat'], unlock: 1 },
      { id: 'kok-dom', name: n('Domatesli kokoreç', 'Kokoreç with tomato'), base: 'ekmek', toppings: ['kokorecEt', 'baharat', 'domates'], unlock: 1 },
      { id: 'kok-aci', name: n('Acılı kokoreç', 'Spicy kokoreç'), base: 'ekmek', toppings: ['kokorecEt', 'baharat', 'sos'], unlock: 3 },
    ],
  },
  {
    shop: 'baklava', plates: 3,
    bases: [{ id: 'baklava', name: n('Baklava', 'Baklava'), cook: oven(5.5, 3) }],
    toppings: [T.serbet, T.fistik, T.kaymak],
    drinks: [D.cay(1)],
    dishes: [
      { id: 'bak-sade', name: n('Sade baklava', 'Plain baklava'), base: 'baklava', toppings: ['serbet'], unlock: 1 },
      { id: 'bak-fistik', name: n('Fıstıklı baklava', 'Pistachio baklava'), base: 'baklava', toppings: ['serbet', 'fistik'], unlock: 1 },
      { id: 'bak-kaymak', name: n('Kaymaklı baklava', 'Baklava with cream'), base: 'baklava', toppings: ['serbet', 'fistik', 'kaymak'], unlock: 3 },
    ],
  },
  {
    shop: 'tursu', plates: 3,
    bases: [{ id: 'kase', name: n('Kâse', 'Bowl') }],
    toppings: [T.tursuT, { id: 'biber', name: n('Biber turşusu', 'Pickled pepper') }, { id: 'lahana', name: n('Lahana turşusu', 'Pickled cabbage') }, T.sos],
    drinks: [{ id: 'tursuSuyu', name: n('Turşu suyu', 'Pickle juice'), time: 3, slots: 3, unlock: 1 }],
    dishes: [
      { id: 'tursu-sal', name: n('Salatalık turşusu', 'Pickled cucumber'), base: 'kase', toppings: ['tursuT'], unlock: 1 },
      { id: 'tursu-karisik', name: n('Karışık turşu', 'Mixed pickles'), base: 'kase', toppings: ['tursuT', 'biber', 'lahana'], unlock: 2 },
      { id: 'tursu-aci', name: n('Acılı turşu', 'Spicy pickles'), base: 'kase', toppings: ['tursuT', 'biber', 'sos'], unlock: 4 },
    ],
  },
  {
    shop: 'dondurma', plates: 3,
    bases: [{ id: 'kulah', name: n('Külah', 'Cone') }],
    toppings: [{ id: 'sade', name: n('Sade', 'Plain') }, { id: 'cikoD', name: n('Çikolatalı', 'Chocolate') }, { id: 'visne', name: n('Vişneli', 'Sour cherry') }, T.fistik],
    drinks: [D.limonata(3)],
    dishes: [
      { id: 'don-sade', name: n('Sade külah', 'Plain cone'), base: 'kulah', toppings: ['sade'], unlock: 1 },
      { id: 'don-ciko', name: n('Çikolatalı külah', 'Chocolate cone'), base: 'kulah', toppings: ['cikoD'], unlock: 1 },
      { id: 'don-cift', name: n('Çift top', 'Double scoop'), base: 'kulah', toppings: ['sade', 'visne'], unlock: 2 },
      { id: 'don-fistik', name: n('Fıstıklı üç top', 'Triple with pistachio'), base: 'kulah', toppings: ['sade', 'cikoD', 'visne', 'fistik'], unlock: 5 },
    ],
  },
  {
    shop: 'waffle', plates: 3,
    bases: [{ id: 'waffle', name: n('Waffle', 'Waffle'), cook: press(5, 2, 'Waffle demiri', 'Waffle iron') }],
    toppings: [T.cikolata, T.cilek, T.muz, T.fistik],
    drinks: [D.limonata(3)],
    dishes: [
      { id: 'waf-ciko', name: n('Çikolatalı waffle', 'Chocolate waffle'), base: 'waffle', toppings: ['cikolata'], unlock: 1 },
      { id: 'waf-cilek', name: n('Çilekli waffle', 'Strawberry waffle'), base: 'waffle', toppings: ['cikolata', 'cilek'], unlock: 1 },
      { id: 'waf-muz', name: n('Muzlu waffle', 'Banana waffle'), base: 'waffle', toppings: ['cikolata', 'muz'], unlock: 3 },
      { id: 'waf-karisik', name: n('Karışık waffle', 'Mixed waffle'), base: 'waffle', toppings: ['cikolata', 'cilek', 'muz', 'fistik'], unlock: 5 },
    ],
  },
];

export function kitchenFor(shopId: string): KitchenDef | undefined {
  return KITCHENS.find((k) => k.shop === shopId);
}

/** Bir mutfakta oynanabilecek gün sayısı */
export const COOK_DAYS = 10;
