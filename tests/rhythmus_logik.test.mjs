// Prüft die reine Rhythmus-Logik aus rhythmus.html (Abschnitt LOGIK-ANFANG … LOGIK-ENDE).
// Aufruf: node tests/rhythmus_logik.test.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('../rhythmus.html', import.meta.url), 'utf8');
const code = src.slice(src.indexOf('/* LOGIK-ANFANG */'), src.indexOf('/* LOGIK-ENDE */'));
const L = new Function(code + 'return {ticksOf, barTicks, beatTicks, analyzeBar, normalizePiece, fmt, matchColumns, mergeReadouts, reorderPiece, removeImageFromPiece, editDur, midiOf, swingTick, buildTimeline, durInfo, countSyllables, beatsText, imageCheck, passPercent, scoreTaps, detectOnsets, cropRect, mergeBarReading, barPrompt, calibrateOffset, normalizeVerlauf};')();
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('✓', name); };

ok('Notenwerte in Ticks', () => {
  assert.equal(L.ticksOf('4'), 48); assert.equal(L.ticksOf('8.'), 36); assert.equal(L.ticksOf('16'), 12);
  assert.equal(L.ticksOf('8t'), 16); assert.equal(L.ticksOf('4..'), 84); assert.equal(L.ticksOf('8+16'), 36);
  assert.ok(Number.isNaN(L.ticksOf('7'))); assert.ok(Number.isNaN(L.ticksOf('')));
});
const bar = ds => ({x0:0, x1:1000, time:[4, 4], notes:ds.map((d, i) => ({d, x:100 + i * 100}))});
ok('PRD-Zahlenbeispiel: 8.+16+4+8+8+4 = 4 Schläge, Schläge auf Note 1,3,4,6', () => {
  const a = L.analyzeBar(bar(['8.', '16', '4', '8', '8', '4']), 'einzeln');
  assert.equal(a.ok, true); assert.equal(a.msg, '4 Schläge');
  assert.deepEqual(a.beats.map(b => b.note), [0, 2, 3, 5]);
  assert.deepEqual(a.beats.map(b => b.kind), ['anschlag', 'anschlag', 'anschlag', 'anschlag']);
});
ok('fehlender Punkt → 3,75 von 4 Schlägen', () => {
  const a = L.analyzeBar(bar(['8', '16', '4', '8', '8', '4']), 'einzeln');
  assert.equal(a.ok, false); assert.equal(a.msg, '3,75 von 4 Schlägen');
});
ok('Triole: 2 + 8t 8t 8t + 4 = 4, Schlag 2 im gehaltenen Ton', () => {
  const a = L.analyzeBar(bar(['2', '8t', '8t', '8t', '4']), 'einzeln');
  assert.equal(a.ok, true);
  assert.deepEqual(a.beats.map(b => b.kind), ['anschlag', 'gehalten', 'anschlag', 'anschlag']);
  assert.equal(a.beats[1].x, 150);   // halb zwischen Halbe (100, t=0) und Triole (200, t=96)
});
ok('3/4 → 3 Schläge; 6/8 einzeln 6, gruppiert 2', () => {
  assert.equal(L.analyzeBar({...bar(['4', '4', '4']), time:[3, 4]}, 'einzeln').beats.length, 3);
  const b68 = {...bar(['8', '8', '8', '4.']), time:[6, 8]};
  assert.equal(L.analyzeBar(b68, 'einzeln').beats.length, 6);
  const g = L.analyzeBar(b68, 'gruppiert');
  assert.equal(g.beats.length, 2); assert.equal(g.msg, '2 Schläge'); assert.deepEqual(g.beats.map(b => b.note), [0, 3]);
});
ok('Pause auf Schlag, Auftakt, unbekannter Wert', () => {
  const p = bar(['4', '4', '2']); p.notes[1].rest = true;
  assert.equal(L.analyzeBar(p, 'einzeln').beats[1].kind, 'pause');
  assert.equal(L.analyzeBar({...bar(['4']), pickup:true}, 'einzeln').ok, true);
  assert.match(L.analyzeBar(bar(['4', 'x', '2']), 'einzeln').msg, /unbekannt/);
});
ok('Ganztaktpause: Schläge gleichmäßig über den Takt', () => {
  const a = L.analyzeBar({x0:200, x1:600, time:[4, 4], notes:[{d:'1', rest:true, x:400}]}, 'einzeln');
  assert.deepEqual(a.beats.map(b => b.x), [200, 300, 400, 500]);
  assert.deepEqual(a.beats.map(b => b.kind), ['pause', 'pause', 'pause', 'pause']);
});
ok('Spaltenzuordnung: reihenfolgetreu, Zusatzspalten übersprungen', () => {
  // Anschläge geschätzt bei 100/210/290, Spalten im Bild 95/150(Bogen)/205/300/320(Strich)
  assert.deepEqual(L.matchColumns([100, 210, 290], [95, 150, 205, 300, 320], 40), [95, 205, 300]);
  // zu weit weg → keine Zuordnung
  assert.deepEqual(L.matchColumns([100, 500], [95], 40), [95, null]);
});
ok('Taktart wird an Folgetakte vererbt', () => {
  const p = L.normalizePiece({bars:[{time:[3, 4], notes:[]}, {notes:[]}, {time:[4, 4], notes:[]}]});
  assert.deepEqual(p.bars.map(b => b.time.join('/')), ['3/4', '3/4', '4/4']);
  assert.throws(() => L.normalizePiece({}));
});
ok('Übungsstück stuecke/uebung-1.json geht in allen Takten auf', () => {
  const p = L.normalizePiece(JSON.parse(readFileSync(new URL('../stuecke/uebung-1.json', import.meta.url), 'utf8')));
  assert.deepEqual(p.bars.map(b => L.analyzeBar(b, 'einzeln').ok), [true, true, true, true, true, true]);
});
ok('Mehrere Bilder: zusammenführen, umsortieren, entfernen', () => {
  const r = i => ({systems:[{y0:1, y1:2}, {y0:3, y1:4}], bars:[{sys:0, tag:i + 'a', notes:[]}, {sys:1, tag:i + 'b', notes:[]}]});
  const m = L.mergeReadouts([r('A'), r('B'), r('C')]);
  assert.deepEqual(m.systems.map(s => s.img), [0, 0, 1, 1, 2, 2]);
  assert.deepEqual(m.bars.map(b => b.tag + b.sys), ['Aa0', 'Ab1', 'Ba2', 'Bb3', 'Ca4', 'Cb5']);
  L.reorderPiece(m, [1, 0, 2]);                               // Bild B nach vorn
  assert.deepEqual(m.bars.map(b => b.tag), ['Ba', 'Bb', 'Aa', 'Ab', 'Ca', 'Cb']);
  assert.deepEqual(m.bars.map(b => m.systems[b.sys].img), [0, 0, 1, 1, 2, 2]);
  L.removeImageFromPiece(m, 1);                               // Bild A weg
  assert.deepEqual(m.bars.map(b => b.tag + m.systems[b.sys].img), ['Ba0', 'Bb0', 'Ca1', 'Cb1']);
});
ok('Notenwert-Knöpfe', () => {
  assert.equal(L.editDur('8', 'dot'), '8.'); assert.equal(L.editDur('8.', 'dot'), '8..'); assert.equal(L.editDur('8..', 'dot'), '8');
  assert.equal(L.editDur('8.', '16'), '16.'); assert.equal(L.editDur('8', 'trip'), '8t'); assert.equal(L.editDur('8+16', '4'), '4');
});
ok('Tonhöhe aus Saite/Bund/Kapodaster', () => {
  assert.equal(L.midiOf({s:1, f:0, k:'n'}, 0), 64);          // e'
  assert.equal(L.midiOf({s:6, f:3, k:'n'}, 0), 43);          // G
  assert.equal(L.midiOf({s:5, f:3, k:'n'}, 1), 49);          // C + Capo 1 = Cis
  assert.equal(L.midiOf({s:3, f:12, k:'h'}, 1), 55 + 12 + 1); // Flageolett 12 = Oktave
  assert.equal(L.midiOf({s:3, f:7, k:'h'}, 0), 55 + 19);      // Flageolett 7 = Oktave + Quinte
  assert.equal(L.midiOf({s:4, f:0, k:'x'}, 0), null);
});
ok('Swing: nur die Achtel auf „und“', () => {
  assert.equal(L.swingTick(24), 32); assert.equal(L.swingTick(72), 80);
  assert.equal(L.swingTick(16), 16); assert.equal(L.swingTick(36), 36); assert.equal(L.swingTick(48), 48);
});
ok('Zeitplan: Ticks, Bögen, Triolen, Swing, fehlerhafte Takte', () => {
  const p = L.normalizePiece({bars:[
    {time:[4, 4], notes:[{d:'8', strings:[{s:1, f:0}]}, {d:'8', strings:[{s:1, f:0}]}, {d:'4', tie:true, strings:[{s:1, f:0}]}, {d:'2', rest:true}]},
    {notes:[{d:'2'}, {d:'8t'}, {d:'8t'}, {d:'8t'}, {d:'4'}]},
    {notes:[{d:'2'}]}]});
  const a = L.buildTimeline(p, 'einzeln', {from:0, to:1});
  assert.deepEqual(a.events.map(e => e.tick + e.kind[0]), ['0t', '24t', '96p', '192t', '288t', '304t', '320t', '336t']);   // Bogen ohne Anschlag
  assert.equal(a.total, 384); assert.deepEqual(a.beats.map(b => b.tick), [0, 48, 96, 144, 192, 240, 288, 336]);
  const sw = L.buildTimeline(p, 'einzeln', {from:0, to:1, swing:true});
  assert.deepEqual(sw.events.map(e => e.tick).slice(0, 2), [0, 32]);
  assert.deepEqual(sw.events.map(e => e.tick).slice(4, 7), [288, 304, 320]);   // Triolen unverändert gleichmäßig
  assert.deepEqual(L.buildTimeline(p, 'einzeln').bad, [2]);
});
ok('Lehrmodus: Name und Dauer eines Notenwerts (K5)', () => {
  const i = L.durInfo('8.', [4, 4], 'einzeln');
  assert.equal(i.name, 'punktierte Achtel'); assert.equal(i.beatsText, '¾ Schlag');
  assert.match(i.text.join(' '), /Achtel \+ Sechzehntel/);
  assert.equal(L.durInfo('2', [4, 4], 'einzeln').beatsText, '2 Schläge');
  assert.equal(L.durInfo('4.', [4, 4], 'einzeln').beatsText, '1½ Schläge');
  assert.equal(L.durInfo('8t', [4, 4], 'einzeln').beatsText, '⅓ Schlag');
  assert.equal(L.durInfo('8t', [4, 4], 'einzeln').name, 'Achtel-Triole');
  assert.equal(L.durInfo('4', [6, 8], 'einzeln').beatsText, '2 Schläge');        // in 6/8 zählt die Achtel
  assert.equal(L.durInfo('4.', [6, 8], 'gruppiert').beatsText, '1 Schlag');
  assert.equal(L.durInfo('4', [4, 4], 'einzeln', true).name, 'Viertelpause');
  assert.equal(L.durInfo('8+16', [4, 4], 'einzeln').name, 'Achtel + Sechzehntel (gebunden)');
  assert.equal(L.beatsText(0.1875), '0,19 Schlag');
});
ok('Lehrmodus: Zählsilben 1 e + a (K5)', () => {
  const s = L.countSyllables(bar(['8.', '16', '4', '8', '8', '4']), 'einzeln');
  assert.deepEqual(s.map(x => x.syl), ['1', 'a', '2', '3', '+', '4']);
  assert.deepEqual(s.map(x => x.count), ['1 e +', 'a', '2 +', '3', '+', '4 +']);
  const t = L.countSyllables(bar(['2', '8t', '8t', '8t', '4']), 'einzeln');
  assert.deepEqual(t.map(x => x.syl), ['1', '3', 'trip', 'let', '4']);
  assert.equal(t[0].count, '1 + 2 +');
  const g = L.countSyllables({x0:0, x1:1000, time:[6, 8], notes:['8', '8', '8', '4.'].map(d => ({d}))}, 'gruppiert');
  assert.deepEqual(g.map(x => x.syl), ['1', '+', 'a', '2']);
  const e = L.countSyllables({x0:0, x1:1000, time:[6, 8], notes:['8', '8', '8', '4.'].map(d => ({d}))}, 'einzeln');
  assert.deepEqual(e.map(x => x.syl), ['1', '2', '3', '4']);
  assert.equal(e[3].count, '4 + 5 + 6 +');
});
ok('Bildabgleich: fehlende und verschobene Anschläge (K11)', () => {
  const st = [{s:1, f:0, k:'n'}];
  const b = {cols:[100, 200, 300], tol:5, notes:[{x:100, strings:st}, {x:300, strings:st}, {x:250, rest:true, strings:[]}]};
  let c = L.imageCheck(b);
  assert.equal(c.msg, '3 Anschläge im Bild, 2 ausgelesen'); assert.deepEqual(c.extra, [200]); assert.deepEqual(c.miss, []);
  b.notes.splice(1, 0, {x:212, strings:st});
  c = L.imageCheck(b); assert.deepEqual(c.miss, [1]); assert.match(c.msg, /neben den Ziffern/);
  b.notes[1].x = 202; assert.equal(L.imageCheck(b).ok, true);
  assert.equal(L.imageCheck({notes:[]}), null);
});
ok('Übe-Tempo: 60 → 100 % in 5-%-Schritten je Durchlauf (R2)', () => {
  assert.deepEqual([1, 2, 3, 8, 9, 20].map(n => L.passPercent(60, 100, n)), [60, 65, 70, 95, 100, 100]);
  assert.equal(L.passPercent(100, 80, 5), 100);                 // Ziel unter Start → bleibt
});
ok('Mitklopfen bewerten: Stufen tempoabhängig, fehlende und zusätzliche Klopfer (R3)', () => {
  const spq = 0.5;                                              // ♩ = 120: gut ≤ 62,5 ms, knapp ≤ 125 ms
  const targets = [0, 0.375, 0.5, 1, 1.25, 1.5].map((t, i) => ({t, bar:0, i}));
  const r = L.scoreTaps(targets, [0.02, 0.6, 0.98, 1.25, 1.7, 1.9], spq);
  assert.deepEqual(r.res.map(x => x.stufe), ['gut', 'fehlt', 'knapp', 'gut', 'gut', 'daneben']);
  assert.deepEqual(r.res.map(x => x.ms), [20, null, 100, -20, 0, 200]);
  assert.equal(r.extra, 1); assert.equal(r.treffer, 67); assert.equal(r.gutMs, 63); assert.equal(r.knappMs, 125);
  assert.equal(L.scoreTaps(targets, [], spq).fehlt, 6);
  // bei halbem Tempo doppelt so viel Spielraum
  assert.equal(L.scoreTaps([{t:0}], [0.1], 1).res[0].stufe, 'gut');
});
ok('Mikrofon: Anschläge in synthetischer Aufnahme auf ±15 ms gefunden (R4)', () => {
  const sr = 44100, soll = [0.5, 0.8, 1.05, 1.6, 1.75, 2.3], x = new Float32Array(sr * 3);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
  for (let k = 0; k < x.length; k++) x[k] = rnd() * 0.002;                   // Rauschen
  const hz = [196, 247, 147, 196, 262, 220];                                  // wechselnde Töne wie beim Spielen
  soll.forEach((t0, n) => { for (let k = Math.round(t0 * sr); k < x.length; k++){
    const t = k / sr - t0; x[k] += 0.4 * Math.sin(2 * Math.PI * hz[n] * t) * Math.exp(-t * 7);   // gezupfte Saite
  } });
  const ist = L.detectOnsets(x, sr);
  assert.equal(ist.length, soll.length, 'gefunden: ' + ist.map(v => v.toFixed(3)));
  ist.forEach((t, i) => assert.ok(Math.abs(t - soll[i]) <= 0.015, `Anschlag ${i + 1}: ${t.toFixed(4)} statt ${soll[i]}`));
  assert.deepEqual(L.detectOnsets(new Float32Array(sr), sr), []);           // Stille → nichts
});
ok('Takt neu auslesen: Ausschnitt, Rückrechnung der Koordinaten, Rest bleibt (R5)', () => {
  const bar = {n:3, sys:0, x0:400, x1:600, time:[4, 4], pickup:false, cols:[430, 480], tol:8,
    notes:[{d:'2', x:430, rest:false, tie:false, strings:[{s:1, f:0, k:'n'}], unsure:''}]};
  const c = L.cropRect(bar, {y0:100, y1:300});
  assert.deepEqual(c, {x0:375, x1:625, y0:60, y1:360});
  const raw = {bars:[{n:1, x0:100, x1:900, notes:[{d:'4', x:220, strings:[{s:1, f:0}]}, {d:'4', x:420, strings:[{s:2, f:1}]}, {d:'2', rest:true, x:700, strings:[]}]}]};
  const neu = L.mergeBarReading(bar, raw, c);
  assert.deepEqual(neu.notes.map(n => n.x), [430, 480, 550]);     // 375 + x/1000·250
  assert.deepEqual([neu.x0, neu.x1, neu.cols, neu.time], [400, 600, [430, 480], [4, 4]]);
  assert.equal(L.analyzeBar(neu, 'einzeln').ok, true);
  assert.throws(() => L.mergeBarReading(bar, {bars:[]}, c), /Kein Takt/);
  assert.match(L.barPrompt(bar, 3, '2 Anschläge im Bild, 1 ausgelesen'), /Takt 3, Taktart 4\/4.*Bisherige Lesart.*2 \[1:0\].*Auffällig: 2 Anschläge/s);
});
ok('Ausgleich messen: Median der Abweichungen, Ausreißer und fehlende Tipper (a)', () => {
  const spb = 60 / 90, clicks = Array.from({length:8}, (_, k) => 1 + k * spb);
  const abw = [0.042, 0.038, 0.05, 0.035, 0.044, 0.25, 0.041, null];       // ein Ausreißer, einer fehlt
  const taps = clicks.map((c, k) => abw[k] == null ? null : c + abw[k]).filter(x => x != null);
  const r = L.calibrateOffset(clicks, taps, spb);
  assert.equal(r.ms, 40); assert.equal(r.n, 7);
  assert.equal(L.calibrateOffset(clicks, taps.slice(0, 4), spb), null);     // zu wenige
  assert.equal(L.calibrateOffset(clicks, clicks.map(c => c - 0.06), spb).ms, -60);
});
ok('Fortschritt: Verlauf tolerant einlesen, höchstens 200 (b)', () => {
  assert.deepEqual(L.normalizeVerlauf(null), []);
  const v = L.normalizeVerlauf([{zeit:'2026-12-06 21:00', mode:'mikro', von:1, bis:2, bpm:90, treffer:140, mittel:'12', streuung:20}, 7, null]);
  assert.deepEqual(v, [{zeit:'2026-12-06 21:00', mode:'mikro', von:1, bis:2, bpm:90, treffer:100, mittel:12, streuung:20}]);
  assert.equal(L.normalizeVerlauf(Array.from({length:250}, (_, k) => ({treffer:k % 100}))).length, 200);
  assert.deepEqual(L.normalizePiece({bars:[{notes:[]}]}).verlauf, []);
});
console.log(`${n} Prüfungen grün`);
