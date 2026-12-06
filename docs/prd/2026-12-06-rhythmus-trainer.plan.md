# Plan: Rhythmus-Trainer
**PRD:** `docs/prd/2026-12-06-rhythmus-trainer.md` · **Datum:** 2026-12-06 · **Status:** Abgestimmt

## Phase 1: Schläge aufs Bild (minimaler Durchstich) · Meilenstein 1
**Ziel:** ein Screenshot + ausgelesene Daten → Zählzeiten 1-2-3-4 stehen über den richtigen Noten.
**Betrifft:** neue Seite `rhythmus.html` · Datenformat `stuecke/*.json` · Doku `docs/rhythmus.md`
**Tests (zuerst rot):**
- Playwright: Beispielstück (eigener Ausschnitt) laden → Marken je Takt = Zähler der Taktart, Position über Note mit Startzeit = Schlag – PRD K2, K4
- Node: Taktsummen-Rechnung mit Zahlenbeispiel aus dem PRD (4 → gültig, 3,75 → ungültig, Triole = 1) – PRD K3
**Aufgaben:**
- [ ] 1. Datenformat festlegen und in `docs/rhythmus.md` beschreiben (Takte, Taktart, Tempo, Capo, Noten mit Wert/Saite/Bund/x-Position, Triolen) (#1)
- [ ] 2. Auslese-Anleitung für Claude im Chat (Prompt-Vorlage) in `docs/rhythmus.md`, Beispiel „Just the two of us“ Takt 2 gegenprüfen (#2)
- [ ] 3. `rhythmus.html`: Bild + JSON laden, Zählzeiten über die Noten zeichnen, Zählweise 6/8 umschaltbar (#3)
- [ ] 4. Taktprüfung: ungültige Takte rot mit „x von y Schlägen“ (#4)
**Fertig, wenn:**
- [ ] K2, K3, K4 an Beispielstück erfüllt; Tests grün; Version in `archiv/CHANGELOG.md`

## Phase 2: Mehrere Screenshots + Korrigieren · Meilenstein 2
**Ziel:** ganzes Stück aus mehreren Bildern, Fehler der Auslesung selbst beheben.
**Betrifft:** `rhythmus.html`
**Tests (zuerst rot):** Playwright: 3 Bilder laden, Reihenfolge tauschen → Taktnummern fortlaufend (K1); Notenwert ändern → Takt grün (K3); Speichern/Laden identisch (K8)
**Aufgaben:**
- [ ] 1. Layout-Vorschlag (PC + Handy) vorlegen (#5)
- [ ] 2. Mehrere Bilder laden, sortieren, Takte fortlaufend nummerieren (#6)
- [ ] 3. Notenwert und x-Position einer Note korrigieren (Auswahl + Ziehen) (#7)
- [ ] 4. Stück als Datei speichern/laden (#8)
**Fertig, wenn:** K1, K8 erfüllt; Tests grün

## Phase 3: Wiedergabe · Meilenstein 3
**Ziel:** hören, wie der Rhythmus klingt, und mitlesen.
**Betrifft:** `rhythmus.html` (Web Audio, Muster aus `index.html` Abschnitt 8)
**Tests (zuerst rot):** Playwright: Zeitplan der Töne = Notenwerte × Tempo; Tonhöhe aus Saite/Bund + Capo; Schleife springt zurück; Triole/Swing-Zeitpunkte (K6, K7, K10)
**Aufgaben:**
- [ ] 1. Gezupfter Gitarrenklang, Tonhöhe aus Saite/Bund/Capo, „X“ als Klick (#9)
- [ ] 2. Zeitplan aus Notenwerten, Metronom abschaltbar (#10)
- [ ] 3. Mitlaufende Marke im Bild (#11)
- [ ] 4. Tempo 50–120 %, Takt-Schleife (#12)
- [ ] 5. Triolen gleichmäßig abspielen, Swing-Achtel umschaltbar (#13)
**Fertig, wenn:** K6, K7, K10 erfüllt (Klang selbst nur am echten Gerät prüfbar); Tests grün

## Phase 4: Lehrmodus · Meilenstein 4
**Ziel:** Notenwerte verstehen lernen.
**Betrifft:** `rhythmus.html`
**Tests (zuerst rot):** Playwright: Tipp auf punktierte Achtel → „¾ Schlag“, Zählsilben „1 e +“ (K5)
**Aufgaben:**
- [ ] 1. Erklärung je Notenwert/Pause/Bindebogen/Punktierung (Text + kleines Bild) (#14)
- [ ] 2. Zählsilben 1 e + a unter jedem Takt, umschaltbar (#15)
- [ ] 3. Note antippen → Erklärung und Einzelton/Rhythmus des Takts anspielen (#16)
**Fertig, wenn:** K5 erfüllt; Tests grün

## Phase 5: Auslesen in der App (Artefakt) · Meilenstein 5
**Ziel:** Screenshot ohne Umweg über den Chat auslesen.
**Betrifft:** `rhythmus.html` (nur aktiv in claude.ai), Recherche zur Artefakt-KI-Schnittstelle
**Tests (zuerst rot):** Ergebnis der App-Auslesung besteht dieselbe Formatprüfung wie Weg Chat (K9)
**Aufgaben:**
- [ ] 1. Auslesung per Claude im Artefakt, gleiche Prompt-Vorlage wie Phase 1 (#17)
- [ ] 2. Ergebnis durch Taktprüfung, Unsicheres markieren (#18)
**Fertig, wenn:** K9 erfüllt; ohne claude.ai bleibt die Seite voll nutzbar

## Abdeckung
| PRD-Kriterium | Phase |
|---|---|
| K1 | 2 |
| K2, K3, K4 | 1 |
| K5 | 4 |
| K6, K7, K10 | 3 |
| K8 | 2 |
| K9 | 5 |

## Änderungen
