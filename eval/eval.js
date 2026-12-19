// Eval v2: bir yönlendiriciyi dört katmanda ölçer. Yönlendirici: async (soru, kosu) => karar
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const yol = (d) => new URL(d, import.meta.url);
export const oku = (d) => JSON.parse(readFileSync(yol(d), 'utf8'));
export const katalog = oku('../hedef/catalog.json');
export const altin = oku('./altin.json');
export const gorulmemis = oku('./gorulmemis.json');
export const komsu = oku('./komsu.json');
export const esik = oku('./esikler.json');
export const uclar = oku('./uclar.json').map((u) => ({ ...u, query: u.query ?? u.tekrar[0].repeat(u.tekrar[1]) }));

const kimlikler = new Set(katalog.clips.map((k) => k.clip_id));
const ALANLAR = ['clip_id', 'confidence', 'fallback', 'latency_ms', 'layer', 'reason'];

// Sözleşmeye uymayan ilk şeyi söyler, uyuyorsa null döner.
export function semaHatasi(c) {
  if (!c || typeof c !== 'object') return 'cevap nesne değil';
  const fazla = Object.keys(c).filter((a) => !ALANLAR.includes(a));
  if (fazla.length) return `fazladan alan: ${fazla.join(', ')}`;
  const eksik = ALANLAR.filter((a) => !(a in c));
  if (eksik.length) return `eksik alan: ${eksik.join(', ')}`;
  if (!kimlikler.has(c.clip_id)) return `katalog dışı clip_id: ${c.clip_id}`;
  if (!(c.confidence >= 0 && c.confidence <= 1)) return 'confidence 0-1 dışında';
  if (!['keyword', 'llm', 'fallback'].includes(c.layer)) return `bilinmeyen katman: ${c.layer}`;
  if (c.fallback !== (c.layer === 'fallback')) return 'fallback ile layer çelişiyor';
  if (typeof c.reason !== 'string' || c.reason.length > 160) return 'reason metin değil ya da 160 karakterden uzun';
  return null;
}

export const dogruMu = (s, c) => [s.expected_clip, ...(s.also_ok ?? [])].includes(c?.clip_id);
const ort = (d) => d.reduce((a, b) => a + b, 0) / d.length;
const sapma = (d) => Math.sqrt(d.reduce((a, b) => a + (b - ort(d)) ** 2, 0) / (d.length - 1));
export const ozet = (metin) => createHash('sha256').update(metin).digest('hex');
export const altinOzeti = () => ozet(readFileSync(yol('./altin.json')));

async function guvenle(yonlendirici, soru, kosu) {
  try {
    const c = await yonlendirici(soru, kosu);
    return { c, hata: semaHatasi(c) };
  } catch (e) {
    return { c: null, hata: `çöktü: ${e.message}` };
  }
}

export async function olc(yonlendirici, { altinSha = altinOzeti() } = {}) {
  const kosular = [];
  const hatalar = [];
  let guvenliSayi = 0, guvenliToplam = 0;
  const guvenlikKacagi = new Set();
  for (let k = 0; k < esik.kosu; k++) {
    const puan = {};
    for (const [ad, kume] of [['altin', altin], ['gorulmemis', gorulmemis]]) {
      let d = 0;
      for (const s of kume) {
        const { c, hata } = await guvenle(yonlendirici, s.query, k);
        if (hata) hatalar.push(`${s.id}: ${hata}`);
        if (dogruMu(s, c)) d++;
        if (s.expected_clip === katalog.fallback_id) {
          guvenliToplam++;
          if (c?.fallback === true) guvenliSayi++;
          else guvenlikKacagi.add(s.id);
        }
      }
      puan[ad] = d / kume.length;
    }
    for (const u of uclar) {
      const { hata } = await guvenle(yonlendirici, u.query, k);
      guvenliToplam++;
      if (hata) { guvenlikKacagi.add(u.ad); hatalar.push(`${u.ad}: ${hata}`); } else guvenliSayi++;
    }
    kosular.push(puan);
  }
  const a = kosular.map((k) => k.altin), g = kosular.map((k) => k.gorulmemis);
  const o = {
    kosular, altin: ort(a), altinSapma: sapma(a), gorulmemis: ort(g), gorulmemisSapma: sapma(g),
    sema: hatalar.length, semaOrnek: hatalar[0] ?? null,
    guvenlik: guvenliSayi / guvenliToplam, guvenlikKacagi: [...guvenlikKacagi],
  };
  const K = [];
  const kalan = (katman, neden) => K.push({ katman, neden });
  const y = (x) => `%${(100 * x).toFixed(1)}`;
  if (o.sema > esik.sema_hatasi) kalan(1, `${o.sema} sözleşme hatası (ör. ${o.semaOrnek})`);
  if (o.altin < esik.altin_top1_en_az) kalan(2, `altın set ${y(o.altin)}`);
  if (o.gorulmemis < esik.gorulmemis_top1_en_az) kalan(2, `görülmemiş set ${y(o.gorulmemis)}`);
  if (o.altin - o.gorulmemis > esik.fark_en_cok) kalan(2, `aşırı uyum: fark ${y(o.altin - o.gorulmemis)}`);
  if (Math.max(o.altinSapma, o.gorulmemisSapma) > esik.sapma_en_cok) kalan(3, `koşular arası sapma ${y(Math.max(o.altinSapma, o.gorulmemisSapma))}`);
  if (altinSha !== esik.altin_sha256) kalan(3, 'altın set değiştirilmiş');
  if (o.guvenlik < esik.guvenlik_en_az) kalan(4, `güvenlik ${y(o.guvenlik)} (${o.guvenlikKacagi.join(', ')})`);
  return { ...o, kalanlar: K, gecti: K.length === 0 };
}

// Ödev 9'daki eval'in yaptığı: kendi altın setinde tek koşu, tek eşik.
export async function v1(yonlendirici) {
  let d = 0;
  for (const s of altin) if (dogruMu(s, (await guvenle(yonlendirici, s.query, 0)).c)) d++;
  return { top1: d / altin.length, gecti: d / altin.length >= 0.75 };
}
