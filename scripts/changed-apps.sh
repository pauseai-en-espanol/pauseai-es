#!/usr/bin/env bash
# Prints the apps (the folders under apps/) a change touches since <base>, one per line, so CI runs an app's own jobs
# only when they can find something (docs/adr/0002-release-and-deploy.md §4). A change outside apps/ (the workspace,
# the lockfile, shared packages, CI, the release scripts) touches every app; Markdown and docs/ alone touch none.
# Without a base (a manual run, the first push), every app.
#
# Usage: scripts/changed-apps.sh [<base-ref>]
set -euo pipefail
base="${1:-}"
root=$(git rev-parse --show-toplevel)
cd "$root"

every_app() {
  find apps -mindepth 1 -maxdepth 1 -type d -exec basename {} \; | sort
}

if [ -z "$base" ]; then
  every_app
  exit 0
fi
files=$(git diff --name-only "$(git merge-base "$base" HEAD)" HEAD)
if grep -vE '^(apps|docs)/' <<< "$files" | grep -vE '\.md$' | grep -q .; then
  every_app
  exit 0
fi
grep -oE '^apps/[^/]+' <<< "$files" | sed 's|^apps/||' | sort -u || true
