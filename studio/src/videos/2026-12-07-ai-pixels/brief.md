# Builder brief: 2026-12-07-ai-pixels ("The Math Inside AI" ep 1)

Read `.claude/skills/math-ai/SKILL.md` (series rules), then follow `.claude/skills/math-explainer/SKILL.md` steps 4–7
(voice + voice checks + name check, scenes, stills, render). `narration.json` + `verify.py` are the contract: no maths
or meaning changes; reword only lines TTS mishears, and list each rewording. The `challenge` scene was written by
`.claude/skills/math-formula/scripts/challenges.py`: don't edit it by hand (rendered with `lib/Challenge.tsx` as in
formula videos; find one with `grep -l '"challenge"' studio/src/videos/*/narration.json` and copy how its Composition draws it).
After TTS, run `python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-12-07-ai-pixels` once to refresh the
meta.json chapter list.

## Data and assets (all already made)
- Kitten photo `studio/public/<slug>/cat.jpg` (2048², dark background); `cat-thumb.jpg` = the thumbnail crop.
- `grids.json` in this folder: `{"8"|"12"|"16"|"24"|"thumb16": {n, gray[][], rgb[][][]}}`, the photo box-averaged
  (`videos/<slug>/pixels.py`). Use these numbers; never type pixel values by hand.
- `lib/AIView.tsx`: `AIPanel` (dark series panel), `NumberGrid` (cells with brightness numbers; `mosaic` = real colours,
  white numbers), `Glow`, `AI` colours. The existing `Thumb` in `Composition.tsx` stays as is (variant b default).
- Smiley / heart grids: `SMILEY` / `HEART` in `verify.py` (1 = on = white, 0 = off = black). Copy them into the TSX.

## Look
- **Two worlds**: the AI's view (numbers, grids of the photo) is always on the dark `AIPanel` style, glowing; teaching
  cards (pause cards, the math-used card, challenge, summary text) on the light Vantee background as in other videos.
  Full-screen dark scenes are fine for intro / kitten-gray / ai / darker; transitions between worlds: a quick crossfade.
- Toy grids (8×8): big square cells (≥ 70 px), numbers 0/1 at ≥ 48 px. "On" cells = white with a soft green glow,
  "off" cells = near-black, on the dark panel.
- Every number said must be on screen at that moment (math-explainer rule). Captions as usual (bottom; keep stage above y ≈ 860).
- One strong motion beat: the scan line turning the photo into numbers (intro), reused once in `darker`.

## Scene by scene (line numbers 0-based within the scene)
- **intro** (dark): frame 0 = `cat.jpg` big, centred (≈ 760 px), as on the thumbnail. L0: hold the photo, slight slow
  push-in. L1 at "It only gets this": a green glowing scan line sweeps left→right (≈ 1 s) and behind it the photo is
  replaced by `NumberGrid` of `grids["16"]` with `mosaic` (same size and place, so the cat stays visible as a mosaic),
  then the mosaic tint fades down (tint → 0.35) so the numbers dominate. This is thumbnail b in motion: must be done by ≈ 0:08.
- **hello**: Vantee name line, then L1 with two small icons: picture → numbers, numbers → picture (arrows both ways).
- **pixels** (dark): the photo again; L0 zoom into the eye area: crossfade through `grids["24"]` then `grids["12"]`
  drawn as plain colour squares (no numbers, `rgb` fill) so the squares get visibly bigger: "tiny squares". L1 highlight one
  square with a ring + label "1 pixel". L2 show row / column brackets ("row", "column") on the 12×12 squares.
- **smiley** (dark): 8×8 empty grid, label "8 × 8". L1: all cells show "0" and black, a legend chip "0 = off = black".
  L2: legend "1 = on = white", the `1`s are typed in (row by row, quick). L3 at "Light up every one": cells with 1 flip
  to white in a ripple; the smiley appears. L4: numbers only (cells dim, numbers bright). L5: "8 × 8 = 64" big beside the grid.
- **try1** (pause): the HEART grid as 0/1 numbers only (no colours), pause card with `<Countdown seconds={5}>`, question
  "What picture is hiding?" Don't light anything before try1-answer.
- **try1-answer**: L0 light the 1s row by row (8 quick steps), L1 heart complete + chime at END of the line, label "♥".
  L2: small icon row "numbers → screen → picture".
- **gray**: L1 a gradient bar black→white with ticks 0, 64, 128, 192, 255 (numbers at ≥ 48 px), L2 labels "black"
  at 0, "white" at 255, "gray" between. L3 "0 … 255 → 256 shades". L4 "256 = 2×2×2×2×2×2×2×2" (eight 2s, each popping in).
- **kitten-gray** (dark): `NumberGrid grids["12"]` in GRAY (cells filled with the gray value, numbers on top; build a
  gray version, the `rgb` tint must not be used here), ≈ 720 px. L1 ring the top row + side columns, label "12–25".
  L2 ring the 196 cell (find it in the data; the max), label "196". L3 highlight row 6 and ring cells (6,4)=98 and
  (6,7)=106. L4 crossfade the photo's eyes over those two cells briefly (the photo aligned under the grid at 40% opacity).
  L5 a two-row key: "dark → small", "bright → big".
- **color** (light or dark): L1 three channel bars R / G / B. L3 one fur cell = `grids["12"].rgb[4][7]` = (219, 147, 77)
  (verify.py `FUR`): ring it on the colour mosaic, then three bars filling to 219 / 147 / 77 of 255, numbers shown.
  L4 the three lights (red, green, blue circles, `mix-blend-mode: screen`) at those strengths overlap into the orange
  swatch. L5 full red + full green circles overlap → yellow centre. L6 add full blue → white centre. Label "light, not paint".
- **count**: L1 the photo with a width bracket "2048 px" and height bracket "2048 px".
- **try2** (pause): "About how many pixels?" + "2048 × 2048", hint chip "round first", countdown 5.
- **count-answer**: L0 "2048 ≈ 2000" twice, then "2000 × 2000 = 4,000,000" (2 × 2 = 4 highlighted, then 6 zeros counted
  in). L1 "≈ 4 million pixels". L2 "2048 × 2048 = 4,194,304" exact (smaller, under it). L3 "× 3 colors = 12,582,912 ≈ 12.5
  million numbers". L4 "for ONE photo" stamp.
- **ai** (dark): L0 the photo shrinks to a small square labelled "224 × 224". L1 brackets "224" on two sides. L2
  "224 × 224 × 3 = 150,528". L3 a stream of numbers flows from the square into a box labelled "AI" (a plain rounded box,
  no brain, no robot), out comes a label "cat ✓" (no percentages, no confidence numbers). L4 the box gets a "?" sticker:
  "how?" Credit line small under the square: "ResNet (He et al., 2015)".
- **darker** (dark): side by side: `grids["12"]` gray grid (left) and the same grid with every value halved, rounded down
  (right; compute `v >> 1` in TSX), photo thumbnails above each (right one = the photo at 50% brightness via CSS filter
  `brightness(0.5)`). L1 the scan line sweeps the right grid to change it. L2 ring 196 → 98, L3 ring eye 98 → 49
  (eye cell (6,4)). L4 "every number changed" with all right cells flashing once. L5 an outline of the cat's edge (where
  dark meets bright) traced on both grids in the same place: same pattern.
- **math-used** (light): 4 chips appear one per phrase: "Grids", "Multiplying 8 × 8", "Estimating 2000 × 2000",
  "Halving 196 → 98"; card footer "Grade 5–6 math" + the Vantee.ai logo (`BrandMark`). L3: chips gather into one row.
- **challenge**: rendered from its `data` as in the formula videos.
- **summary**: thumbnail-b style split (photo half / numbers half, `cat-thumb.jpg` + `grids.thumb16`), text "To a
  computer, every picture is a grid of numbers." L1: `SignOff` text "Keep exploring!" with a small "Next: words → numbers" chip.

## Checks before the full render
`node studio/stills.mjs 2026-12-07-ai-pixels --out <dir> --lines --sheets < /dev/null` and look at every sheet: every said number on
screen, nothing over the captions, no overlapping labels, the answer (heart, 4 million, 300) never shown early,
the dark / light worlds consistent. Then `.claude/skills/math-explainer/scripts/render.sh 2026-12-07-ai-pixels <poster_seconds>`
(poster comes from `Thumb`; give any seconds).
