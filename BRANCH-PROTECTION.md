# Branch Protection — Xgo Space Robot Assistant

Recommended protection settings for the main branch:

- Require a pull request before merging — no direct pushes to main.
- Require at least one approving review, from moelzy (see `CODEOWNERS`).
- Require review from Code Owners.
- Dismiss stale approvals when new commits are pushed.
- Require the test suite (`node test.js`) to pass before merging.
- Require conversation resolution before merging.
- Block force pushes and branch deletion on main.
- Only moelzy merges pull requests into main.
- Contributors must ask first and get approval before starting work
  (see `CONTRIBUTING.md`).
