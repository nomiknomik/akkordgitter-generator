# Plan: Rhythmus-Trainer
**PRD:** `docs/prd/2026-12-06-rhythmus-trainer.md` · **Recherche:** `docs/prd/2026-12-06-rhythmus-trainer.recherche.md` · **Datum:** 2026-12-06 · **Status:** Abgeschlossen (alle Phasen, v1.18)

## Phase 1: Schläge aufs Bild (minimaler Durchstich) · Meilenstein 1 · ✅ erledigt v1.12, 2026-12-06 (Abnahme K9 im Artefakt durch Alex offen)
**Ziel:** Screenshot in die App → Claude liest aus → Zählzeiten 1-2-3-4 stehen über den richtigen Noten, falsche Takte rot.
**Betrifft:** neue Seite `rhythmus.html` (als claude.ai-Artefakt mit Fähigkeit `sample`) · Datenformat `stuecke/*.json` · Doku `docs/rhythmus.md` · Recherche §1, §3, §5
**Tests (zuerst rot):**
- Playwright: gespeichertes Beispielstück laden → Marken je Takt = Zähler der Taktart, Position über Note mit Startzeit = Schlag – PRD K2, K4
- Node: Taktsummen-Rechnung mit Zahlenbeispiel aus dem PRD (4 → gültig, 3,75 → ungültig, Triole = 1) – PRD K3
**Aufgaben:**
- [x] 1. Datenformat festlegen und in `docs/rhythmus.md` beschreiben (Takte, Taktart, Tempo, Capo, Noten mit Wert/Saite/Bund/x-Position, Triolen) (#1)
- [x] 2. Auslese-Anleitung für Claude (Prompt-Vorlage für App und Chat) in `docs/rhythmus.md`, Beispiel „Just the two of us“ Takt 2 gegenprüfen (#2)
- [x] 3. `rhythmus.html`: Bild + JSON laden, Zählzeiten über die Noten zeichnen, Zählweise 6/8 umschaltbar (#3)
- [x] 4. Taktprüfung: ungültige Takte rot mit „x von y Schlägen“ (#4)
- [x] 5. Auslesung per Claude im Artefakt, gleiche Prompt-Vorlage wie im Chat (#17)
**Fertig, wenn:**
- [x] K2, K3, K4, K9 am Beispielstück erfüllt; Tests grün; Version in `archiv/CHANGELOG.md`

## Phase 2: Erkennung absichern · Meilenstein 2 · ✅ erledigt v1.18, 2026-12-06
**Ziel:** die App prüft die Auslesung unabhängig am Bild, sodass Alex nur rote Stellen ansehen muss.
**Betrifft:** `rhythmus.html` (Bildanalyse im Canvas) · Recherche §2
**Tests (zuerst rot):** Playwright mit eigenem Test-Screenshot: Taktstriche und Anschlagspalten je Takt = Sollwerte; ausgelassener Anschlag → Meldung (K11)
**Aufgaben:**
- [x] 1. Tab-Liniensystem und Taktstriche im Bild finden (#19)
- [x] 2. Spalten der Tab-Ziffern (Anschläge) je Takt finden (#20)
- [x] 3. Ergebnis durch Taktprüfung und Bildabgleich, Unsicheres markieren (#18)
**Fertig, wenn:** K11 erfüllt; Tests grün

## Phase 3: Mehrere Screenshots + Korrigieren · Meilenstein 3 · ✅ erledigt v1.15, 2026-12-06
**Ziel:** ganzes Stück aus mehreren Bildern, verbleibende Fehler selbst beheben.
**Betrifft:** `rhythmus.html` · Recherche §5
**Tests (zuerst rot):** Playwright: 3 Bilder laden, Reihenfolge tauschen → Taktnummern fortlaufend (K1); Notenwert ändern → Takt grün (K3); Speichern/Laden identisch (K8)
**Aufgaben:**
- [x] 1. Layout-Vorschlag (PC + Handy) vorlegen (#5)
- [x] 2. Mehrere Bilder laden, sortieren, Takte fortlaufend nummerieren (#6)
- [x] 3. Notenwert und x-Position einer Note korrigieren (Auswahl + Ziehen) (#7)
- [x] 4. Stück als Datei speichern/laden (#8)
**Fertig, wenn:** K1, K8 erfüllt; Tests grün

## Phase 4: Wiedergabe · Meilenstein 4 · ✅ erledigt v1.16, 2026-12-06 (Klang am Gerät durch Alex offen)
**Ziel:** hören, wie der Rhythmus klingt, und mitlesen.
**Betrifft:** `rhythmus.html` (Web Audio, Muster aus `index.html` Abschnitt 8) · Recherche §4
**Tests (zuerst rot):** Playwright: Zeitplan der Töne = Notenwerte × Tempo; Tonhöhe aus Saite/Bund + Capo; Schleife springt zurück; Triole/Swing-Zeitpunkte (K6, K7, K10)
**Aufgaben:**
- [x] 1. Gezupfter Gitarrenklang, Tonhöhe aus Saite/Bund/Capo, „X“ als Klick (#9)
- [x] 2. Zeitplan aus Notenwerten, Metronom abschaltbar (#10)
- [x] 3. Mitlaufende Marke im Bild (#11)
- [x] 4. Tempo 50–120 %, Takt-Schleife (#12)
- [x] 5. Triolen gleichmäßig abspielen, Swing-Achtel umschaltbar (#13)
**Fertig, wenn:** K6, K7, K10 erfüllt (Klang selbst nur am echten Gerät prüfbar); Tests grün

## Phase 5: Lehrmodus · Meilenstein 5 · ✅ erledigt v1.17, 2026-12-06
**Ziel:** Notenwerte verstehen lernen.
**Betrifft:** `rhythmus.html`
**Tests (zuerst rot):** Playwright: Tipp auf punktierte Achtel → „¾ Schlag“, Zählsilben „1 e +“ (K5)
**Aufgaben:**
- [x] 1. Erklärung je Notenwert/Pause/Bindebogen/Punktierung (Text + kleines Bild) (#14)
- [x] 2. Zählsilben 1 e + a unter jedem Takt, umschaltbar (#15)
- [x] 3. Note antippen → Erklärung und Einzelton/Rhythmus des Takts anspielen (#16)
**Fertig, wenn:** K5 erfüllt; Tests grün

## Abdeckung
| PRD-Kriterium | Phase |
|---|---|
| K2, K3, K4, K9 | 1 |
| K11 | 2 |
| K1, K8 | 3 |
| K6, K7, K10 | 4 |
| K5 | 5 |

## Änderungen
- 2026-12-06 v1.18 #18: Abgleich live statt einmalig beim Ausrichten, damit Korrekturen die Markierung sofort aufheben. Zusätzlich (Wunsch Alex) Transponieren, nur Klang.
- 2026-12-06 v1.17 Phase 5: Note wird über eine unsichtbare Trefffläche je Anschlag angetippt (auch ohne Bearbeiten-Modus). Zählsilben in 16tel-Raster nur so fein wie nötig (Viertel = „2 +“, punktierte Achtel = „1 e +“). Nebenbei Fehler der Systemerkennung bei Blättern ohne Notenzeile behoben.
- 2026-12-06 v1.16 Phase 4: ♩-Zahl aus der Auslesung, Tempo-Regler relativ dazu. Nicht aufgehende Takte werden bei der Wiedergabe abgelehnt statt falsch gespielt.
- 2026-12-06 v1.15 Phase 3: Layout A (Seitenleiste) gewählt. Speichern im Artefakt braucht die Fähigkeit `downloads` (Downloads sind dort sonst gesperrt, Recherche §5 bestätigt). Gespeicherte Stücke enthalten die Bilder als data-URL und das Kennzeichen `aligned`, damit Handkorrekturen nicht überschrieben werden.
- 2026-12-06 v1.14: Rückmeldung Alex (6 Marken in Takt 5). Taktraster und Systemzuordnung kommen jetzt aus dem Bild; Hinweis bei ungleicher Anschlagszahl (Teil von #18). Vor Veröffentlichung Prüfung an allen 9 Takten mit 30 verfälschten Auslesungen.
- 2026-12-06 v1.13: #19/#20 vorgezogen, weil die Marken im Artefakt sichtbar versetzt lagen (Rückmeldung Alex). Ausrichtung an den Spalten statt nur Prüfung; #18 (Abgleich + Markierung) bleibt offen.
- 2026-12-06 Phase 1: Ganztaktpausen verteilen die Schläge gleichmäßig (sonst drängen sie sich um die mittig stehende Pause). Prototyp der Bildanalyse (Phase 2) findet Taktstriche und Ziffernspalten im Beispielblatt; Bindebögen/Rutschzeichen erzeugen Zusatzspalten → in #20 zusammenführen.
- 2026-12-06: Erkennung als zentraler Teil bestätigt (Alex). Auslesung im Artefakt (#17) von Phase 5 in Phase 1; neue Phase 2 „Erkennung absichern“ (Bildabgleich, #18); Korrigieren/Wiedergabe/Lehrmodus rücken je eine Phase nach.
