#!/usr/bin/env python3
"""HeroUI-Optik ohne React: kürzt das vorkompilierte CSS aus @heroui/styles auf die Bausteine,
die rhythmus.html benutzt, und bettet es zwischen /* HEROUI-ANFANG */ … /* HEROUI-ENDE */ ein.

Aufruf:
  python3 tools/heroui_subset.py                         # lädt @heroui/styles per `npm pack`, schreibt in beide Seiten
  python3 tools/heroui_subset.py pfad/heroui.min.css     # vorhandene Datei benutzen
  python3 tools/heroui_subset.py --ziel index.html       # nur eine Seite

Behalten wird: @layer properties (Tailwind-Grundwerte), die Theme-Variablen (:root/.dark …),
Regeln der Bausteine in KOMPONENTEN, benutzte @keyframes/@property. Weggelassen: Preflight (Reset),
Utility-Klassen, alle übrigen Bausteine, nicht referenzierte Variablen.
Lizenz: HeroUI ist Apache-2.0 – der Hinweis wird mit eingebettet.
"""
import os, re, subprocess, sys, tarfile, tempfile

VERSION = '3.2.8'
KOMPONENTEN = ['button', 'button-group', 'chip', 'card', 'switch', 'input', 'kbd', 'separator', 'surface',
               'alert', 'label', 'description', 'toolbar', 'close-button', 'meter']
ROOT = os.path.join(os.path.dirname(__file__), '..')
ZIELE = ['rhythmus.html', 'index.html']   # Seiten mit den Marken HEROUI-ANFANG/ENDE


def laden(pfad):
    if pfad:
        return open(pfad, encoding='utf8').read()
    d = tempfile.mkdtemp()
    subprocess.run(['npm', 'pack', f'@heroui/styles@{VERSION}', '--silent'], cwd=d, check=True, capture_output=True)
    tgz = [f for f in os.listdir(d) if f.endswith('.tgz')][0]
    with tarfile.open(os.path.join(d, tgz)) as t:
        return t.extractfile('package/dist/heroui.min.css').read().decode('utf8')


def bloecke(s, i=0):
    """Minifiziertes CSS → Liste (prelude, body) ; body = str (Deklarationen) oder Liste (verschachtelt)."""
    out = []
    while i < len(s):
        if s[i] == '}':
            return out, i + 1
        j = i
        tiefe_str = None
        while j < len(s) and s[j] not in '{;}':
            if s[j] in '"\'':
                q = s[j]; j += 1
                while s[j] != q: j += 2 if s[j] == '\\' else 1
            j += 1
        if j >= len(s):
            break
        if s[j] == ';':                     # @import/@charset o. ä. auf oberster Ebene
            out.append((s[i:j].strip(), None)); i = j + 1; continue
        if s[j] == '}':
            out.append(('', s[i:j])); i = j; continue
        prelude = s[i:j].strip()
        k = j + 1
        # Deklarationsblock oder verschachtelt? Verschachtelt, wenn vor dem nächsten '}' ein '{' kommt
        if prelude.startswith('@') and not prelude.startswith(('@font-face', '@property', '@page')) or '{' in _bis_ende(s, k):
            inner, k = bloecke(s, k)
            out.append((prelude, inner))
        else:
            e = _ende(s, k)
            out.append((prelude, s[k:e])); k = e + 1
        i = k
    return out, i


def _ende(s, k):
    tiefe = 0
    while True:
        c = s[k]
        if c in '"\'':
            q = c; k += 1
            while s[k] != q: k += 2 if s[k] == '\\' else 1
        elif c == '(': tiefe += 1
        elif c == ')': tiefe -= 1
        elif c == '}' and tiefe == 0: return k
        k += 1


def _bis_ende(s, k):
    e = _ende_oder_auf(s, k)
    return s[k:e]


def _ende_oder_auf(s, k):
    while k < len(s) and s[k] not in '{}':
        if s[k] in '"\'':
            q = s[k]; k += 1
            while s[k] != q: k += 2 if s[k] == '\\' else 1
        k += 1
    return k + 1 if k < len(s) and s[k] == '{' else k


def selektoren(p):
    teile, tiefe, cur = [], 0, ''
    for c in p:
        if c in '([': tiefe += 1
        if c in ')]': tiefe -= 1
        if c == ',' and tiefe == 0: teile.append(cur); cur = ''
        else: cur += c
    return [t.strip() for t in teile + [cur] if t.strip()]


KLASSE = re.compile(r'\.([a-z][a-z0-9-]*?)(?:__[a-z0-9-]+|--[a-z0-9-]+)?(?=[^a-z0-9_-]|$)')
ALLE = None


def komp_ok(sel):
    """Selektor nennt nur Bausteine aus KOMPONENTEN (oder gar keine)."""
    namen = [m for m in KLASSE.findall(sel) if m in ALLE]
    return namen and all(n in KOMPONENTEN for n in namen)


def filtern(bl, layer):
    out = []
    for pre, body in bl:
        if body is None:
            continue
        if pre.startswith('@layer'):
            name = pre.split()[1]
            if name in ('utilities',):
                continue
            inner = filtern(body, name)
            if inner: out.append((pre, inner))
        elif pre.startswith(('@media', '@supports', '@container')) or pre == '':
            inner = filtern(body, layer) if isinstance(body, list) else body
            if inner: out.append((pre, inner))
        elif pre.startswith(('@keyframes', '@property', '@font-face')):
            out.append((pre, body))
        elif layer in ('properties',):
            out.append((pre, body))
        elif layer in ('theme', 'base'):
            # nur Variablen-Blöcke (:root, .dark, [data-theme] …), kein Preflight
            if all(re.match(r'^(:root|:host|\.dark|\.light|\.default|\[data-theme|html\[data-theme|:host\()', s) for s in selektoren(pre)) \
                    or ('--' in str(body) and re.match(r'^(:root|:host|\.dark|\[data-theme)', pre)):
                out.append((pre, body))
        elif layer == 'components':
            sels = [s for s in selektoren(pre) if komp_ok(s)]
            if sels:
                out.append((','.join(sels), filtern(body, layer) if isinstance(body, list) else body))
        elif isinstance(body, list):
            # verschachtelte Regel (CSS nesting) innerhalb eines behaltenen Bausteins
            inner = filtern(body, layer)
            if inner: out.append((pre, inner))
        else:
            out.append((pre, body))
    return out


def text(bl):
    return ''.join(pre + '{' + (text(b) if isinstance(b, list) else b) + '}' for pre, b in bl)


def variablen_kuerzen(bl):
    """Theme-Variablen entfernen, die im behaltenen CSS nicht (auch nicht indirekt) vorkommen."""
    gesamt = text(bl)
    defs = {}
    for m in re.finditer(r'(--[a-zA-Z0-9-]+):([^;{}]*)', gesamt):
        defs.setdefault(m.group(1), []).append(m.group(2))
    ohne_defs = re.sub(r'--[a-zA-Z0-9-]+:[^;{}]*;?', '', gesamt)
    benutzt = set(re.findall(r'var\((--[a-zA-Z0-9-]+)', ohne_defs))
    # @property-Namen, auf die Animationen/Transitions zugreifen, bleiben
    neu = set(benutzt)
    while neu:
        nxt = set()
        for v in neu:
            for wert in defs.get(v, []):
                nxt |= set(re.findall(r'var\((--[a-zA-Z0-9-]+)', wert)) - benutzt
        benutzt |= nxt; neu = nxt
    def kuerzen(body):
        if isinstance(body, list):
            return [(p, kuerzen(b)) for p, b in body if not (p.startswith('@property') and p.split()[1] not in benutzt and p.split()[1].startswith('--tw-') is False)]
        decls = [d for d in _decls(body) if not d.startswith('--') or d.split(':')[0] in benutzt or d.split(':')[0].startswith('--tw-')]
        return ';'.join(decls)
    # nur Tailwinds @layer theme kürzen; HeroUI-Semantik (:root/.dark in @layer base) bleibt vollständig,
    # damit eigenes CSS var(--border), var(--danger) … benutzen kann
    out = [(p, kuerzen(b) if p.startswith('@layer theme') else b) for p, b in bl]
    # leere Blöcke entfernen
    def leer(bl):
        r = []
        for p, b in bl:
            if isinstance(b, list):
                b = leer(b)
                if b: r.append((p, b))
            elif b.strip(): r.append((p, b))
        return r
    return leer(out)


def _decls(body):
    teile, tiefe, cur = [], 0, ''
    for c in body:
        if c == '(': tiefe += 1
        if c == ')': tiefe -= 1
        if c == ';' and tiefe == 0: teile.append(cur); cur = ''
        else: cur += c
    return [t for t in teile + [cur] if t.strip()]


def keyframes_kuerzen(bl):
    gesamt = text([(p, b) for p, b in bl if not p.startswith('@keyframes')])
    return [(p, b) for p, b in bl if not p.startswith('@keyframes') or p.split()[1] in gesamt]


def main():
    global ALLE
    args = sys.argv[1:]
    ziele = ZIELE
    if '--ziel' in args:
        i = args.index('--ziel'); ziele = [args[i + 1]]; del args[i:i + 2]
    css = laden(args[0] if args else None)
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    ALLE = set(m for m in KLASSE.findall(css)) & set(re.findall(r'\.([a-z][a-z0-9-]*)__', css) + re.findall(r'\.([a-z][a-z0-9-]*)--', css) + KOMPONENTEN
                                                    + 'accordion autocomplete avatar badge breadcrumbs calendar checkbox color-area combo-box date-field disclosure drawer dropdown list-box menu modal popover radio select slider tabs table tag textfield toast tooltip number-field search-field input-group textarea skeleton spinner progress-bar progress-circle pagination link toggle-button fieldset sheet empty-state scroll-shadow typography'.split())
    bl, _ = bloecke(css)
    bl = filtern(bl, None)
    bl = variablen_kuerzen(bl)
    bl = keyframes_kuerzen(bl)
    out = text(bl)
    kopf = (f'/* HeroUI v{VERSION} (@heroui/styles, Apache-2.0, https://heroui.com) – gekürzt per tools/heroui_subset.py auf: '
            + ', '.join(KOMPONENTEN) + '. Nicht von Hand bearbeiten. */\n')
    a, e = '/* HEROUI-ANFANG */', '/* HEROUI-ENDE */'
    for ziel in ziele:
        pfad = os.path.join(ROOT, ziel)
        html = open(pfad, encoding='utf8').read()
        if a not in html:
            sys.exit(f'Marken HEROUI-ANFANG/ENDE fehlen in {ziel}')
        i, j = html.index(a) + len(a), html.index(e)
        html = html[:i] + '\n' + kopf + out + '\n' + html[j:]
        open(pfad, 'w', encoding='utf8').write(html)
        print(f'{ziel}: {len(out) / 1024:.1f} KB eingebettet (Original {len(css) / 1024:.0f} KB)')


if __name__ == '__main__':
    main()
