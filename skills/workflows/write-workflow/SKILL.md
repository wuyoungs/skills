---
name: write-workflow
description: "Add a workflow to this skills repo."
disable-model-invocation: true
---

A **workflow** is a skill under `skills/workflows/` that composes parts under `skills/vendor/` and other workflows.

1. **Write.** Call the Skill tool with "writing-for-agents", then write `skills/workflows/<name>/SKILL.md` by it. The workflow reaches each skill it composes with: Call the Skill tool with "<skill>". Done when every step ends on a completion criterion.
2. **Choose its invocation.** A workflow is model-invoked, so other workflows reach it: its description carries its triggers. A workflow that serves this repo alone is user-invoked: `disable-model-invocation: true`, and `agents/openai.yaml` holding `policy.allow_implicit_invocation: false`.
3. **Register.** Run `node scripts/build-skills.mjs`, which adds the workflow to the plugin and links it into this repo. Done when `node scripts/build-skills.mjs --check` exits 0.
