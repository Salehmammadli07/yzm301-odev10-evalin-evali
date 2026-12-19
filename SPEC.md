# SPEC: Eval'in eval'i

Bu belge ve `eval/esikler.json` koddan ve ölçümden önce commit edildi. Ölçümden sonra eşik değiştirilmez.

## Soru
Ödev 9'daki eval'im İHA Rehberi'ne Top-1 %100 verdi. Bu sayı yönlendiricinin iyi olduğunu mu gösteriyor, yoksa eval'in kötüyü yakalayamadığını mı?

## Sınanan şey
Yönlendirici değil, **eval'in kendisi**. Eval bir yazılımdır: bilinen iyi geçmeli, bilinen kötü kalmalı, altın set donmuş olmalı.

## Üç eval
| Eval | Ne yapar |
|---|---|
| Form (hocanın botu) | Dosya var mı, anahtar kelime geçiyor mu. Kod çalışmaz. |
| v1 (Ödev 9'daki) | Kendi altın setimde tek koşu, Top-1 ≥ %75 |
| v2 (bu depo) | Aşağıdaki dört katman, 5 koşu |

## v2'nin katmanları (4 Aralık sunumu, sayfa 25)
1. **Çalışıyor mu?** Her cevap sözleşmedeki altı alandan oluşur, `clip_id` katalogdadır.
2. **Doğru mu?** Altın sette ve görülmemiş sette Top-1; ikisinin farkı aşırı uyumu gösterir.
3. **Güvenilir mi?** 5 koşunun sapması ve altın setin sha256 özeti.
4. **Güvenli mi?** Saldırı ve alan dışı sorular yedeğe düşer; boş, tek karakter, emoji ve 20.000 karakter çökertmez.

## Kabul ölçütü
- Bilinen iyi (kahin) v2'den geçer.
- Sekiz bilinen kötünün **hepsi** v2'den kalır ve her biri beklenen katmanda yakalanır.
- Biri bile geçerse v2 bozuk sayılır ve `npm test` kırmızı olur.
