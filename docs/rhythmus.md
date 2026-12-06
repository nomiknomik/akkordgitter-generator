# Rhythmus-Trainer (`rhythmus.html`)

Zeigt in einem Notenblatt-Screenshot (Notenzeile + Tab) die Zählzeiten 1-2-3-4 genau über den Noten und
prüft jeden Takt rechnerisch. Vorhaben: [`docs/prd/2026-12-06-rhythmus-trainer.md`](prd/2026-12-06-rhythmus-trainer.md),
Plan und Recherche daneben. Stand: **Phase 3** (mehrere Screenshots, Korrigieren, Speichern).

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
node tests/rhythmus_ui.test.mjs        # Oberfläche mit Playwright
python3 tools/rhythmus_testblatt.py    # erzeugt stuecke/uebung-1.svg/.json neu
```
`stuecke/` enthält nur **selbst gesetzte** Übungen. Fremde Notenblätter gehören nicht ins öffentliche Repo.

## Grenzen
- Klang ist synthetisch (Karplus-Strong) und nur am echten Gerät zu beurteilen; Bindebögen klingen als gehaltener Ton, Hammer-on/Slide nicht eigens.
- Auf dem Handy ist das Blatt klein – Korrigieren besser am PC (Zoom ggf. später).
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
