# Epic: Tasarım belgeleri

> **Status**: Complete
> **Layer**: Feature
> **Last Updated**: 2026-12-12

## Goal

Uygulanmış ama tasarım belgesi olmayan oynanış sistemlerinin belgelerini koddan geriye dönük yazmak;
böylece her denge ve kural değişikliği bir belgeye dayanır (`design/gdd/systems-index.md`).

## Scope

Belgesi olmayan oynanış sistemleri (systems-index numaraları): 6 Sokak süsleri, 7 Esnaf Defteri,
8 Gün-gece ve hava, 10 Özel olaylar ve siparişler, 14 Görevler/başarımlar/giriş ödülü, 15 Kedi albümü.

Kapsam dışı: sunum sistemleri (16 sahne, 17 arayüz, 18 ses, 19 platform köprüsü). Bunlar kural değil
uygulama tanımlar; mimari belgesi ADR-0001 ve kod yorumlarıyla yeterli görülüyor.

## Governing ADRs

- ADR-0001: Mantık, sahne ve arayüzün katmanlara ayrılması (Accepted, 2026-12-12)

## Stories

| # | Story | Type | Status | ADR |
|---|-------|------|--------|-----|
| 001 | Sokak süsleri ve Esnaf Defteri belgesi | Config/Data | Complete | N/A |
| 002 | Gün-gece, hava, özel olaylar ve siparişler belgesi | Config/Data | Complete | N/A |
| 003 | Görevler, başarımlar, giriş ödülü ve kedi albümü belgesi | Config/Data | Complete | N/A |
