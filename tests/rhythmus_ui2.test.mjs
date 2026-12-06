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

// ---------- Phase 2: Mitklopfen ----------
await ok('R3 Mitklopfen: Takt 1 bei ♩=120, Abweichungen und Stufen im Blatt', async () => {
  const pg = await seite();
  await pg.fill('#n-bpm', '120'); await pg.press('#n-bpm', 'Enter');
  await pg.check('#c-loop'); await pg.fill('#n-from', '1'); await pg.fill('#n-to', '1');
  assert.equal(await pg.isVisible('#pruef'), true);
  await pg.click('#b-tap');
  assert.equal(await pg.isVisible('#tap-pad'), true);
  // Sollzeiten (Viertel = 0,5 s, nach 4 Vorzähler-Schlägen): 8. 16 4 8 8 4 → 0 .375 .5 1 1.25 1.5
  await pg.evaluate(() => {
    const plan = [[0, 0.02], [0.5, 0.1], [1, -0.02], [1.25, 0], [1.5, 0.2]];   // zweiter Anschlag fehlt
    for (const [soll, abw] of plan){
      const when = player.t0 + 2 + soll + abw - player.ac.currentTime;
      setTimeout(() => tap({timeStamp:0}), when * 1000);
    }
    setTimeout(() => tap({timeStamp:0}), (player.t0 + 2 + 0.75 - player.ac.currentTime) * 1000);   // zusätzlicher Klopfer
  });
  await pg.waitForFunction(() => !player.playing, null, {timeout:8000});
  const P = await pg.evaluate(() => state.pruef);
  assert.deepEqual(P.res.map(r => r.stufe), ['gut', 'fehlt', 'knapp', 'gut', 'gut', 'daneben']);
  P.res.forEach((r, k) => { if (r.ms != null) assert.ok(Math.abs(r.ms - [20, null, 100, -20, 0, 200][k]) <= 25, `Anschlag ${k + 1}: ${r.ms} ms`); });
  assert.equal(P.extra, 1);
  assert.equal(await pg.$$eval('g[data-bar="1"] .tap-res', g => g.map(x => x.dataset.stufe).join()), 'gut,fehlt,knapp,gut,gut,daneben');
  assert.equal(await pg.isVisible('#pr-result'), true);
  assert.match(await pg.textContent('#pr-text'), /67 % im Rhythmus/);
  assert.equal(await pg.isVisible('#tap-pad'), false);
  await pg.screenshot({path:path.join(process.env.SHOTS || '/tmp', 'r2-pruef.png')});
  await pg.click('#pr-clear');
  assert.equal(await pg.$$eval('.tap-res', g => g.length), 0);
  // Leertaste klopft im Test, Esc bricht ab
  await pg.click('#b-tap'); await pg.keyboard.press('Space'); await pg.keyboard.press('Escape');
  assert.equal(await pg.evaluate(() => player.playing), false);
  await pg.close();
});

await ok('R4 Mitspielen: Mikrofon (Chromiums Testgerät mit Pieptönen) wird aufgenommen und ausgewertet', async () => {
  const b2 = await chromium.launch({args:['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream']});
  const pg = await b2.newPage(); pg.on('pageerror', e => errors.push(e.message));
  await pg.goto('file://' + path.join(root, 'rhythmus.html'));
  await pg.setInputFiles('#f-img', svg); await pg.setInputFiles('#f-json', json); await pg.waitForSelector('circle.beat');
  await pg.fill('#n-bpm', '120'); await pg.press('#n-bpm', 'Enter');
  await pg.check('#c-loop'); await pg.fill('#n-from', '1'); await pg.fill('#n-to', '1');
  await pg.click('#b-mic');
  await pg.waitForFunction(() => player.playing && player.test, null, {timeout:5000});
  assert.match(await pg.textContent('#tap-pad'), /Aufnahme läuft/);
  await pg.waitForFunction(() => !player.playing, null, {timeout:8000});
  const r = await pg.evaluate(() => ({p:state.pruef, chunks:mic.chunks.length, offen:!!mic.stream}));
  assert.ok(r.chunks > 20, 'Aufnahme leer');
  assert.equal(r.offen, false, 'Mikrofon wieder geschlossen');
  assert.equal(r.p.mode, 'mikro'); assert.equal(r.p.res.length, 6);
  await b2.close();
});

assert.deepEqual(errors, []);
await browser.close();
console.log(`${n} Prüfungen grün (UI 2)`);
