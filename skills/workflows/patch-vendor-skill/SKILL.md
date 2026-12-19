---
name: patch-vendor-skill
description: "Change an upstream skill through its patch."
disable-model-invocation: true
---

A **patch** is the one place a part departs from upstream: `patches/<name>.patch`, one per skill, opening with the reason.

1. **Edit.** Change the file under `skills/vendor/<name>/`.
2. **Write the patch.** `patches/<name>.patch` holds the reason in prose, a blank line, then the diff of every changed file:
   `diff -u --label a/<file> --label b/<file> vendor/.agents/skills/<name>/<file> skills/vendor/<name>/<file>`
   Redirect the diff into the file with the shell, so its trailing whitespace survives.
3. **Build.** Run `node scripts/build-skills.mjs`. Done when `node scripts/build-skills.mjs --check` exits 0 and `diff -r vendor/.agents/skills/<name> skills/vendor/<name>` shows the intended lines alone.
