#!/usr/bin/env bash
# Moves a repository into apps/<name>/ with its history (docs/adr/0001-monorepo-layout.md §2, ADR-0002 §5).
#
# Clones <source> at <ref> afresh (no tags: the old repository keeps them), rewrites every commit's paths into
# apps/<name>/ with git filter-repo, and replays those commits on top of the current branch, oldest first, so history
# stays linear (CLAUDE.md: no merge commits). Authors and dates are kept; the person running it is the committer.
#
# It only imports: the files that become the repository's (workspace, lockfile, CI, configs) are merged by hand in the
# next commit, as docs/PLAN.md's phase for the app says.
#
# Usage: scripts/import/import-repo.sh <name> <source> [<ref>]
#   e.g. scripts/import/import-repo.sh backoffice https://github.com/pauseai-en-espanol/backoffice.git main
# Needs git-filter-repo.
set -euo pipefail

name="${1:?usage: $0 <name> <source> [<ref>]}"
source="${2:?usage: $0 <name> <source> [<ref>]}"
ref="${3:-main}"

fail() {
  echo "$1" >&2
  exit 1
}
command -v git-filter-repo > /dev/null || fail "git-filter-repo is needed (brew install git-filter-repo)"
root=$(git rev-parse --show-toplevel)
cd "$root"
branch=$(git symbolic-ref --quiet --short HEAD) || fail "Check out the branch the import goes on first"
[ -z "$(git status --porcelain)" ] || fail "The working tree has changes: commit or stash them first"
# Ignored leftovers there (installed packages, build output) are harmless; tracked or untracked files are not.
[ -z "$(git ls-files "apps/$name")" ] || fail "apps/$name is in the repository already"
[ -z "$(git ls-files --others --exclude-standard "apps/$name")" ] || fail "apps/$name has untracked files: move them first"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
echo "Cloning $source at $ref"
git clone --quiet --no-local --single-branch --branch "$ref" --no-tags "$source" "$tmp/repo"
count=$(git -C "$tmp/repo" rev-list --count HEAD)
echo "Rewriting $count commits into apps/$name/"
git -C "$tmp/repo" filter-repo --quiet --to-subdirectory-filter "apps/$name"

work="import-$name-$$"
git fetch --quiet --no-tags "$tmp/repo" "$ref:refs/heads/$work"
echo "Replaying them on $branch"
HUSKY=0 git rebase --quiet --committer-date-is-author-date --onto "$branch" --root "$work"
git checkout --quiet "$branch"
git merge --quiet --ff-only "$work"
git branch --quiet -D "$work"
echo "Imported $count commits into apps/$name on $branch: $(git log -1 --format='%h %s')"
