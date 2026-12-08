# Builder brief: 2026-12-07-ai-closeness ("The Math Inside AI" ep 3, "How Close Is Close?")

Read `.claude/skills/math-ai/SKILL.md` (series rules), then follow `.claude/skills/math-explainer/SKILL.md` steps 4–7
(voice + voice checks + name check, scenes, stills, render). `narration.json` + `verify.py` are the contract: no maths
or meaning changes; reword only lines TTS mishears, and list each rewording. The `last-answer` and `challenge` scenes
are inserted by `.claude/skills/math-formula/scripts/challenges.py` (before `summary`): don't edit them by hand; draw
them with `lib/Challenge.tsx` exactly as `2026-12-07-ai-pixels` / the formula videos do. After TTS, run
`python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-12-07-ai-closeness` once to refresh the meta.json
chapter list. Packaging (thumbnail variants, gen_image prompts, the first-15-s promise): `videos/2026-12-07-ai-closeness/packaging.md`.

## Data (copy from verify.py; never type other numbers)
- Map 0–10 × 0–10. Across (x) = "how energetic" (0 = very calm, 10 = full of energy); up (y) = "how happy"
  (0 = sad, 10 = very happy). y grows UP on the map (flip for SVG).
- `SONGS`: A (2, 3) = the song you liked (green `AI.glow`, small white heart), B (5, 7) (blue `#6fa8ff`), C (8, 3)
  (coral `#ff8a7a`; amber is kept for walking paths). Dots ≥ 48 px, letter labels ≥ 44 px. Song names are only "Song A/B/C": no titles, no artists.
- Walking: A→C 6 across + 0 up = 6; A→B 3 across + 4 up = 7. Straight: A→C 6; A→B 5 (9 + 16 = 25 = 5 × 5).
- Squares card (light background, NOT on the map; the slanted square would leave the 0–10 map): triangle
  P (0,0), Q (3,0), R (3,4), right angle at Q; `SQ_ACROSS` (9 tiles, below the across side), `SQ_UP` (16 tiles, right of
  the up side), `SQ_SLANT` (25 tiles, a tilted 5 × 5 grid on the slanted side, outward/upper-left). Vertices in verify.py.
- try2: a 6-across / 8-up right triangle on a light grid card (`TRY2` dots (3,1) → (9,9) if you place it on a grid;
  coordinates are NOT shown or said).
- Scale: differences 2, 3, 6 → 4 + 9 + 36 = 49 → 7. Box points `p3` (1, 2, 3), `q3` (3, 5, 9) if you draw them.

## Assets
- `studio/public/2026-12-07-ai-closeness/headphones.jpg` (1:1) and `headphones-wide.jpg` (16:9): make them with the two
  `tools/gen_image.py` commands in `packaging.md` (exact prompts there). Check for stray text/logos; regenerate if any.
  The thumbnail and the intro use the SAME photo.
- `lib/AIView.tsx`: `AIPanel`, `Glow`, `AI` colours, `AIThumbFrame`. Copy how `2026-12-07-ai-pixels/Composition.tsx`
  wires `Thumb` (prop `v`), the dark/light worlds and `SignOff`.

## Look
- **Two worlds**: the song map is the AI's view: always on the dark `AIPanel`, dots glowing, grid lines faint, axis
  labels small and calm ("calm → energetic" under the x axis, "sad → happy" beside the y axis, numbers 0, 5, 10 on each
  axis at ≥ 36 px). Teaching cards (squares, pause cards, math-used, challenge, summary text) on the light Vantee
  background. Crossfade between worlds.
- Map ≈ 760 px square, left or centre; the right side holds the working ("8 − 2 = 6", "3 + 4 = 7") at ≥ 56 px.
- Paths: walking = amber dashed stair path along grid lines (across first, then up), rounded joins; straight =
  solid glowing line in the target song's colour, with a small ruler tick pattern. Labels on dark pills ≥ 56 px.
- Every number said is on screen at that moment; nothing said is missing. Captions bottom; keep the stage above y ≈ 860.
- Two strong motion beats only: **squares L3** (the 9 + 16 tiles fly into the slanted square: the aha) and **scale
  L1** (the flat map tilts into a 3D box: the whoa). Everything else is calm builds.

## Scene by scene (line numbers 0-based within the scene)
- **intro** (dark): frame 0 = `headphones-wide.jpg` full frame (the thumbnail's photo), slow push-in; a small generic
  "now playing" card bottom-right: a rounded dark card, a note icon, "Song A", a filled heart (no app UI, no logo).
  L1 at "on a map": the card shrinks into the green A dot as the photo fades to the `AIPanel` map; B and C pop in;
  at "seven steps away" draw the amber stair path A→B with label "7"; at "C is six" the straight line A→C in C's coral with label "6"
  (it runs along the row). This is thumb a in motion. L2: a big white "?"
  pops between B and C; at "Not so fast!" a small red "!" stamp on the "6". Done by ≈ 0:09.
- **hello** (light): Vantee name line; L1 two mini icons side by side: a stair path ("walk") and a straight ruler
  ("fly"), with a flip arrow between two trophies (B / C). No numbers.
- **song-map** (dark): L0 recap ep 2 in one shot: a few faint word dots (e.g. "cat", "dog", "car", "truck" as small
  glowing dots with labels) on the panel, a soft ring around two close ones with the label "close = similar"; then
  they fade. L1 an empty 0–10 map fades in; a ruler icon with "?" and the text "How do we MEASURE close?". L2 the x
  axis lights up with "calm" at 0 and "energetic" at 10 (numbers 0 and 10 visible). L3 the y axis: "sad" at 0,
  "happy" at 10. L4 dot A drops in at (2, 3), guide lines to the axes, label "(2, 3)". L5 B at (5, 7) "(5, 7)", then C
  at (8, 3) "(8, 3)". L6 a corner chip "tiny, made-up map" + "plays the closest song".
- **walking** (dark): L0 the grid lines brighten like streets; a small walker dot. L1 the walker moves from A along
  the row to C, one cell per beat (6 steps, a step counter 1…6); working "8 − 2 = 6". L2 "up: 3 − 3 = 0". L3 "6 + 0 =
  6" and the amber stair label "walk 6" on the path.
- **try1** (pause, light card with the map thumbnail on it): the map with A and B only, NO path drawn, question
  "Walking distance from A to B?", `<Countdown seconds={5}>`. Don't show 3, 4 or 7.
- **try1-answer** (dark): L0 walker A→(5, 3), "5 − 2 = 3"; L1 walker (5, 3)→B, "7 − 3 = 4"; L2 "3 + 4 = 7", amber
  path labelled "walk 7"; at "Song C wins" a small trophy on C and a score chip "walk: C 6 · B 7".
- **straight** (dark): L0 a small bird icon flies straight from A toward the songs (simple flat bird, no motion
  clutter). L1 the straight line A→C glows over the walking path (they coincide): label "straight 6". L2 the straight
  line A→B is drawn over the stair path (B colour); a "< 7" tag. L3 a square-corner mark at (5, 3); the triangle A,
  (5, 3), B fills softly; label "right triangle"; side labels "3" and "4".
- **squares** (light, the big teaching card): the 3-4-5 triangle large (unit ≈ 70 px) from `P, Q, R`, sides "3", "4".
  L0 three square outlines grow out of the sides (`SQ_ACROSS`, `SQ_UP`, `SQ_SLANT`), no tiles yet. L1 `SQ_ACROSS` fills
  with 9 green unit tiles row by row; "3 × 3 = 9". L2 `SQ_UP` fills with 16 blue tiles; "4 × 4 = 16". L3 **the aha**:
  the 9 green + 16 blue tiles lift off, rotate to the slant's angle and fly into the tilted 5 × 5 grid of `SQ_SLANT`,
  filling all 25 slots (colours kept: it visibly holds both); "9 + 16 = 25"; chime at the end of the line. L4 "side ×
  side = 25", then "5 × 5 = 25", the slanted side gets the label "5". L5 a title chip "Pythagorean theorem" and a
  small general picture: a right triangle with "a² + b² = c²" under the words "every right triangle" (the only formula
  on screen; it is not said, it is the school name for the picture).
- **flip** (dark, map + scoreboard): L0 a two-row scoreboard beside the map: "walk: C 6 · B 7" with C highlighted.
  L1 the second row "straight: B 5 · C 6" with B highlighted; the trophy jumps from C to B (a quick flip). L2 the two
  paths to B glow together: stair "7" and straight "5". L3 a chip "choosing the measure = an AI engineer's job".
- **try2** (pause, light): a grid card with a right triangle 6 across, 8 up between two song dots (no coordinates);
  sides labelled "6" and "8"; question "Straight-line distance?"; hint chip "build the squares"; countdown 5. No 10,
  36, 64, 100 or 14 before try2-answer.
- **try2-answer** (light): L0 squares drawn on the 6 and 8 sides, "6 × 6 = 36", "8 × 8 = 64" (tiles optional, small).
  L1 "36 + 64 = 100" (the slanted square fills). L2 "10 × 10 = 100", slanted side labelled "10". L3 the stair path
  "6 + 8 = 14" with a red ✗ "walking, not straight".
- **scale** (dark): L0 a third axis label "how loud" appears beside the map. L1 **the whoa**: the flat map tilts back
  into a 3D box (CSS 3D transform or a drawn isometric box), the dots rise to different heights and float inside.
  L2 two songs in the box with a dashed box between them, edges labelled "2", "3", "6". L3 "2 × 2 = 4, 3 × 3 = 9,
  6 × 6 = 36" then "4 + 9 + 36 = 49". L4 "7 × 7 = 49" → straight line through the box labelled "7"; chip "same trick, one
  more square". L5 zoom out: each song becomes a long horizontal strip of many small number cells (a "song card" with
  a row of 30+ unlabelled glowing bars; do NOT write a count like "100 numbers"); label "many numbers". L6 the 3D box
  fades; under two strips, cell-by-cell "square, add" ticks run left to right. L7 a small row of three outlined
  "ruler" icons, one lit ("square and add") and two dim with "?" (other ways; don't name them).
- **limit** (dark): L0 the map with your song and a cluster of very close songs (same colour); the app picks the closest
  every time: a loop arrow. L1 a playlist strip of identical-looking song chips "same, same, same…". L2 one chip from
  farther away on the map slides into the strip with a sparkle label "something new".
- **math-used** (light): 4 chips, one per phrase: "Coordinates (2, 3)", "Subtracting 8 − 2", "Walking: 3 + 4",
  "Pythagorean theorem 3² + 4² = 5²"; card footer "Grade 5–8 math" + the Vantee.ai logo (`BrandMark`). L3: the chips
  gather into one row beside a small music note.
- **last-answer / challenge**: rendered from their `data` as in ep 1.
- **summary**: thumb-a style split (headphones photo left, the map with the straight line to B labelled "5" right), text
  "Close = small distance on the map." L1: `SignOff` text "Keep measuring!" with a small chip "Next: the tiny decider".

## Checks before the full render
`python3 studio/src/videos/2026-12-07-ai-closeness/verify.py` (must print "all checks pass"). Then
`node studio/stills.mjs 2026-12-07-ai-closeness --out <dir> --lines --sheets < /dev/null` and look at every sheet:
every said number on screen, nothing over the captions, labels not overlapping dots/paths, no answer early (7 before
try1-answer, 10 before try2-answer, never the challenge's answer outside its reveal), the dark / light worlds
consistent, no brand marks in the photo. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-12-07-ai-closeness <poster_seconds>`
(poster comes from `Thumb`, default `v` = "a").

## Thumb (3 variants, default a): see `videos/2026-12-07-ai-closeness/packaging.md` for the exact layouts
- a "Which Is CLOSER?": headphones photo + map with stair "7" to B, straight "6" to C, big "?".
- b "5 or 7?": headphones photo + A and B only, straight "5" and stair "7".
- c "Just a TRIANGLE?": small photo + the glowing 3-4-5 triangle with 9 / 16 / 25 tile squares.
Render each: `VNT_ONLY=2026-12-07-ai-closeness npx remotion still src/index.ts 2026-12-07-ai-closeness-thumb ../videos/2026-12-07-ai-closeness/thumb-<v>.jpg --props='{"v":"<v>"}' --image-format=jpeg < /dev/null` (from `studio/`).

## Chinese twin (`2026-12-07-ai-closeness-zh`)
`studio/src/videos/2026-12-07-ai-closeness-zh/narration.json` is written (same scene ids and line counts). On-screen
words in Chinese: axes "安静 → 有活力", "伤感 → 开心", "歌曲A/B/C", "走路距离", "直线距离", "直角三角形", "勾股定理",
"多响" (third axis), "很多个数", "来点新鲜的"; series label `AI里的数学`; thumbnail hooks a "哪首更近？", b "5还是7？",
c "就是个三角形？". Covers via a `Cover({ wide })` export in the zh Composition, as `2026-12-07-ai-pixels-zh`.
