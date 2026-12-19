# AGENTS.md

This repo publishes agent skills. A project installs them with `npx skills add wuyoungs/skills`, or as the Claude Code plugin `wuyoungs-skills`.

Write everything in this repo in English.

## Layout

- `skills/workflows/`: **workflows**, skills that compose parts, principles and other workflows.
- `skills/principles/`: **principles**, one way of working each.
- `skills/vendor/`: **parts**, upstream skills with their patches applied.
- `vendor/`: upstream skills as upstream ships them, managed by `npx skills` run inside it.
- `patches/<name>.patch`: where the part `<name>` departs from upstream, opening with the reason.

`node scripts/build-skills.mjs` generates `skills/vendor/`, the `skills` list in `.claude-plugin/plugin.json`, and the links in `.agents/skills/` and `.claude/skills/`: change their sources and rerun it. Every change is done when `node scripts/build-skills.mjs --check` exits 0.
