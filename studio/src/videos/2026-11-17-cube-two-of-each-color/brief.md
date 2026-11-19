# Build brief: 2026-11-17-cube-two-of-each-color

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-626` (difficulty 5). Answer **6, choice C**.
`narration.json` (51 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on. Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down).
Keep the stage above y ≈ 860 (captions).

Hook pattern: **which is bigger / guess first** (cubes with the two reds opposite vs touching; resolved in sol1-answer L2:
touching 4, opposite 2). Intro = 1 line, 13 words.

The bank has **no figure**. Choices (letters fixed): A 3, B 4, C 6, D 8, E 15.

## Visual vocabulary (one meaning each, whole video)
- **Face names** (used in narration): top, bottom, front, back, left, right. verify.py letters: U, D, F, K, L, R.
  Opposite pairs: top–bottom, front–back, left–right.
- **3D cube**: an oblique/isometric cube (base it on `Cube` + `P` in `studio/src/videos/2026-10-30-ant-on-cube/Composition.tsx`),
  showing top, front and right solid; draw the three hidden faces (bottom, back, left) as **faded "ghost" faces** seen through
  the cube with a dashed outline, OR (simpler and preferred) rely on the net below for the hidden faces. The 3D cube is about
  420 px wide, centred near x ≈ 520, y ≈ 430.
- **Net (the main figure, always beside the 3D cube)**: a cross net, squares 130 × 130 with 6 px gaps, each square labelled
  with its face name (32 px grey, inside the square, top-left): row 2 = left | front | right | back; top sits above front;
  bottom sits below front. Origin: front square top-left at (1150, 330); so left (1014, 330), right (1286, 330),
  back (1422, 330), top (1150, 194), bottom (1150, 466). The net and the 3D cube recolor **in sync**, every time.
  Add small `↔ opposite` brackets only when the narration talks about opposite pairs (sol2 L1): link top–bottom, front–back,
  left–right with three thin colored arcs (violet `#7b61ff`), never green/red.
- **Paint colors** (puzzle colors; use them ONLY for faces): red `#e5484d`, white `#ffffff` with a 3 px `#c9ced6` outline,
  blue `#3e63dd`, green (variant only) `#2b9a66`. Unpainted face = light grey `#e9ecef` with `?`.
  Because red and green are puzzle colors, mark **traps with a ✗ badge + error red text only** and **correct with a ✓ badge / green
  ring on chips or result rows**, never by tinting a face.
- **Turns are real rotations**: every "turn / spin / half turn" line animates the 3D cube actually rotating (ease, ~1 s) and the
  net squares' colors move to their new faces. Never tween colors through blends. Faces move to (verify.py `ROTS`):
  - **spin** (quarter turn about the vertical axis): front → right → back → left → front; top, bottom stay.
  - **half turn about the red–red edge** (sol1-caseB L4): bottom ↔ front, top ↔ back, left ↔ right (verify.py `half`).
    Draw the axis first: a dashed line through the midpoint of the bottom–front edge and the midpoint of the top–back edge.
  - **half turn about the front–back axis** (variant-answer L6): top ↔ bottom, left ↔ right; front, back stay.
  - **third turn around a corner** (variant-answer L3): the three faces at that corner cycle top → front → right → top
    (and the far three cycle the same way).
- **Cube chips**: small 3D cubes (about 150 px) with a mini net under each (squares 34 px), used for case lists and tallies.
- **Tally bar** (sol1, sol2): a row at y ≈ 790 where found cubes drop in as cube chips with a running count.

## Scenes

**intro** (chapter "The question"; one line; figure from frame 0)
- Frame 0: two cubes side by side (left x ≈ 480, right x ≈ 1440), all faces grey `?` except two red faces each:
  left cube red top + red bottom (bottom shown on its mini net / ghost), tag `opposite`; right cube red top + red front, tag
  `touching`. A big `Which gives more cubes?` chip between them, and an empty `? cubes` counter under each. Never a count.

**question** (no chapter)
- The question card goes up at the START of this scene (during L1, the name line) so the full question is on screen by ~8 s:
  "Each face of a cube is painted red, white or blue, with exactly two faces of each color. Two cubes are the same if one can be
  turned to look exactly like the other. How many different cubes are possible?" (≥ 48 px, x 120–1800, top half). The 3D cube
  + net shrink below it (scale ~0.6), faces grey.
- L2 Mark-sweep `red, white or blue` (three swatches pop). L3 Mark-sweep `exactly two faces of each color`; the net fills with
  one example: top red, bottom white, front red, back blue, left white, right blue (any valid one is fine).
- L4 Mark-sweep `turned to look exactly like the other`; the cube does one spin and the net recolors to match.
- L5 choice row `(A) 3  (B) 4  (C) 6  (D) 8  (E) 15` (≥ 56 px), each chip lighting as it's read.

**asked** (no chapter)
- L1 `6 faces`, then three swatch pairs `2 red · 2 white · 2 blue` (numbers 2, 2, 2 on screen), plus a `turning is free` tag with a spin arrow.
- L2 two cube chips that are a spin apart, joined by `=`, tag `count once`; then goal card "Count the truly different cubes"
  (green outline). Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, the question card + choice row still visible.

**sol1-pin** (chapter "Solution 1: pin down the reds")
- L1 the 3D cube + net, all grey; one red face arrives on the bottom (net: bottom square red), pin icon on it.
- L2 the second red "hovers": candidate spots top, front, right, back, left blink in turn (dashed red outline, not filled).
  Number on screen: `4 sides`.
- L3 a spin brings each side to the front (quick ghost spins), the four side candidates merge into front; two case cards
  appear: **Case 1** `reds opposite` (red top + bottom) and **Case 2** `reds touching` (red bottom + front).

**sol1-caseA** (no chapter)
- L1 cube: red top and bottom; the 4 side squares of the net (left, front, right, back) get `?`; tag `2 white + 2 blue`.
- L2 whites on front + back, blues on left + right (across); the opposite brackets flash; cube chip #1 drops into the tally
  (`1`).
- L3 whites on front + right, blues on back + left. Then the four side-by-side placements (front+right, right+back,
  back+left, left+front) flash as ghosts, and a spin carries each onto the first (step by step, quarter turns; no smooth color
  blends). Cube chip #2 into the tally (`2`), tag `Case 1: 2 cubes`.

**sol1-caseB** (no chapter)
- L1 cube: red bottom + front; net squares top, back, left, right get `?` and a bracket `4 faces left`.
- L2 a 2 × 3 grid of six mini nets appears (numbered ①–⑥), white on: ① top+back, ② left+right, ③ top+left, ④ back+right,
  ⑤ top+right, ⑥ back+left. Row `4 × 3 ÷ 2 = 6`.
- L3 blue fills the other two squares in each mini net. A `same cube?` tag.
- L4 draw the dashed red–red edge axis on the 3D cube; the cube does the half turn (real rotation); the two red faces swap
  (arrow labels `bottom ↔ front`).
- L5 arrow labels `top ↔ back`, `left ↔ right` appear next to the net.
- L6 ③ and ④ get joined by an `=` link and merge into one tile; then ⑤ and ⑥ the same.
- L7 ① and ② each get a circular "stays put" arrow and ✓.
- L8 tag `any other turn moves a red`; grid collapses to 4 tiles; row `6 ways → 4 cubes`. Tally: four more cube chips
  (Case 2: 4 cubes).

**sol1-answer** (no chapter)
- L1 row `2 + 4 = 6`; `6` in success green + chime at the END of the line; (C) 6 chip lights green.
- L2 the intro's two cubes return: `opposite` counter fills `2`, `touching` fills `4`, crown on touching, tag `touching wins!`.

**sol2** (chapter "Solution 2: sort by opposite faces")
- L1 net with the three violet opposite-pair arcs (top–bottom, front–back, left–right), tag `3 opposite pairs`.
- L2 row card **All 3 colors opposite** → cube: red top/bottom, white front/back, blue left/right → `1`.
- L3 row card **Exactly 2** → red top/bottom + white front/back, then left/right flash: they're opposite too, so blue is as
  well. Big ✗ `impossible`, count `0`.
- L4 row card **Exactly 1** → red top/bottom, whites side by side (front + right) → `1` (whites-across is crossed: "can't be
  across").
- L5 the Exactly-1 card triples: the same cube with red, white or blue as the opposite pair → `× 3 = 3`.
- L6 row card **None** → the two cube chips ③ (white top+left) and ⑤ (white top+right) from case 2.
- L7 a vertical mirror line between the two chips; one reflects into the other (left ↔ right flip). Glove icons optional.
  `2` and the tag `no turn matches them`.
- L8 row `1 + 3 + 2 = 6` ✓ (quiet chime).
- L9 card "Colors in pairs → sort by opposite faces" (green outline).

**traps** (chapter "Common traps")
- Choice row at the top; each wrong chip gets a ✗ badge when its trap starts.
- L1 chip A `3`: the three sol2 kind cards (all / one / none) with `1` each; row `1 + 1 + 1 = 3` ✗.
- L2 chip B `4`: the Exactly-1 card loses its `× 3`; row `1 + 1 + 2 = 4` ✗, the missing `× 3` blinks.
- L3 chip D `8`: the six-mini-net grid from case 2 with no merging; row `2 + 6 = 8` ✗, the half-turn icon crossed out.
- L4 chip E `15`: on the net, red pairs placed without turning; row `6 × 5 ÷ 2 = 15` ✗, tag `forgets turning`.
- L5 habit card: "Pin one face down first. Then ask: which turns are left?"
- Every trap row must stay true after a strike-through: strike the whole row including the result, or only the ✗ badge.

**variant** (chapter "Your turn: three red faces")
- Question card: "Paint three faces of a cube red, one white, one blue and one green. Two cubes are the same if one can be turned
  to look exactly like the other. How many different cubes are possible?" (no choices); the 3D cube + net with grey faces and
  four swatches `3 red · 1 white · 1 blue · 1 green`.

**try2** pause card `<Countdown seconds={5}>`, the variant card still visible. Show no case cubes here.

**variant-answer** (chapter "Three reds: the answer")
- L1 net + cube: reds on top, front, right (one from each opposite pair; the violet opposite arcs show each pair has one red);
  on the 3D cube, ring the corner where the three reds meet. Case card **reds at a corner**.
- L2 the far corner (bottom, back, left) rings; white, blue, green fill it; row `3 × 2 × 1 = 6 orders`.
- L3 the cube does a third turn around the red corner (real rotation); the three far colors cycle; six order tiles group
  into 2 groups of 3; `6 ÷ 3 = 2` and two cube chips (they're mirror images; a thin mirror line between them is enough).
- L4 new case card **two reds opposite**: reds on top, front and bottom (a band).
- L5 the back square rings (opposite the middle red, the front); it cycles white / blue / green; `3 choices`.
- L6 the other two colors on left and right; the half turn about the front–back axis swaps them (real rotation), `=` link;
  `3 cubes` (three cube chips).
- L7 row `2 + 3 = 5`; `5` in success green + chime at the END of the line.

**recap** (chapter "Recap")
- L1 card row 1: "Pin one face down. Sort the cubes by what sits on opposite faces." (mini: cube with a pinned red bottom).
- L2 card row 2: "Mirror images can be two different cubes. Check whether a turn matches them." (mini: the two mirror chips).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />` (0-based line index 2).

## Numbers that must be on screen per line (shown == said)
- question L3: 2 (two faces each); L5: 3, 4, 6, 8, 15. asked L1: 6 faces, 2, 2, 2.
- sol1-pin L2: 4 (sides). L3: 2 (cases: Case 1 / Case 2 labels).
- sol1-caseA L1: 4 sides, 2 white, 2 blue; L2: 1; L3: 2 (second cube).
- sol1-caseB L1: 4 faces; L2: 4 × 3 ÷ 2 = 6; L3: 2 (blue gets two), 6; L4: 2 reds; L8: 6 → 4.
- sol1-answer L1: 2 + 4 = 6; L2: 4, 2.
- sol2 L1: 3 pairs; L2: 3 colors, 1; L3: 2, 0 / impossible; L4: 1; L5: × 3 = 3; L6: (chips from case two); L7: 2;
  L8: 1 + 3 + 2 = 6.
- traps L1: 3, 1 + 1 + 1; L2: 4, 1 + 1 + 2; L3: 8, 2 + 6; L4: 15, 2 reds, 6 × 5 ÷ 2.
- variant: 3 red, 1, 1, 1. variant-answer L1: 3 reds; L2: 3 × 2 × 1 = 6; L3: 6 ÷ 3 = 2; L4: 2 reds; L5: 3; L6: 2 colors, 3;
  L7: 2 + 3 = 5.
- Never show 6 as a cube total, never light choice (C), and no `= 6` result row before sol1-answer L1. "6 ways" (caseB L2–L3,
  L8) and "6 faces" (asked L1) are counts and must be shown when said. Never show a case-2 count of 4 cubes before caseB L8.
  Never show 5 or any variant case count before variant-answer.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Reds together or apart?"** Figure: two big 3D cubes, the left with red top + red front
(touching, the other visible face grey `?`), the right with red top and a red bottom shown as a ghosted face (opposite, other
faces grey `?`), a small `vs` between them. The hidden red must READ AS RED at phone size: draw the opposite cube see-through
with the bottom face filled red at ~60% and a solid outline, or as the top plus an exploded bottom slab offset below the cube.
Same treatment for the intro's frame-0 `opposite` cube. Check the poster at scale 0.25. No counts, no choice value, no nets of finished cubes, no captions, no choice row.

## meta.json text (step 7)
- **title** (64 chars): `AMC 8 Practice: Counting Painted Cubes — Reds Together or Apart?`
- **description**:
  ```
  AMC 8 practice problem on counting painted cubes when turning a cube does not make a new one, solved by pinning down one face and by sorting colors on opposite faces. (Level 5 of 5)
  Each face of a cube is painted red, white or blue, with exactly two faces of each color. Two cubes are the same if one can be turned to look exactly like the other. How many different cubes are possible?
  Vantee pins one red face down, checks which turns are left, and watches out for mirror images. Then try a cube with three red faces yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `Each face of a cube is painted red, white or blue, with exactly two faces of each color. Two cubes are the same if one can be turned to look exactly like the other. How many different cubes are possible?\n(A) 3  (B) 4  (C) 6  (D) 8  (E) 15\n\nComment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_mock_test_template:c2-626`
