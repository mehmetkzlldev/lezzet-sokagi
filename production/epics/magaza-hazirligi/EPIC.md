# Epic: Mağaza hazırlığı

> **Status**: In Progress
> **Layer**: Presentation
> **Last Updated**: 2026-12-12

## Goal

Oyunu App Store ve Google Play başvurusuna hazır hâle getirmek: yayın sürümünü sertleştirmek,
gerçek cihaz testine hazır yapı çıkarmak, mağazaların istediği metin, görsel ve yasal belgeleri hazırlamak.

## Scope

Yayın sürümü sertleştirme, açılış görselleri, cihaz denemesi yolu (Expo Go), mağaza metinleri,
gizlilik politikası ve veri beyanları, ekran görüntüleri, yaş derecelendirme, başvuru kontrol listesi.

Kapsam dışı: mağaza konsollarına yükleme, başvuru gönderimi, politikanın web'de yayınlanması
(dışa dönük işler; proje sahibinde).

## Governing ADRs

- ADR-0001: Mantık, sahne ve arayüzün katmanlara ayrılması (Accepted, 2026-12-12)

## Stories

| # | Story | Type | Status | ADR |
|---|-------|------|--------|-----|
| 001 | Hata ayıklama kancaları yayın sürümünde kapalı | Logic | Done | ADR-0001 |
| 002 | Açılış görsellerini küçültmek | Config/Data | Done | N/A |
| 003 | `ui.ts` dosyasını panellere bölmek | UI | Done | ADR-0001 |
| 004 | Expo Go ile Mac'siz iPhone denemesi | Integration | Done | N/A |
| 005 | Mağaza metinleri (Türkçe + İngilizce) | Config/Data | Complete | N/A |
| 006 | Gizlilik politikası, veri beyanları ve oyun içi bağlantı | UI | Complete | ADR-0001 |
| 007 | Mağaza ekran görüntüleri (otomatik çekim) | Visual/Feel | Complete | N/A |
| 008 | Yaş derecelendirme yanıtları ve mağaza başvuru listesi | Config/Data | Complete | N/A |
