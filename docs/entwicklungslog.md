# Entwicklungslog — Entscheidungen und Fehler

Chronologie der bisherigen Arbeit, damit spätere Sitzungen nicht dieselben Wege
noch einmal gehen. Ergänzt den Changelog um das **Warum**.

## Ausgangspunkt

Quelle: *Gypsy Jazz Chord eBook*, zusammengestellt von Colin Cosimini
(djangosolos.com, © 2009), Beispielstück *All Of Me*, Key of C, 32 Takte.
Aus dem PDF stammen: Gitterformat, Lagenangabe in der Ecke, Taktaufteilung über
Diagonalen, Notation (`°` vermindert, `0`/`ø` halbvermindert, `-7` Moll-Sept,
`M6` = `6`, `%` Taktwiederholung) und die kuratierten Voicings.

## Bewusste Entscheidungen

**Einzeldatei ohne Build.** `index.html` enthält HTML, CSS und JS. Läuft per
Doppelklick, als Artefakt in claude.ai und auf GitHub Pages, ohne Toolchain.
Kein Framework — der Funktionsumfang rechtfertigt keine Abhängigkeiten.

**Kein `localStorage`.** In claude.ai-Artefakten nicht erlaubt. Persistenz läuft
über JSON-Export/-Import. Das hält die Datei auch außerhalb von claude.ai lauffähig.

**Textquelle als führende Datenhaltung.** Das Textfeld ist die Wahrheit; Klicks im
Gitter schreiben dorthin zurück (`writeBack()`). Dadurch funktioniert Undo über
einen einfachen Snapshot-Stack, und die native Undo-Funktion des Textfelds bleibt nutzbar.

**Kuratierte Voicings statt Generator für die Gitarre.** Automatisch erzeugte Griffe
sind harmonisch korrekt, aber stilistisch beliebig. Die Gypsy-Formen aus dem Buch
klingen anders als „irgendein gültiger Griff". Der Generator springt nur ein, wenn
keine kuratierte Form existiert — und trägt alle anderen Instrumente.

**Analyse regelbasiert, nicht per Sprachmodell.** Deterministisch, überprüfbar,
läuft offline in der Datei. Die Grenzen stehen offen in `analyse.md`.

## Fehler und was daraus folgt

**Voicings nach Gefühl statt nach Quelle (v1.0–v1.2).**
`C6/G` und `E7/B` hatten eine Zusatznote auf der H-Saite, die im Original stumm ist;
`E7/B` war nicht als Rootless-Voicing angelegt. Aufgefallen ist das erst dem Nutzer.
→ *Lehre:* Wer eine Vorlage nachbaut, muss Punkt für Punkt vergleichen. Der
Akkordton-Check reicht nicht — das falsche `E7/B` bestand ihn fehlerfrei.
→ Daraus entstand `tools/griffbild_lesen.py`.

**Fehler beim systematischen Nachrechnen gefunden.**
Beim Prüfen *aller* Slash-Voicings fielen zusätzlich `7/4` und `m7/3` mit
akkordfremden Tönen auf — unabhängig von der gemeldeten Beanstandung.
→ *Lehre:* Wenn ein Fehler auftaucht, die ganze Kategorie prüfen, nicht nur den
gemeldeten Fall.

**Schrift zu klein (v1.2).** Beim Umstieg auf quadratische Boxen und
Container-Query-Skalierung waren die Faktoren zu vorsichtig gewählt. Der visuelle
Vergleich mit dem Original kam erst auf Hinweis des Nutzers.
→ *Lehre:* Bei Layoutänderungen einen Screenshot gegen die Vorlage halten.

**Zeilenumbruch folgte den Textzeilen (bis v1.2).** „Takte/Zeile" wirkte nur, wenn
eine Zeile *mehr* Takte enthielt. Wer vier Takte pro Zeile tippte, bekam vier
Kästchen, egal was eingestellt war.
→ Seit v1.3 bricht `parseSource()` strikt nach der Einstellung um.

**Tritonussubstitution anfangs zu großzügig erkannt.** Jede Dominante, die einen
Halbton abwärts ging, wurde so gedeutet — auch reine chromatische Rückungen.
→ Seit v1.2 nur, wenn die ersetzte Dominante oder das Ziel zur Tonart gehört;
sonst als „chromatische Rückung" ausgewiesen.

## Rhythmus-Trainer (v1.12–v1.18)

PRD, Plan und Recherche: `docs/prd/2026-12-06-rhythmus-trainer*`. Entscheidungen in Kürze: Claude liest das
Bild (Notenerkennungsprogramme lesen kein Tab), die App prüft unabhängig per Pixelanalyse (Taktsumme + Bildabgleich),
Dauern als ganzzahlige Ticks (48 je Viertel, Triolen exakt), eigener Karplus-Strong-Klang ohne Bibliothek.

**Claudes x-Schätzungen lagen sichtbar daneben (v1.13).** → Positionen werden an die Ziffernspalten im Bild gezogen.
**Systeme wurden falsch zugeordnet (v1.14)**: kantengeglättete Notenlinien unter der Dunkelschwelle, System aus
Claudes Angabe übernommen. → eigene Schwelle für Linien, Taktraster und Systeme kommen aus dem Bild.
→ *Lehre:* vor jeder Veröffentlichung am echten Blatt prüfen, dazu 30 zufällig verfälschte Auslesungen (alle exakt).
**Schleife sprang nicht zurück (v1.16)**: der Scheduler brach bei „nichts mehr geplant“ vor der Schleifenprüfung ab.
**Blätter ohne Notenzeile (bis v1.17)**: die Suche nach der Notenzeile griff auf die Linien des vorigen Tab-Systems
zurück → Marken ab System 2 eine Zeile zu hoch. Fiel erst beim Lehrmodus-Test auf; die Tests prüften Anzahl und Art
der Marken, nicht ihre Höhe. → *Lehre:* auch die Geometrie testen, nicht nur Zählwerte.

## Prüfvorgehen

Ohne Browserfenster wird so getestet:

```python
# Playwright ist in der Sandbox verfügbar
pg.goto('file:///.../index.html')
pg.evaluate("()=>state.bars.map(b=>b.chords.map(c=>c.name+'/'+c.beats))")
pg.evaluate("()=>buildBeatMap().map(s=>s?s.ch.name:'-')")
pg.evaluate("()=>bestVoicing(parseChord('C6/G'),0).frets")
```

Reine Musiklogik in Node: die Abschnitte 1–5 aus dem `<script>` schneiden,
`module.exports` anhängen, direkt aufrufen. Syntaxprüfung mit `node --check`.

Was sich **nicht** in der Sandbox prüfen ließ und offen bleibt:
- der **Klang** der Wiedergabe (keine Audioausgabe)
- das **Druckbild** auf A4 bei 8 Takten pro Zeile
- die **Live-Seite** auf GitHub Pages (github.io nicht in der Netzwerk-Freigabe;
  bestätigt wurde nur der Build-Status über die API)

## Infrastruktur

Repo `nomiknomik/akkordgitter-generator`, **öffentlich** seit v1.2.
GitHub Pages aus `main`, Pfad `/` → https://nomiknomik.github.io/akkordgitter-generator/
Gepusht wird über die REST-API (`github-push`-Skill), kein git-CLI nötig.
Nach einem Push dauert der Pages-Build etwa 15–30 Sekunden; ein zwischenzeitliches
`errored` bei `/pages/builds/latest` kann noch in `built` umschlagen — erst der
Endstand zählt.

## Solo-Chorus und Tag nachträglich ergänzt (v1.10)

Die erste Fassung des Holovaty-Charts deckte nur den ersten Durchgang plus ein
angehängtes `[Tag]` ab (38 Takte) — die PDF hat aber 68 Takte: nach dem ersten
Durchgang folgt ein vollständiger Solo-Chorus, danach erst das Tag.

**Vorgehen:** Text- statt Vektor-Extraktion für die Akkordfolge (nicht die
Griffbilder). `pdftotext -layout` lieferte für die Solo-Seiten stark verschachtelten,
schwer zuordenbaren Text (Fingersatz- und Taktzahlen vermischt); verlässlich war
erst der Abgleich gegen die rasterisierten Seiten (`pdftoppm`, visuell Takt für
Takt gegen die bekannte Form A-B-A2-C geprüft, wie in `pdf-extraktion.md`
für Griffbilder empfohlen — dasselbe Prinzip gilt für Akkordfolgen).

**Ergebnis:** Solo-Chorus ist akkordgleich mit dem ersten Durchgang (A/B/A2),
nur die zweite Hälfte von C fehlt — dort mündet die Aufnahme direkt in ein
erweitertes Tag (D7–G7 als zusätzlicher Turnaround vor dem eigentlichen
E7–A7–D7–G7–C6/9). Das ursprüngliche `[Tag]` nach dem ersten Durchgang gibt es
in der Aufnahme so nicht — es war eine verkürzte Referenzfassung, kein
tatsächlicher Bestandteil der Form. Entfernt, um Chart und Aufnahme deckungsgleich
zu halten.

**Benennung.** Erst `[Solo]`/`[SoloB]`/`[SoloA2]`/`[SoloC]` benutzt — das
verschleiert, dass z. B. `[SoloB]` exakt `[B]` ist. Umbenannt zu
`[Solo A]`/`[Solo B]`/`[Solo A2]`/`[Solo C]`. Geprüft, ob die App Formteile
referenzieren kann (`parseSource()`, Zeile ~583): nein — `[...]`-Marken sind
reine Anzeigetexte ohne Verweis-Mechanismus, jeder Takt muss ausgeschrieben
werden. Echte Deduplizierung bräuchte neue Syntax (z. B. `[Solo A]=A`) — siehe
`docs/roadmap.md`.

→ *Lehre:* Bei mehrteiligen PDFs (Melodie + Solo + Tag) zuerst die volle
Taktzahl aus `pdfinfo`/Blattzahl gegen die im Chart erfasste Taktzahl prüfen,
bevor eine Extraktion als vollständig gilt.

## Geschwindigkeitsregler im Video-Sync (v1.11)

Wunsch: YouTube-Video zum Üben verlangsamen können, notfalls mit Angabe der
tatsächlich eingestellten Rate, damit die Sync-Zeiten stimmen.

**Prüfung ergab: keine Anpassung nötig.** `barTime()`/`recalc()` bilden
Taktnummer → *Videoposition* ab (`player.getCurrentTime()`), nicht → Echtzeit.
`getCurrentTime()` ist die Position im Medium selbst und läuft unabhängig von
der Wiedergaberate immer korrekt mit — ob per `setPlaybackRate()` oder über
das YouTube-eigene Zahnrad geändert. Die Kalibrierung (Bezugspunkte, Steigung,
Achsenabschnitt) bleibt bei jeder Rate identisch gültig.

**Umsetzung:** nur ein Bedienelement (`f-rate`, ruft `setPlaybackRate()`) plus
Rückkanal (`onPlaybackRateChange`), falls YouTube einen Wunschwert wie 0.85
nicht übernimmt und die Person stattdessen das eigene Zahnrad benutzt — dann
zieht die App den tatsächlichen Wert nur zur Anzeige nach, ohne Neuberechnung.

→ *Lehre:* Vor einer Rechen-Erweiterung erst prüfen, in welcher Einheit
(Zeit vs. Position) die bestehende Kalibrierung überhaupt rechnet — das erspart
hier eine ganze Interpolationsschicht, die der Wunsch zunächst nahelegte.


## Rhythmus-Trainer 2 (v1.19–v1.24)

**HeroUI ohne React.** Gewünscht war die Optik von HeroUI v3 – das setzt React 19, Tailwind 4 und einen Build
voraus, was der Grundregel „eine Datei, kein Build, offline“ widerspricht. Lösung: `@heroui/styles` liefert das
vorkompilierte CSS mit BEM-Klassen, die ohne React funktionieren; `tools/heroui_subset.py` kürzt es von 456 auf
68 KB. Drei Fehler beim ersten Einbau: eigenes CSS ohne `@layer` überstimmt jede HeroUI-Regel (Ebenen-Vorrang
schlägt Spezifität), fehlender Preflight ließ Browser-Rahmen an allen Knöpfen stehen, `.card{display:flex}` hob
`[hidden]` auf (ein Test schlug an).
→ *Lehre:* Bei eingebettetem Fremd-CSS mit `@layer` eigene Resets ebenfalls in eine Ebene legen und nach dem Einbau
sofort Screenshots ansehen – die Tests prüfen Verhalten, nicht Aussehen.

**Übe-Tempo braucht Durchläufe statt Versatz.** Die Wiedergabe rechnete `start + (tick + loopOff) · spt` – ändert
sich `spt` mitten im Stück, springt die Zeitachse. Jetzt beginnt jeder Schleifendurchlauf mit eigener Startzeit und
eigenem Tempo (`player.passes`), Marke und Zählzeit suchen den passenden Durchlauf.

**Mitklopfen und Mikrofon teilen eine Bewertung** (`scoreTaps`); Phase 4 wurde deshalb mit Phase 2 zusammengelegt.
Stufen hängen vom Tempo ab (1/32 bzw. 1/16 Note), sonst wäre langsames Üben ungerecht streng.
Der erste Test der Anschlagserkennung schlug fehl: zwei gleich hohe Töne im Abstand von 150 ms löschten sich im
synthetischen Signal teilweise aus. Auf der Gitarre dämpft ein neuer Anschlag die Saite – das Testsignal nutzt
jetzt wechselnde Tonhöhen.
→ *Lehre:* Synthetische Testsignale müssen die Physik des Instruments grob nachbilden, sonst prüft man ein
Artefakt des Tests.

**Takt neu auslesen** schickt nur den Ausschnitt und nennt die bisherige Lesart samt Befund – Claude prüft gezielt,
statt neu zu raten; die Antwort ersetzt nur Noten, nicht die aus dem Bild bestimmten Taktstriche.

**Zwischentests per Hook**: `.claude/settings.json` ruft nach jeder Änderung an `rhythmus.html` `tools/hook_tests.sh`
(Syntax + Logiktests); Fehler gehen als Exit 2 an Claude zurück.

## Akkordgitter-Leiste in HeroUI-Optik (v1.26)

**Vorher/Nachher statt Augenmaß.** Vorgabe war: nur die Leiste ändert sich. `tests/akkordgitter_ui.test.mjs`
vergleicht die neue Fassung mit `archiv/v1.25/index.html` – Rechenergebnisse, Bedienablauf und das Blatt als
Bild (PC, Druck, Handy). Zwei Funde:
- Schon das bloße Einbetten änderte 169 Pixel: HeroUI setzt auf `.dark` `color-scheme:dark`, das wirkt bis ins
  Blatt. Lösung `:root.dark{color-scheme:normal}`, dunkles Schema nur in `.side`.
- Auf dem Handy war die Leiste schon immer `sticky` und verdeckte beim Scrollen das Blatt (Element-Foto zeigte
  sie mitten im Blatt). Nebenbei behoben; der Pixeltest nimmt die Leiste auf dem Handy heraus, weil sie als eigene
  Ebene sonst die Kantenglättung des Blatts verschiebt.
→ *Lehre:* Fremd-CSS mit Grundregeln auf `html` (Farbschema, Schrift) wirkt auch dort, wo keine seiner Klassen steht.

**Alte Regeln eingegrenzt statt gelöscht.** Die allgemeinen Feldregeln gelten weiter außerhalb der Leiste
(`:where(…):where(:not(.side *))`, gleiche Spezifität) – der Inline-Editor im Blatt bleibt wie er war.

## Transponieren und Lagen nah beieinander (v1.28)

**Transponieren schreibt nur den Text um.** `transposeSource` fasst ausschließlich Wörter an, die `parseChord`
fehlerfrei liest; Taktstriche, Leerraum, `[Formteil]`, `%` und Unlesbares bleiben Zeichen für Zeichen stehen.
`@Lage` wandert um die kleinste gleichwertige Verschiebung (±12 = 0), damit ±12 das Original ergibt.
**`state.variants` wandert mit statt zurückgesetzt zu werden:** Der Index einer Variante bezieht sich auf die nach
Bund sortierte Liste und bedeutet nach dem Verschieben eine andere Form. Darum merkt sich `transposeChart` je
gewähltem Akkord die Griffform (Bundabstände zum Ankerbund) und die Ziellage und sucht im transponierten Akkord
dieselbe Form an der nächstgelegenen Lage; ohne Treffer fällt die Wahl weg (Variante 0).

**Griffnähe: Maß ist die mittlere Bundlage der gegriffenen Saiten**, nicht die Lagenzahl allein – zwei Formen mit
gleichem Ankerbund können verschieden weit reichen. Bei Gleichstand gewinnt die bisherige Reihenfolge
(`allVoicings`, also auch „Griffe bevorzugt aus“). `render()` wählt in Spielreihenfolge und hängt den Griff als
`c._v` an den Akkord; Wiederholungstakte (`%`) teilen die Akkordobjekte und damit den Griff. Takt-Lagenzahl
und Wiedergabe (`midisOf`) lesen ihn über `voicingAt()`. **Griffbild-Karte:** eine Karte je `canon` – sie zeigt
die am häufigsten gewählte Lage (Gleichstand: die zuerst gespielte); „andere Lage“ setzt die Variante auf die
nächste nach der gezeigten, danach gilt die Wahl überall (wie `@Lage` bricht sie die Kette und dient dem
nächsten Akkord als Bezug). Schalter aus: kein `_v`, Aufrufe wie bisher – das Blatt bleibt pixelgleich.
