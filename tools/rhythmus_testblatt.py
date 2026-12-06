#!/usr/bin/env python3
"""Erzeugt das selbst gesetzte Übungsblatt für den Rhythmus-Trainer:
stuecke/uebung-1.svg (Bild) und stuecke/uebung-1.json (Sollwerte, Format rhythmus/1).
Eigene Noten, kein fremdes Material – darf ins öffentliche Repo."""
import json, pathlib
W = 1400
GAP = 20                               # Linienabstand
TICKS = {'2': 96, '4': 48, '4.': 72, '8': 24, '8.': 36, '16': 12, '8t': 16}
# (Taktart, [(Wert, [(Saite, Bund, Art)])])  Saite 1 = hohe e
BARS = [
  ([4, 4], [('8.', [(2, 1, 'n'), (3, 0, 'n'), (5, 3, 'n')]), ('16', [(1, 0, 'n')]), ('4', [(2, 1, 'n'), (3, 0, 'n')]),
            ('8', [(6, 0, 'x')]), ('8', [(4, 2, 'n')]), ('4', [(2, 1, 'n'), (3, 0, 'n'), (5, 3, 'n')])]),
  ([4, 4], [('2', [(5, 3, 'n'), (2, 1, 'n')]), ('8t', [(3, 0, 'n')]), ('8t', [(2, 1, 'n')]), ('8t', [(1, 0, 'n')]),
            ('4', [(1, 12, 'h'), (2, 12, 'h')])]),
  ([3, 4], [('4', [(6, 3, 'n')]), ('4', [(3, 0, 'n'), (2, 0, 'n')]), ('4', [(3, 0, 'n'), (2, 0, 'n')])]),
  ([6, 8], [('8', [(5, 0, 'n')]), ('8', [(3, 2, 'n')]), ('8', [(2, 2, 'n')]), ('4.', [(1, 0, 'n'), (2, 2, 'n')])]),
]
# Zwei Systeme; Takt 5/6 sind notengleich mit Takt 1/2 (wie Takt 5/9 in echten Stücken) – Prüffall
# dafür, dass die App jeden Takt dem richtigen System zuordnet.
H = 560
SYSTEMS = [(90, [(60, 440), (440, 820), (820, 1080), (1080, 1360)], [0, 1, 2, 3]),
           (370, [(60, 600), (600, 1360)], [0, 1])]
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
       f'<rect width="{W}" height="{H}" fill="#fff"/>',
       '<text x="700" y="36" font-family="Georgia" font-size="26" text-anchor="middle">Übung 1 – Rhythmus-Trainer</text>',
       '<text x="1300" y="62" font-family="Georgia" font-size="15">♩ = 80</text>']
bars_json, systems_json, nr, prev_time = [], [], 0, None
for si, (TOP, spans, which) in enumerate(SYSTEMS):
    for i in range(6):
        y = TOP + i * GAP
        svg.append(f'<line x1="40" y1="{y}" x2="1360" y2="{y}" stroke="#000" stroke-width="1.2"/>')
    for t, ch in zip([TOP + 18, TOP + 50, TOP + 82], 'TAB'):
        svg.append(f'<text x="44" y="{t}" font-family="Georgia" font-size="22" font-weight="bold">{ch}</text>')
    systems_json.append({'img': 0, 'y0': round((TOP - 20) / H * 1000), 'y1': round((TOP + 5 * GAP + 70) / H * 1000)})
    for (x0, x1), bi in zip(spans, which):
        (num, den), notes = BARS[bi]
        nr += 1
        svg.append(f'<line x1="{x1}" y1="{TOP}" x2="{x1}" y2="{TOP + 5 * GAP}" stroke="#000" stroke-width="2"/>')
        svg.append(f'<text x="{x0 + 4}" y="{TOP - 10}" font-family="Georgia" font-size="13">{nr}</text>')
        total = num * 192 // den
        tx = x0 + 42
        if (num, den) != prev_time:   # Taktart nur, wo sie wechselt
            svg.append(f'<text x="{x0 + 10}" y="{TOP + 46}" font-family="Georgia" font-size="22" font-weight="bold" text-anchor="middle">{num}</text>'
                       f'<text x="{x0 + 10}" y="{TOP + 70}" font-family="Georgia" font-size="22" font-weight="bold" text-anchor="middle">{den}</text>')
        prev_time = (num, den)
        t, out, xprev = 0, [], -1e9
        for d, strs in notes:
            x = max(tx + (x1 - 20 - tx) * t / total, xprev + 2.2 * GAP)   # Notensatz: Mindestabstand
            xprev = x
            for s, f, k in strs:
                y = TOP + (s - 1) * GAP
                lab = 'X' if k == 'x' else (f'<{f}>' if k == 'h' else str(f))
                w = 9 * len(lab)
                svg.append(f'<rect x="{x - w / 2 - 1}" y="{y - 8}" width="{w + 2}" height="16" fill="#fff"/>'
                           f'<text x="{x}" y="{y + 6}" font-family="Arial" font-size="16" text-anchor="middle">{lab.replace("<", "&lt;").replace(">", "&gt;")}</text>')
            svg.append(f'<line x1="{x}" y1="{TOP + 5 * GAP + 12}" x2="{x}" y2="{TOP + 5 * GAP + 48}" stroke="#000" stroke-width="1.5"/>'
                       f'<text x="{x}" y="{TOP + 5 * GAP + 66}" font-family="Arial" font-size="13" text-anchor="middle">{d}</text>')
            out.append({'d': d, 'x': round(x / W * 1000), 'strings': [{'s': s, 'f': f, 'k': k} for s, f, k in strs]})
            t += TICKS[d]
        assert t == total, (nr, t, total)
        bars_json.append({'n': nr, 'sys': si, 'x0': round(x0 / W * 1000), 'x1': round(x1 / W * 1000), 'time': [num, den], 'notes': out})
svg.append('</svg>')
root = pathlib.Path(__file__).resolve().parent.parent / 'stuecke'
(root / 'uebung-1.svg').write_text('\n'.join(svg), encoding='utf-8')
data = {'format': 'rhythmus/1', 'title': 'Übung 1', 'tempo': 80, 'capo': 0, 'countMode': 'einzeln',
        'systems': systems_json,
        'bars': bars_json}
(root / 'uebung-1.json').write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
