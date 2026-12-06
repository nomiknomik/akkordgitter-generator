# PRD: Rhythmus-Trainer 2 – Üben, Mitklopfen, HeroUI-Optik
Datum: 2026-12-06 · Status: Umgesetzt (v1.19–v1.24) · Bezug: `rhythmus.html`, Vorgänger `2026-12-06-rhythmus-trainer.md` (v1.12–v1.18)

## Ziel
Aus dem Rhythmus-Trainer, der zeigt und vorspielt, wird ein Trainer, der **übt und prüft**: einzählen, langsam
steigern, mitklopfen bzw. mitspielen mit Rückmeldung in Millisekunden. Dazu eine robustere Erkennung (unsichere
Takte gezielt neu auslesen), Handy-Bedienung und hörbare Spieltechniken. Die Oberfläche bekommt die Optik von
**HeroUI v3** – ohne React und ohne Build.

## Nutzer-Szenarien
| Wer | Aktion | Ergebnis |
|---|---|---|
| Alex | „Vorzähler“ an, Abspielen | ein Takt Klicks, dann das Stück |
| Alex | Schleife Takt 2–3, „Übe-Tempo“ 60 % → 100 % | nach jedem Durchlauf +5 %, bis zum Ziel |
| Alex | „Mitklopfen“, Leertaste/Tippen im Takt | je Anschlag Abweichung in ms, grün/gelb/rot, am Ende Trefferquote |
| Alex | „Mikrofon“ statt Taste, spielt auf der Gitarre | Anschläge werden erkannt und genauso bewertet |
| Alex | ein Takt ist orange | „Takt neu auslesen“ schickt nur diesen Bildausschnitt an Claude |
| Alex (Handy) | Blatt mit zwei Fingern zoomen, Note antippen | Erklärung als einblendbares Feld unten |
| Alex | Stück mit Hammer-on/Slide/Palm-Mute | klingt entsprechend (gebunden, gleitend, gedämpft) |

## Umfang
- **HeroUI-Optik:** Design-Tokens und Bausteine aus `@heroui/styles` (Apache-2.0, vorkompiliertes CSS) werden per
  Werkzeug auf die genutzten Klassen gekürzt und in `rhythmus.html` eingebettet. Dunkles Thema. Kein React,
  keine Fremdressourcen zur Laufzeit.
- Vorzähler (1 Takt), Übe-Tempo (Start %, Ziel %, +5 % je Schleifendurchlauf).
- Mitklopfen-Test (Taste/Tippen) und Mikrofon-Test (Anschlagserkennung per Energiesprung), Bewertung je Anschlag.
- Einzeltakt neu auslesen (Ausschnitt an Claude, nur im Artefakt).
- Handy: Zoom (Knöpfe, Strg+Mausrad, zwei Finger), Lehrfeld als Bottom-Sheet.
- Spieltechniken: neues Notenfeld `tech` (`h` Hammer-on, `p` Pull-off, `s` Slide, `m` Palm-Mute), Auslese-Prompt,
  Bearbeiten-Feld, Klang.

## Nicht im Umfang
- React, Tailwind-Build, CDN zur Laufzeit. Akkordgitter (`index.html`) bleibt unverändert.
- Tonhöhenerkennung über das Mikrofon (nur Zeitpunkte).

## Rahmenbedingungen
Einzeldatei, kein `localStorage`, offline lauffähig, Deutsch, Handy 390 × 844. Lizenzhinweis für HeroUI im Quelltext.

## Abnahmekriterien
- [x] R1 Vorzähler: ein Takt Klicks vor dem ersten Ton; erster Ton genau einen Takt später.
- [x] R2 Übe-Tempo 60 → 100 %: Durchlauf n spielt mit min(60 + 5·(n−1), 100) %; Anzeige läuft mit.
- [x] R3 Mitklopfen: Abweichung je Anschlag in ms; Stufen grün ≤ 1/32, gelb ≤ 1/16, sonst rot (tempoabhängig); fehlende/zusätzliche Klopfer werden gezählt; Trefferquote.
- [x] R4 Mikrofon: synthetischer Puffer mit Anschlägen bei bekannten Zeiten → erkannte Zeiten ±15 ms. *(Erkennung am echten Gerät durch Alex offen)*
- [x] R5 Orangen Takt neu auslesen: nur Ausschnitt geht raus, Antwort ersetzt genau diesen Takt, Rest bleibt. *(mit Attrappe getestet; im Artefakt durch Alex offen)*
- [x] R6 Handy 390 × 844: Zoom 50–300 %, Marken bleiben auf den Noten; Lehrfeld als einblendbares Feld.
- [x] R7 Spieltechniken: `h`/`p` ohne neuen Zupf-Anschlag (leiser, gebunden), `s` gleitet in der Tonhöhe, `m` kurz und gedämpft; im Prompt, Bearbeiten-Feld, Speichern/Laden.
- [x] R8 HeroUI-Optik: alle bisherigen Tests grün, Layout PC und Handy per Screenshot geprüft, eingebettetes CSS < 120 KB (68 KB).

## Entscheidungen (2026-12-06, Alex)
- Alle sechs Roadmap-Ideen; HeroUI nur in `rhythmus.html`, als eingebettetes CSS ohne React.
- Toleranz Mitklopfen tempoabhängig (Notenwert-Stufen).
- Zwischentests automatisch über einen Claude-Code-Hook (`.claude/settings.json`).
