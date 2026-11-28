#!/usr/bin/env bash
# Move the hyprland branch onto the latest upstream release and rebuild.
# Pushing stays manual, because the rebase rewrites history.
set -euo pipefail
cd "$(dirname "$0")/.."

[ -z "$(git status --porcelain)" ] || { echo "uncommitted changes, aborting"; exit 1; }
git remote get-url upstream >/dev/null 2>&1 ||
    git remote add upstream https://github.com/bambulab/BambuStudio.git

new=$(gh release view -R bambulab/BambuStudio --json tagName -q .tagName)
old=$(git describe --tags --abbrev=0)
[ "$new" != "$old" ] || { echo "already on $old"; exit 0; }

echo "updating $old -> $new"
git fetch upstream tag "$new"
git branch -f "backup/$old" HEAD
git rebase --onto "$new" "$old" || {
    echo "conflicts: resolve them, run 'git rebase --continue', then ./hypr/build.sh"
    exit 1
}
./hypr/build.sh
