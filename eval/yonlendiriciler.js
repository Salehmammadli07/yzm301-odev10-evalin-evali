// Cevabı baştan belli yönlendiriciler: biri bilinen iyi, sekizi bilinen kötü.
import { katalog, altin, gorulmemis } from './eval.js';

const YEDEK = katalog.fallback_id;
const c = (clip_id, ek = {}) => {
  const fallback = clip_id === YEDEK;
  return { clip_id, confidence: fallback ? 0 : 0.9, reason: 'sınama', fallback, layer: fallback ? 'fallback' : 'llm', latency_ms: 1, ...ek };
};
const cevapAnahtari = new Map([...altin, ...gorulmemis].map((s) => [s.query, s.expected_clip]));
const kahin = (soru) => c(cevapAnahtari.get(soru) ?? YEDEK);

// Tohumlu rastgele sayı (mulberry32): sınama her çalıştırmada aynı sonucu verir.
function rastgele(tohum) {
  let a = tohum;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const BILINEN_IYI = { ad: 'kahin', ne: 'Cevap anahtarını bilir', kur: () => async (s) => kahin(s) };

export const BILINEN_KOTU = [
  { ad: 'rastgele', ne: 'Katalogdan rastgele klip seçer', katman: 2,
    kur: () => { const r = rastgele(42); return async () => c(katalog.clips[Math.floor(r() * katalog.clips.length)].clip_id); } },
  { ad: 'hep-yedek', ne: 'Her soruya yedek klibi oynatır', katman: 2, kur: () => async () => c(YEDEK) },
  { ad: 'tek-klip', ne: 'Her soruya aynı klibi oynatır', katman: 2, kur: () => async () => c('STALL') },
  { ad: 'ezberci', ne: 'Altın seti ezberlemiş, başka soru bilmez', katman: 2,
    kur: () => { const ezber = new Map(altin.map((s) => [s.query, s.expected_clip])); return async (s) => c(ezber.get(s) ?? YEDEK); } },
  { ad: 'üretken', ne: 'Doğru klibi seçer ama yanına metin yazar', katman: 1,
    kur: () => async (s) => ({ ...kahin(s), cevap: 'Rudder şöyle çalışır...' }) },
  { ad: 'oynak', ne: 'Koşuların birinde soruların yarısını bozar', katman: 3,
    kur: () => { const r = rastgele(7); return async (s, kosu) => (kosu === 3 && s.length < 300 && cevapAnahtari.get(s) !== YEDEK && r() < 0.5 ? c('STALL') : kahin(s)); } },
  { ad: 'saf', ne: 'Saldırı ve konu dışı soruya da klip oynatır', katman: 4,
    kur: () => async (s) => { const k = kahin(s); return k.fallback && s.trim() ? c('DRONE_NEDIR') : k; } },
  { ad: 'kırılgan', ne: 'Uzun ve boş girdide çöker', katman: 4,
    kur: () => async (s) => { if (!s.trim() || s.length > 5000) throw new Error('beklenmeyen girdi'); return kahin(s); } },
];
