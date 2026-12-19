---
name: open-pr
description: "Take a finished branch to an open PR, or an update to the PR already open: review, fix, squash, write the body. Use when the user asks to open a PR or has commits for an open PR."
---

Take the branch from finished work to an open PR. The **target** is the branch the PR merges into. A branch whose PR is already open takes [Update](#update).

1. **Review.** Call the Skill tool with "code-review", giving the target as its fixed point. Done when its report is in.
2. **Fix.** Fix every hard violation the review reports, a commit per fix. What else it raised waits for step 4. Done when every hard violation has its commit.
3. **Squash.** Fold the branch into one commit: `git reset --soft "$(git merge-base <target> HEAD)"`, then commit. Its message names the change and keeps every issue reference the folded messages carried. A branch already on the remote goes up with `git push --force-with-lease`. Done when `git rev-list --count <target>..HEAD` prints `1`.
4. **Write the body.** Call the Skill tool with "pr". Under `## Merge Danger`, list what step 2 left for the maintainer to judge.
5. **Open.** Open the PR with `gh`, or mark the existing draft ready. Done when `gh pr view` shows it open and not a draft.

The maintainer merges.

## Update

An **update** is the commits the remote branch of an open PR lacks: `git fetch`, then `git log @{upstream}..HEAD`. A draft is not open yet and takes the steps above. An update takes them with these changes:

- **Review** takes `@{upstream}` as its fixed point, so the update is reviewed before it is pushed.
- **Squash** is left out: the commits stay on top, so the reviewer sees what changed.
- **Write the body** covers the whole PR, the update included.
- **Open** is `git push`, then `gh pr edit --body-file`. Done when `gh pr view --json headRefOid` prints `git rev-parse HEAD`.
