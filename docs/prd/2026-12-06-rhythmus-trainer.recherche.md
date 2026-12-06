# Recherche: Rhythmus-Trainer – Erkennung, Bildprüfung, Datenformat, Klang, Betrieb
**Plan:** `docs/prd/2026-12-06-rhythmus-trainer.plan.md` · **Datum:** 2026-12-06 · **Status:** Abgestimmt

## Ergebnis auf einen Blick
| Frage | Entscheidung | Phase |
|---|---|---|
| §1 Wer liest Noten + Tab aus? | Claude (Bild-Eingabe), in der App über Artefakt-Fähigkeit `sample`, sonst im Chat | 1 |
| §2 Wie wird die Auslesung abgesichert? | eigene Bildanalyse im Canvas (Taktstriche, Ziffernspalten) + Taktsumme | 2 |
| §3 Datenformat | JSON, Dauern in Ticks (48 je Viertel) | 1 |
| §4 Gitarrenklang | eigener Karplus-Strong, vorab in AudioBuffer gerechnet, ohne Bibliothek | 4 |
| §5 Betrieb | eine Datei `rhythmus.html`: Artefakt (mit KI) und GitHub Pages (ohne KI) | 1, 3 |

## §1 Auslesung von Noten und Tab
**Rahmen/Grenzen:** Fertige Programme zur Notenerkennung lesen Notenschrift, kein Tab. Audiveris erzeugt MusicXML aus einem Bild, braucht aber Java und Vorverarbeitung ([Audiveris-Bewertung, arXiv 2312.12908](https://arxiv.org/pdf/2312.12908)). homr liest nur Tonhöhe und Rhythmus aus Notenschrift und läuft in Python ([homr README](https://github.com/liebharc/homr)). Ein freies Projekt, das Tab direkt aus dem Bild liest, nennt seine eigene Trefferquote „poor“ ([tylerhuntley/tab](https://github.com/tylerhuntley/tab)). Eine vergleichende Messung für Tab-Erkennung habe ich nicht gefunden. ⚠️ unsicher: Es gibt keine belastbare Zahl dazu, wie genau Claude Tab liest. Deshalb gibt es die Absicherung in §2.
**Wege:**
- A: Claude liest das Bild. Notenwerte, Tab, X-Anschläge und Bindebögen werden in einem Schritt erfasst und das Ergebnis ist direkt als JSON nutzbar. Nachteil: Fehler sind möglich.
- B: Audiveris/homr. Fällt aus, weil sie kein Tab lesen, nicht im Browser laufen und einen Server bräuchten.
- C: Alles von Hand eingeben. Das scheidet aus, weil Alex Notenwerte gerade nicht lesen kann.

**Entscheidung:** Weg A (Nutzer). Im Artefakt läuft die Auslesung über `claude.use("sample")`, deklariert als `{sample:{images:true}}`; das Bild geht als `images:[Blob]` mit, die Antwort kommt über `sample.json`. Quelle: claude.ai-Laufzeitvertrag 0.2.103, abgerufen über `describe_capabilities`.
**Für die Umsetzung:**
- Eine Prompt-Vorlage für App und Chat, abgelegt in `docs/rhythmus.md`. Sie fordert ein festes JSON-Schema an.
- Für Notenwert und Rhythmus zählt die Notenzeile, für Saite und Bund das Tab.
- Je Takt verlangt die Vorlage `beats_sum` und eine Unsicherheitsangabe je Note.
- Gelesen wird mit `modelTier:"complex"`.
- Bei `not_granted` wird der Knopf ausgeblendet. Bei `rate_limited` wird nicht automatisch wiederholt.
- Ein langes Blatt wird in einzelne Systeme (Zeilen) zerlegt und nacheinander geschickt, weil große Bilder Details verlieren.

## §2 Unabhängige Bildprüfung
**Rahmen:** Screenshots aus Notensatzprogrammen sind sauber: schwarze Linien auf Weiß, waagerechte Notenlinien.
**Wege:**
- A: Eigene Pixelanalyse mit `getImageData`. Leicht und ohne Abhängigkeiten.
- B: OpenCV.js. Mehrere MB groß und eine Fremdbibliothek, das ist unverhältnismäßig.

**Entscheidung:** Weg A (Claude). So funktioniert die Erkennung:
1. Zeilenprofil dunkler Pixel bilden. Sechs gleich weit auseinanderliegende Linien ergeben ein Tab-System.
2. Taktstriche sind Spalten, die über die ganze Höhe des Tab-Systems dunkel sind.
3. Die Linienpixel werden abgezogen. Zusammenhängende dunkle Flecken zwischen den Linien sind Ziffern oder X. Liegen sie in derselben x-Spalte (±4 px), zählen sie als ein Anschlag.
4. Abgleich: Pro Takt wird die Zahl der Anschlagspalten mit der Zahl der Anschläge in der Auslesung verglichen. Bei Abweichung wird der Takt markiert (K11). Aus den x-Positionen werden die Schlagmarken platziert.

**Stolperstellen:**
- Zweistellige Bünde wie „12“ und die Flageolett-Klammern „<12>“ bilden einen breiteren Fleck. Benachbarte Flecken werden deshalb zusammengeführt.
- Bindebögen und Rutschzeichen „/“ liegen im Tab. Breite, flache Flecken werden ignoriert.

**Tests:** Ein eigener, selbst gesetzter Test-Screenshot mit bekannten Sollwerten. Er kommt nicht aus fremden Noten (Urheberrecht).

## §3 Datenformat
**Entscheidung (Claude):** Ein JSON pro Stück mit `title`, `tempo`, `capo`, `tuning`, `countMode` (`"einzeln"`/`"gruppiert"` für 6/8) und `systems[]` (Bild-Index, y-Bereich). Dazu `bars[]` mit `time:[4,4]` und `notes[]`.
Jede Note hat `ticks`. 48 Ticks sind eine Viertel: eine Sechzehntel sind 12 Ticks, eine Achteltriole 16, eine punktierte Achtel 36. So sind Triolen ganzzahlig, und die Taktsumme ist exakt `Zähler × 192/Nenner`.
Weitere Felder je Note: `rest`, `tieFromPrev`, `strings:[{s,f,kind:"normal"|"x"|"harm"}]`, `x`, `unsure`.

## §4 Gitarrenklang
**Rahmen:** Karplus-Strong erzeugt einen gezupften Saitenklang aus einer gefilterten Verzögerungsschleife ([Wikipedia](https://en.wikipedia.org/wiki/Karplus%E2%80%93Strong_string_synthesis)).
**Wege:**
- A: Jeden Ton beim Laden einmal in einen `AudioBuffer` rechnen und per `AudioBufferSourceNode` zeitgenau starten. Das ist einfach und passt zum bestehenden 25-ms/200-ms-Scheduler in `index.html` Abschnitt 8.
- B: AudioWorklet, wie im [karplus-stress-tester](https://github.com/jackschaedler/karplus-stress-tester). Das ist mehr Aufwand ohne Nutzen bei wenigen Tönen.
- C: Tone.js `PluckSynth` ([Doku](https://tonejs.github.io/docs/15.0.4/classes/PluckSynth.html)). Fällt aus, weil es eine Fremdbibliothek ist.

**Entscheidung:** Weg A (Claude). „X“ wird ein kurzer Rauschimpuls, ein Flageolett ein Sinus mit schnellem Abklingen. Swing setzt die zweite Achtel auf 2/3 des Schlags.

## §5 Betrieb: Artefakt und GitHub Pages
**Entscheidung (Claude):**
- Es gibt eine Datei `rhythmus.html`. `claude.use("sample")` wird abgefragt: Ist die Antwort `null` (auf GitHub Pages oder lokal), wird der Knopf „Auslesen“ ausgeblendet. Ein JSON, das im Chat ausgelesen wurde, lässt sich trotzdem laden.
- Kein `localStorage`. Speichern läuft über den Download einer Datei. ⚠️ unsicher, ob ein einfacher Download im Artefakt-Rahmen zugelassen ist. Sonst kommt die Fähigkeit `downloads` dazu; das wird in Phase 3 geprüft.
- Bilder werden per `<input type=file>` und Einfügen aus der Zwischenablage geladen.
- Werte aus Claudes Antwort werden nur per `textContent` gesetzt, nie als HTML.

## Verworfen / später
- alphaTab mit Import von Guitar Pro/MusicXML, Wiedergabe und Cursor ([alphatab.net](https://alphatab.net/docs/introduction)): Verworfen, weil Alex solche Dateien selten hat. Bei Bedarf über ein zweites PRD.
- Doppelte Auslesung durch Claude: Nicht geplant, weil sie doppelt so viele Tokens kostet. Kann später nachgerüstet werden, wenn die Bildprüfung zu viel durchlässt.
