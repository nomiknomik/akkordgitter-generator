# Plan: Rhythmus-Trainer
**PRD:** `docs/prd/2026-12-06-rhythmus-trainer.md` · **Datum:** 2026-12-06 · **Status:** Entwurf

## Phase 1: Schläge aufs Bild (minimaler Durchstich)
**Ziel:** ein Screenshot + ausgelesene Daten → Zählzeiten 1-2-3-4 stehen über den richtigen Noten.
**Betrifft:** neue Seite `rhythmus.html` · Datenformat `stuecke/*.json` · Doku `docs/rhythmus.md`
**Tests (zuerst rot):**
- Playwright: Beispielstück (eigener Ausschnitt) laden → Marken je Takt = Zähler der Taktart, Position über Note mit Startzeit = Schlag – PRD K2, K4
- Node: Taktsummen-Rechnung mit Zahlenbeispiel aus dem PRD (4 → gültig, 3,75 → ungültig) – PRD K3
**Aufgaben:**
- [ ] 1. Datenformat festlegen und in `docs/rhythmus.md` beschreiben (Takte, Taktart, Tempo, Capo, Noten mit Wert/Saite/Bund/x-Position)
- [ ] 2. Auslese-Anleitung für Claude im Chat (Prompt-Vorlage) in `docs/rhythmus.md`, Beispiel „Just the two of us“ Takt 2 gegenprüfen
- [ ] 3. `rhythmus.html`: Bild + JSON laden, Zählzeiten über die Noten zeichnen
- [ ] 4. Taktprüfung: ungültige Takte rot mit „x von y Schlägen“
**Fertig, wenn:**
- [ ] K2, K3, K4 an Beispielstück erfüllt; Tests grün; Version in `archiv/CHANGELOG.md`

## Phase 2: Mehrere Screenshots + Korrigieren
**Ziel:** ganzes Stück aus mehreren Bildern, Fehler der Auslesung selbst beheben.
**Betrifft:** `rhythmus.html`
**Tests (zuerst rot):** Playwright: 3 Bilder laden, Reihenfolge tauschen → Taktnummern fortlaufend (K1); Notenwert ändern → Takt grün (K3); Speichern/Laden identisch (K8)
**Aufgaben:**
- [ ] 1. Layout-Vorschlag (PC + Handy) vorlegen
- [ ] 2. Mehrere Bilder laden, sortieren, Takte fortlaufend nummerieren
- [ ] 3. Notenwert und x-Position einer Note korrigieren (Auswahl + Ziehen)
- [ ] 4. Stück als Datei speichern/laden
**Fertig, wenn:** K1, K8 erfüllt; Tests grün

## Phase 3: Wiedergabe
**Ziel:** hören, wie der Rhythmus klingt, und mitlesen.
**Betrifft:** `rhythmus.html` (Web Audio, Muster aus `index.html` Abschnitt 8)
**Tests (zuerst rot):** Playwright: Zeitplan der Töne = Notenwerte × Tempo; Tonhöhe aus Saite/Bund + Capo; Schleife springt zurück (K6, K7)
**Aufgaben:**
- [ ] 1. Gezupfter Gitarrenklang, Tonhöhe aus Saite/Bund/Capo, „X“ als Klick
- [ ] 2. Zeitplan aus Notenwerten, Metronom abschaltbar
- [ ] 3. Mitlaufende Marke im Bild
- [ ] 4. Tempo 50–120 %, Takt-Schleife
**Fertig, wenn:** K6, K7 erfüllt (Klang selbst nur am echten Gerät prüfbar); Tests grün

## Phase 4: Lehrmodus
**Ziel:** Notenwerte verstehen lernen.
**Betrifft:** `rhythmus.html`
**Tests (zuerst rot):** Playwright: Tipp auf punktierte Achtel → „¾ Schlag“, Zählsilben „1 e +“ (K5)
**Aufgaben:**
- [ ] 1. Erklärung je Notenwert/Pause/Bindebogen/Punktierung (Text + kleines Bild)
- [ ] 2. Zählsilben 1 e + a unter jedem Takt, umschaltbar
- [ ] 3. Note antippen → Erklärung und Einzelton/Rhythmus des Takts anspielen
**Fertig, wenn:** K5 erfüllt; Tests grün

## Phase 5: Auslesen in der App (Artefakt)
**Ziel:** Screenshot ohne Umweg über den Chat auslesen.
**Betrifft:** `rhythmus.html` (nur aktiv in claude.ai), Recherche zur Artefakt-KI-Schnittstelle
**Tests (zuerst rot):** Ergebnis der App-Auslesung besteht dieselbe Formatprüfung wie Weg Chat (K9)
**Aufgaben:**
- [ ] 1. Auslesung per Claude im Artefakt, gleiche Prompt-Vorlage wie Phase 1
- [ ] 2. Ergebnis durch Taktprüfung, Unsicheres markieren
**Fertig, wenn:** K9 erfüllt; ohne claude.ai bleibt die Seite voll nutzbar

## Abdeckung
| PRD-Kriterium | Phase |
|---|---|
| K1 | 2 |
| K2, K3, K4 | 1 |
| K5 | 4 |
| K6, K7 | 3 |
| K8 | 2 |
| K9 | 5 |

## Änderungen
