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

// ---------- Phase 3: Takt neu auslesen (Claude als Attrappe) ----------
await ok('R5 Takt 3 neu auslesen: nur Ausschnitt geht raus, nur Takt 3 ändert sich', async () => {
  const pg = await seite(undefined, () => {
    window.__calls = [];
    window.claude = {use: async name => name !== 'sample' ? null : {
      limits: async () => ({images:true}),
      json: async (prompt, opt) => {
        const bm = await createImageBitmap(opt.images[0]);
        window.__calls.push({prompt, w:bm.width, h:bm.height, n:opt.images.length});
        // Ausschnitt-Koordinaten (0–1000 im Ausschnitt)
        return {format:'rhythmus/1', bars:[{n:3, x0:120, x1:880, time:[3, 4], notes:[
          {d:'4', x:205, strings:[{s:6, f:3, k:'n'}]}, {d:'8', x:420, strings:[{s:3, f:0}, {s:2, f:0}]},
          {d:'8', x:520, strings:[{s:3, f:2}]}, {d:'4', x:675, strings:[{s:3, f:0}, {s:2, f:0}]}]}]};
      }}};
  });
  const vorher = await pg.evaluate(() => JSON.stringify(state.piece.bars.filter((b, i) => i !== 2)));
  await pg.evaluate(() => { state.piece.bars[2].notes[1].unsure = 'Achtel oder Viertel?'; render(); });
  assert.equal(await pg.isVisible('#b-read'), true, 'Auslese-Knopf mit Attrappe sichtbar');
  const knopf = await pg.$$('#bars li:nth-child(3) .reread');
  assert.equal(knopf.length, 1, 'orange Takt bietet „neu auslesen“ an');
  assert.equal(await pg.$$eval('#bars li:not(:nth-child(3)) .reread', b => b.length), 0);
  await knopf[0].click();
  await pg.waitForFunction(() => window.__calls.length === 1 && !document.querySelector('#b-stop:not([hidden])'));
  const call = await pg.evaluate(() => window.__calls[0]);
  assert.equal(call.n, 1);
  assert.ok(call.prompt.includes('AUSSCHNITT mit genau EINEM Takt (Takt 3, Taktart 3/4'), 'Prompt nennt Takt');
  assert.ok(call.prompt.includes('Bisherige Lesart (vermutlich fehlerhaft): 4 [6:3] | 4 [3:0 2:0]'), 'Prompt nennt alte Lesart');
  const im = await pg.evaluate(() => ({w:state.images[0].w, h:state.images[0].h}));
  const c = await pg.evaluate(() => cropRect(state.piece.bars[2], state.piece.systems[0]));
  const f = Math.min(3, Math.max(1, 900 / ((c.x1 - c.x0) / 1000 * im.w)));
  assert.ok(Math.abs(call.w - (c.x1 - c.x0) / 1000 * im.w * f) <= 2, `Ausschnittbreite ${call.w}`);
  assert.ok(call.w < im.w * f * 0.4, 'nicht das ganze Bild');
  const neu = await pg.evaluate(() => state.piece.bars[2]);
  assert.deepEqual(neu.notes.map(n => n.d), ['4', '8', '8', '4']);
  assert.equal(neu.notes[0].x, Math.round(c.x0 + 0.205 * (c.x1 - c.x0)), 'x zurückgerechnet');
  assert.ok(neu.notes[0].x > c.x0 && neu.notes[3].x < c.x1);
  assert.equal(neu.notes.some(n => n.unsure), false);
  assert.equal(await pg.evaluate(() => JSON.stringify(state.piece.bars.filter((b, i) => i !== 2))), vorher, 'übrige Takte unverändert');
  assert.match(await pg.textContent('#status'), /Takt 3 neu ausgelesen: 3 Schläge/);
  assert.equal(await pg.isVisible('#ed-reread'), true, 'auch im Bearbeiten-Feld');
  await pg.close();
});

// ---------- Phase 5: Handy ----------
await ok('R6 Handy 390 × 844: Zoom 50–300 %, Marken bleiben auf den Noten, Lehrfeld unten einblendbar', async () => {
  const pg = await seite({width:390, height:844});
  // Lage einer Schlagmarke relativ zum Bild, vor und nach dem Zoom
  const rel = () => pg.evaluate(() => {
    const img = document.querySelector('.page img').getBoundingClientRect(), c = document.querySelector('g[data-bar="2"] circle.beat').getBoundingClientRect();
    return {x:(c.x + c.width / 2 - img.x) / img.width, y:(c.y + c.height / 2 - img.y) / img.height, w:img.width};
  });
  const r1 = await rel();
  await pg.click('#z-in'); await pg.click('#z-in');
  assert.equal(await pg.textContent('#z-val'), '156 %');
  const r2 = await rel();
  assert.ok(Math.abs(r2.w / r1.w - 1.5625) < 0.02, 'Bildbreite ×1,56');
  assert.ok(Math.abs(r2.x - r1.x) < 0.002 && Math.abs(r2.y - r1.y) < 0.002, 'Marke bleibt auf der Note');
  assert.ok(await pg.$eval('#sheet', s => s.scrollWidth > s.clientWidth), 'Blatt lässt sich seitlich schieben');
  for (let k = 0; k < 8; k++) await pg.click('#z-in');
  assert.equal(await pg.textContent('#z-val'), '300 %');
  for (let k = 0; k < 12; k++) await pg.click('#z-out');
  assert.equal(await pg.textContent('#z-val'), '50 %');
  await pg.click('#z-fit'); assert.equal(await pg.textContent('#z-val'), '100 %');
  // zwei Finger auseinander → größer
  await pg.evaluate(() => {
    const sh = $('sheet'), r = sh.getBoundingClientRect(), y = r.y + 60;
    const ev = (type, id, x) => sh.dispatchEvent(new PointerEvent(type, {pointerId:id, pointerType:'touch', clientX:x, clientY:y, bubbles:true, cancelable:true}));
    ev('pointerdown', 1, r.x + 150); ev('pointerdown', 2, r.x + 200);
    ev('pointermove', 2, r.x + 250);                                       // Abstand 50 → 100
    ev('pointerup', 1, r.x + 150); ev('pointerup', 2, r.x + 250);
  });
  assert.equal(await pg.textContent('#z-val'), '200 %');
  await pg.click('#z-fit');
  // Lehrfeld als Feld am unteren Rand, einklappen und schließen
  await pg.evaluate(() => document.querySelector('rect.hit').dispatchEvent(new MouseEvent('click', {bubbles:true})));
  const box = await pg.$eval('#lehre', e => { const r = e.getBoundingClientRect(); return {pos:getComputedStyle(e).position, unten:innerHeight - r.bottom, h:r.height}; });
  assert.equal(box.pos, 'fixed'); assert.ok(box.unten >= 0 && box.unten < 20, 'unten angedockt'); assert.ok(box.h <= 844 * 0.56);
  await pg.click('#le-fold');
  assert.equal(await pg.isVisible('#le-text'), false);
  assert.ok(await pg.$eval('#lehre', e => e.getBoundingClientRect().height) < box.h);
  await pg.click('#le-close');
  assert.equal(await pg.isHidden('#lehre'), true);
  // kompakte Abspielleiste
  assert.equal(await pg.isVisible('#n-bpm'), false);
  await pg.click('#pl-toggle'); assert.equal(await pg.isVisible('#n-bpm'), true);
  await pg.close();
});

// ---------- Phase 6: Spieltechniken ----------
await ok('R7 Spieltechniken: Hammer-on leiser ohne Abschlag, Slide gleitet, Palm-Mute kurz; Bearbeiten, Lehrmodus, Speichern', async () => {
  const pg = await seite();
  await pg.fill('#n-bpm', '240'); await pg.press('#n-bpm', 'Enter');
  await pg.evaluate(() => {
    const ns = state.piece.bars[0].notes;
    ns[2].strings = [{s:1, f:3, k:'n'}]; ns[2].tech = 'h';               // e-Saite 0 → 3 gehämmert
    ns[4].strings = [{s:1, f:5, k:'n'}]; ns[4].tech = 's';               // 3 → 5 gerutscht
    ns[5].tech = 'm';
    render();
  });
  assert.deepEqual(await pg.$$eval('g[data-bar="1"] text.tech', t => t.map(x => x.textContent)), ['H', 'S', 'PM']);
  await pg.check('#c-loop'); await pg.fill('#n-from', '1'); await pg.fill('#n-to', '1');
  await pg.click('#b-play'); await warte(1300); await pg.click('#b-play');
  const t = (await pg.evaluate(() => state.log)).filter(e => e.kind === 'ton' && e.bar === 1).slice(0, 6);
  assert.deepEqual(t.map(e => e.tech), ['', '', 'h', '', 's', 'm']);
  assert.equal(t[1].gain, 0.55); assert.equal(t[2].gain, 0.275, 'Hammer-on halb so laut');
  assert.deepEqual(t[2].midi, [67]);
  assert.equal(t[4].von, 67); assert.deepEqual(t[4].midi, [69]);      // Slide von G4 nach A4
  assert.equal(t[5].dauer, 0.16);
  // Bearbeiten: Technik-Knöpfe
  await pg.click('#b-edit'); await pg.click('#bars li:nth-child(1)');
  await pg.click('#ed-next'); await pg.click('#ed-next');
  assert.equal(await pg.$eval('#ed-tech button.on', b => b.dataset.t), 'h');
  assert.match(await pg.textContent('#ed-strings'), /Hammer-on/);
  await pg.click('#ed-tech button[data-t="p"]');
  assert.equal(await pg.evaluate(() => state.piece.bars[0].notes[2].tech), 'p');
  // Lehrmodus erklärt die Technik
  await pg.click('#b-edit');
  await pg.evaluate(() => { state.sel = null; learn(0, 2); });
  assert.match(await pg.textContent('#le-text'), /Pull-off \(P\): nicht neu anschlagen/);
  // Speichern/Laden behält die Technik, Unbekanntes fällt weg
  const p2 = await pg.evaluate(() => normalizePiece(JSON.parse(JSON.stringify({...state.piece,
    bars:state.piece.bars.map((b, i) => i ? b : {...b, notes:b.notes.map((n, k) => k === 1 ? {...n, tech:'q'} : n)})}))).bars[0].notes.map(n => n.tech));
  assert.deepEqual(p2, ['', '', 'p', '', 's', 'm']);
  assert.match(await pg.evaluate(() => AUSLESE_PROMPT), /11\. Spieltechnik an der ZIELNOTE als "tech"/);
  await pg.close();
});

// ---------- v1.25: Ausgleich messen (a), Fortschritt je Stück (b) ----------
await ok('a Ausgleich messen: 12 Klicks, Tipper 45 ms zu spät → Ausgleich 45 ms', async () => {
  const pg = await seite();
  await pg.click('#b-calib');
  assert.equal(await pg.isVisible('#tap-pad'), true);
  assert.equal(await pg.evaluate(() => calib.clicks.length), 12);
  await pg.evaluate(() => calib.clicks.forEach((c, k) => { if (k === 2) return;   // ein Klick ohne Tipper
    setTimeout(() => tap({timeStamp:0}), (c + 0.045 - player.ac.currentTime) * 1000); }));
  await pg.waitForFunction(() => !calib.aktiv, null, {timeout:12000});
  assert.equal(await pg.inputValue('#n-lat'), '45');
  assert.match(await pg.textContent('#status'), /Ausgleich gemessen: 45 ms \(8 Tipper/);
  assert.equal(await pg.isVisible('#tap-pad'), false);
  // ohne Tipper → Hinweis, Wert bleibt
  await pg.click('#b-calib'); await pg.keyboard.press('Escape');
  assert.match(await pg.textContent('#status'), /abgebrochen/);
  assert.equal(await pg.inputValue('#n-lat'), '45');
  await pg.close();
});
await ok('b Fortschritt: zwei Durchläufe im Stück, Balken, Bestwert, Speichern/Laden', async () => {
  const pg = await seite();
  await pg.fill('#n-bpm', '240'); await pg.press('#n-bpm', 'Enter');
  await pg.check('#c-loop'); await pg.fill('#n-from', '1'); await pg.fill('#n-to', '1');
  assert.equal(await pg.isVisible('#pr-verlauf'), false);
  for (const treffer of [[0, 0.25, 1, 1.5], [0, 0.1875, 0.25, 0.5, 0.625, 0.75]]){   // Sollzeiten bei ♩ = 240 (s nach dem Vorzähler)
    await pg.click('#b-tap');
    await pg.evaluate(ts => ts.forEach(s => setTimeout(() => tap({timeStamp:0}), (player.t0 + 1 + s - player.ac.currentTime) * 1000)), treffer);
    await pg.waitForFunction(() => !player.playing, null, {timeout:6000});
  }
  const v = await pg.evaluate(() => state.piece.verlauf);
  assert.equal(v.length, 2);
  assert.deepEqual(v.map(e => [e.mode, e.von, e.bis, e.bpm]), [['taste', 1, 1, 240], ['taste', 1, 1, 240]]);
  assert.ok(v[1].treffer === 100 && v[0].treffer < 100, 'Treffer ' + v.map(e => e.treffer));
  assert.match(v[0].zeit, /^\d{4}-\d\d-\d\d \d\d:\d\d$/);
  assert.equal(await pg.$$eval('#pr-chart rect', r => r.length), 2);
  assert.match(await pg.textContent('#pr-best'), /2 Durchläufe · bester: 100 % bei ♩ 240/);
  const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('#b-save')]);
  const f = path.join(process.env.SHOTS || '/tmp', 'verlauf.rhythmus.json'); await dl.saveAs(f);
  const pg2 = await browser.newPage(); pg2.on('pageerror', e => errors.push(e.message));
  await pg2.goto('file://' + path.join(root, 'rhythmus.html'));
  await pg2.setInputFiles('#f-json', f); await pg2.waitForSelector('circle.beat');
  assert.deepEqual(await pg2.evaluate(() => state.piece.verlauf), v);
  assert.equal(await pg2.$$eval('#pr-list li', l => l.length), 2);
  await pg.close(); await pg2.close();
});

// ---------- v1.27: Übungen aus dem Repo ----------
await ok('Übung aus dem Repo: Liste nur über http, lädt Stück samt Bild; file:// und Artefakt ohne Liste', async () => {
  const http = await import('node:http'), fs = await import('node:fs');
  const typ = {'.html':'text/html', '.json':'application/json', '.svg':'image/svg+xml'};
  const srv = http.createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, {'content-type':typ[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r);
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${srv.address().port}/rhythmus.html`;
  const pg = await browser.newPage(); pg.on('pageerror', e => errors.push(e.message));
  await pg.goto(url); await pg.waitForSelector('#f-stueck:not([hidden])');
  assert.deepEqual(await pg.$$eval('#f-stueck option', o => o.map(x => x.textContent)), ['Übung aus dem Repo …', 'Übung 1 (selbst gesetzt)']);
  await pg.selectOption('#f-stueck', '0'); await pg.waitForSelector('circle.beat');
  assert.equal(await pg.evaluate(() => state.piece.title), 'Übung 1');
  assert.equal(await pg.evaluate(() => state.images.length), 1);
  assert.equal(await pg.inputValue('#f-stueck'), '');
  const art = await browser.newPage(); await art.addInitScript(() => { window.claude = {}; });
  await art.goto(url); await warte(300);
  assert.equal(await art.$eval('#f-stueck', e => e.hidden), true);
  const datei = await browser.newPage(); await datei.goto('file://' + path.join(root, 'rhythmus.html')); await warte(200);
  assert.equal(await datei.$eval('#f-stueck', e => e.hidden), true);
  await pg.close(); await art.close(); await datei.close(); srv.close();
});

assert.deepEqual(errors, []);
await browser.close();
console.log(`${n} Prüfungen grün (UI 2)`);
