#!/usr/bin/env bash
# Step 7 in one command: render, loudnorm to -14 LUFS, poster (the `<slug>-thumb` still when Composition.tsx exports Thumb).
#   render.sh <slug> <poster_seconds>
#   render.sh <slug> - short      the vertical short -> short.mp4 (markers short.render.*, no poster)
#   (a *-zh slug always renders the China cut into video.mp4 / short.mp4, so it needs no cn run)
#   render.sh <slug> - video|short cn   China cut (no domain on screen) -> video-cn.mp4 / short-cn.mp4 (markers *-cn.render.*)
#   render.sh <slug> - short promo      YouTube promo cut (coupon card, lib/Brand.tsx PROMO) -> videos/<slug>/promo/short.mp4
# Renders queue for ONE render slot (flock), so parallel builders never need a `ps` check.
# ponytail: 1 slot keeps the machine free for other work; add slot2 back to the loop if renders become urgent.
# Ends with videos/<slug>/render.done or render.failed; the log is videos/<slug>/render.log.
set -uo pipefail
slug=$1; poster=${2:-30}
export VNT_ONLY=$slug  # bundle only this video (remotion.config.ts), not all 700+
comp=$slug; name=video; m=render  # m = marker/log prefix
[ "${3:-}" = short ] && comp=$slug-short && name=short && m=short.render
props=()
[[ $slug = *-zh ]] && props=(--props='{"cn":true}')  # Chinese videos are for China: never a domain on screen
[ "${4:-}" = cn ] && name=$name-cn && m=$name.render && props=(--props='{"cn":true}')
root=$(cd "$(dirname "$0")/../../../.." && pwd)
out=$root/videos/$slug
[ "${4:-}" = promo ] && out=$out/promo && props=(--props='{"promo":true}')  # YouTube promo cut -> videos/<slug>/promo/short.mp4
mkdir -p "$out"; rm -f "$out/$m.done" "$out/$m.failed"
exec >"$out/$m.log" 2>&1
trap '[ -f "$out/$m.done" ] || touch "$out/$m.failed"' EXIT
set -e

# safety net: Remotion bundles left in /tmp by killed processes (a killed run never deletes its own; 1.5 TB on 2026-12-01)
find "${TMPDIR:-/tmp}" -maxdepth 1 -name 'remotion-webpack-bundle-*' -mmin +120 -exec rm -rf {} + 2>/dev/null || true
locks=/tmp/vnt-render-locks; mkdir -p "$locks"
echo "waiting for a render slot $(date +%T)"
long_waiting() {  # a full video whose log still ends at "waiting for a render slot"
  for l in "$root"/videos/*/render.log; do tail -n 1 "$l" | grep -q '^waiting for a render slot' && return 0; done
  return 1
}
t0=$SECONDS
while :; do  # full videos go first, but a short stops yielding after 15 min so a long queue can't starve it
  if [[ $name = short* ]] && (( SECONDS - t0 < 900 )) && long_waiting; then sleep 10; continue; fi
  exec 9>"$locks/slot1"; flock -n 9 && break
  sleep 10
done
echo "rendering $(date +%T)"
cd "$root/studio"
npx remotion render src/index.ts "$comp" "$out/$name.raw.mp4" --concurrency=4 "${props[@]}" < /dev/null
exec 9>&-  # free the slot before the cheap ffmpeg steps

ffmpeg -y -loglevel error -i "$out/$name.raw.mp4" -c:v copy \
  -af loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.8:level=false -ar 48000 -c:a aac -b:a 192k "$out/$name.mp4"
rm "$out/$name.raw.mp4"
if [ "$name" = video ]; then  # poster.jpg = the YouTube thumbnail: the designed Thumb still if the video exports one
  if grep -q 'export const Thumb' "src/videos/$slug/Composition.tsx"; then
    npx remotion still src/index.ts "$slug-thumb" "$out/poster.jpg" --image-format=jpeg --jpeg-quality=92 "${props[@]}" < /dev/null ||
      ffmpeg -y -loglevel error -ss "$poster" -i "$out/video.mp4" -frames:v 1 "$out/poster.jpg"  # never lose a finished video to a bad Thumb
  else
    ffmpeg -y -loglevel error -ss "$poster" -i "$out/video.mp4" -frames:v 1 "$out/poster.jpg"
  fi
fi
ffprobe -v error -show_entries format=duration -of csv=p=0 "$out/$name.mp4"
touch "$out/$m.done"
# a video made for the vnt app first carries "mp4": "pending" in meta.json; the full render clears it
[ "$m" = render ] && python3 -c 'import json,sys; p=sys.argv[1]; m=json.load(open(p)); m.pop("mp4",None) and open(p,"w").write(json.dumps(m,indent=1,ensure_ascii=False)+"\n")' "$out/meta.json"
echo "done $(date +%T)"
