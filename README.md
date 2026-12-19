# skills

Agent skills I use across projects.

## Install in a project

```sh
npx skills add wuyoungs/skills
```

Or as a Claude Code plugin:

```
/plugin marketplace add wuyoungs/skills
/plugin install wuyoungs-skills@wuyoungs
```

## Add an upstream skill to this repo

```sh
cd vendor
npx skills add <owner>/<repo> --skill <name> -a codex -y
cd ..
node scripts/build-skills.mjs
```

## Update the upstream skills

```sh
cd vendor
npx skills update
cd ..
node scripts/build-skills.mjs
```
