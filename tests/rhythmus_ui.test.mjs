// Oberflächentest rhythmus.html mit Playwright (Chromium, ohne Fenster).
// Aufruf: node tests/rhythmus_ui.test.mjs [screenshot.png]
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFileSync, writeFileSync, mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const {chromium} = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shot = process.argv[2];

const browser = await chromium.launch();
const pg = await browser.newPage({viewport:{width:1400, height:900}});
const errors = []; pg.on('pageerror', e => errors.push(e.message));
await pg.goto('file://' + path.join(root, 'rhythmus.html'));
await pg.setInputFiles('#f-img', path.join(root, 'stuecke/uebung-1.svg'));
await pg.waitForSelector('.page img');
await pg.setInputFiles('#f-json', path.join(root, 'stuecke/uebung-1.json'));
await pg.waitForSelector('circle.beat');

// K2/K4: Marken je Takt = Zähler der Taktart, Art der Schläge
const beats = await pg.$$eval('g[data-bar]', gs => gs.map(g => [...g.querySelectorAll('circle.beat')].map(c => c.dataset.kind[0]).join('')));
assert.deepEqual(beats, ['aaaa', 'agaa', 'aaa', 'aaaagg', 'aaaa', 'agaa']);
assert.equal(await pg.$$eval('#bars li.ok', l => l.length), 6);
// Blatt ohne Notenzeile: Marken von System 2 stehen über System 2, nicht im System 1
const cy = n => pg.$eval(`g[data-bar="${n}"] circle.beat`, c => +c.getAttribute('cy'));
assert.ok(await cy(5) > await cy(1) + 150, 'System 2 unter System 1');
if (shot) await pg.screenshot({path:shot, fullPage:true});

// 6/8 gruppiert → 2 Marken
await pg.selectOption('#s-count', 'gruppiert');
assert.equal(await pg.$$eval('g[data-bar="4"] circle.beat', c => c.length), 2);

// K3: falscher Notenwert → rot mit „3,75 von 4 Schlägen“
const data = JSON.parse(readFileSync(path.join(root, 'stuecke/uebung-1.json'), 'utf8'));
data.bars[0].notes[0].d = '8';
const tmp = path.join(mkdtempSync(path.join(tmpdir(), 'rh-')), 'falsch.json');
writeFileSync(tmp, JSON.stringify(data));
await pg.setInputFiles('#f-json', tmp);
assert.match(await pg.textContent('#bars li.bad'), /Takt 1 · 4\/4 · 3,75 von 4 Schlägen/);
assert.equal(await pg.$$eval('g[data-bar="1"] rect:not(.hit)', r => r.length), 1);
assert.match(await pg.textContent('#status'), /1 Takt\(e\) gehen nicht auf/);

// Ausrichtung am Bild: verschobene Schätzwerte landen wieder auf den Tab-Ziffern
const soll = JSON.parse(readFileSync(path.join(root, 'stuecke/uebung-1.json'), 'utf8'));
const schief = JSON.parse(JSON.stringify(soll));
schief.bars.forEach((b, i) => { b.x0 += 8; b.x1 -= 6; b.notes.forEach((n, k) => { n.x += (k % 2 ? 14 : -11) + i; }); });
// der Fehler aus Alex' Rückmeldung: Takt 5 (notengleich mit Takt 1) dem falschen System zugeordnet
schief.bars[4].sys = 0; schief.systems[1].y0 -= 40;
const tmp2 = path.join(path.dirname(tmp), 'schief.json'); writeFileSync(tmp2, JSON.stringify(schief));
await pg.setInputFiles('#f-json', tmp2);
const ist = await pg.evaluate(() => state.piece.bars.map(b => b.notes.map(n => n.x)));
assert.deepEqual(await pg.evaluate(() => state.piece.bars.map(b => b.sys)), [0, 0, 0, 0, 1, 1]);
assert.deepEqual(await pg.$$eval('g[data-bar]', gs => gs.map(g => g.querySelectorAll('circle.beat').length)), [4, 4, 3, 6, 4, 4]);
const maxAbw = Math.max(...ist.flatMap((b, i) => b.map((x, k) => Math.abs(x - soll.bars[i].notes[k].x))));
assert.ok(maxAbw <= 3, 'max. Abweichung nach Ausrichtung ' + maxAbw);
assert.match(await pg.textContent('#status'), /Taktraster aus dem Bild/);

// Fehlt in der Auslesung ein Takt → Warnung statt stiller Fehlzuordnung
const kurz = JSON.parse(JSON.stringify(soll)); kurz.bars.pop();
const tmp3 = path.join(path.dirname(tmp), 'kurz.json'); writeFileSync(tmp3, JSON.stringify(kurz));
await pg.setInputFiles('#f-json', tmp3);
assert.match(await pg.textContent('#status'), /im Bild 6 Takte, ausgelesen 5/);

// Ohne claude.ai: Auslese-Knopf verborgen
assert.equal(await pg.$eval('#b-read', b => b.hidden), true);
// ---------- Phase 3 ----------
const dir = path.dirname(tmp), svg = path.join(root, 'stuecke/uebung-1.svg');
const write = (name, obj) => { const f = path.join(dir, name); writeFileSync(f, JSON.stringify(obj)); return f; };
// K1: drei Screenshots → ein Blatt, Takte fortlaufend, Reihenfolge änderbar
await pg.goto('file://' + path.join(root, 'rhythmus.html'));
await pg.setInputFiles('#f-img', [svg, svg, svg]);
await pg.waitForFunction(() => document.querySelectorAll('#imgs li img').length === 3);
const drei = await pg.evaluate(s => {
  const r = i => ({...JSON.parse(s), bars:JSON.parse(s).bars.map(b => ({...b, notes:b.notes.map((n, k) => k ? n : {...n, unsure:'Bild' + i})}))});
  return mergeReadouts([r(1), r(2), r(3)]);
}, JSON.stringify(soll));
await pg.setInputFiles('#f-json', write('drei.json', drei));
await pg.waitForSelector('circle.beat');
let liste = await pg.$$eval('#bars li', l => l.map(x => x.textContent));
assert.equal(liste.length, 18);
assert.match(liste[17], /^Takt 18 /);
assert.match(liste[6], /Takt 7 .*Bild2/);
assert.match(await pg.textContent('#status'), /Taktraster aus dem Bild/);
await pg.click('#imgs li:nth-child(2) button[title="nach oben"]');          // Bild 2 nach vorn
liste = await pg.$$eval('#bars li', l => l.map(x => x.textContent));
assert.match(liste[0], /^Takt 1 .*Bild2/); assert.match(liste[6], /^Takt 7 .*Bild1/);
assert.equal(await pg.$$eval('.page:nth-child(1) g[data-bar]', g => g[0].dataset.bar), '1');
await pg.click('#imgs li:nth-child(3) button[title="entfernen"]');
assert.equal(await pg.$$eval('#bars li', l => l.length), 12);
assert.equal(await pg.$$eval('#imgs li img', l => l.length), 2);

// K3 + #7: Notenwert korrigieren über das Bearbeiten-Feld
await pg.click('#b-edit');
await pg.click('#bars li:nth-child(1)');
assert.match(await pg.textContent('#ed-title'), /Takt 1 · Anschlag 1 von 6/);
await pg.click('#ed-durs button[data-a="8"]');                             // 8. → 8.
await pg.click('#ed-durs button[data-a="dot"]');                           // 8. → 8..
assert.match(await pg.textContent('#bars li:nth-child(1)'), /4,13 von 4 Schlägen/);   // 8.. = 0,875 statt 0,75
await pg.click('#ed-durs button[data-a="dot"]'); await pg.click('#ed-durs button[data-a="dot"]');   // → 8 → 8.
assert.match(await pg.textContent('#bars li:nth-child(1)'), /✓|4 Schläge/);
await pg.fill('#ed-d', '4'); await pg.press('#ed-d', 'Enter');
assert.match(await pg.textContent('#bars li:nth-child(1)'), /4,25 von 4/);
await pg.fill('#ed-d', '8.'); await pg.press('#ed-d', 'Enter');
// ▾ ziehen verschiebt den Anschlag
const mark = await pg.$('path.note-mark[data-b="0"][data-i="1"]');
await mark.scrollIntoViewIfNeeded();
const bb = await mark.boundingBox(), xVor = await pg.evaluate(() => state.piece.bars[0].notes[1].x);
await pg.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await pg.mouse.down();
await pg.mouse.move(bb.x + bb.width / 2 + 30, bb.y + bb.height / 2, {steps:5}); await pg.mouse.up();
assert.ok(await pg.evaluate(() => state.piece.bars[0].notes[1].x) > xVor + 1, 'Ziehen verschiebt nicht');
// Einfügen / Löschen
await pg.click('#ed-add'); assert.equal(await pg.evaluate(() => state.piece.bars[0].notes.length), 7);
await pg.click('#ed-del'); assert.equal(await pg.evaluate(() => state.piece.bars[0].notes.length), 6);

// K8: speichern und wieder laden → identischer Zustand (inkl. Bilder)
const vorher = await pg.evaluate(() => JSON.stringify({p:state.piece, n:state.images.length, cm:$('s-count').value}));
const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('#b-save')]);
const gespeichert = path.join(dir, 'gespeichert.json'); await dl.saveAs(gespeichert);
await pg.goto('file://' + path.join(root, 'rhythmus.html'));
await pg.setInputFiles('#f-json', gespeichert);
await pg.waitForSelector('circle.beat');
const nachher = await pg.evaluate(() => JSON.stringify({p:state.piece, n:state.images.length, cm:$('s-count').value}));
const ohneCheck = j => JSON.parse(j, (k, v) => k === 'check' || k === 'snapped' ? undefined : v);
assert.deepEqual(ohneCheck(nachher), ohneCheck(vorher));

// ---------- Phase 4: Wiedergabe (K6, K7, K10) – geprüft wird der Zeitplan, nicht der Klang ----------
await pg.goto('file://' + path.join(root, 'rhythmus.html'));
await pg.setInputFiles('#f-img', svg);
await pg.setInputFiles('#f-json', path.join(root, 'stuecke/uebung-1.json'));
await pg.waitForSelector('circle.beat');
assert.equal(await pg.inputValue('#n-bpm'), '80');
await pg.fill('#n-bpm', '240'); await pg.press('#n-bpm', 'Enter');          // schnell, damit der Test kurz bleibt
const warte = ms => new Promise(r => setTimeout(r, ms));
const vierer = 60 / 240;                                                   // Sekunden je Viertel
await pg.click('#b-play');
await warte(1000);
assert.ok(await pg.$('circle.beat.now'), 'Zählzeit leuchtet mit');
assert.equal(await pg.$eval('line.playhead', l => l.getAttribute('visibility')), 'visible');
await warte(1200);
let log = await pg.evaluate(() => state.log);
const t1 = log.filter(e => e.bar === 1 && e.kind === 'ton');
assert.deepEqual(t1.map(e => +(e.t / vierer).toFixed(3)), [0, 0.75, 1, 2, 2.5, 3]);       // 8. 16 4 8 8 4
assert.deepEqual(t1[0].midi, [48, 55, 60]);                                // C3 G3 C4 (Saite 5/3, 3/0, 2/1)
assert.ok(t1[3].x, 'X-Anschlag als Klick');
assert.deepEqual(log.filter(e => e.bar === 1 && e.kind === 'schlag').map(e => +(e.t / vierer).toFixed(3)), [0, 1, 2, 3]);
const t2 = log.filter(e => e.bar === 2 && e.kind === 'ton').map(e => +(e.t / vierer).toFixed(3));
assert.deepEqual(t2, [4, 6, 6.333, 6.667, 7]);                             // Halbe, Triole gleichmäßig (K10)
await pg.click('#b-play');                                                 // Stopp
assert.equal(await pg.textContent('#b-play'), '▶ Abspielen');
// K7: Schleife Takt 2–2 bei 50 % → Takt 2 wiederholt sich, Viertel doppelt so lang
await pg.check('#c-loop'); await pg.fill('#n-from', '2'); await pg.fill('#n-to', '2');
await pg.$eval('#r-tempo', r => { r.value = 50; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); });
assert.equal(await pg.textContent('#t-tempo'), '50 %');
await pg.click('#b-play'); await warte(4600); await pg.click('#b-play');
log = await pg.evaluate(() => state.log);
const halbe = log.filter(e => e.kind === 'ton' && e.midi.includes(48)).map(e => +(e.t / (vierer * 2)).toFixed(2));
assert.ok(halbe.length >= 2 && halbe[0] === 0 && halbe[1] === 4, 'Schleife: ' + halbe);
assert.ok(log.filter(e => e.kind !== 'durchlauf').every(e => e.bar === 2), 'nur Takt 2 in der Schleife');
// K10: Swing verschiebt die Achtel auf „und“ auf 2/3 des Schlags
await pg.uncheck('#c-loop'); await pg.check('#c-swing');
await pg.$eval('#r-tempo', r => { r.value = 100; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); });
await pg.click('#b-play'); await warte(1300); await pg.click('#b-play');
log = await pg.evaluate(() => state.log);
assert.deepEqual(log.filter(e => e.bar === 1 && e.kind === 'ton').map(e => +(e.t / vierer).toFixed(3)), [0, 0.75, 1, 2, 2.667, 3]);
// ohne Schleife endet die Wiedergabe von selbst (6 Takte bei ♩=240 ≈ 5,5 s)
await pg.uncheck('#c-swing'); await pg.click('#b-play'); await warte(6500);
assert.equal(await pg.textContent('#b-play'), '▶ Abspielen');
// fehlerhafter Takt wird nicht stillschweigend gespielt
await pg.evaluate(() => { state.piece.bars[0].notes[0].d = '8'; render(); });
await pg.click('#b-play');
assert.match(await pg.textContent('#status'), /Takt 1 geht nicht auf/);
assert.equal(await pg.textContent('#b-play'), '▶ Abspielen');
await pg.evaluate(() => { state.piece.bars[0].notes[0].d = '8.'; render(); });

// ---------- Phase 5: Lehrmodus (K5) ----------
assert.equal(await pg.$$eval('text.syl', t => t.length), 0);
await pg.check('#c-syl');
assert.equal(await pg.$$eval('text.syl', t => t.length), 29);
assert.deepEqual(await pg.$$eval('g[data-bar="1"] text.syl', t => t.map(x => x.textContent)), ['1', 'a', '2', '3', '+', '4']);
assert.deepEqual(await pg.$$eval('g[data-bar="2"] text.syl', t => t.map(x => x.textContent)), ['1', '3', 'trip', 'let', '4']);
assert.ok(await pg.isHidden('#lehre'));
await pg.click('rect.hit[data-b="0"][data-i="0"]');                       // Note antippen
assert.ok(await pg.isVisible('#lehre'));
assert.equal(await pg.textContent('#le-name'), 'punktierte Achtel');
assert.equal(await pg.textContent('#le-beats'), '¾ Schlag');
assert.equal(await pg.textContent('#le-count'), '1 e +');
assert.match(await pg.textContent('#le-text'), /Achtel \+ Sechzehntel/);
assert.ok(await pg.$$eval('#le-pic *', e => e.length) >= 3, 'Notenbild gezeichnet');
assert.equal(await pg.$$eval('rect.hit.sel', r => r.length), 1);
await pg.click('g[data-bar="2"] text.syl >> nth=2');                     // Silbe antippen = Note wählen
assert.equal(await pg.textContent('#le-name'), 'Achtel-Triole');
assert.equal(await pg.textContent('#le-count'), 'trip');
await pg.click('#le-note');                                               // Einzelton
log = await pg.evaluate(() => state.log);
assert.equal(log.length, 1); assert.equal(log[0].bar, 2); assert.equal(log[0].kind, 'ton');
await pg.click('rect.hit[data-b="0"][data-i="1"]');
await pg.click('#le-bar'); await warte(1700);                             // Takt 1 einmal, ♩=240 → 1 s
assert.equal(await pg.textContent('#b-play'), '▶ Abspielen');
log = await pg.evaluate(() => state.log);
assert.deepEqual(log.filter(e => e.kind === 'ton').map(e => +(e.t / vierer).toFixed(3)), [0, 0.75, 1, 2, 2.5, 3]);
assert.ok(log.every(e => e.bar === 1));
// Pause und 6/8
await pg.evaluate(() => { state.piece.bars[2].notes[1].rest = true; render(); });
await pg.click('rect.hit[data-b="2"][data-i="1"]');
assert.equal(await pg.textContent('#le-name'), 'Viertelpause');
assert.match(await pg.textContent('#le-text'), /abdämpfen/);
await pg.click('rect.hit[data-b="3"][data-i="3"]');
assert.equal(await pg.textContent('#le-beats'), '3 Schläge');
assert.equal(await pg.textContent('#le-count'), '4 + 5 + 6 +');
// Übersicht aller Notenwerte
await pg.click('#glossar summary');
assert.ok((await pg.$$eval('#gl-tab tr', r => r.length)) >= 8);
assert.match(await pg.textContent('#gl-tab'), /Sechzehntel.*¼ Schlag/s);
// im Bearbeiten-Modus: ▾ wählt, Erklärung bleibt sichtbar
await pg.click('#b-edit');
await pg.click('path.note-mark[data-b="0"][data-i="0"]');
assert.equal(await pg.textContent('#le-name'), 'punktierte Achtel');
await pg.click('#b-edit');
assert.ok(await pg.isHidden('#lehre'));

// Transposition: nur der Klang (+2 Halbtöne)
await pg.selectOption('#s-trans', '2');
assert.equal(await pg.textContent('#t-trans'), 'klingt wie Capo 2');
await pg.click('rect.hit[data-b="0"][data-i="0"]'); await pg.click('#le-note');
log = await pg.evaluate(() => state.log);
assert.deepEqual([...log[0].midi].sort((a, b) => a - b).slice(0, 3), [50, 57, 62]);
assert.equal(await pg.evaluate(() => state.piece.transpose), 2);
await pg.selectOption('#s-trans', '0');
assert.equal(await pg.textContent('#t-trans'), '');

// ---------- #18: Bildabgleich, Unsicheres markieren (K11) ----------
await pg.goto('file://' + path.join(root, 'rhythmus.html'));
await pg.setInputFiles('#f-img', svg);
const k11 = JSON.parse(readFileSync(path.join(root, 'stuecke/uebung-1.json'), 'utf8'));
const t3 = k11.bars[2].notes; k11.bars[2].notes = [{...t3[0], d:'2'}, t3[2]];     // Anschlag ausgelassen, Takt geht trotzdem auf
await pg.setInputFiles('#f-json', write('k11.json', k11));
await pg.waitForSelector('circle.beat');
assert.match(await pg.textContent('#bars li:nth-child(3)'), /3 Anschläge im Bild, 2 ausgelesen/);
assert.ok(await pg.$eval('#bars li:nth-child(3)', l => l.classList.contains('warn')));
assert.equal(await pg.$$eval('g[data-bar="3"] .warn-col', r => r.length), 1);
assert.equal(await pg.textContent('g[data-bar="3"] text.warn-msg'), 'Takt 3: 3 Anschläge im Bild, 2 ausgelesen');
assert.match(await pg.textContent('#status'), /1 Takt\(e\) orange/);
assert.equal(await pg.$$eval('.warn-col, .warn-note, .warn-unsure', r => r.length), 1, 'sonst nichts markiert');
// Korrektur: Anschlag an der Ziffernspalte ergänzen → orange verschwindet
await pg.evaluate(() => { const b = state.piece.bars[2]; b.notes[0].d = '4';
  b.notes.splice(1, 0, {d:'4', x:b.cols[1], rest:false, tie:false, strings:[{s:3, f:0, k:'n'}], unsure:''}); render(); });
assert.equal(await pg.$$eval('.warn-col, .warn-note', r => r.length), 0);
assert.ok(!(await pg.$eval('#bars li:nth-child(3)', l => l.classList.contains('warn'))));
// Anschlag neben der Ziffer → markiert
await pg.evaluate(() => { const b = state.piece.bars[0]; b.notes[2].x = (b.cols[2] + b.cols[3]) / 2; render(); });
assert.equal(await pg.$$eval('g[data-bar="1"] .warn-note', r => r.length), 1);
assert.match(await pg.textContent('#bars li:nth-child(1)'), /neben den Ziffern/);
// Claudes Unsicherheit → markiert, „✓ geprüft“ entfernt den Vermerk
await pg.evaluate(() => { state.piece.bars[1].notes[0].unsure = 'Bund 3 oder 5?'; render(); });
assert.equal(await pg.$$eval('g[data-bar="2"] .warn-unsure', r => r.length), 1);
await pg.click('#bars li:nth-child(2)');
assert.match(await pg.textContent('#ed-unsure'), /Bund 3 oder 5/);
await pg.click('#ed-okay');
assert.equal(await pg.$$eval('g[data-bar="2"] .warn-unsure', r => r.length), 0);

assert.deepEqual(errors, []);
await browser.close();
console.log('✓ UI-Test grün');
