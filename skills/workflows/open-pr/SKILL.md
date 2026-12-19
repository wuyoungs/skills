---
name: open-pr
description: "Take a finished branch to an open PR, or an update to the PR already open: review, fix, squash, write the body. Use when the user asks to open a PR, calls a branch ready for review, or has commits for an open PR."
---

Take the branch from finished work to an open PR. The **target** is the branch the PR merges into. An **update** is the commits made since the PR opened; every update is reviewed before it is pushed.

1. **Review.** Call the Skill tool with "code-review". Its fixed point is the target, or for an update the PR's head on the remote (`origin/<branch>`). Done when its report is in.
2. **Fix.** Fix every hard violation the review reports, a commit per fix. What else it raised waits for step 4. Done when every hard violation has its commit.
3. **Squash.** Fold the branch into one commit: `git reset --soft "$(git merge-base <target> HEAD)"`, then commit. Its message names the change and keeps every issue reference the folded messages carried. A branch already on the remote goes up with `git push --force-with-lease`. Done when `git rev-list --count <target>..HEAD` prints `1`. An update skips this step: its commits stay on top, so the reviewer sees what changed.
4. **Write the body.** Call the Skill tool with "pr". Under `## Merge Danger`, list what step 2 left for the maintainer to judge. For an update, bring the open PR's body up to date with `gh pr edit`.
5. **Open.** Open the PR with `gh`, or mark the existing draft ready; push an update. Done when `gh pr view` shows it open, not a draft, and its head at `git rev-parse HEAD`.

The maintainer merges.
