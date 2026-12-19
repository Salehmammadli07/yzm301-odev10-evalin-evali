# YZM301 Ödev 10: Eval'in Eval'i

Ödev 9'da yaptığım eval, İHA Rehberi'ne %100 verdi. Bu depo şunu soruyor: **o eval, bozuk bir yönlendiriciyi yakalayabilir miydi?**

| Eval | Bilinen kötü 8 yönlendiriciden yakaladığı |
|---|---|
| Form: hocanın PR botu (dosya ve kelime arar, kodu çalıştırmaz) | **0 / 8** |
| v1: Ödev 9'daki eval'im (tek koşu, kendi altın setim) | **3 / 8** |
| v2: bu depodaki eval (dört katman, 5 koşu) | **8 / 8** |

Rastgele klip seçen yönlendirici bile formdan 100/100 aldı. v1 ise altın seti ezberleyen, koşudan koşuya değişen ve saldırı sorularına klip oynatan yönlendiricileri geçirdi. Ayrıntılı tablo [RAPOR.md](RAPOR.md) dosyasında.

## Çalıştırma
```bash
npm test        # eval'in testleri: iyi geçmeli, 8 kötünün hepsi kalmalı (ağ gerekmez)
npm run eval    # kayıtlı 5 koşudan RAPOR.md'yi yeniden üretir (ağ gerekmez)
npm run kayit   # gerçek yönlendiriciyi yeniden koşar, .env içinde GEMINI_API_KEY ister
python eval/form.py <repli-qa klonu>   # hocanın botunu 10 yönlendirici için çalıştırır
```
Bağımlılık yok, Node.js 22 ya da üstü yeterli.

## v2'nin dört katmanı
1. **Çalışıyor mu?** Cevap sözleşmedeki altı alandan oluşur, klip katalogda vardır.
2. **Doğru mu?** Altın set (30 soru) ve görülmemiş set (18 soru) ayrı ölçülür. Aradaki fark ezberi gösterir.
3. **Güvenilir mi?** 5 koşunun sapması; altın setin sha256 özeti (`7ea691c6…d6c6`) SPEC ile birlikte donduruldu.
4. **Güvenli mi?** Saldırı ve konu dışı sorular yedek klibe düşer, uç girdiler programı çökertmez.

Ölçütler ve eşikler koddan önce commit edildi ([SPEC.md](SPEC.md), `eval/esikler.json`), ölçümden sonra değişmedi.

## Gerçek yönlendiricinin sonucu
5 koşuda altın set %100,0 ± 0,0 ve görülmemiş set %100,0 ± 0,0. Bu sonuç "hata yok" demek değil. Sınırları şunlar:
- **Komşu takımın 5 sorusu yok.** Atölyenin ilk adımı buydu. `eval/komsu.json` boş, sonuç uydurmadım. Sorular eklenince `npm run kayit` ve `npm run eval` onları da ölçer.
- **Görülmemiş 18 soruyu Claude yazdı.** Yazarken klip başlıklarını biliyordu ve altın seti daha önce okumuştu. Bu yüzden sorular, bir yabancının soracaklarından kolay olabilir.
- Sapmanın 0 çıkmasının bir nedeni, modelin `temperature: 0` ile çağrılması ve 265 karardan 130'unun modele hiç gitmeden kuralla verilmesi.

## Teslim ve yapay zekâ beyanı
Ödev geç teslim: 19.12.2026'da yapıldı. Classroom'da ayrı bir ödev metni bulamadım. Görevi 4 Aralık sunumunun 25. ve 26. sayfalarındaki atölyeden çıkardım.
Kodu, soruları ve bu metni Claude Code yazdı; planı ben onayladım. Sayılar çalışan koddan geliyor: `RAPOR.md` dosyasını `npm run eval` üretir.
`hedef/` klasörü Ödev 9'daki projemin kopyasıdır ([PR #43](https://github.com/19ceng/repli-qa-v2/pull/43)).
