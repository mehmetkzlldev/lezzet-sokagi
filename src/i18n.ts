import type { L10n, Lang } from './game/data.ts';

const STR = {
  perSec: { tr: '/sn', en: '/s' },
  shops: { tr: 'Dükkânlar', en: 'Shops' },
  upgrades: { tr: 'Defter', en: 'Ledger' },
  street: { tr: 'Sokak', en: 'Street' },
  tasks: { tr: 'Görevler', en: 'Tasks' },
  move: { tr: 'Taşın', en: 'Move' },
  settings: { tr: 'Ayarlar', en: 'Settings' },
  level: { tr: 'Seviye', en: 'Level' },
  buy: { tr: 'Al', en: 'Buy' },
  open: { tr: 'Aç', en: 'Open' },
  hire: { tr: 'İşe al', en: 'Hire' },
  recipes: { tr: 'Tarif defteri', en: 'Recipe book' },
  recipeNew: { tr: 'Yeni tarif', en: 'New recipe' },
  recipeBonus: { tr: 'talep +%10', en: 'demand +10%' },
  seasonGoal: { tr: 'Mevsim hedefi', en: 'Season goal' },
  seasonGoalReady: { tr: 'Mevsim hedefine ulaştın! Ödülün Sokak panelinde.', en: 'Season goal reached! Claim it in the Street panel.' },
  seasonServed: { tr: 'müşteri', en: 'customers' },
  seasonClaim: { tr: 'Ödülü al', en: 'Claim' },
  seasonDone: { tr: 'Bu mevsimin tüm hedefleri tamam', en: 'All goals of this season complete' },
  seasonBadge: { tr: 'Mevsim rozeti kazandın', en: 'Season badge earned' },
  badges: { tr: 'Mevsim rozetleri', en: 'Season badges' },
  mastery: { tr: 'Ustalık', en: 'Mastery' },
  train: { tr: 'Eğit', en: 'Train' },
  masteryDesc: { tr: 'Her kademe: hız +%15, fiyat +%8', en: 'Each rank: speed +15%, price +8%' },
  masteryUp: { tr: 'Usta eğitimi tamam', en: 'Training complete' },
  districtOnly: { tr: 'Semte özel', en: 'District special' },
  districtShop: { tr: 'özel dükkânı', en: 'special shop' },
  seasonNow: { tr: 'Mevsim etkinliği', en: 'Seasonal event' },
  seasonStart: { tr: 'başladı!', en: 'has begun!' },
  seasonEnd: { tr: 'Mevsim etkinliği sona erdi', en: 'The seasonal event has ended' },
  seasonAll: { tr: 'tüm talep', en: 'all demand' },
  seasonNight: { tr: 'akşam ve gece talebi', en: 'evening & night demand' },
  seasonBoost: { tr: 'mevsim bonusu: talep', en: 'seasonal bonus: demand' },
  staff: { tr: 'Çalışan', en: 'Staff' },
  manager: { tr: 'Müdür', en: 'Manager' },
  managerDesc: { tr: 'Kasayı kendisi toplar, sen yokken de kazanır', en: 'Collects for you, earns while you’re away' },
  hasManager: { tr: 'Müdür çalışıyor', en: 'Manager on duty' },
  demand: { tr: 'Talep', en: 'Demand' },
  capacity: { tr: 'Kapasite', en: 'Capacity' },
  custPerSec: { tr: 'müşteri/sn', en: 'cust/s' },
  bottleStaff: { tr: 'Kuyruk uzuyor — müşterilere sen yetiş ya da çalışan al!', en: 'Queue growing — serve them yourself or hire staff!' },
  dayEnd: { tr: 'Gün bitti', en: 'Day over' },
  customers: { tr: 'müşteri', en: 'customers' },
  lostShort: { tr: 'kaçtı', en: 'left' },
  dayReport: { tr: 'Dünün raporu', en: 'Yesterday’s report' },
  reportEarned: { tr: 'Kazanç', en: 'Earned' },
  reportServed: { tr: 'Müşteri', en: 'Customers' },
  reportHand: { tr: 'Elle servis', en: 'Served by hand' },
  reportLost: { tr: 'Kaçan', en: 'Left' },
  reportBest: { tr: 'Günün yıldızı', en: 'Star of the day' },
  adviceLost: { tr: 'en çok müşteri kaçıran tezgâh: çalışan al, fiyatı yükselt ya da kendin yetiş.', en: 'lost the most customers: hire, raise prices or serve them yourself.' },
  adviceGood: { tr: 'Kimse eli boş dönmedi, harika gün!', en: 'Nobody left empty-handed, great day!' },
  quickActions: { tr: 'Tezgâh işlemleri', en: 'Stand actions' },
  details: { tr: 'Ayrıntılar', en: 'Details' },
  goalOpen: { tr: 'Aç', en: 'Open' },
  goalDecor: { tr: 'Süsle', en: 'Decorate' },
  goalMove: { tr: 'Yeni semte taşınmaya hazırsın!', en: 'Ready to move to a new district!' },
  ckClear: { tr: 'Yanan yemeğe dokun, ocağı boşalt', en: 'Tap burnt food to clear the cooker' },
  ckFreePlate: { tr: 'Yer açmak için çöp kutusuna dokun', en: 'Tap the bin to free a plate' },
  ckGoalServe: { tr: 'Servis', en: 'Served' },
  ckGoalCombo: { tr: 'En iyi seri', en: 'Best streak' },
  ckGoalStars: { tr: 'Yıldız', en: 'Stars' },
  ckBonus: { tr: 'Günün hedefi', en: 'Shift goal' },
  ckWon: { tr: 'Hedef tamam!', en: 'Goal reached!' },
  ckPriority: { tr: 'Önce bu siparişi hazırla', en: 'Prioritize this order' },
  ckPin: { tr: 'Yardım için siparişe dokun', en: 'Tap an order for help' },
  ckRush: { tr: 'Hızlı servis', en: 'Speed boost' },
  ckRushNote: { tr: 'Servisler arasında en fazla 10 sn bırak. Her 3 serviste ocaklar ve içecekler 8 sn boyunca iki kat hızlı hazırlanır.', en: 'Serve within 10s of the last customer. Every 3 in a row, food cooks and drinks refill twice as fast for 8s.' },
  ckPause: { tr: 'Mola', en: 'Pause' },
  ckHelp: { tr: 'Şef yardımı', en: 'Chef tips' },
  ckActive: { tr: 'Açık', en: 'On' },
  ckInactive: { tr: 'Kapalı', en: 'Off' },
  ckChain: { tr: 'Seri', en: 'Streak' },
  ckAgain: { tr: 'Mutfağa dön', en: 'Kitchen menu' },
  ckChoose: { tr: 'Mesai seç', en: 'Choose shift' },
  ckKitchen: { tr: 'Mutfağı', en: 'Kitchen' },
  ckDay: { tr: 'Gün', en: 'Day' },
  ckStart: { tr: 'Mesaiye başla', en: 'Start shift' },
  ckShift: { tr: 'Mesai', en: 'Shift' },
  ckMenuToday: { tr: 'Bugünün menüsü', en: 'Today’s menu' },
  ckUpgrades: { tr: 'Mutfak geliştirmeleri', en: 'Kitchen upgrades' },
  ckUp_speed: { tr: 'Hızlı ocak', en: 'Faster stove' },
  ckUp_speedD: { tr: 'Pişirme ve içecek %15 daha hızlı', en: 'Cooking and drinks 15% faster' },
  ckUp_slots: { tr: 'Ek göz', en: 'Extra burner' },
  ckUp_slotsD: { tr: 'Her cihazda +1 pişirme gözü', en: '+1 cooking slot per appliance' },
  ckUp_plates: { tr: 'Ek tabak', en: 'Extra plate' },
  ckUp_platesD: { tr: '+1 hazırlama tabağı', en: '+1 prep plate' },
  ckUp_patience: { tr: 'Rahat sandalyeler', en: 'Comfy seats' },
  ckUp_patienceD: { tr: 'Müşteri sabrı +%12', en: 'Customer patience +12%' },
  ckUp_price: { tr: 'Şık servis', en: 'Fancy service' },
  ckUp_priceD: { tr: 'Mesai kazancı +%15', en: 'Shift earnings +15%' },
  ckLeft: { tr: 'müşteri kaldı', en: 'customers left' },
  ckQuitQ: { tr: 'Mesaiyi bırakalım mı? Bu günün kazancı sayılmaz.', en: 'Quit the shift? Today’s earnings won’t count.' },
  ckQuit: { tr: 'Bırak', en: 'Quit' },
  ckResume: { tr: 'Devam et', en: 'Keep going' },
  ckDone: { tr: 'Mesai bitti!', en: 'Shift over!' },
  ckFailed: { tr: 'Bu gün olmadı…', en: 'Not today…' },
  ckFailedNote: { tr: 'En az 1 yıldız için müşterilerin yarısını memnun et.', en: 'Keep half of your customers happy for at least 1 star.' },
  ckEarned: { tr: 'Kazanç', en: 'Earned' },
  ckServed: { tr: 'Memnun', en: 'Happy' },
  ckLost: { tr: 'Kaçan', en: 'Left' },
  ckBestCombo: { tr: 'En iyi kombo', en: 'Best combo' },
  ckNext: { tr: 'Sonraki gün', en: 'Next day' },
  ckRetry: { tr: 'Tekrar oyna', en: 'Play again' },
  ckStreet: { tr: 'Sokağa dön', en: 'Back to street' },
  ckBurnt: { tr: 'Yandı!', en: 'Burnt!' },
  ckNoPlate: { tr: 'Boş tabak yok', en: 'No free plate' },
  ckNoMatch: { tr: 'Bunu isteyen yok', en: 'Nobody wants this' },
  ckNoTopping: { tr: 'Önce tabağa temel koy', en: 'Put a base on a plate first' },
  ckTrash: { tr: 'Tabağı çöpe at', en: 'Trash plate' },
  ckPlate: { tr: 'Tabak', en: 'Plate' },
  ckHintCook: { tr: 'dokun, pişmeye başlasın', en: 'tap to start cooking' },
  ckHintTake: { tr: 'Pişti! Dokun, tabağa al', en: 'Done! Tap to plate it' },
  ckHintTakeTop: { tr: 'Hazır! Dokun, tabağa ekle', en: 'Ready! Tap to add it' },
  ckHintBase: { tr: 'dokun, tabağa koy', en: 'tap to put on a plate' },
  ckHintTop: { tr: 'ekle: müşteri böyle istiyor', en: 'add it: the customer wants it' },
  ckHintServe: { tr: 'Tabak hazır! Dokun, müşteriye ver', en: 'Plate ready! Tap to serve' },
  ckHintDrink: { tr: 'doldu! Dokun, müşteriye ver', en: 'is ready! Tap to serve' },
  ckHintWait: { tr: 'Pişmesini bekle… Yanmadan al!', en: 'Wait for it… take it before it burns!' },
  ckHintIdle: { tr: 'Müşteri bekleniyor…', en: 'Waiting for customers…' },
  ckNewDish: { tr: 'Yeni', en: 'New' },
  pricePolicy: { tr: 'Fiyat', en: 'Price' },
  tier_cheap: { tr: 'Ucuz', en: 'Cheap' },
  tier_normal: { tr: 'Normal', en: 'Normal' },
  tier_premium: { tr: 'Pahalı', en: 'Premium' },
  priceWord: { tr: 'fiyat', en: 'price' },
  tierNormalNote: { tr: 'Kuyruk uzunsa pahalıya, çalışanlar boştaysa ucuza geç.', en: 'Long queue? Go premium. Idle staff? Go cheap.' },
  tierHintQueue: { tr: 'kuyruk varken pahalı kârlıdır', en: 'premium pays when there’s a queue' },
  tierHintIdle: { tr: 'çalışanlar boştayken ucuz kârlıdır', en: 'cheap pays when staff are idle' },
  satisfaction: { tr: 'Memnuniyet', en: 'Satisfaction' },
  serveCustomer: { tr: 'Müşteriye servis yap', en: 'Serve customer' },
  tipFast: { tr: 'Bahşiş!', en: 'Tip!' },
  combo: { tr: 'Kombo', en: 'Combo' },
  bottleDemand: { tr: 'Çalışanlar boşta — seviye ve sokak süsleriyle talebi artır', en: 'Staff idle — raise levels & decorate to boost demand' },
  income: { tr: 'Kazanç', en: 'Profit' },
  nextBonus: { tr: 'Sonraki ödül', en: 'Next bonus' },
  max: { tr: 'Maks', en: 'Max' },
  collect: { tr: 'Topla', en: 'Collect' },
  tapToCollect: { tr: 'dokun', en: 'tap' },
  unlockTitle: { tr: 'Yeni dükkân aç', en: 'Open a new shop' },
  locked: { tr: 'Önce önceki dükkânı aç', en: 'Open the previous shop first' },
  owned: { tr: 'Alındı', en: 'Owned' },
  decorTitle: { tr: 'Sokağı Güzelleştir', en: 'Decorate the Street' },
  decorDesc: { tr: 'Süsler tüm dükkânlara müşteri çeker', en: 'Decorations attract customers to every shop' },
  allDemand: { tr: 'tüm talep', en: 'all demand' },
  nightDemand: { tr: 'gece talebi', en: 'night demand' },
  upgradesTitle: { tr: 'Esnaf Defteri', en: 'Merchant’s Ledger' },
  upgradesDesc: { tr: 'Kalıcı geliştirmeler (taşınınca sıfırlanır)', en: 'Upgrades (reset when you move)' },
  tasksTitle: { tr: 'Günlük Görevler', en: 'Daily Tasks' },
  achTitle: { tr: 'Başarımlar', en: 'Achievements' },
  claim: { tr: 'Al', en: 'Claim' },
  allTasksBonus: { tr: 'Hepsini bitir: +10 nazar', en: 'Finish all: +10 charms' },
  moveTitle: { tr: 'Yeni Semte Taşın', en: 'Move to a New District' },
  moveDesc: { tr: 'Sokağını devret, yeni semtte sıfırdan başla. Kazandığın ün yıldızları her dükkânın kazancını kalıcı olarak artırır.', en: 'Sell your street and start fresh in a new district. Fame stars permanently boost all profits.' },
  starsNow: { tr: 'Mevcut yıldız', en: 'Current stars' },
  starsGain: { tr: 'Kazanacağın', en: 'You’ll gain' },
  starBonus: { tr: 'Her yıldız +%10 kazanç', en: 'Each star +10% profit' },
  moveBtn: { tr: 'Taşın', en: 'Move' },
  moveNotYet: { tr: 'Taşınmak için daha çok kazan', en: 'Earn more to move' },
  moveConfirm: { tr: 'Emin misin? Para, dükkânlar, süsler ve defter sıfırlanır.', en: 'Are you sure? Money, shops, decor and ledger reset.' },
  nextDistrict: { tr: 'Sonraki semt', en: 'Next district' },
  welcomeBack: { tr: 'Tekrar hoş geldin!', en: 'Welcome back!' },
  awayEarned: { tr: 'Sen yokken müdürlerin kazandı', en: 'Your managers earned while you were away' },
  awayCapped: { tr: 'Süre sınırına ulaşıldı — Defter’den uzat', en: 'Time limit reached — extend it in the Ledger' },
  ok: { tr: 'Tamam', en: 'OK' },
  double: { tr: '×2 al', en: 'Get ×2' },
  boost: { tr: 'Bereket', en: 'Blessing' },
  boostDesc: { tr: '5 dakika ×2 kazanç', en: '×2 profit for 5 min' },
  boostReady: { tr: 'Hazır!', en: 'Ready!' },
  warp: { tr: 'Zaman Atla', en: 'Time Skip' },
  warpDesc: { tr: '1 saatlik kazancı hemen al', en: 'Get 1 hour of profit now' },
  extend: { tr: 'Uzat', en: 'Extend' },
  gems: { tr: 'Nazar Boncuğu', en: 'Evil-Eye Charms' },
  sound: { tr: 'Ses efektleri', en: 'Sound effects' },
  music: { tr: 'Müzik', en: 'Music' },
  haptics: { tr: 'Titreşim', en: 'Haptics' },
  language: { tr: 'Dil', en: 'Language' },
  quality: { tr: 'Grafik kalitesi', en: 'Graphics quality' },
  auto: { tr: 'Otomatik', en: 'Auto' },
  high: { tr: 'Yüksek', en: 'High' },
  low: { tr: 'Düşük', en: 'Low' },
  reset: { tr: 'Oyunu sıfırla', en: 'Reset game' },
  resetConfirm: { tr: 'Tüm ilerleme silinecek. Emin misin?', en: 'All progress will be deleted. Sure?' },
  reloadNeeded: { tr: 'Değişiklik yeniden başlatınca uygulanır', en: 'Applies after restart' },
  stats: { tr: 'İstatistikler', en: 'Statistics' },
  totalEarned: { tr: 'Toplam kazanç', en: 'Total earned' },
  served: { tr: 'Hizmet edilen müşteri', en: 'Customers served' },
  playTime: { tr: 'Oyun süresi', en: 'Play time' },
  catPets: { tr: 'Sevilen kedi', en: 'Cats petted' },
  close: { tr: 'Kapat', en: 'Close' },
  privacy: { tr: 'Gizlilik politikası', en: 'Privacy policy' },
  back: { tr: 'Geri', en: 'Back' },
  credits3d: { tr: '3D modeller', en: '3D models' },
  weather_sun: { tr: 'Güneşli', en: 'Sunny' },
  weather_cloud: { tr: 'Bulutlu', en: 'Cloudy' },
  weather_snow: { tr: 'Kar yağıyor — çay ve künefe talebi arttı!', en: 'Snowing — tea & künefe demand up!' },
  weather_rain: { tr: 'Yağmurlu — çay talebi arttı!', en: 'Rainy — tea demand up!' },
  specialHere: { tr: 'sokakta! Bul ve dokun', en: 'is on the street! Find & tap' },
  find: { tr: 'Bul', en: 'Find' },
  caught: { tr: 'Yakaladın!', en: 'Caught!' },
  milestone: { tr: 'seviye! Kazanç ×2', en: 'levels! Profit ×2' },
  newShop: { tr: 'açıldı!', en: 'opened!' },
  achUnlocked: { tr: 'Başarım', en: 'Achievement' },
  taskDone: { tr: 'Görev tamamlandı!', en: 'Task complete!' },
  notEnough: { tr: 'Yeterli para yok', en: 'Not enough money' },
  tut0: { tr: 'Hoş geldin! Müşteriler geldi. Başlarındaki siparişe dokunarak servis yap; çabuk olursan bahşiş alırsın.', en: 'Welcome! Customers are here. Tap the order above their heads to serve them; be quick for a tip.' },
  tut1: { tr: 'Harika! Alttaki düğmelerle kasayı topla 💰 ve tezgâhı 3. seviyeye yükselt ⬆.', en: 'Great! Use the buttons below: collect the register 💰 and level the stand up to 3 ⬆.' },
  tut2: { tr: 'Çalışanların yetişemediği müşteriler sana kalır. Çalışan 👨‍🍳 aldıkça servisi onlar yapar.', en: 'Customers your staff can’t handle wait for you. Hire staff 👨‍🍳 to take over.' },
  tut3: { tr: 'Yukarıdaki 🎯 hedefe dokun: yandaki arsaya git ve Çay Ocağı’nı aç!', en: 'Tap the 🎯 goal above: go to the next lot and open the Tea House!' },
  tutSkip: { tr: 'Geç', en: 'Skip' },
  tutNext: { tr: 'Devam', en: 'Next' },
  hours: { tr: 'sa', en: 'h' },
  minutes: { tr: 'dk', en: 'm' },
  seconds: { tr: 'sn', en: 's' },
  district: { tr: 'Semt', en: 'District' },
  stars: { tr: 'Ün yıldızı', en: 'Fame stars' },
  free: { tr: 'Ücretsiz', en: 'Free' },
  done: { tr: 'Tamam', en: 'Done' },
  noUpgrades: { tr: 'Şimdilik hepsi alındı!', en: 'All bought for now!' },
  shopsTitle: { tr: 'Dükkânlarım', en: 'My Shops' },
  needShop: { tr: 'Bu dükkânı açınca alınabilir', en: 'Available once this shop is open' },
  notifFullTitle: { tr: 'Kasalar doldu! 💰', en: 'Registers are full! 💰' },
  notifFullBody: { tr: 'Müdürlerin seni bekliyor — kazancını toplamaya gel.', en: 'Your managers are waiting — come collect your profit.' },
  notifDailyTitle: { tr: 'Günlük ödülün hazır 🎁', en: 'Your daily reward is ready 🎁' },
  notifDailyBody: { tr: 'Sokak kedileri seni özledi. Serini bozma!', en: 'The street cats miss you. Keep your streak!' },
  notifications: { tr: 'Bildirimler', en: 'Notifications' },
  photo: { tr: 'Fotoğraf', en: 'Photo' },
  photoHint: { tr: 'Kamerayı kaydır, yakınlaştır, sonra çek', en: 'Pan and zoom, then snap' },
  share: { tr: 'Paylaş', en: 'Share' },
  saveHint: { tr: 'Kaydetmek için görsele basılı tut', en: 'Long-press the image to save it' },
  photoTitle: { tr: 'Sokağımdan bir kare', en: 'A shot from my street' },
  dailySpecial: { tr: 'Günün Lezzeti', en: 'Dish of the Day' },
  dailySpecialDesc: { tr: 'bugün kazanç ×1,5', en: 'profit ×1.5 today' },
  specialHint: { tr: 'Günün Lezzeti! Bugün kazanç ×1,5, talep +%25', en: 'Dish of the Day! Profit ×1.5, demand +25% today' },
  start: { tr: 'Başla', en: 'Start' },
  tagline: { tr: 'Tek tezgâhtan lezzet imparatorluğuna', en: 'From one stall to a flavor empire' },
  errNoGl: { tr: 'Bu cihazda 3D grafik başlatılamadı. Tarayıcıyı ya da uygulamayı güncelleyip tekrar dene.', en: '3D graphics could not start on this device. Update your browser or app and try again.' },
  errCrash: { tr: 'Bir şeyler ters gitti. İlerlemen kaydedildi.', en: 'Something went wrong. Your progress is saved.' },
  restart: { tr: 'Yeniden başlat', en: 'Restart' },
  fxToggle: { tr: 'Minyatür bulanıklığı', en: 'Miniature blur' },
  sceneLabel: { tr: 'Oyun sahnesi: sokak ve dükkânlar', en: 'Game scene: street and shops' },
  collectFrom: { tr: 'Kasayı topla', en: 'Collect register' },
  newOrder: { tr: 'Yeni sipariş', en: 'New order' },
  orderDone: { tr: 'Sipariş yetişti!', en: 'Order complete!' },
  orderFail: { tr: 'Sipariş kaçtı — bir dahakine!', en: 'Order missed — next time!' },
  newCat: { tr: 'Yeni dost', en: 'New friend' },
  catAlbum: { tr: 'Sokak Kedileri', en: 'Street Cats' },
  dailyReward: { tr: 'Günlük Ödül', en: 'Daily Reward' },
  streak: { tr: 'Seri', en: 'Streak' },
  days: { tr: 'gün', en: 'days' },
  day: { tr: 'Gün', en: 'Day' },
} satisfies Record<string, L10n>;

export type StrKey = keyof typeof STR;

let lang: Lang = 'tr';

export function detectLang(): Lang {
  const n = (navigator.language || 'tr').toLowerCase();
  return n.startsWith('tr') ? 'tr' : 'en';
}

export function setLang(l: Lang) {
  lang = l;
  // birim testlerde (Node) belge yok
  if (typeof document !== 'undefined') document.documentElement.lang = l;
}

export function getLang(): Lang {
  return lang;
}

export function t(k: StrKey): string {
  return STR[k][lang];
}

export function L(x: L10n): string {
  return x[lang];
}

const SUFFIX: Record<Lang, string[]> = {
  tr: ['', 'B', 'Mn', 'Mr', 'Tn', 'Kt', 'Kn', 'Sk', 'Sp', 'Ok', 'Nn', 'Dc'],
  en: ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'],
};

export function fmt(v: number, decimals = 2): string {
  if (!Number.isFinite(v)) return '∞';
  if (v < 0) return '-' + fmt(-v, decimals);
  if (v < 1000) {
    const s = v < 10 && v % 1 !== 0 ? v.toFixed(1) : Math.floor(v).toString();
    return lang === 'tr' ? s.replace('.', ',') : s;
  }
  let i = 0;
  while (v >= 1000 && i < SUFFIX[lang].length - 1) {
    v /= 1000;
    i++;
  }
  if (v >= 1000) {
    // çok büyük: bilimsel gösterim
    const e = Math.floor(Math.log10(v)) + i * 3;
    return (v / Math.pow(10, e - i * 3)).toFixed(2) + 'e' + e;
  }
  const d = v >= 100 ? 0 : v >= 10 ? 1 : decimals;
  let s = v.toFixed(d);
  if (lang === 'tr') s = s.replace('.', ',');
  return `${s} ${SUFFIX[lang][i]}`;
}

export function money(v: number): string {
  return '₺' + fmt(v);
}

/** Yüzde: Türkçede işaret sayının önünde (%12), İngilizcede arkasında (12%). Sayı olduğu gibi yazılır. */
export function percent(n: number): string {
  return lang === 'tr' ? `%${n}` : `${n}%`;
}

export function duration(sec: number): string {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h} ${t('hours')} ${m} ${t('minutes')}`;
  if (m > 0) return `${m} ${t('minutes')} ${s} ${t('seconds')}`;
  return `${s} ${t('seconds')}`;
}
