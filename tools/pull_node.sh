#!/usr/bin/env bash
# Collect a helper node's finished videos onto this (main) node: git pull, then the gitignored audio (*.wav) and mp4s.
#   tools/pull_node.sh [host]      (default brad@meridian)
# -u never overwrites a newer file here; rsync only sends what changed, so syncing the whole tree is cheap.
set -euo pipefail
host=${1:-brad@meridian}
cd "$(dirname "$0")/.."
git pull --rebase
rsync -avmu --include='*/' --include='*.wav' --exclude='*' "$host:code/vnt_video/studio/public/" studio/public/
rsync -avmu --include='*/' --include='*.mp4' --exclude='*' "$host:code/vnt_video/videos/" videos/
