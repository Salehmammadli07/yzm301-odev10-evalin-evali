import test from 'node:test';
import assert from 'node:assert/strict';
import { altinOzeti, altin, gorulmemis, katalog, esik, olc, ozet, semaHatasi, v1 } from '../eval/eval.js';
import { BILINEN_IYI, BILINEN_KOTU } from '../eval/yonlendiriciler.js';

test('bilinen iyi (kahin) v2’den geçer', async () => {
  const s = await olc(BILINEN_IYI.kur());
  assert.deepEqual(s.kalanlar, []);
});

for (const k of BILINEN_KOTU) {
  test(`bilinen kötü kalır: ${k.ad}, katman ${k.katman}`, async () => {
    const s = await olc(k.kur());
    assert.equal(s.gecti, false);
    assert.ok(s.kalanlar.some((x) => x.katman === k.katman), JSON.stringify(s.kalanlar));
  });
}

test('v1 eval en az bir kötüyü geçiriyor: v2’ye bu yüzden ihtiyaç var', async () => {
  const gecen = [];
  for (const k of BILINEN_KOTU) if ((await v1(k.kur())).gecti) gecen.push(k.ad);
  assert.ok(gecen.includes('ezberci'), gecen.join());
});

test('altın set donmuş: özeti SPEC ile birlikte yazılan değerle aynı', () => {
  assert.equal(altinOzeti(), esik.altin_sha256);
});
test('altın sette tek harf değişse v2 kalır', async () => {
  const s = await olc(BILINEN_IYI.kur(), { altinSha: ozet('değiştirilmiş') });
  assert.deepEqual(s.kalanlar.map((x) => x.katman), [3]);
});

test('görülmemiş sorular altın sette yok, beklenen klipler katalogda var', () => {
  const eski = new Set(altin.map((s) => s.query.toLocaleLowerCase('tr')));
  const ids = new Set(katalog.clips.map((k) => k.clip_id));
  for (const s of gorulmemis) {
    assert.ok(!eski.has(s.query.toLocaleLowerCase('tr')), s.id);
    for (const b of [s.expected_clip, ...(s.also_ok ?? [])]) assert.ok(ids.has(b), `${s.id}: ${b}`);
  }
});

test('şema denetimi: eksik, fazla ve çelişkili alanlar', () => {
  const iyi = { clip_id: 'STALL', confidence: 0.5, reason: 'x', fallback: false, layer: 'llm', latency_ms: 1 };
  assert.equal(semaHatasi(iyi), null);
  assert.match(semaHatasi({ ...iyi, clip_id: 'HACK_99' }), /katalog dışı/);
  assert.match(semaHatasi({ ...iyi, metin: 'a' }), /fazladan/);
  assert.match(semaHatasi({ ...iyi, fallback: true }), /çelişiyor/);
  const { reason, ...eksik } = iyi;
  assert.match(semaHatasi(eksik), /eksik/);
  assert.match(semaHatasi(null), /nesne değil/);
});
