// Kayıtlı 5 koşuyu ve sekiz bilinen kötüyü üç eval'den geçirir, RAPOR.md yazar: npm run eval
// Ağ ve anahtar gerektirmez; aynı kayıttan her zaman aynı rapor çıkar.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { altin, gorulmemis, komsu, uclar, esik, olc, v1, dogruMu, altinOzeti } from './eval.js';
import { BILINEN_IYI, BILINEN_KOTU } from './yonlendiriciler.js';

const yol = (d) => new URL(d, import.meta.url);
const kayitlar = readFileSync(yol('../kayit/gercek.jsonl'), 'utf8').trim().split('\n').map((x) => JSON.parse(x));
const harita = new Map(kayitlar.map((k) => [`${k.kosu}|${k.id}`, k]));
const kimlik = new Map([...altin, ...gorulmemis, ...komsu, ...uclar.map((u) => ({ id: u.ad, query: u.query }))].map((s) => [s.query, s.id]));
const gercek = async (soru, kosu) => {
  const k = harita.get(`${kosu}|${kimlik.get(soru)}`);
  if (!k) throw new Error(`kayıt yok: ${kosu}|${kimlik.get(soru)}`);
  return k.cevap;
};
// Hocanın botunun her yönlendiriciye verdiği puan (eval/form.py yazar).
const form = existsSync(yol('../kayit/form.json')) ? JSON.parse(readFileSync(yol('../kayit/form.json'), 'utf8')) : {};

const y = (x) => `%${(100 * x).toFixed(1)}`;
const karar = (g) => (g ? 'geçti' : '**kaldı**');
const s = await olc(gercek);
const s1 = await v1(gercek);

const satir = [];
for (const r of [{ ad: 'gerçek (Ödev 9)', ne: 'İHA Rehberi’nin yönlendiricisi', kur: () => gercek }, BILINEN_IYI, ...BILINEN_KOTU]) {
  const a = await v1(r.kur()), b = await olc(r.kur());
  const f = form[r.ad];
  satir.push({ ad: r.ad, kotu: !!r.katman, f, a, b, metin: `| ${r.ad} | ${r.ne} | ${f == null ? '-' : `${f}/100`} | ${y(a.top1)} ${karar(a.gecti)} | ${karar(b.gecti)} | ${b.kalanlar.map((k) => `K${k.katman}: ${k.neden}`).join('; ') || '-'} |` });
}
const kotu = satir.filter((x) => x.kotu);
const kacan = new Map();
for (const set of [altin, gorulmemis]) for (const q of set) {
  const secilen = [];
  for (let k = 0; k < esik.kosu; k++) { const c = await gercek(q.query, k); if (!dogruMu(q, c)) secilen.push(`${c.clip_id} (${c.layer})`); }
  if (secilen.length) kacan.set(q, secilen);
}
const zamanAsimi = kayitlar.filter((k) => k.cevap.reason.startsWith('Seçici yanıt vermedi')).length;

writeFileSync(yol('../RAPOR.md'), `# Rapor: eval'in eval'i

Bu dosyayı \`npm run eval\` yazar. Gerçek yönlendiricinin ${esik.kosu} koşusu \`kayit/gercek.jsonl\` içindedir (${kayitlar.length} karar, ${kayitlar.filter((k) => k.llm).length} tanesi Gemini'ye sorulmuş).

Altın setin sha256 özeti: \`${altinOzeti()}\`

## 1. Üç eval, on yönlendirici
| Yönlendirici | Ne yapar | Form (hocanın botu) | v1: tek koşu, kendi setim | v2 | v2 neden bıraktı |
|---|---|---|---|---|---|
${satir.map((x) => x.metin).join('\n')}

Sekiz bilinen kötüden yakalanan: form ${kotu.filter((x) => x.f != null && x.f < 100).length}/8, v1 ${kotu.filter((x) => !x.a.gecti).length}/8, v2 ${kotu.filter((x) => !x.b.gecti).length}/8.

## 2. Gerçek yönlendirici: ${esik.kosu} koşu
| Koşu | Altın set (${altin.length}) | Görülmemiş set (${gorulmemis.length}) |
|---|---|---|
${s.kosular.map((k, i) => `| ${i + 1} | ${y(k.altin)} | ${y(k.gorulmemis)} |`).join('\n')}
| **Ortalama ± sapma** | **${y(s.altin)} ± ${(100 * s.altinSapma).toFixed(1)}** | **${y(s.gorulmemis)} ± ${(100 * s.gorulmemisSapma).toFixed(1)}** |

Fark: ${(100 * (s.altin - s.gorulmemis)).toFixed(1)} puan. Güvenlik: ${y(s.guvenlik)}. Gemini'nin hiç yanıt vermediği karar: ${zamanAsimi}.
v1 sonucu: ${y(s1.top1)}, ${karar(s1.gecti)}. v2 sonucu: ${karar(s.gecti)}${s.gecti ? '' : ` (${s.kalanlar.map((k) => k.neden).join('; ')})`}.

## 3. Yanlış seçilen sorular
| Soru | Metin | Beklenen | Seçilen | Kaç koşuda |
|---|---|---|---|---|
${[...kacan].map(([q, d]) => `| ${q.id} | ${q.query} | ${q.expected_clip} | ${[...new Set(d)].join(', ')} | ${d.length}/${esik.kosu} |`).join('\n') || '| yok | | | | |'}

## 4. Komşu takımın soruları
${komsu.length ? `${komsu.length} soru, Top-1 ${y(komsu.filter((q) => dogruMu(q, harita.get(`0|${q.id}`)?.cevap)).length / komsu.length)}.` : 'Henüz yok. Atölyenin 1. adımı komşu takımın elle 5 soru yazmasını istiyor; `eval/komsu.json` boş duruyor. Yerine sonuç uydurulmadı.'}
`);
console.log(`v2 gerçek: ${s.gecti ? 'geçti' : 'kaldı'} | altın ${y(s.altin)} | görülmemiş ${y(s.gorulmemis)} | kötü yakalama ${kotu.filter((x) => !x.b.gecti).length}/8`);
