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
assert.equal(await pg.$$eval('g[data-bar="1"] rect', r => r.length), 1);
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
assert.deepEqual(errors, []);
await browser.close();
console.log('✓ UI-Test grün');
