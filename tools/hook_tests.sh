#!/usr/bin/env bash
# Claude-Code-Hook (PostToolUse auf Edit/Write): prüft nach jeder Änderung an rhythmus.html
# die Syntax des <script> und die Logiktests. Fehler → Exit 2, Meldung geht an Claude zurück.
f=$(python3 -c 'import sys,json; print(json.load(sys.stdin).get("tool_input",{}).get("file_path",""))' 2>/dev/null)
case "$f" in *rhythmus.html) ;; *) exit 0;; esac
cd "$(dirname "$0")/.." || exit 0
tmp=$(mktemp --suffix=.js)
python3 - "$tmp" <<'PY'
import re,sys
s=open('rhythmus.html',encoding='utf8').read()
open(sys.argv[1],'w',encoding='utf8').write('\n'.join(re.findall(r'<script>(.*?)</script>',s,re.S)))
PY
out=$(node --check "$tmp" 2>&1) || { echo "Syntaxfehler in rhythmus.html: $out" >&2; rm -f "$tmp"; exit 2; }
rm -f "$tmp"
out=$(node tests/rhythmus_logik.test.mjs 2>&1) || { echo "Logiktests rot: $(echo "$out" | tail -15)" >&2; exit 2; }
exit 0
