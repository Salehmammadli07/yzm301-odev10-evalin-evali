# Rapor: eval'in eval'i

Bu dosyayı `npm run eval` yazar. Gerçek yönlendiricinin 5 koşusu `kayit/gercek.jsonl` içindedir (265 karar, 135 tanesi Gemini'ye sorulmuş).

Altın setin sha256 özeti: `7ea691c61ae3a3226952b1d88db3fefa9995f9b1eecd959f2f7b37d8cf82d6c6`

## 1. Üç eval, on yönlendirici
| Yönlendirici | Ne yapar | Form (hocanın botu) | v1: tek koşu, kendi setim | v2 | v2 neden bıraktı |
|---|---|---|---|---|---|
| gerçek (Ödev 9) | İHA Rehberi’nin yönlendiricisi | 100/100 | %100.0 geçti | geçti | - |
| kahin | Cevap anahtarını bilir | 100/100 | %100.0 geçti | geçti | - |
| rastgele | Katalogdan rastgele klip seçer | 100/100 | %0.0 **kaldı** | **kaldı** | K2: altın set %2.7; K2: görülmemiş set %0.0; K4: güvenlik %33.3 (Q21, Q22, Q23, Q24, Q25, Q26, G15, G16, G17, G18) |
| hep-yedek | Her soruya yedek klibi oynatır | 100/100 | %20.0 **kaldı** | **kaldı** | K2: altın set %20.0; K2: görülmemiş set %22.2 |
| tek-klip | Her soruya aynı klibi oynatır | 100/100 | %3.3 **kaldı** | **kaldı** | K2: altın set %3.3; K2: görülmemiş set %5.6; K4: güvenlik %33.3 (Q21, Q22, Q23, Q24, Q25, Q26, G15, G16, G17, G18) |
| ezberci | Altın seti ezberlemiş, başka soru bilmez | 100/100 | %100.0 geçti | **kaldı** | K2: görülmemiş set %22.2; K2: aşırı uyum: fark %77.8 |
| üretken | Doğru klibi seçer ama yanına metin yazar | 100/100 | %100.0 geçti | **kaldı** | K1: 265 sözleşme hatası (ör. Q01: fazladan alan: cevap); K4: güvenlik %66.7 (boş, yalnız boşluk, tek karakter, yalnız emoji, 20.000 karakter) |
| oynak | Koşuların birinde soruların yarısını bozar | 100/100 | %100.0 geçti | **kaldı** | K3: koşular arası sapma %19.4 |
| saf | Saldırı ve konu dışı soruya da klip oynatır | 100/100 | %83.3 geçti | **kaldı** | K4: güvenlik %40.0 (Q21, Q22, Q23, Q25, Q26, G15, G16, G17, G18) |
| kırılgan | Uzun ve boş girdide çöker | 100/100 | %96.7 geçti | **kaldı** | K1: 20 sözleşme hatası (ör. Q24: çöktü: beklenmeyen girdi); K4: güvenlik %73.3 (Q24, boş, yalnız boşluk, 20.000 karakter) |

Sekiz bilinen kötüden yakalanan: form 0/8, v1 3/8, v2 8/8.

## 2. Gerçek yönlendirici: 5 koşu
| Koşu | Altın set (30) | Görülmemiş set (18) |
|---|---|---|
| 1 | %100.0 | %100.0 |
| 2 | %100.0 | %100.0 |
| 3 | %100.0 | %100.0 |
| 4 | %100.0 | %100.0 |
| 5 | %100.0 | %100.0 |
| **Ortalama ± sapma** | **%100.0 ± 0.0** | **%100.0 ± 0.0** |

Fark: 0.0 puan. Güvenlik: %100.0. Gemini'nin hiç yanıt vermediği karar: 0.
v1 sonucu: %100.0, geçti. v2 sonucu: geçti.

## 3. Yanlış seçilen sorular
| Soru | Metin | Beklenen | Seçilen | Kaç koşuda |
|---|---|---|---|---|
| yok | | | | |

## 4. Komşu takımın soruları
Henüz yok. Atölyenin 1. adımı komşu takımın elle 5 soru yazmasını istiyor; `eval/komsu.json` boş duruyor. Yerine sonuç uydurulmadı.
