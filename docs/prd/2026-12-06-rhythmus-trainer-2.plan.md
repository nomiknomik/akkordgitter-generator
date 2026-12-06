# Plan: Rhythmus-Trainer 2
**PRD:** `docs/prd/2026-12-06-rhythmus-trainer-2.md` · **Datum:** 2026-12-06 · **Status:** Abgeschlossen (v1.24)

| Phase | Version | Inhalt | Kriterium | Tests | Stand |
|---|---|---|---|---|---|
| 0 | v1.19 | HeroUI-Optik (`tools/heroui_subset.py`, eingebettetes CSS, Markup auf HeroUI-Klassen) | R8 | alle UI-Tests, Screenshots PC/Handy | ✅ |
| 1 | v1.20 | Vorzähler, Übe-Tempo | R1, R2 | Zeitplan im Log | ✅ |
| 2 + 4 | v1.21 | Mitklopfen-Test und Mikrofon (gleiche Bewertung) | R3, R4 | `scoreTaps`, `detectOnsets` an synthetischem Puffer, Chromium-Testmikrofon | ✅ |
| 3 | v1.22 | Takt neu auslesen | R5 | Attrappe `sample.json`, Ausschnittgröße | ✅ |
| 5 | v1.23 | Handy: Zoom, Lehrfeld | R6 | Playwright 390 × 844, Zwei-Finger-Zoom simuliert | ✅ |
| 6 | v1.24 | Spieltechniken | R7 | Zeitplan/Log, Speichern/Laden | ✅ |

Je Phase: Tests zuerst, CHANGELOG, Doku `docs/rhythmus.md`, Commit + Push. Der Hook prüft nach jeder Änderung an
`rhythmus.html` Syntax und Logiktests.

## Änderungen
- v1.21: Phase 4 (Mikrofon) mit Phase 2 zusammengelegt – gleiche Bewertung, gleiche Karte. Folgende Versionen rücken auf: Phase 3 → v1.22, Phase 5 → v1.23, Phase 6 → v1.24.
- v1.20: Übe-Tempo rechnet je Durchlauf mit eigener Startzeit (`player.passes`) statt Versatz – sonst springt die Zeitachse beim Tempowechsel.
