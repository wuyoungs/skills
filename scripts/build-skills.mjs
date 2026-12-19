#!/usr/bin/env node
// Builds what this repo ships: skills/vendor/ from vendor/.agents/skills/ plus patches/, then registers
// every skill under skills/ in the plugin manifest and the skill links.
// With --check, compares instead of writing and exits 1 on any difference.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const upstream = join(root, "vendor/.agents/skills");
const patches = join(root, "patches");
const target = join(root, "skills/vendor");
const check = process.argv.includes("--check");

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const names = readdirSync(upstream, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const patchNames = existsSync(patches)
  ? readdirSync(patches).filter((file) => file.endsWith(".patch")).map((file) => file.slice(0, -".patch".length))
  : [];
for (const name of patchNames) {
  if (!names.includes(name)) fail(`patches/${name}.patch has no skill at vendor/.agents/skills/${name}`);
}

// Built outside the repo, so git apply treats each skill folder as a plain directory.
const built = mkdtempSync(join(tmpdir(), "skills-vendor-"));
try {
  for (const name of names) {
    cpSync(join(upstream, name), join(built, name), { recursive: true });
    if (!patchNames.includes(name)) continue;
    const applied = spawnSync("git", ["apply", join(patches, `${name}.patch`)], {
      cwd: join(built, name),
      encoding: "utf8",
    });
    if (applied.status !== 0) {
      fail(`patches/${name}.patch does not apply to vendor/.agents/skills/${name}:\n${applied.stderr}`);
    }
  }

  if (check) {
    const diff = spawnSync("diff", ["-r", built, target], { encoding: "utf8" });
    if (diff.status !== 0) {
      fail(`skills/vendor/ differs from vendor/ plus patches/. Run: node scripts/build-skills.mjs\n${diff.stdout}${diff.stderr}`);
    }
    console.log(`skills/vendor/ is current (${names.length} skills, ${patchNames.length} patched)`);
  } else {
    rmSync(target, { recursive: true, force: true });
    cpSync(built, target, { recursive: true });
    console.log(`built skills/vendor/ (${names.length} skills, ${patchNames.length} patched)`);
  }
} finally {
  rmSync(built, { recursive: true, force: true });
}

// Registration: the Claude Code plugin names each skill folder, and this repo runs what it ships
// through links in .agents/skills/ and .claude/skills/. Both follow whatever skills/ holds.
const shipped = readdirSync(join(root, "skills"), { withFileTypes: true })
  .filter((bucket) => bucket.isDirectory())
  .flatMap((bucket) =>
    readdirSync(join(root, "skills", bucket.name), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => ({ name: entry.name, path: `skills/${bucket.name}/${entry.name}` })),
  )
  .sort((a, b) => a.path.localeCompare(b.path));
const repeated = shipped.find((skill, index) => shipped.findIndex((other) => other.name === skill.name) !== index);
if (repeated) fail(`two skills are named ${repeated.name}; a name ships once`);

const manifestPath = join(root, ".claude-plugin/plugin.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const pluginSkills = shipped.map((skill) => `./${skill.path}`);
const linkDirs = [".agents/skills", ".claude/skills"];
const links = shipped.flatMap((skill) => [
  [`.agents/skills/${skill.name}`, `../../${skill.path}`],
  [`.claude/skills/${skill.name}`, `../../.agents/skills/${skill.name}`],
]);
const existingLinks = linkDirs.flatMap((dir) =>
  existsSync(join(root, dir))
    ? readdirSync(join(root, dir), { withFileTypes: true })
        .filter((entry) => entry.isSymbolicLink())
        .map((entry) => `${dir}/${entry.name}`)
    : [],
);

if (check) {
  const linked = existingLinks.map((link) => `${link} -> ${readlinkSync(join(root, link))}`).sort();
  const wanted = links.map(([link, to]) => `${link} -> ${to}`).sort();
  if ((manifest.skills ?? []).join("\n") !== pluginSkills.join("\n") || linked.join("\n") !== wanted.join("\n")) {
    fail("plugin.json or the skill links differ from skills/. Run: node scripts/build-skills.mjs");
  }
  console.log(`${shipped.length} skills registered`);
} else {
  manifest.skills = pluginSkills;
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  for (const link of existingLinks) unlinkSync(join(root, link));
  for (const dir of linkDirs) mkdirSync(join(root, dir), { recursive: true });
  for (const [link, to] of links) symlinkSync(to, join(root, link));
  console.log(`registered ${shipped.length} skills`);
}
