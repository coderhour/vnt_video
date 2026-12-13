#!/usr/bin/env bash
# App Store preview cuts of a video with an `APP` export (Root.tsx): tools/app_preview.sh <slug> [ipad|iphone|wide ...]
# -> videos/<slug>/appstore-<size>.mp4. Apple's app preview spec: 15-30 s, 30 fps, H.264, AAC stereo 256 kbps;
# iPad 1600x1200 (12.9"/13" and 11"), iPhone 886x1920 (6.5"-6.9"). "wide" stays 1920x1080 (not an Apple size).
set -euo pipefail
slug=$1; shift
root=$(cd "$(dirname "$0")/.." && pwd)
sizes=("$@"); [ ${#sizes[@]} -gt 0 ] || sizes=(ipad iphone)
declare -A OUT=([ipad]=1600:1200 [iphone]=886:1920 [wide]=1920:1080)
cd "$root/studio"
for z in "${sizes[@]}"; do
  raw="$root/videos/$slug/appstore-$z.raw.mp4" out="$root/videos/$slug/appstore-$z.mp4"
  VNT_ONLY=$slug npx remotion render src/index.ts "$slug-appstore-$z" "$raw" --concurrency=4 < /dev/null
  ffmpeg -y -loglevel error -i "$raw" -vf "scale=${OUT[$z]}:flags=lanczos,fps=30,format=yuv420p" \
    -c:v libx264 -profile:v high -level 4.0 -crf 16 -preset slow \
    -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 -ac 2 -c:a aac -b:a 256k -movflags +faststart "$out"
  rm "$raw"
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out")
  echo "$out ${OUT[$z]} ${d}s"
  awk -v d="$d" 'BEGIN { exit !(d >= 15 && d <= 30) }' || { echo "  ! $d s: App Store previews must be 15-30 s" >&2; exit 1; }
done
