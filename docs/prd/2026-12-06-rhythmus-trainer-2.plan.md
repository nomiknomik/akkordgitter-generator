# Plan: Rhythmus-Trainer 2
**PRD:** `docs/prd/2026-12-06-rhythmus-trainer-2.md` · **Datum:** 2026-12-06 · **Status:** In Umsetzung

| Phase | Version | Inhalt | Kriterium | Tests |
|---|---|---|---|---|
| 0 | v1.19 | HeroUI-Optik (`tools/heroui_subset.py`, eingebettetes CSS, Markup auf HeroUI-Klassen) | R8 | alle UI-Tests, Screenshots PC/Handy |
| 1 | v1.20 | Vorzähler, Übe-Tempo | R1, R2 | Zeitplan im Log |
| 2 | v1.21 | Mitklopfen-Test | R3 | Logik `scoreTaps`, simulierte Tasten |
| 3 | v1.22 | Takt neu auslesen | R5 | Attrappe `sample.json`, Ausschnittgröße |
| 4 | v1.23 | Mikrofon | R4 | `detectOnsets` an synthetischem Puffer |
| 5 | v1.24 | Handy: Zoom, Lehrfeld | R6 | Playwright 390 × 844 |
| 6 | v1.25 | Spieltechniken | R7 | Zeitplan/Log, Speichern/Laden |

Je Phase: Tests zuerst, CHANGELOG, Doku `docs/rhythmus.md`, Commit + Push. Der Hook prüft nach jeder Änderung an
`rhythmus.html` Syntax und Logiktests.

## Änderungen
- v1.21: Phase 4 (Mikrofon) mit Phase 2 zusammengelegt – gleiche Bewertung, gleiche Karte. Folgende Versionen rücken auf: Phase 3 → v1.22, Phase 5 → v1.23, Phase 6 → v1.24.
- v1.20: Übe-Tempo rechnet je Durchlauf mit eigener Startzeit (`player.passes`) statt Versatz – sonst springt die Zeitachse beim Tempowechsel.
