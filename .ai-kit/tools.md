# Claude & ChatGPT: setup + weak spots
(Tendencies, not guarantees; update from your experience.)
## Claude Code / Claude.ai
- Code: root `CLAUDE.md` (= `@AGENTS.md`). Use plan mode for specs, one feature per session, `/clear` between features.
- Claude.ai: Project instructions = paste `AGENTS.md`; attach only `docs/INDEX.md`, `CODE_MAP.md`, the spec, and spec-listed files. It can't run your tests unless a code tool is on → paste results back.
- Watch: does slightly more than asked · declares success without running · drifts in long sessions · long outputs get elided.
- Fix: "list files you'll touch first" · require `command → result`/NOT RUN · new chat per feature · one file per message.
## ChatGPT / Codex
- Codex: root `AGENTS.md`. ChatGPT web: Project instructions = paste `AGENTS.md`; upload the same few docs as above.
- Watch: confident "done" summaries · large diffs/reformatting · invented package versions/options · sandbox without network.
- Fix: CI is the truth, not the summary · "no formatting-only changes" · give versions from lockfile · pre-install deps.
## Both
- Review with the *other* tool (author in one, adversarial review in the other).
- Both over-trust happy paths: make them fill the edge-case table before coding.
