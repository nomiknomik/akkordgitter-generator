# PRD: Rhythmus-Trainer – Schläge und Notenwerte im eigenen Notenblatt
Datum: 2026-12-06 · Status: Abgestimmt · Ticket/Meilenstein: – · Bezug: `index.html` (Akkordgitter), `docs/pdf-extraktion.md`

## Ziel
Alex kann Notenwerte und Rhythmus kaum lesen. Der Rhythmus-Trainer zeigt ihm in einem selbst
mitgebrachten Notenblatt mit Tab (Screenshot), **wo die Schläge 1-2-3-4 liegen**, **wie lang jede Note
ist** und **wie es klingt**. Er ist eine Lern-App, kein reiner Abspieler.

## Nutzer-Szenarien
| Wer | Aktion | Ergebnis |
|---|---|---|
| Alex (Gitarrist, liest kaum Noten) | lädt 1–n Screenshots eines Stücks (z. B. „Just the two of us“, 3 Systeme) | ein zusammenhängendes Blatt, Takte fortlaufend nummeriert |
| Alex | lässt das Blatt auslesen (im Chat mit Claude oder in der App als claude.ai-Artefakt) | jede Note bzw. jeder Akkord mit Notenwert, Saite/Bund; Taktart und Tempo |
| Alex | Minimalvariante: „Schläge zeigen“ | über jedem Takt stehen die Zählzeiten 1 2 3 4 (bei 3/4: 1 2 3; bei 6/8 siehe ❓) genau über der Note, die auf dem Schlag liegt |
| Alex | tippt auf eine Note | Erklärung: „punktierte Achtel = ¾ Schlag, gezählt *1 e +*“, Zählsilben unter dem Takt |
| Alex | Idealvariante: „Abspielen“ | Gitarrenklang spielt die Töne, eine Marke läuft im Bild mit, Metronom klickt |
| Alex | Tempo 60 %, Takt 2–3 in Schleife | übt langsam, bis es sitzt |
| Alex | sieht einen falsch erkannten Notenwert | korrigiert ihn; Schlagmarken und Wiedergabe passen sich an |

## Umfang (in dieser Iteration)
- Eigene Seite im Repo `akkordgitter-generator` (neben dem Akkordgitter), offline lauffähig, auch als claude.ai-Artefakt.
- Mehrere Screenshots in Reihenfolge zu einem Blatt zusammenstellen.
- Auslesen des Blatts in ein Datenformat (Takte, Taktart, Tempo, Noten mit Wert, Saite/Bund, Pausen, Bindebögen, gedämpfte Anschläge „X“, Flageoletts):
  a) **Weg Chat**: Claude liest den Screenshot im Chat aus, die App lädt das Ergebnis (wie `charts/*.json`);
  b) **Weg Artefakt**: dieselbe Auslesung direkt in der App, wenn sie in claude.ai läuft (Ergänzung).
- **Sicherheit der Erkennung**: Jeder Takt wird gegen die Taktart gerechnet; ein Takt, dessen Notenwerte nicht genau aufgehen, wird rot markiert und nicht stillschweigend abgespielt. Alex bestätigt bzw. korrigiert.
- Schlagmarken über dem Bild (Minimalvariante), Zählsilben (1 e + a), Erklärung je Notenwert (Lehrmodus).
- Wiedergabe: synthetischer Gitarrenklang, mitlaufende Marke, Tempo regelbar, Metronom, Takt-Schleife.
- Speichern/Laden eines ausgelesenen Stücks als Datei (kein `localStorage`).

## Nicht im Umfang
- Vollautomatische Notenerkennung ohne KI und ohne Bestätigung durch Alex.
- PDF-Import (später; Screenshots genügen).
- Melodie-/Notenschrift-Ausgabe, Bearbeiten der Noten über Notenwerte und Saite/Bund hinaus.
- Echte Gitarrensamples, Effekte, Gesang.
- Verbindung zum Akkordgitter (Akkordsymbole übernehmen) – evtl. später.

## Betroffene Apps, Zugänge, Altdaten
- Neue Seite im Repo; `index.html` (Akkordgitter) bleibt unverändert.
- Keine Zugänge, keine Personendaten. Ausgelesene Stücke liegen nur als Datei beim Nutzer bzw. optional in `stuecke/`.
- ⚠️ Urheberrecht: Notenblätter Dritter nicht ins öffentliche Repo legen – nur eigene Beispiele bzw. Ausschnitte für Tests.

## Rahmenbedingungen
- Einzeldatei, kein Build, kein Framework, kein `localStorage` (Artefakt-Regel, CLAUDE.md).
- Läuft auf GitHub Pages ohne KI; KI-Auslesung in der App nur im claude.ai-Artefakt.
- Handy (390 × 844) zum Ansehen/Abspielen; Laden der Screenshots vor allem am PC.
- Deutsch in Oberfläche und Erklärungen.

**Zahlenbeispiel (Taktprüfung, 4/4 = 4 Schläge):**
punktierte Achtel (0,75) + Sechzehntel (0,25) + Viertel (1) + 2 Achtel (0,5+0,5) + Viertel (1) = **4** → Takt gültig.
Schläge liegen dann auf: Note 1 (Schlag 1), Note 3 (Schlag 2), Note 4 (Schlag 3), Note 6 (Schlag 4);
Note 2 liegt auf „a“ von 1, Note 5 auf „+“ von 3.
Fehlt die Punktierung (0,5 statt 0,75) → Summe 3,75 → Takt rot.

## Abnahmekriterien
- [ ] K1 Drei Screenshots laden → ein Blatt mit fortlaufender Taktnummer, Reihenfolge änderbar.
- [ ] K2 Beispiel „Just the two of us“ Takt 2–9 ausgelesen → jede Zählzeit 1–4 steht über der richtigen Note/Pause (Sichtprüfung gegen die Vorlage).
- [ ] K3 Ein absichtlich falscher Notenwert → Takt rot mit Angabe „3,75 von 4 Schlägen“; nach Korrektur grün.
- [ ] K4 Taktart 3/4 → Marken 1 2 3; Taktwechsel innerhalb des Stücks wird übernommen.
- [ ] K5 Tipp auf eine Note → Name des Notenwerts, Dauer in Schlägen, Zählsilben.
- [ ] K6 „Abspielen“ → Gitarrenklang in richtiger Tonhöhe (Kapodaster berücksichtigt), Marke läuft taktgenau mit, Metronom auf jedem Schlag abschaltbar.
- [ ] K7 Tempo 50–120 % und Schleife über gewählte Takte funktionieren.
- [ ] K8 Stück als Datei speichern und wieder laden → identischer Zustand.
- [ ] K10 Takt mit Achteltriole → Prüfung rechnet 3 × ⅓ = 1 Schlag; Wiedergabe spielt sie gleichmäßig; Swing-Achtel umschaltbar (gerade ↔ 2:1).
- [ ] K9 Als claude.ai-Artefakt: Screenshot → Auslesung in der App → gleiche Datenform wie Weg Chat.

## Entscheidungen (2026-12-06, Alex)
- 6/8 und zusammengesetzte Taktarten: Zählweise **umschaltbar** (1-2-3-4-5-6 ↔ 1 und 2).
- Kapodaster: Wiedergabe in **klingender Höhe**.
- Gedämpfte Anschläge „X“: als **perkussiver Klick** hörbar.
- **Triolen und Swing** gehören in diese Iteration (K10).

## Offene Fragen
- keine
