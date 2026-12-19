---
name: update-vendor-skills
description: "Update the upstream skills under vendor/, or add one."
disable-model-invocation: true
---

Upstream skills live under `vendor/`, managed by `npx skills` run inside it. Every run ends on **Build**.

## Update

1. Run `cd vendor && npx skills update`.
2. Read `git diff vendor/` whole. Done when you can tell the maintainer what each changed skill now does differently.

## Add

Run `cd vendor && npx skills add <source> --skill <name> -a codex -y`. `-a codex` installs into `.agents/skills/` alone.

## Build

Run `node scripts/build-skills.mjs`. A patch that no longer applies stops the build: reread the passage upstream changed, then rewrite the patch by [`patch-vendor-skill`](../patch-vendor-skill/SKILL.md). Done when `node scripts/build-skills.mjs --check` exits 0.
