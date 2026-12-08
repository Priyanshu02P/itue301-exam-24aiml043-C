#!/usr/bin/env bash
# Run from your project root:  .ai-kit/scripts/setup.sh
set -eu
[ -d .ai-kit ] || { echo "Put this kit at ./.ai-kit first (copy or git submodule)"; exit 1; }
for f in AGENTS.md CLAUDE.md; do
  if [ -e "$f" ]; then echo "• $f exists → append the content of .ai-kit/$f manually"; else cp ".ai-kit/$f" "$f"; echo "• created $f"; fi
done
[ -d docs ] || { cp -r .ai-kit/templates/docs docs; echo "• created docs/ skeleton"; }
if [ -d .git ] && [ ! -e .git/hooks/pre-commit ]; then
  printf '#!/usr/bin/env bash\nexec .ai-kit/scripts/check-docs.sh\n' > .git/hooks/pre-commit; chmod +x .git/hooks/pre-commit; echo "• pre-commit docs gate installed"
fi
echo "Done. Commit .ai-kit, AGENTS.md, CLAUDE.md, docs/."
