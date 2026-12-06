# Changelog

## v1.28 — 2026-12-06
- **Akkordgitter: Transponieren** – Knöpfe −/+ in der Karte „Kopf“ (`b-trm`, `b-trp`). Schreibt den Text in
  `#f-src` um (reine Funktion `transposeSource(text, semis, useFlats)`) und die Tonart `#f-key` (Tongeschlecht
  bleibt), ein Undo-Schritt. Grundton und Slash-Bass wandern, Schreibweise nach Ziel-Tonart (♭ bei b-Tonarten/F,
  in Moll nach der Paralleltonart). `@Lage` wandert mit (1–12). Gewählte Varianten wandern mit (gleiche Griffform).
- **Akkordgitter: Lagen nah beieinander** – Schalter `f-near` (Standard aus, im JSON als `near`). Akkorde ohne
  `@Lage` und ohne gewählte Variante bekommen die Lage, deren mittlere Bundlage der des vorigen Griffs am nächsten
  liegt. Takt-Lagenzahl und Wiedergabe folgen der Stelle; die Griffbild-Karte zeigt die häufigste Lage.
  Schalter aus: Blatt pixelgleich (Vorher/Nachher-Test). Neuer Test `tests/akkordgitter_logik.test.mjs`.

## v1.27 — 2026-12-06
- **Rhythmus-Trainer: Übungen aus dem Repo** – Menü „Übung aus dem Repo …“ neben „Stück laden“, gespeist aus
  `stuecke/index.json` (wie `charts/index.json` im Akkordgitter). Lädt Stück und ggf. Bild per `fetch`; nur über
  http(s) sichtbar, nicht bei `file://` und nicht im claude.ai-Artefakt.

## v1.26 — 2026-12-06
- **Akkordgitter: Bedienleiste in HeroUI-Optik** – gleiches eingebettetes CSS wie der Rhythmus-Trainer
  (`tools/heroui_subset.py` schreibt jetzt in beide Seiten). Karten statt Rahmen, Schalter statt Häkchen,
  HeroUI-Knöpfe und -Felder, Akzent Messing. Alle IDs und das Verhalten unverändert; **Blatt und Druck
  pixelgleich** (neuer Vorher/Nachher-Test `tests/akkordgitter_ui.test.mjs` gegen `archiv/v1.25/index.html`).
- **Fehler behoben (seit v1.x):** Auf dem Handy blieb die Leiste beim Scrollen oben kleben und verdeckte das Blatt.
- **Querverweise**: Akkordgitter → „Rhythmus-Trainer →“, Rhythmus-Trainer → „← Akkordgitter“ (im claude.ai-Artefakt
  ausgeblendet, dort gibt es die Nachbarseite nicht).

## v1.25 — 2026-12-06
- **Rhythmus-Trainer: Ausgleich messen** – „⏱ messen“ spielt 12 Klicks (♩ = 90), du tippst mit; die ersten 4
  zählen nicht, der Median der übrigen Abweichungen (`calibrateOffset`, auf 5 ms gerundet) wird als Ausgleich
  übernommen. Hinweis bei starker Streuung oder zu wenigen Tippern.
- **Fortschritt je Stück** – jeder Prüfdurchlauf (Datum, Art, Takte, ♩, Treffer, Abweichung) wird im Stück
  festgehalten (`verlauf`, höchstens 200) und mit „Stück speichern“ gesichert. Karte „Selbst prüfen“ zeigt die
  letzten 10 als Balken, Bestwert und die letzten 5 als Liste.

## v1.24 — 2026-12-06
- **Rhythmus-Trainer 2, Phase 6: Spieltechniken** (R7). Neues Notenfeld `tech` (`h`/`p`/`s`/`m`), Auslese-Prompt
  Regel 11. Hammer-on/Pull-off ohne Abschlag, halb so laut und weicher; Slide gleitet in 70 ms vom vorigen Ton
  derselben Saite; Palm-Mute kurz (160 ms) und dumpf (Tiefpass 900 Hz). Kürzel über dem Tab, Knöpfe „Technik“ im
  Bearbeiten-Feld, Erklärung im Lehrfeld. PRD „Rhythmus-Trainer 2“ abgeschlossen.

## v1.23 — 2026-12-06
- **Rhythmus-Trainer 2, Phase 5: Handy** (R6). **Zoom** 50–300 % über Knöpfe über dem Blatt, Strg+Mausrad und
  zwei Finger; der Punkt unter den Fingern bleibt stehen, Marken bleiben auf den Noten (SVG skaliert mit dem Bild).
  **Lehrfeld** auf schmalen Bildschirmen als Feld am unteren Rand, ein-/ausklappbar und schließbar (überall).
  **Abspielleiste** auf dem Handy kompakt: ▶ und „⚙ mehr“; Kopfleiste seitlich wischbar statt fünf Zeilen hoch.

## v1.22 — 2026-12-06
- **Rhythmus-Trainer 2, Phase 3: Takt neu auslesen** (R5). Bei roten/orangen Takten „↻ neu auslesen“ in der
  Taktliste (und im Bearbeiten-Feld): nur der Bildausschnitt des Takts (Taktstriche + Rand, kleine Ausschnitte
  bis 3× vergrößert) geht an Claude, zusammen mit der bisherigen Lesart und dem Befund („3 Anschläge im Bild, 2
  ausgelesen“). Die Antwort ersetzt nur die Noten dieses Takts; Taktstriche, System und Bildspalten bleiben.
  Nur im claude.ai-Artefakt sichtbar.

## v1.21 — 2026-12-06
- **Rhythmus-Trainer 2, Phasen 2 + 4: Selbst prüfen** (R3, R4). Neue Karte „Selbst prüfen“:
  - **Mitklopfen** – nach einem Takt Vorzähler Rhythmus per Leertaste/J/F oder Tippfeld klopfen (Gitarre still,
    Metronom bleibt). **Mitspielen** – dasselbe über das Mikrofon; Anschläge werden aus der Aufnahme erkannt
    (`detectOnsets`: Lautstärkesprung ≥ 9 dB in 3-ms-Schritten, 70 ms Sperrzeit).
  - Bewertung `scoreTaps`: je Anschlag Abweichung in ms, Stufen tempoabhängig (gut ≤ 1/32, knapp ≤ 1/16, sonst
    daneben, fehlt), zusätzliche Anschläge, Trefferquote, Hang zu früh/spät. Ergebnis als farbige Marken im Blatt.
  - Ausgleich in ms für Geräteverzögerung; Zeitpunkt aus dem Ereignis-Zeitstempel, nicht dem Verarbeitungszeitpunkt.
  Phase 4 (Mikrofon) mit Phase 2 zusammengelegt, weil beide dieselbe Bewertung nutzen.

## v1.20 — 2026-12-06
- **Rhythmus-Trainer 2, Phase 1** (R1, R2): **Vorzähler** – ein Takt Klicks (Eins betont) in der Taktart des ersten
  gespielten Takts. **Übe-Tempo** – mit Schleife nach jedem Durchlauf +5 % bis zum Zielwert; Anzeige
  „Durchlauf n · x %“. Wiedergabe rechnet jetzt je Durchlauf mit eigener Startzeit und Tempo (`player.passes`).

## v1.19 — 2026-12-06
- **Rhythmus-Trainer 2, Phase 0: HeroUI-Optik** (PRD `docs/prd/2026-12-06-rhythmus-trainer-2.md`, R8).
  HeroUI v3 (`@heroui/styles`, Apache-2.0) als vorkompiliertes CSS, per `tools/heroui_subset.py` auf die genutzten
  Bausteine gekürzt (68 statt 456 KB) und eingebettet – kein React, kein Build, offline. Dunkles Thema, Akzent Messing.
  Knöpfe, Schalter (Switch mit echtem Checkbox-Feld), Felder, Karten in der Seitenleiste, Abspielleiste fest oben.
  Vorversion eingefroren: `archiv/v1.18/rhythmus.html`.
- Claude-Code-Hook `.claude/settings.json` → `tools/hook_tests.sh`: nach jeder Änderung an `rhythmus.html`
  Syntaxprüfung und Logiktests.

## v1.18 — 2026-12-06
- **Rhythmus-Trainer #18 Bildabgleich (K11, Phase 2 abgeschlossen):** Ziffernspalten im Bild und ausgelesene
  Anschläge werden je Takt live verglichen; Abweichungen und von Claude als unsicher gemeldete Stellen werden im
  Blatt orange umrahmt, Takt in der Liste orange, Meldung „8 Anschläge im Bild, 7 ausgelesen“. „✓ geprüft“
  entfernt einen Unsicherheitsvermerk. Spalten werden mit dem Stück gespeichert.
- **Transponieren** ±12 Halbtöne (nur Klang), mit Hinweis auf den gleichwertigen Kapodaster; wird mitgespeichert.

## v1.17 — 2026-12-06
- **Rhythmus-Trainer Phase 5: Lehrmodus** (#14–#16, K5).
  - Note antippen → Name, Dauer in Schlägen, Zählsilben, Notenbild, Erklärung (Punkt, Triole, Pause, Haltebogen);
    Einzelton und Takt anspielen.
  - Schalter **Zählsilben** (1 e + a, trip let) unter jedem Anschlag; Übersicht „Notenwerte erklärt“.
- **Fehler behoben:** Bei Blättern ohne Notenzeile hielt die Bildanalyse die Linien des vorigen Tab-Systems für die
  Notenzeile – die Schlagmarken ab System 2 standen dann im System darüber. Die Suche bleibt jetzt beim eigenen System.

## v1.16 — 2026-12-06
- **Rhythmus-Trainer Phase 4: Wiedergabe** (#9–#13).
  - Gezupfter Gitarrenklang (Karplus-Strong, vorab in AudioBuffer gerechnet), Tonhöhe aus Saite/Bund + Capo,
    „X“ als Rauschklick, Flageolett als Sinus; Saite wird beim nächsten Anschlag gedämpft.
  - Zeitplan aus den Notenwerten (25-ms-Takt, 200 ms Vorlauf), Metronom abschaltbar, Eins betont.
  - Mitlaufender Strich und aktuelle Marke im Bild; Tempo 50–120 %, Schleife Takt von…bis.
  - Triolen gleichmäßig, Swing-Achtel umschaltbar; nicht aufgehende Takte werden nicht gespielt.

## v1.15 — 2026-12-06
- **Rhythmus-Trainer Phase 3: mehrere Screenshots, Korrigieren, Speichern** (#5–#8,
  Layout A „Seitenleiste“ nach Wahl von Alex).
  - **Bilder hinzufügen** (mehrere auf einmal oder Strg+V), Liste mit ↑ ↓ ✕; Takte folgen ihren
    Bildern und sind über alle Bilder fortlaufend nummeriert. Auslesen per Claude je Bild ein
    Aufruf, Ergebnisse werden zusammengeführt (`mergeReadouts`), das Taktraster gilt über alle Bilder.
  - **Bearbeiten**: ▾ unter jedem Anschlag antippen oder Takt in der Liste wählen; Notenwert per
    Knöpfen (1 ½ ¼ ⅛ 16 32, Punkt, Triole) oder Text („8+16“), Pause, Haltebogen, ← → bzw. Ziehen
    zum Verschieben, Anschlag einfügen/löschen; Pfeiltasten springen zum vorigen/nächsten Anschlag.
    Nach einer Handkorrektur wird nicht mehr automatisch ausgerichtet.
  - **Stück speichern**: eine Datei `*.rhythmus.json` mit Auslesung, Korrekturen und Bildern; im
    Artefakt über die Fähigkeit `downloads`, sonst als Browser-Download. „Stück laden“ stellt alles
    wieder her.
- Geprüft: Logik- und Oberflächentests (K1, K3, K8, Ziehen, Einfügen/Löschen); Beispielblatt in
  zwei Teil-Screenshots, falsch herum geladen und umsortiert → 9/9 Takte richtig; Handy 390 px
  ohne Überlauf.

## v1.14 — 2026-12-06
- **Rhythmus-Trainer: Taktraster aus dem Bild.** Alex sah in Takt 5 sechs Marken statt
  vier: ein zweiter, notengleicher Takt (vermutlich Takt 9 aus dem dritten System) wurde auf
  die Taktstriche von Takt 5 gerastet. Ursachen: (1) das dritte Tab-System wurde nicht
  erkannt – kantengeglättete Linien liegen auf zwei halbdunklen Pixelzeilen; Linien werden
  jetzt mit eigener, hellerer Schwelle gesucht. (2) Die Zuordnung Takt → System kam aus
  Claudes Schätzung. Jetzt bestimmt das Bild das Raster (Felder zwischen Taktstrichen, System
  für System); stimmt die Feldzahl mit der Taktzahl überein, wird der Reihe nach zugeordnet,
  sonst Warnung „im Bild n Takte, ausgelesen m“.
- Anschläge: gleich viele Ziffernspalten wie ausgelesene Anschläge → Zuordnung der Reihe nach;
  sonst Suche nach der besten Verschiebung + DP. TAB-Schlüssel am Systemanfang und Zeichen
  direkt hinter Taktstrichen werden ignoriert, Bindebögen über eine Massenschwelle (gemessen:
  Bogen ≤ 6 px, dünnste Ziffer „1“ ≥ 17 px). Je Takt Hinweis, wenn Bild und Auslesung
  verschieden viele Anschläge haben (#18, Teil).
- Knopf **Auslesung kopieren** (Rohfassung von Claude als JSON, z. B. zum Weitergeben).
- Prüfung vor Veröffentlichung: Beispielblatt mit allen 9 Takten, 30 verfälschte Auslesungen
  (±60 px Rauschen, Versatz, falsches System, keine Systeme) → 30/30 exakt. Übungsblatt um ein
  zweites System mit notengleichen Takten erweitert (Regressionstest für diesen Fehler).

## v1.13 — 2026-12-06
- **Rhythmus-Trainer: Marken am Bild ausgerichtet** (Phase 2 vorgezogen, #19/#20). Alex
  meldete nach dem ersten Auslesen im Artefakt versetzte Schlagmarken (Claudes geschätzte
  x-Positionen lagen bis ~60 px daneben, v. a. Takt 3). Neu: `findStructure()` sucht im
  Bild Tab-Systeme (6 gleichmäßige Linien), Notenzeile darüber, Taktstriche und die
  Spalten der Tab-Ziffern; Bindebögen (wenig Masse) fallen weg, Rutschzeichen „/“ werden
  dem Akkord links zugeschlagen. `alignPiece()` setzt Taktstriche fest, streckt die
  Schätzungen mit dem Takt mit und ordnet sie reihenfolgetreu den Spalten zu
  (`matchColumns()`, DP). Am Beispielblatt: alle Marken auf der Ziffernspalte.
- Übungsblatt mit Mindestabstand der Spalten wie im echten Notensatz.

## v1.12 — 2026-12-06
- **Neu: Rhythmus-Trainer `rhythmus.html`, Phase 1** (PRD/Plan/Recherche in `docs/prd/`,
  Doku `docs/rhythmus.md`). Notenblatt-Screenshot laden, von Claude auslesen lassen (im
  claude.ai-Artefakt über die Fähigkeit `sample`, sonst Prompt für den Chat), Zählzeiten
  1-2-3-4 über die Noten zeichnen, jeden Takt gegen die Taktart prüfen (rot mit
  „x von y Schlägen“). Triolen über Ticks (48 je Viertel), Taktwechsel, 6/8-Zählweise
  umschaltbar, Ganztaktpausen gleichmäßig verteilt. `index.html` unverändert.
- Tests `tests/rhythmus_logik.test.mjs` (Node), `tests/rhythmus_ui.test.mjs` (Playwright),
  Übungsblatt `stuecke/uebung-1.*` aus `tools/rhythmus_testblatt.py`.

## v1.11 — 2026-07-28
- **Geschwindigkeitsregler im Video-Sync** (`f-rate`, `setRate()`): setzt
  YouTubes `setPlaybackRate()`, mit Datalist-Vorschlägen (0.5–1.5, inkl. 0.85/0.9)
  und freiem Zahlenfeld. Kalibrierung bleibt bei jeder Rate gültig, da
  `barTime()`/`recalc()` auf Videoposition (`getCurrentTime()`) rechnen, nicht
  auf Echtzeit — keine Neukalibrierung nötig. `onPlaybackRateChange` spiegelt
  eine über das YouTube-eigene Zahnrad geänderte Rate zurück, falls die API
  einen Wunschwert nicht annimmt. Rate wird im Chart-Export mitgespeichert
  (`video.rate`). Von Alexander Zabelyshenskiy angeregt.
- Footer-Versionsnummer war noch auf v1.9 stehengeblieben (v1.10 fehlte dort) —
  korrigiert.

## v1.10 — 2026-07-27
- **Holovaty-Chart *All Of Me* um Solo-Chorus und erweitertes Schluss-Tag ergänzt**
  (Takt 33–68, aus der Vektorebene der PDF gelesen, siehe `docs/pdf-extraktion.md`).
  Solo-Chorus (`[Solo A]`/`[Solo B]`/`[Solo A2]`) ist akkordgleich mit
  `[A]`/`[B]`/`[A2]`; `[Solo C]` bricht nach der ersten Hälfte ab und mündet in
  `[Tag2]` (D7–G7 als vorgeschalteter Turnaround vor E7–A7–D7–G7–C6/9, letzter
  Takt gehalten). Das ursprüngliche `[Tag]` nach dem ersten Durchgang war ein
  Duplikat und wurde entfernt — im Original kommt das Tag nur einmal, ganz am
  Ende. Von Alexander Zabelyshenskiy bemerkt.
- **Formteile umbenannt** (`[Solo]`→`[Solo A]`, `[SoloB]`→`[Solo B]`,
  `[SoloA2]`→`[Solo A2]`, `[SoloC]`→`[Solo C]`): macht sichtbar, welche
  Abschnitte akkordgleich sind, ohne dass die App eine Referenz-Syntax dafür
  hätte — Formteil-Marken sind reine Anzeigetexte (`parseSource()`), keine
  Verweise. Eine solche Referenz-Syntax bleibt offener Punkt, siehe
  `docs/roadmap.md`.
- **Video-Kalibrierung auf 4 Stützstellen erweitert** (Takt 3/9/13/17,
  Ausgleichsrechnung statt Zweipunktbestimmung).
- Eingebettete Vorgabe in `index.html` mit `charts/all-of-me-holovaty.json`
  synchronisiert (`tools/chart_einbetten.py`).

## v1.9 — 2026-07-27
- **Vier Bezugspunkte statt zwei** (vorbelegt mit Takt 3, 9, 13, 17), jeder mit
  eigener Feinjustierung in 20-ms-Schritten. Von Alexander Zabelyshenskiy
  angeregt.
- **Ausgleichsrechnung statt Zweipunktbestimmung.** Durch alle gesetzten Punkte
  wird eine Ausgleichsgerade gelegt (kleinste Quadrate, `t = a + b·n`): `b` ist
  die Taktdauer, `a + b` die Zeit von Takt 1. Damit zählt jeder Klick mit,
  statt dass zwei Punkte allein das Ergebnis bestimmen — ein einzelner
  Fehlklick verzerrt entsprechend weniger.
- **Restabweichung je Punkt** wird ausgewiesen (in ms, grün bis 25 ms, orange
  ab 60 ms). Ein Ausreißer ist damit auffindbar, ohne alles neu zu setzen; die
  Sammelmeldung nennt zusätzlich die größte Abweichung und was sie bedeutet.
- **Zwei getrennte Korrekturen**: je Punkt gegen einen einzelnen schiefen Klick,
  für alle zugleich gegen die eigene Reaktionszeit (Klicks liegen systematisch
  etwas zu spät). Dazu „leeren“, um von vorn zu beginnen.
- Ändert man die Taktnummer eines bereits gesetzten Punktes, wird sofort neu
  gerechnet.
- **Keine automatische Beat-Erkennung.** Der YouTube-Player läuft in einem
  iframe fremder Herkunft; Web Audio kommt an dessen Tondaten nicht heran, eine
  Analyse ist im Browser also ausgeschlossen. Die Ausgleichsrechnung ist der
  bestmögliche Ersatz: sie holt aus den vorhandenen Klicks das Maximum heraus.

## v1.8 — 2026-07-27
- **Beide Bezugspunkte der Video-Synchronisation sind frei wählbar.** Bisher
  musste der erste Punkt auf Takt 1 liegen — der ist in einer Aufnahme oft am
  schwersten zu treffen, etwa wenn ein Intro davorliegt. Jetzt gibt man zu jedem
  Punkt die Taktnummer an; die Zeit von Takt 1 wird daraus zurückgerechnet, auch
  wenn dieser Takt nie angeklickt wurde. Von Alexander Zabelyshenskiy angeregt.
- **Ein Punkt genügt zum Anfangen.** Ist nur der erste Punkt gesetzt, dient das
  Tempo des Charts als vorläufige Taktdauer. Die Zuordnung greift damit sofort
  und wird als „Tempo noch geschätzt“ gekennzeichnet, bis ein zweiter Punkt sie
  aus dem Video selbst ableitet.
- **Feinjustierung in 50-ms-Schritten** (vor/zurück/zurücksetzen). Sie liegt als
  eigener Wert neben der Kalibrierung und übersteht deshalb eine erneute
  Tempobestimmung.
- **Widersprüchliche Eingaben werden abgefangen**: gleicher Takt zweimal, oder
  ein späterer Takt, der im Video früher liegt.
- Liegt Takt 1 rechnerisch vor dem Videoanfang, wird das als Hinweis vermerkt
  statt still auf 0 geklemmt — bei Aufnahmen, die mitten im Stück einsetzen,
  ist das der Normalfall.
- `requestAnimationFrame` wird abgesichert, falls die Umgebung es nicht kennt.

## v1.7 — 2026-07-27
- **Taktversatz in der Video-Synchronisation behoben.** `data-bar` ist 0-basiert,
  die Taktnummern im Gitter sind 1-basiert — die Markierung lag deshalb einen
  Takt daneben, und ein Klick sprang um einen Takt zu früh. Beides betraf nur
  die in v1.6 neu hinzugekommene Synchronisation, nicht die eigene Wiedergabe
  (die rechnet direkt mit `idx`). Von Alexander Zabelyshenskiy bemerkt.
- **Kalibrierung als zwei nummerierte Schritte** dargestellt, mit erklärendem
  Vorspann und Rückmeldung nach jedem Schritt. Hinweis ergänzt, dass ein
  größerer Abstand zwischen den beiden Stützstellen das Tempo genauer macht.
- **Vorgabe-Chart ist jetzt die Holovaty-Fassung** (mit Video-ID, La Pompe und
  Quellpräferenz). Sie steht eingebettet in `index.html`, damit die App auch
  per Doppelklick ohne Server startet; `tools/chart_einbetten.py` erzeugt den
  Block aus `charts/*.json`, damit beide Fassungen nicht auseinanderlaufen.

## v1.6 — 2026-07-27
- **Video-Synchronisation.** Ein YouTube-Video lässt sich einbetten und das
  Gitter mitlaufen lassen: über zwei Stützstellen (Beginn von Takt 1 und Beginn
  eines späteren Taktes) ergeben sich Startzeit und Sekunden je Takt, daraus
  das Tempo. Bei aktivem „Video folgen“ springt ein Klick auf einen Takt an die
  passende Stelle. Eingebettet über `youtube-nocookie.com`; die eigene Wiedergabe
  wird dabei angehalten. Die Zuordnung ist linear und trägt so weit, wie das
  Tempo der Aufnahme gleichmäßig bleibt. Video-ID und Kalibrierung stehen im
  Chart-JSON unter `video`.
- **Korrektur Takt 16 und 48** im Holovaty-Chart: statt `Ab°` im 4. Bund steht
  dort jetzt `Bb°` im 6. Bund. Es ist derselbe Griff, zwei Bünde höher. Die
  Bassnote auf der tiefen E-Saite läuft damit F/A (5) – B♭° (6) – G/B (7) –
  C6 (8), also chromatisch aufwärts; die Vorlage bricht diese Linie. Beide sind
  für sich gültige dim7-Griffe, die Vorlage ist also in sich stimmig, im
  Zusammenhang aber unplausibel. Vermerkt im Chart unter `abweichungen`; die
  Griffbibliothek bleibt unverändert.

## v1.5 — 2026-07-27
- **Zweite Quelle in der Griffbibliothek.** Aus dem Chord-Melody-Arrangement von
  Adrian Holovaty zu *All Of Me* wurden 67 Griffbilder ausgelesen; daraus
  11 verschiedene Voicings, davon 8 neu gegenüber der bisherigen Bibliothek.
  Jeder Griff ist gegen die Akkordtöne gegengerechnet, ein Testlauf prüft, dass
  die App alle 20 vorkommenden Symbole bundgenau reproduziert.
- **Quellenkennzeichnung**: jedes Shape trägt jetzt ein Feld `q` (`cosimini` |
  `holovaty`), Register in `QUELLEN`. Neue Auswahl „Griffe bevorzugt aus“
  sortiert die Voicings entsprechend; die Quelle steht unter jedem Griffbild.
  Damit bleibt nachvollziehbar, von welchem Gitarristen ein Voicing stammt.
- **Neuer Extraktionsweg**: die Griffbilder lassen sich direkt aus der
  **Vektorebene** des PDF lesen — exakt und ohne Pixelanalyse. Zwei Fallen sind
  dokumentiert: geteilte Lagenziffern bei Doppeldiagrammen und der verdickte
  **Sattelbalken** als Kennzeichen der offenen Lage. Siehe `docs/pdf-extraktion.md`.
- **Griffbilder farbcodiert**: Punktfarbe und Beschriftung geben die Tonfunktion
  an (Grundton, Terz, Quinte, Septime, Sexte, None, alteriert), Grundton
  zusätzlich umrandet. Diagramme etwas größer, Farblegende über der Grifftabelle.
- **Automatische Tonarterkennung** (Schaltfläche „Tonart erkennen“): bewertet
  alle 24 Tonarten nach Leitereigenheit, charakteristischen Funktionen sowie
  Anfangs- und Schlussakkord.
- **La-Pompe-Rhythmus** in der Wiedergabe: auf 1 und 3 gedämpfter Grundschlag mit
  Auftakt, auf 2 und 4 der betonte Schlag; alle Anschläge werden sofort
  abgedämpft. Umschaltbar über „Rhythmus“.
- **Stufenangabe im Gitter deutlich größer** (bis 21 px statt 15 px, halbfett).
- **Hintergrund aufgehellt** (`#14181f` → `#2f3540`), Eingabefelder angepasst.
- **Fußzeile** mit Version, Autor und Link auf das GitHub-Repository.
- **Kürzere Zeilen behalten die Kachelgröße.** Bisher wurde jede Zeile auf die
  volle Blattbreite gestreckt; da `.bar` quadratisch ist, wurden Takte einer
  angebrochenen Zeile entsprechend größer. Solche Zeilen nehmen jetzt nur den
  ihnen zustehenden Anteil ein (z. B. 6 von 8 Takten = 75 % Breite).
- **Charts**: `all-of-me.json` aufgeteilt in `all-of-me-cosimini.json` und
  `all-of-me-holovaty.json`; neuer Umschalter lädt Charts direkt aus
  `charts/index.json` (nur über http/https, bei `file://` ausgeblendet).

## v1.4 — 2026-07-26
- `G7+` (`7#5`, E-Form) um die hohe E-Saite ergänzt — Abweichung vom Original,
  gefunden beim Testen des neuen Extraktionswerkzeugs
- **Werkzeuge**: `tools/griffbild_lesen.py` (liest Griffbilder per Pixelanalyse
  aus Bildern aus, erkennt Saitenspalten, Bundzeilen, Punkte, x/o-Marker und die
  Bezugszeile der Lagenziffer) und `tools/voicing_pruefen.py` (rechnet Bundlisten
  gegen die Akkordtöne, behandelt Rootless-Voicings als Hinweis statt Fehler)
- **Dokumentation**: `docs/pdf-extraktion.md`, `docs/roadmap.md`,
  `docs/skill-ideen.md`, `docs/entwicklungslog.md`; `CLAUDE.md` als vollständiger
  Projekteinstieg neu gefasst; `griffbibliothek.md` um Prüf-Workflow und
  Korrekturhistorie erweitert

## v1.3 — 2026-07-26
- **Korrektur der Slash-Akkord-Voicings** gegen die Original-Griffbilder im PDF
  (pixelgenau nachvollzogen): `C6/G` und `E7/B` enthielten eine zusätzliche,
  im Original stummgeschaltete Note auf der H-Saite. `E7/B` ist jetzt korrekt
  als „rootless“ Voicing (Bass=Quinte, ohne Grundton) hinterlegt, wie im Original.
  Bei der Gelegenheit auch `7/4` und `m7/3` korrigiert, die zuvor
  akkordfremde Töne enthielten (unabhängig vom PDF entdeckt, beim Nachrechnen aller
  Slash-Voicings aufgefallen).
- **Schrift im Akkordgitter deutlich vergrößert** (Chordsymbole, Lage- und
  Stufenangabe), angelehnt an die Originalgröße im eBook.

## v1.2 — 2026-07-26
- Zeilenumbruch strikt nach „Takte/Zeile“ (Standard **8 Kästchen pro Reihe**);
  Schriftgrößen skalieren über Container-Queries mit der Boxbreite
- **Instrumentenauswahl**: Gitarre, Drop D, Ukulele (High-/Low-G), Baritonukulele,
  Mandoline, Tenorbanjo, Bass — Griffbilder und Wiedergabetonhöhen folgen der Stimmung
- **Griffgenerator** `genVoicings()`: berechnet Griffe aus den Akkordtönen für alle
  Instrumente ohne kuratierte Bibliothek und als Rückfallebene bei der Gitarre;
  Lagenangabe `0` = offener Akkord
- **Harmonische Analyse**: Quintfallketten, ii–V(–I), Zwischendominanten,
  Tritonussubstitution vs. chromatische Rückung, verminderte Durchgänge,
  Modal Interchange, Schlusswendung, Stufenfolge je Formteil
- **Klangfarben** für die Wiedergabe: Stahlsaite, Nylon/Jazz, Klavier, E-Piano,
  Vibraphon, Streicher
- Gleiche Akkorde werden in der Grifftabelle zusammengefasst: `C6` und `CM6`
  ergeben eine Karte mit Hinweis auf die andere Schreibweise

## v1.1 — 2026-07-26
- Taktboxen quadratisch (`aspect-ratio: 1/1`)
- Taktaufteilungen nach eBook-Vorlage: 4 · 2+2 · 1+1+2 · 2+1+1 · 1+1+1+1
  sowie die Keilformen „nur 1. Beat“ (`>`) und „nur letzter Beat“ (`<`)
- Beat-Dauer je Akkord über Suffix `:n`
- Wiedergabe (Web Audio): gestrummte Akkorde aus den berechneten Voicings,
  Metronom mit Taktakzent, Tempo 40–300 BPM stufenlos, Loop, Einzähler,
  mitlaufender Playhead (Takt- und Feldmarkierung)
- Undo/Redo über Snapshot-Stack, Tastenkürzel Strg+Z / Strg+Shift+Z, Leertaste = Play
- Stufenangabe je Feld auch in geteilten Takten (Lage + Stufe als Mikrozeile)
- Projektdoku: `CLAUDE.md`, `docs/`, `archiv/`, `charts/`

## v1.0 — 2026-07-26
- Erste Fassung: Akkordgitter im DjangoSolos-Format
- Parser für Akkordsymbole inkl. Bassnoten, `%`-Wiederholung, Formteile
- Stufenanalyse mit Zwischendominanten
- Griffbibliothek mit automatischer Lagenberechnung, SVG-Griffbilder
- Inline-Bearbeitung im Gitter, JSON-Export/-Import, Druckansicht
