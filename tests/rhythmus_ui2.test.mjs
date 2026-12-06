// Oberflächentest Rhythmus-Trainer 2 (PRD 2026-12-06-rhythmus-trainer-2, R1–R8), Playwright ohne Fenster.
// Aufruf: node tests/rhythmus_ui2.test.mjs
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const {chromium} = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svg = path.join(root, 'stuecke/uebung-1.svg'), json = path.join(root, 'stuecke/uebung-1.json');
const warte = ms => new Promise(r => setTimeout(r, ms));
let n = 0; const ok = async (name, fn) => { await fn(); n++; console.log('✓', name); };

const browser = await chromium.launch();
const errors = [];
async function seite(viewport = {width:1400, height:900}, init){
  const pg = await browser.newPage({viewport});
  pg.on('pageerror', e => errors.push(e.message));
  if (init) await pg.addInitScript(init);
  await pg.goto('file://' + path.join(root, 'rhythmus.html'));
  await pg.setInputFiles('#f-img', svg); await pg.waitForSelector('.page img');
  await pg.setInputFiles('#f-json', json); await pg.waitForSelector('circle.beat');
  return pg;
}
const tempo = (pg, v) => pg.$eval('#r-tempo', (r, v) => { r.value = v; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); }, v);

// ---------- Phase 1: Vorzähler, Übe-Tempo ----------
await ok('R1 Vorzähler: ein Takt Klicks, erster Ton einen Takt später', async () => {
  const pg = await seite();
  await pg.fill('#n-bpm', '240'); await pg.press('#n-bpm', 'Enter');
  await pg.check('#c-countin'); await pg.click('#b-play'); await warte(1700); await pg.click('#b-play');
  const log = await pg.evaluate(() => state.log), v = 60 / 240;
  assert.deepEqual(log.filter(e => e.kind === 'vorzähler').map(e => +(e.t / v).toFixed(3)), [0, 1, 2, 3]);
  assert.equal(+(log.find(e => e.kind === 'ton').t / v).toFixed(3), 4);
  assert.equal(+(log.find(e => e.kind === 'schlag').t / v).toFixed(3), 4);
  await pg.close();
});
await ok('R2 Übe-Tempo: Schleife Takt 3, 60 → 70 %, je Durchlauf +5 %', async () => {
  const pg = await seite();
  await pg.fill('#n-bpm', '240'); await pg.press('#n-bpm', 'Enter');
  await pg.check('#c-loop'); await pg.fill('#n-from', '3'); await pg.fill('#n-to', '3');
  await tempo(pg, 60); await pg.check('#c-steigern'); await pg.fill('#n-ziel', '70');
  await pg.click('#b-play'); await warte(800);
  assert.equal(await pg.isVisible('#t-pass'), true);
  await warte(3600); await pg.click('#b-play');
  const log = await pg.evaluate(() => state.log);
  const d = log.filter(e => e.kind === 'durchlauf');
  assert.deepEqual(d.slice(0, 3).map(e => e.pct), [65, 70, 70]);
  // Länge eines 3/4-Durchlaufs: 3 Viertel bei 240 × pct
  const v = p => 60 / (240 * p / 100);
  assert.ok(Math.abs(d[0].t - 3 * v(60)) < 0.01, 'Durchlauf 1 bei 60 %: ' + d[0].t);
  assert.ok(Math.abs(d[1].t - d[0].t - 3 * v(65)) < 0.01, 'Durchlauf 2 bei 65 %');
  const toene = log.filter(e => e.kind === 'ton' && e.t > d[0].t - 1e-6 && e.t < d[1].t - 1e-6);
  assert.ok(Math.abs(toene[1].t - toene[0].t - v(65)) < 0.01, 'Viertel im 2. Durchlauf bei 65 %');
  assert.equal(await pg.isVisible('#t-pass'), false);
  await pg.close();
});

assert.deepEqual(errors, []);
await browser.close();
console.log(`${n} Prüfungen grün (UI 2)`);
