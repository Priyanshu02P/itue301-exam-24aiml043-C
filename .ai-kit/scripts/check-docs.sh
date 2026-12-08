#!/usr/bin/env bash
# Docs + edge-case gate. Pre-commit: scripts/check-docs.sh   CI: scripts/check-docs.sh origin/main
# Env: SRC_DIRS (default: api web src app server client backend frontend), MIN_EC (default 5)
set -u
SRC_DIRS="${SRC_DIRS:-api web src app server client backend frontend}"; MIN_EC="${MIN_EC:-5}"; fail=0
bad(){ echo "✗ $*"; fail=1; }
if [ $# -ge 1 ]; then ch=$(git diff --name-only "$1"...HEAD); else ch=$(git diff --cached --name-only); fi
[ -z "$ch" ] && { echo "✓ nothing to check"; exit 0; }
src=0; for d in $SRC_DIRS; do echo "$ch" | grep -q "^$d/" && src=1; done
if [ $src -eq 1 ]; then
  echo "$ch" | grep -q '^docs/CHANGELOG.md$' || bad "source changed, docs/CHANGELOG.md not updated"
  echo "$ch" | grep -Eq '^docs/(CODE_MAP.md|features/)' || bad "source changed, no CODE_MAP/feature doc update"
fi
for f in $(echo "$ch" | grep -E '^docs/features/(F|CHG)-.*\.md$'); do
  [ -f "$f" ] || continue
  n=$(awk '/^## Edge cases/{s=1;next} /^## /{s=0} s&&/^\|/&&!/^\|[-| ]+\|$/&&!/\| *ID *\|/{n++} END{print n+0}' "$f")
  { [ "$n" -ge "$MIN_EC" ] || grep -q 'N/A:' "$f"; } || bad "$f: $n edge-case rows (<$MIN_EC), no 'N/A:' justification"
  grep -q 'EC-' "$f" || bad "$f: no EC- ids"
done
[ $fail -eq 0 ] && echo "✓ docs gate passed" || exit 1
