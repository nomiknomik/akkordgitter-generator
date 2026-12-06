// Logiktest für index.html (Akkordgitter, ab v1.28): Transponieren und Lagenwahl nach Griffnähe.
// Aufruf: node tests/akkordgitter_logik.test.mjs
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const {chromium} = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let n = 0; const ok = async (name, fn) => { await fn(); n++; console.log('✓', name); };

const browser = await chromium.launch();
const errors = [];
async function seite(){
  const pg = await browser.newPage({viewport:{width:1400, height:900}});
  pg.on('pageerror', e => errors.push(e.message));
  await pg.goto('file://' + path.join(root, 'index.html'));
  await pg.waitForSelector('#sheet .bar');
  return pg;
}
const pg = await seite();
const tr = (t, s, f) => pg.evaluate(([t, s, f]) => transposeSource(t, s, f), [t, s, f]);

/* ---------- Transponieren: reine Funktion ---------- */
await ok('transposeSource: Grundton, Slash-Bass, Schreibweise', async () => {
  assert.equal(await tr('C6', 2, false), 'D6');
  assert.equal(await tr('Bb7/F', 2, true), 'C7/G');
  assert.equal(await tr('F#m7', 1, false), 'Gm7');
  assert.equal(await tr('F#m7', 3, false), 'Am7');
  assert.equal(await tr('F#m7', 2, false), 'G#m7');
  assert.equal(await tr('F#m7', 2, true), 'Abm7');
  assert.equal(await tr('C6/9 Dmaj7 E-7 F°', 1, true), 'Db6/9 Ebmaj7 F-7 Gb°');
  assert.equal(await tr('C♯7', 0, false), 'C#7');
});
await ok('transposeSource: @Lage wandert mit (1–12)', async () => {
  assert.equal(await tr('C6@8', 2, false), 'D6@10');
  assert.equal(await tr('C6@11', 3, true), 'Eb6@2');
  assert.equal(await tr('C6@1', -2, true), 'Bb6@11');
  assert.equal(await tr('C6@8:2', 2, false), 'D6@10:2');
});
await ok('transposeSource: :Dauer, >/<, %, [Formteil], Leerraum und Unlesbares bleiben', async () => {
  const src = '[A]\n  C6:2 Bb7:1 A7:1 |  >Dm7  | % | <G7 | / |\n\n[Kopf B]\nF6 | xyz | C6/G\t';
  assert.equal(await tr(src, 2, false), '[A]\n  D6:2 C7:1 B7:1 |  >Em7  | % | <A7 | / |\n\n[Kopf B]\nG6 | xyz | D6/A\t');
});
await ok('transposeSource: ±12 ergibt das Original', async () => {
  const src = '[A]\nC6 Bb7/F | >Dm7:2@8 <G7 | % | Eb6@11 | Ab7 Db9';
  assert.equal(await tr(src, 12, true), src);
  assert.equal(await tr(src, -12, true), src);
  assert.equal(await tr(await tr(src, 5, true), -5, true), src);
});

/* ---------- Transponieren: Bedienleiste ---------- */
await ok('Knöpfe −/+: Text, Tonart, Undo/Redo', async () => {
  await pg.fill('#f-src', '[A]\nC6 | A7 | Dm7 G7 | C6@8');
  await pg.selectOption('#f-key', 'C'); await pg.selectOption('#f-mode', 'maj');
  await pg.click('#b-render');
  await pg.waitForTimeout(700);                              // verzögerten Undo-Schritt der Eingabe abwarten
  const vorher = await pg.inputValue('#f-src');
  await pg.click('#b-trp'); await pg.click('#b-trp');
  assert.equal(await pg.inputValue('#f-src'), '[A]\nD6 | B7 | Em7 A7 | D6@10');
  assert.equal(await pg.inputValue('#f-key'), 'D');
  assert.equal(await pg.inputValue('#f-mode'), 'maj');
  await pg.click('#b-trm'); await pg.click('#b-trm'); await pg.click('#b-trm');
  assert.equal(await pg.inputValue('#f-src'), '[A]\nB6 | G#7 | C#m7 F#7 | B6@7');
  assert.equal(await pg.inputValue('#f-key'), 'B');
  await pg.click('#b-trm');                                  // B -> Bb: b-Tonart, also Bs
  assert.equal(await pg.inputValue('#f-src'), '[A]\nBb6 | G7 | Cm7 F7 | Bb6@6');
  assert.equal(await pg.inputValue('#f-key'), 'Bb');
  for (let i = 0; i < 6; i++) await pg.click('#b-undo');
  assert.equal(await pg.inputValue('#f-src'), vorher);
  assert.equal(await pg.inputValue('#f-key'), 'C');
  await pg.click('#b-redo');
  assert.equal(await pg.inputValue('#f-src'), '[A]\nDb6 | Bb7 | Ebm7 Ab7 | Db6@9');
  assert.equal(await pg.inputValue('#f-key'), 'Db');
});
await ok('Moll: Schreibweise nach der parallelen Durtonart', async () => {
  await pg.fill('#f-src', 'Em7 | B7');
  await pg.selectOption('#f-key', 'E'); await pg.selectOption('#f-mode', 'min');
  await pg.click('#b-render');
  await pg.click('#b-trm'); await pg.click('#b-trm');       // E-Moll -> D-Moll (F-Dur: Bs)
  assert.equal(await pg.inputValue('#f-src'), 'Dm7 | A7');
  await pg.click('#b-trm');                                  // C#-Moll -> Db
  assert.equal(await pg.inputValue('#f-key'), 'Db');
  assert.equal(await pg.inputValue('#f-src'), 'Dbm7 | Ab7');
});
await ok('Gewählte Variante wandert mit (gleiche Griffform)', async () => {
  await pg.fill('#f-src', 'C6 | G7');
  await pg.selectOption('#f-key', 'C'); await pg.selectOption('#f-mode', 'maj');
  await pg.click('#b-render');
  await pg.click('.grip .alt');                              // C6: Variante 1
  const vor = await pg.evaluate(() => { const v = bestVoicing(parseChord('C6'), state.variants[parseChord('C6').canon]); return {pos:v.pos, f:v.frets.map(f => f === null ? null : f - v.pos)}; });
  await pg.click('#b-trp'); await pg.click('#b-trp');
  const nach = await pg.evaluate(() => { const c = parseChord('D6'), v = bestVoicing(c, state.variants[c.canon]); return {pos:v.pos, f:v.frets.map(f => f === null ? null : f - v.pos), set:state.variants[c.canon] !== undefined}; });
  assert.ok(nach.set);
  assert.deepEqual(nach.f, vor.f);
  assert.equal(nach.pos, vor.pos + 2);
});

/* ---------- Lagenwahl nach Griffnähe ---------- */
const lagen = () => pg.evaluate(() => state.bars.flatMap(b => b.chords.map(c => voicingAt(c).pos)));
const sprung = l => l.slice(1).reduce((s, p, i) => s + Math.abs(p - l[i]), 0);
const FOLGE = 'C6 | Dm7 | G7 | E7 | A7 | % | Dm7 G7 | C6';
await ok('Schalter aus: Variante 0 wie bisher, an: kleinere Lagensprünge', async () => {
  await pg.fill('#f-src', FOLGE);
  await pg.click('#b-render');
  assert.equal(await pg.isChecked('#f-near'), false);
  const aus = await lagen();
  const v0 = await pg.evaluate(() => state.bars.flatMap(b => b.chords.map(c => bestVoicing(c, 0).pos)));
  assert.deepEqual(aus, v0);
  await pg.check('#f-near');
  const an = await lagen();
  console.log('   Lagen aus:', aus.join(' '), '– Summe', sprung(aus), '| an:', an.join(' '), '– Summe', sprung(an));
  assert.ok(sprung(an) < sprung(aus));
  assert.equal(an[0], aus[0]);                               // erster Akkord: Variante 0
  // Takt-Lagenzahl im Blatt und Wiedergabe folgen der nahen Lage
  const blatt = await pg.evaluate(() => [...document.querySelectorAll('#sheet .bar')].flatMap(b => {
    const p = b.querySelector('.pos'); if (p) return [+p.textContent];
    return [...b.querySelectorAll('.micro b')].map(x => +x.textContent);
  }).filter(x => !isNaN(x)));
  const ohneWdh = await pg.evaluate(() => state.bars.filter(b => !b.repeat).flatMap(b => b.chords.map(c => voicingAt(c).pos)));
  assert.deepEqual(blatt, ohneWdh);
  const midi = await pg.evaluate(() => { const c = state.bars[1].chords[0], v = voicingAt(c), m = OPEN_MIDI();
    return [JSON.stringify(midisOf(c)), JSON.stringify(v.frets.map((f, i) => f === null ? null : m[i] + f).filter(x => x !== null))]; });
  assert.equal(midi[0], midi[1]);
  await pg.uncheck('#f-near');
  assert.deepEqual(await lagen(), aus);
});
await ok('@Lage und gewählte Varianten werden respektiert', async () => {
  await pg.fill('#f-src', 'C6 | Dm7@10 | G7 | E7');
  await pg.click('#b-render');
  await pg.check('#f-near');
  const l = await lagen();
  assert.equal(l[1], 10);
  assert.equal(l[2], 10);                                    // G7 nah an Dm7@10 statt Variante 0 (3)
  await pg.evaluate(() => { state.variants[parseChord('G7').canon] = 0; render(); });
  assert.equal((await lagen())[2], 3);
  await pg.evaluate(() => { state.variants = {}; render(); });
});
await ok('Griffbild-Karte zeigt die häufigste Lage; „andere Lage“ geht von dort weiter', async () => {
  await pg.fill('#f-src', 'C6 | G7 | C6 | Dm7@10 | G7 | Dm7@10 | G7');
  await pg.click('#b-render');
  const l = await lagen();
  assert.deepEqual([l[1], l[4], l[6]], [3, 10, 10]);
  const karte = await pg.evaluate(() => [...document.querySelectorAll('.grip')].find(g => g.querySelector('.name').textContent === 'G7').querySelector('.sub2').textContent);
  assert.match(karte, /Lage 10/);
  const vi = await pg.evaluate(() => { const c = parseChord('G7'); return allVoicings(c).findIndex(v => v.pos === 10); });
  await pg.evaluate(() => [...document.querySelectorAll('.grip')].find(g => g.querySelector('.name').textContent === 'G7').querySelector('.alt').click());
  assert.equal(await pg.evaluate(() => state.variants[parseChord('G7').canon]), vi + 1);
  await pg.evaluate(() => { state.variants = {}; render(); });
});
await ok('Export/Import trägt den Schalter; alte Dateien ohne Schlüssel: aus', async () => {
  const d = await pg.evaluate(() => currentData());
  assert.equal(d.near, true);
  await pg.evaluate(d => { d.near = false; loadData(d); }, d);
  assert.equal(await pg.isChecked('#f-near'), false);
  await pg.evaluate(d => loadData(d), d);
  assert.equal(await pg.isChecked('#f-near'), true);
  await pg.evaluate(d => { delete d.near; loadData(d); pushHist(); }, d);
  assert.equal(await pg.isChecked('#f-near'), false);
  await pg.check('#f-near');
  await pg.click('#b-undo');
  assert.equal(await pg.isChecked('#f-near'), false);
});

assert.deepEqual(errors, []);
await browser.close();
console.log(`${n} Prüfungen grün (Akkordgitter-Logik)`);
