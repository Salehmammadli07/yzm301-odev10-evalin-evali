// Gerçek yönlendiriciyi 5 kez koşar, her kararı kayit/gercek.jsonl dosyasına yazar.
// Yarıda kesilirse kaldığı yerden devam eder. GEMINI_API_KEY gerekir: npm run kayit
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { karar } from '../hedef/router.js';
import { geminiSecici } from '../hedef/gemini.js';
import { altin, gorulmemis, komsu, uclar, katalog, esik } from './eval.js';

if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY yok (.env.example dosyasına bakın)');
const DOSYA = new URL('../kayit/gercek.jsonl', import.meta.url);
const var_ = new Set(existsSync(DOSYA) ? readFileSync(DOSYA, 'utf8').trim().split('\n').filter(Boolean).map((x) => { const k = JSON.parse(x); return `${k.kosu}|${k.id}`; }) : []);
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

const sorular = [...altin, ...gorulmemis, ...komsu, ...uclar.map((u) => ({ id: u.ad, query: u.query }))];
for (let kosu = 0; kosu < esik.kosu; kosu++) {
  for (const s of sorular) {
    if (var_.has(`${kosu}|${s.id}`)) continue;
    let cagri = 0, token = 0;
    const gemini = geminiSecici({ anahtar: process.env.GEMINI_API_KEY, olcum: (u) => { token += u.totalTokenCount; } });
    const secici = (...a) => { cagri++; return gemini(...a); };
    const cevap = await karar(s.query, { katalog, secici });
    appendFileSync(DOSYA, JSON.stringify({ kosu, id: s.id, cevap, llm: cagri > 0, token }) + '\n');
    console.log(kosu, s.id, cevap.layer, cevap.clip_id, cevap.latency_ms);
    if (cagri) await bekle(4200);
  }
}
