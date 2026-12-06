// Vorher/Nachher-Test für index.html (Akkordgitter): Verhalten und Blatt der aktuellen Fassung müssen der
// eingefrorenen Vorversion entsprechen – Blatt pixelgleich am Bildschirm, im Druck und auf dem Handy.
// Aufruf: node tests/akkordgitter_ui.test.mjs [archiv/v1.25/index.html]
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const {chromium} = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const alt = path.join(root, process.argv[2] || 'archiv/v1.25/index.html'), neu = path.join(root, 'index.html');
let n = 0; const ok = async (name, fn) => { await fn(); n++; console.log('✓', name); };

const browser = await chromium.launch();
const errors = [];
async function seite(datei, viewport = {width:1400, height:900}){
  const pg = await browser.newPage({viewport});
  pg.on('pageerror', e => errors.push(path.basename(path.dirname(datei)) + ': ' + e.message));
  await pg.goto('file://' + datei);
  await pg.waitForSelector('#sheet .bar');
  await pg.evaluate(() => document.fonts.ready);
  return pg;
}
/** Alles, was die App rechnet – muss vor und nach dem Umbau gleich sein. */
const verhalten = pg => pg.evaluate(() => {
  const namen = [...new Set(state.bars.flatMap(b => b.chords.map(c => c.name)))];
  return {
    daten: currentData(),
    takte: state.bars.map(b => b.chords.map(c => c.name + '/' + c.beats).join(' ')),
    griffe: namen.map(x => [x, (bestVoicing(parseChord(x), 0) || {}).frets]),
    beatmap: buildBeatMap().map(s => s ? s.ch.name : '-'),
    analyse: document.querySelector('.ana') ? document.querySelector('.ana').innerText : '',
    griffbilder: document.querySelectorAll('.grip').length,
    knoepfe: [...document.querySelectorAll('.side button[id], .side input[id], .side select[id], .side textarea[id]')].map(e => e.id).sort()
  };
});
/** Pixelvergleich zweier PNGs im Browser (Anzahl abweichender Pixel). */
async function pixelDiff(a, b){
  const pg = await browser.newPage();
  const r = await pg.evaluate(async ([a, b]) => {
    const lade = async s => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); return im; };
    const [x, y] = [await lade(a), await lade(b)];
    if (x.width !== y.width || x.height !== y.height) return {gross:`${x.width}×${x.height} ≠ ${y.width}×${y.height}`};
    const px = im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, im.width, im.height).data; };
    const [p, q] = [px(x), px(y)]; let d = 0;
    for (let i = 0; i < p.length; i += 4) if (p[i] !== q[i] || p[i + 1] !== q[i + 1] || p[i + 2] !== q[i + 2]) d++;
    return {d, w:x.width, h:x.height};
  }, [a.toString('base64'), b.toString('base64')]);
  await pg.close(); return r;
}
async function blattGleich(viewport, druck){
  const bilder = [];
  for (const f of [alt, neu]){
    const pg = await seite(f, viewport);
    if (druck) await pg.emulateMedia({media:'print'});
    // Handy: die Leiste steht über dem Blatt und ist sticky – beim Element-Foto liegt sie darüber bzw. ändert als eigene
    // Ebene die Kantenglättung. Gegenstand ist nur das Blatt, darum die Leiste hier ganz herausnehmen.
    if (viewport.width <= 980) await pg.addStyleTag({content:'.side{display:none!important}'});
    bilder.push(await (await pg.$('#sheet')).screenshot());
    await pg.close();
  }
  const r = await pixelDiff(...bilder);
  assert.ok(!r.gross, 'Blattgröße anders: ' + r.gross);
  assert.equal(r.d, 0, `${r.d} von ${r.w * r.h} Pixeln weichen ab`);
}

await ok('Verhalten gleich: Takte, Griffe, Wiedergabe-Zeitplan, Analyse, Bedienelemente', async () => {
  const [a, b] = [await seite(alt), await seite(neu)];
  const [va, vb] = [await verhalten(a), await verhalten(b)];
  // Neu ab v1.28 (Transponieren, Lagen nah beieinander): diese IDs und der Schlüssel near (Standard aus) dürfen dazukommen
  const NEU = ['b-trm', 'b-trp', 'f-near'];
  assert.equal(vb.daten.near, false); delete vb.daten.near;
  assert.deepEqual(NEU.filter(id => vb.knoepfe.includes(id)), NEU);
  vb.knoepfe = vb.knoepfe.filter(id => !NEU.includes(id) || va.knoepfe.includes(id));
  for (const k of Object.keys(va)) assert.deepEqual(vb[k], va[k], k);
  await a.close(); await b.close();
});
await ok('Bedienung gleich: Eingabe, Lagenwechsel, Undo/Redo, Instrument, Tonart erkennen', async () => {
  const ergebnis = [];
  for (const f of [alt, neu]){
    const pg = await seite(f);
    await pg.fill('#f-src', '[A]\nC6 | A7 | Dm7 G7 | C6');
    await pg.click('#b-render');
    const r = {nach:await pg.evaluate(() => state.bars.length)};
    await pg.click('.grip .alt');                                         // andere Lage
    r.variante = await pg.evaluate(() => JSON.stringify(state.variants));
    await pg.click('#b-undo'); r.undo = await pg.inputValue('#f-src');
    await pg.click('#b-redo'); r.redo = await pg.inputValue('#f-src');
    await pg.selectOption('#f-inst', {index:2}); r.inst = await pg.evaluate(() => document.querySelectorAll('.grip').length);
    await pg.click('#b-detect'); r.key = await pg.inputValue('#f-key');
    await pg.check('#f-count'); r.count = await pg.isChecked('#f-count');
    ergebnis.push(r); await pg.close();
  }
  assert.deepEqual(ergebnis[1], ergebnis[0]);
});
await ok('Blatt pixelgleich am Bildschirm (1400 px)', () => blattGleich({width:1400, height:900}, false));
await ok('Blatt pixelgleich in der Druckansicht', () => blattGleich({width:1400, height:900}, true));
await ok('Blatt pixelgleich auf dem Handy (390 px)', () => blattGleich({width:390, height:844}, false));
await ok('Handy: Leiste verdeckt das Blatt beim Scrollen nicht (Fehler bis v1.25)', async () => {
  const pg = await seite(neu, {width:390, height:844});
  await pg.evaluate(() => window.scrollTo(0, document.querySelector('#sheet').offsetTop + 300));
  assert.ok(await pg.evaluate(() => !!document.elementFromPoint(195, 300).closest('#sheet')));
  await pg.close();
});

assert.deepEqual(errors, []);
await browser.close();
console.log(`${n} Prüfungen grün (Akkordgitter)`);
