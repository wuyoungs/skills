---
name: open-pr
description: "Take a finished branch to an open PR: review, fix, squash, write the body. Use when the user asks to open a PR or calls a branch ready for review."
---

Take the branch from finished work to an open PR. The **target** is the branch the PR merges into.

1. **Review.** Call the Skill tool with "code-review", giving the target as its fixed point. Done when its report is in.
2. **Fix.** Fix every hard violation the review reports, a commit per fix. What else it raised waits for step 4. Done when every hard violation has its commit.
3. **Squash.** Fold the branch into one commit: `git reset --soft "$(git merge-base <target> HEAD)"`, then commit. Its message names the change and keeps every issue reference the folded messages carried. A branch already on the remote goes up with `git push --force-with-lease`. Done when `git rev-list --count <target>..HEAD` prints `1`.
4. **Write the body.** Call the Skill tool with "pr". Under `## Merge Danger`, list what step 2 left for the maintainer to judge.
5. **Open.** Open the PR with `gh`, or mark the existing draft ready. Done when `gh pr view` shows it open and not a draft.

The maintainer merges. A fix made after the PR is open lands as a new commit on top, so the reviewer sees what changed.
