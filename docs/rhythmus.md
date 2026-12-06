# Rhythmus-Trainer (`rhythmus.html`)

Zeigt in einem Notenblatt-Screenshot (Notenzeile + Tab) die Zählzeiten 1-2-3-4 genau über den Noten und
prüft jeden Takt rechnerisch. Vorhaben: [`docs/prd/2026-12-06-rhythmus-trainer.md`](prd/2026-12-06-rhythmus-trainer.md),
Plan und Recherche daneben; Ausbau in [`2026-12-06-rhythmus-trainer-2.md`](prd/2026-12-06-rhythmus-trainer-2.md). Stand: **v1.25**.

## Bedienung
Als claude.ai-Artefakt (mit Auslesen): https://claude.ai/artifact/4uzUM3hnkV5Cr9Qp7DzeVT

1. **Bilder hinzufügen** – ein oder mehrere Screenshots (auch Strg+V). In der Liste „Bilder“ mit ↑ ↓ in die
   richtige Reihenfolge bringen, ✕ entfernt ein Bild samt seinen Takten.
2. **Mit Claude auslesen** – nur sichtbar, wenn die Seite als claude.ai-Artefakt läuft; je Bild ein Aufruf.
   Sonst: **Prompt für den Chat kopieren**, mit dem Screenshot an Claude schicken, Antwort als `.json`
   speichern und über **Stück laden** öffnen.
3. Jeder Takt erscheint rechts mit ✓ oder ✗ (fortlaufend über alle Bilder). Rot heißt: die Notenwerte
   ergeben nicht die Taktart („3,75 von 4 Schlägen“) – dort ist die Auslesung falsch, nicht dein Ohr.
4. **Bearbeiten**: ▾ unter einem Anschlag oder einen Takt in der Liste antippen. Notenwert über die Knöpfe
   (1 ½ ¼ ⅛ 16 32, · = Punkt weiterschalten, 3 = Triole) oder als Text (`8+16`), Pause/Haltebogen,
   ← → oder ▾ ziehen zum Verschieben, Anschlag einfügen/löschen. Pfeiltasten: voriger/nächster Anschlag,
   mit Umschalt: verschieben.
5. **Stück speichern** legt eine Datei `*.rhythmus.json` an – Auslesung, Korrekturen und Bilder zusammen.
   **Stück laden** stellt alles wieder her (auch auf GitHub Pages ohne Claude).
   **Übung aus dem Repo …** (nur auf GitHub Pages bzw. über http) öffnet eine Übung aus `stuecke/` ohne Datei –
   wie „Chart aus dem Repo laden“ im Akkordgitter.
6. Bei 6/8 (9/8, 12/8) wählt **Zählweise** zwischen 1-2-3-4-5-6 und „1 und 2“.
7. **Abspielen** (oder Leertaste) spielt das Stück mit Gitarrenklang; ein roter Strich und die rote Marke laufen
   im Bild mit. Ton = Saite/Bund + Capo (klingende Tonhöhe), „X“ = gedämpfter Klick, `<12>` = Flageolett.
   ♩-Zahl kommt aus der Auslesung (sonst 80), **Tempo** 50–120 % davon. **Metronom** klickt die Zählzeiten
   (Eins betont), **Swing** spielt die zweite Achtel auf ⅔ des Schlags, **Schleife** wiederholt Takt von…bis.
   Ein roter (nicht aufgehender) Takt wird nicht gespielt – erst korrigieren. **Transponieren** (±12 Halbtöne)
   ändert nur den Klang, das Notenbild bleibt; daneben steht der gleichwertige Kapodaster („klingt wie Capo 3“).
8. **Lernen** (#14–#16): eine Note im Blatt antippen → rechts unter „Notenwert“ Name, Dauer in Schlägen
   („punktierte Achtel · ¾ Schlag · gezählt 1 e +“), kleines Notenbild und Erklärung; **Ton anspielen** /
   **Takt anspielen** (einmal, mit Metronom). Nochmals antippen hebt die Wahl auf. **Zählsilben** schreibt
   1 e + a (Triolen: trip let, 6/8 gruppiert: 1 + a) unter jeden Anschlag; Pausen in Klammern.
   „Notenwerte erklärt“ zeigt alle Werte mit Bild, Dauer und Zählweise.
9. **Üben** (v1.20): **Vorzähler** zählt einen Takt ein. **Übe-Tempo** (mit Schleife): nach jedem Durchlauf +5 %
   bis zum Zielwert („Durchlauf 3 · 70 %“ läuft mit).
10. **Selbst prüfen** (v1.21, Karte rechts): **🥁 Mitklopfen** – nach einem Takt Vorzähler den Rhythmus mit
   Leertaste, J/F oder dem Tippfeld klopfen; die Gitarre schweigt, das Metronom läuft. **🎤 Mitspielen** – dasselbe
   über das Mikrofon (Kopfhörer, sonst hört das Mikrofon das Metronom). Danach steht unter jedem Anschlag die
   Abweichung in ms: grün = gut (≤ 1/32-Note), gelb = knapp (≤ 1/16), rot = daneben, grau = fehlt. Die Grenzen
   hängen vom Tempo ab (♩ = 120: 63 / 125 ms). Dazu Trefferquote, Hang zu früh/spät, zusätzliche Anschläge.
   **Ausgleich** (ms) gleicht eine feste Verzögerung von Tastatur, Bildschirm oder Mikrofon aus. Esc bricht ab.
   **⏱ messen** (v1.25): 12 Klicks mittippen, die App übernimmt den Median der Abweichung als Ausgleich.
   **Fortschritt** (v1.25): jeder Durchlauf wird im Stück gespeichert – Balken der letzten 10, Bestwert, Liste.
11. **Takt neu auslesen** (v1.22, nur im Artefakt): bei roten/orangen Takten „↻ neu auslesen“ – nur der
   Ausschnitt des Takts geht mit der bisherigen Lesart an Claude; nur dieser Takt wird ersetzt.
12. **Handy** (v1.23): − / % / + über dem Blatt, Strg+Mausrad oder zwei Finger zoomen (50–300 %). Die
   Erklärung einer Note erscheint unten als Feld (▾ einklappen, ✕ schließen). „⚙ mehr“ öffnet die Abspiel-Einstellungen.
13. **Spieltechniken** (v1.24): Hammer-on (H) und Pull-off (P) klingen ohne neuen Anschlag leiser und weicher,
   Slide (S) gleitet vom vorigen Ton derselben Saite, Palm-Mute (PM) ist kurz und dumpf. Kürzel stehen lila über
   dem Tab; im Bearbeiten-Feld unter „Technik“ änderbar, im Lehrfeld erklärt.

Marken: ● gefüllt = Schlag fällt auf einen Anschlag · ◌ gestrichelt = Schlag liegt in einem gehaltenen Ton ·
○ grau = Schlag fällt auf eine Pause.

## Datenformat `rhythmus/1`
```json
{"format":"rhythmus/1","title":"Übung 1","tempo":80,"capo":0,"countMode":"einzeln",
 "systems":[{"img":0,"y0":233,"y1":867}],
 "bars":[{"n":1,"sys":0,"x0":50,"x1":317,"time":[4,4],"pickup":false,
   "notes":[{"d":"8.","x":85,"rest":false,"tie":false,"unsure":"",
             "strings":[{"s":2,"f":1,"k":"n"},{"s":5,"f":3,"k":"n"}]}]}]}
```
| Feld | Bedeutung |
|---|---|
| Koordinaten | ganze Zahlen 0–1000, bezogen auf Bildbreite (`x`) bzw. -höhe (`y`) – unabhängig von der Auflösung |
| `systems[]` | ein Notensystem: Bild-Index, `y0` Oberkante, `y1` Unterkante der Tab |
| `bars[].time` | Taktart; gilt weiter, bis sie wechselt |
| `notes[]` | ein **Anschlagszeitpunkt** (Akkord = ein Eintrag), auch Pausen |
| `d` | Abstand bis zum nächsten Anschlag als Notenwert: `1 2 4 8 16 32`, `.` je Punkt, `t` = Triole, Summen mit `+` (`8+16`) |
| `strings[]` | `s` Saite 1–6 (1 = hohe e), `f` Bund, `k` `n` normal · `x` gedämpft · `h` Flageolett |
| `unsure` | Grund, wenn die Auslesung unsicher ist – erscheint in der Taktliste |
| `verlauf` | Prüfdurchläufe `{zeit, mode, von, bis, bpm, treffer, mittel, streuung}` (v1.25, optional) |
| `tech` | Spieltechnik an der Zielnote: `h` Hammer-on · `p` Pull-off · `s` Slide · `m` Palm-Mute (v1.24, optional) |
| `aligned` | nur in gespeicherten Stücken: Positionen sind fertig (nicht erneut ausrichten) |
| `images[]` | nur in gespeicherten Stücken: `{name, data}` mit dem Bild als data-URL; `systems[].img` zeigt darauf |

Intern rechnet die App in **Ticks, 48 je Viertel** (Sechzehntel 12, Achteltriole 16, punktierte Achtel 36),
damit Triolen ganzzahlig bleiben und die Taktsumme exakt geprüft werden kann (Recherche §3).

## Auslese-Prompt
Steht **einmal** in `rhythmus.html` (`AUSLESE_PROMPT`) und wird für App und Chat benutzt; der Knopf
„Prompt für den Chat kopieren“ liefert ihn. Wichtigste Regeln: Notenwert aus der Notenzeile (Balken zählen,
Stummel gelten nur für ihre Note), Saite/Bund aus dem Tab, Taktsumme selbst prüfen, Zweifel als `unsure`.
Gegengeprüft an „Just the two of us“ (Arr. Kenneth Tan), Takt 2: `16 8 16 | 8 8 | 8 8 | 16 8.` = 4 Schläge.

## Testen
```bash
node tests/rhythmus_logik.test.mjs     # Rechenlogik (Abschnitt LOGIK-ANFANG…LOGIK-ENDE)
node tests/rhythmus_ui.test.mjs        # Oberfläche mit Playwright (PRD 1)
node tests/rhythmus_ui2.test.mjs       # Üben, Prüfen, Neu auslesen, Handy, Techniken (PRD 2, R1–R7)
python3 tools/heroui_subset.py         # HeroUI-CSS neu kürzen und einbetten (nach Versionswechsel oder neuem Baustein)
python3 tools/rhythmus_testblatt.py    # erzeugt stuecke/uebung-1.svg/.json neu
```
`stuecke/` enthält nur **selbst gesetzte** Übungen. Fremde Notenblätter gehören nicht ins öffentliche Repo.
Neue Übung ins Menü: Datei nach `stuecke/` legen und in `stuecke/index.json` eintragen –
`{"datei": "x.json", "titel": "…", "bild": "x.svg"}`. `bild` nur, wenn die JSON-Datei keine Bilder eingebettet hat
(mit „Stück speichern“ erzeugte Dateien haben sie schon).

## Grenzen
- Klang ist synthetisch (Karplus-Strong) und nur am echten Gerät zu beurteilen; Bindebögen klingen als gehaltener Ton, Hammer-on/Slide nicht eigens.
- Korrigieren geht auf dem Handy, ist aber am PC bequemer (Ziehen der ▾ braucht Platz).
- **Mitspielen** geht nur außerhalb von claude.ai (GitHub Pages, lokal): der Artefakt-Rahmen sperrt das Mikrofon, der Knopf ist dort deaktiviert.
- Mitspielen erkennt nur **Zeitpunkte**, keine Tonhöhen; Strums mit lang gezogenem Abschlag können als zwei Anschläge zählen.
  Klang, Mikrofon und Tippverzögerung lassen sich nur am echten Gerät beurteilen.
- Claudes Positionsangaben sind nur Schätzungen. Die App bestimmt das **Taktraster aus dem Bild**: Tab-Systeme,
  Taktstriche, Ziffernspalten (`findStructure`). Stimmt die Zahl der Taktfelder mit der Zahl der ausgelesenen
  Takte überein, ordnet sie der Reihe nach zu – System und Taktstriche kommen dann aus dem Bild, nicht aus der
  Schätzung (`alignPiece`). Sonst erscheint „im Bild n Takte, ausgelesen m“. Funktioniert bei sauberen Screenshots
  aus Notensatzprogrammen; bei Fotos oder schiefen Scans bleiben die Schätzungen stehen.
- **Bildabgleich** (#18, K11): je Takt werden die Ziffernspalten im Bild mit den ausgelesenen Anschlägen verglichen –
  live, also auch nach Korrekturen. **Orange** = dort mit dem Notenblatt vergleichen: gestrichelter Kasten um eine
  Ziffer ohne Anschlag oder um einen Anschlag ohne Ziffer, dazu „Takt 5: 8 Anschläge im Bild, 7 ausgelesen“.
  Auch Stellen, an denen Claude selbst unsicher war, werden orange; **✓ geprüft** im Bearbeiten-Feld nimmt den
  Vermerk weg. Was Claude als Notenwert liest, kann die App nur über die Taktsumme (rot) prüfen.
- **Auslesung kopieren** gibt Claudes Rohfassung als JSON aus – zum Speichern oder zur Fehlersuche.
- Claude bekommt das Bild auf ca. 1,2 Megapixel verkleinert; sehr dichte Seiten besser zeilenweise ausschneiden.

## Optik: HeroUI ohne React
`rhythmus.html` nutzt die Bausteine von **HeroUI v3** (`@heroui/styles`, Apache-2.0) als reines CSS: Klassen wie
`button button--primary`, `card`, `chip`, `switch`, `input` funktionieren ohne React. `tools/heroui_subset.py` lädt
das vorkompilierte `heroui.min.css` (456 KB) per `npm pack`, behält nur Theme-Variablen und die benutzten Bausteine
(Liste `KOMPONENTEN`, ~68 KB) und schreibt sie zwischen `/* HEROUI-ANFANG */` und `/* HEROUI-ENDE */`.
Nicht von Hand bearbeiten. Fallen:
- Eigenes CSS ohne `@layer` schlägt **jede** HeroUI-Regel (Ebenen-Vorrang vor Spezifität). Resets daher in `@layer base`.
- HeroUI erwartet Tailwinds Preflight (`border:0 solid`); ein kleiner Ausschnitt steht in `@layer base`.
- Zustände kommen bei HeroUI von React Aria (`data-selected`); der Switch nutzt hier ein echtes Checkbox-Feld und
  `:has(>input:checked)`.
- `.card` setzt `display:flex` und hebt damit `[hidden]` auf → `[hidden]{display:none!important}`.
