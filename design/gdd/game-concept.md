# Game Concept: Lezzet Sokağı

> **Status**: Approved (uygulamadan geriye dönük yazıldı)
> **Created**: 2026-12-12
> **Last Updated**: 2026-12-12

## Elevator Pitch

İstanbul'un bir sokağında simit tezgâhıyla başlayıp dokuz dükkânlık bir lezzet sokağı kuran,
sonra semt semt taşınarak büyüyen, 3D çizgi film görünümlü bir işletme (idle/tycoon) oyunu.
Reklam yok, gerçek para yok: sakin, sıcak, "bir bakıp çıkayım" denip yarım saat oynanan bir oyun.

## Core Identity

| Alan | Değer |
|---|---|
| Tür | Idle / tycoon işletme simülasyonu |
| Platform | iOS, Android (Capacitor), web |
| Görünüm | 3D, minyatür (tilt-shift) çizgi film; KayKit CC0 modelleri + kodla modellenen Türk lezzetleri |
| Oturum | 2–10 dakikalık kısa girişler, arada çevrimdışı kazanç |
| Dil | Türkçe, İngilizce |
| Gelir modeli | Yok (reklamsız, satın almasız) |

## Core Fantasy

"Kendi sokağımın esnafıyım." Oyuncu tezgâhını büyütür, usta yetiştirir, sokağı süsler; sokak
kalabalıklaştıkça, gece ışıkları yandıkça, kediler dolaştıkça emeğinin karşılığını gözüyle görür.

## Unique Hook

Sayılar tek başına büyümez: her dükkânın **talebi** (müşteri) ile **kapasitesi** (çalışan) vardır
ve ikisi gün saatine, havaya, mevsime göre değişir. Oyuncu "neyi yükseltsem" sorusunu sahneye
bakarak yanıtlar: kuyruk uzuyorsa çalışan, tezgâh boşsa talep.

## Player Experience Analysis (MDA Framework)

### Target Aesthetics (What the player FEELS)

Sıcaklık ve aidiyet (mahalle), ilerleme doyumu, keşif (yeni semt, yeni dükkân, kediler), sakinlik.

### Key Dynamics (Emergent player behaviors)

Dar boğazı bulup açmak; güne ve havaya göre hangi dükkâna yatırım yapacağını seçmek; sipariş
yetiştirmek için kısa süreli hamle yapmak; taşınma zamanını kollamak.

### Core Mechanics (Systems we build)

Dükkân seviyesi ve kilometre taşları, çalışan/müdür/ustalık, tarif defteri, sokak süsleri,
geliştirme defteri, gün-gece ve hava, mevsim etkinlikleri, özel olaylar ve siparişler,
taşınma (prestij), günlük görevler, başarımlar, kedi albümü.

## Core Loop

### Moment-to-Moment (30 seconds)

Kasayı topla → en kârlı yükseltmeyi al → sokağı izle, kediye dokun, özel müşteriyi yakala.

### Short-Term (5-15 minutes)

Yeni dükkân aç, müdür tut, sipariş yetiştir, günlük görevleri bitir.

### Session-Level (30-120 minutes)

Dokuz dükkânı aç, süsleri tamamla, taşınma için yıldız biriktir.

### Long-Term Progression

Altı semt, her semtte farklı özel dükkân; kalıcı yıldız çarpanı; mevsim rozetleri; kedi albümü.

### Retention Hooks

Çevrimdışı kazanç, 7 günlük giriş ödülü, günlük görevler, Günün Lezzeti, mevsim etkinlikleri.

## Game Pillars

### Pillar 1: Sokak yaşar

Her sistemin sahnede görünen bir karşılığı vardır (kuyruk, süs, ışık, mevsim). Yalnızca sayıdan
ibaret bir özellik eklenmez.

### Pillar 2: Okunur ekonomi

Oyuncu neden kazandığını ya da kazanamadığını her an anlayabilir (talep ↔ kapasite göstergesi).

### Pillar 3: Saygılı oyun

Reklam, zorlayıcı bildirim, gerçek para yok. Nazar boncuğu yalnızca oynayarak kazanılır.

### Anti-Pillars (What This Game Is NOT)

Rekabetçi değil; zaman baskısıyla cezalandırmaz; başka oyunların karakter ya da görsellerini kullanmaz.

## Inspiration and References

Tür: idle/tycoon işletme oyunları. Atmosfer: İstanbul sokak lezzetleri, vapur, martı, kedi.
Hiçbir oyunun adı, karakteri ya da görseli kullanılmaz.

## Target Player Profile

Telefonunda kısa aralıklarla oynayan, sakin ve sevimli oyunları seven 16–45 yaş arası oyuncu.

## Technical Considerations

Vite + TypeScript + three.js; mantık (`src/game/`) çizimden bağımsız ve birim testli.
Kısıtlar: orta sınıf telefonda akıcılık, küçük indirme boyutu (web sürümü ~3 MB).

## Risks and Open Questions

### Design Risks

Geç oyunda tekrar hissi: semt dükkânı, mevsimler ve tarifler bunu hafifletir; ölçülmedi.

### Technical Risks

Gerçek cihazda hiç denenmedi (ses, titreşim, bildirim, kare hızı).

### Market Risks

Tür kalabalık; ayırt edici yan yerel tema ve görünüm.

### Scope Risks

Seslendirme ve kayıtlı müzik dış kaynağa (kredi, lisanslı dosya) bağlı.

### Open Questions

Mağaza yayını için gelir modeli eklenecek mi? Bulut kaydı gerekli mi?

## MVP Definition

Tamamlandı: 9 dükkân, 6 semt, tüm çekirdek sistemler oynanabilir durumda.

## Next Steps

Gerçek cihaz testi, mağaza hazırlığı (`production/sprints/sprint-01.md`).
