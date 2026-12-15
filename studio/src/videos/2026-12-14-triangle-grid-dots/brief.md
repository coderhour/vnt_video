# Build brief: 2026-12-14-triangle-grid-dots

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-228` (difficulty 5). Answer **190** (choice B,
index 1). Variant (triangle (0,0), (12,0), (0,9)) answer **43**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different, space publishing):** `2026-11-01-lattice-triangle-10` (AMC 10: same right triangle
on the axes, inverse question, used "copy + flip into a rectangle, subtract slant dots, halve") and
`2026-12-01-slanted-parallelogram-dots` (AMC 8: column-by-column count + Pick's rule). Here Solution 1 is the new
"dot sandwich" (two diagonal rows of dots), Solution 2 is a half-turn SPIN (rotation animation, not a mirror flip), and
Pick's rule is not used at all.

Bank prompt (verbatim on the question card): "A right triangle has corners at \((0,0)\), \((20,0)\) and \((0,21)\). How many
points with whole-number coordinates are strictly inside the triangle?"
Choices (in this order, lettered A–E): 180, 190, 200, 209, 210.

Hook pattern: **direct challenge** ("Dmitri dares you: count every grid dot inside his triangle before he does."). No size
claim, no method named, no choice ruled out.

## Timing rule
Intro is one line (~5 s). The full prompt card AND the answer-choice row (A–E chips) must be on screen by ~8 s: bring
both in at the start of `question` L1 ("Hi, I'm Vantee."), then highlight each chip as `question` L4 reads it.

## Global rules
- Never show 190, a ✓ on the 190 chip, the staircase tint, the second triangle / rectangle, 380, or 210 (area) before
  `sol1-count` L4. The 190 chip turns green on `sol1-count` L4 (chime at END of line).
- Before the pause (intro, question, asked, try1): the grid dots inside and outside the triangle are all the same faint grey;
  no row/column highlighting, no counts, no area. Only labels: 0, 20, 21 on the axes (and corner labels (0, 0), (20, 0),
  (0, 21) on the card). The figure is drawn true to scale: that's fine here, because no labelled length, sum or area can be
  used as a ruler for a dot count (verify.py notes this; 20 and 21 are far from every choice), and 190 dots can't be counted
  in the 5 s pause.
- Never show the variant answer 43, 86, "2 dots on the side", (4, 6) or (8, 3) before `variant-answer`.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use `\dfrac` for 21/20, 1/20, 19/20 (never `\tfrac`).
  Never write chained equations (`19 × 20 = 380 ÷ 2 = 190` is forbidden: split into `19 × 20 = 380` and `380 ÷ 2 = 190`).
- Trap cards: error red `#ef4343`; correct count: success `#21c45d`. Primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals (`sol1-count` L4, `sol2` L8, `variant-answer` L5): chime at the END of the line.

## Shared figure: the grid
Math-style coordinate plane (y up). Unit = 32 px. Origin at (x=160, y=820). So point (x, y) → px (160 + 32x, 820 − 32y).
(0,21) → (160, 148); (20,0) → (800, 820). Dots radius 4 px, grey `#c9c9c9`, for x = 0..21, y = 0..22. Axes dark.
Triangle outline 4 px `#333`, fill a very light green (`#0cc281` at 8%). The slanted side is the hero line: draw it 5 px
in `#7b61ff`. Axis labels 48 px: "20" under (20,0), "21" left of (0,21), "0" at the origin. The right half of the frame
(x > 880) is the text/equation panel.
Zoom: in `sol1-slant` and `sol1-sandwich` zoom the figure 2.2× onto the top-left corner (x 0..6, y 14..21) so the slant
visibly passes between dots; zoom back out for `sol1-count`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the grid with the triangle already drawn (the slanted side draws itself in the first 0.5 s at most). A small
challenge pill "Dmitri's dare" top-right, and a stopwatch icon. No numbers except the axis labels 0, 20, 21.

### question, 4 lines
- L1: figure slides left / scales to fit x < 860; prompt card (verbatim) on the right, choice row A–E under it (all
  visible from here, by ~6–7 s).
- L2: highlight the three corners on the figure in turn (pulse dots at (0,0), (20,0), (0,21)) and in the prompt.
  Numbers: 0, 20, 21.
- L3: highlight "strictly inside" in the prompt.
- L4: each choice chip pulses as it's read: 180, 190, 200, 209, 210.

### asked, 2 lines
- L1: one example dot (3, 5) pops in green with label "(3, 5)"; then the two legs glow along the axes. Numbers: 3, 5.
- L2: a few dots on the sides (e.g. (0, 7), (5, 0), and the corner (0, 0)) flash red with an ✗ and the tag "on a side: doesn't
  count"; one interior dot flashes green ✓. Don't put a red ✗ on any point of the slanted side: no dot lies on it
  (except its two corners). Numbers: 3 (the "three sides" chip).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` (seconds == hold), prompt card + choices still visible, calm.

### sol1-slant (chapter "Solution 1: the dot sandwich"), 4 lines
Zoomed figure (top-left corner).
- L1: a marker runs along the slant from (0,21) to (20,0) (zoom out briefly or show the full mini-map inset). Labels "21",
  "x = 20". Numbers: 21, 20.
- L2: one step staircase triangle under the slant at x = 0→1: "1 across, drops \dfrac{21}{20}", then the row
  `\dfrac{21}{20} = 1 + \dfrac{1}{20}`. Numbers: 21, 20, 1, 1/20.
- L3: the upper diagonal row of dots x + y = 21 lights up in **red-orange outline**: (1,20), (2,19), … (only (1,20) and
  (2,19) labelled). Numbers: 1, 20, 2, 19.
- L4: in the zoom, show at x = 1 the slant height `20 − \dfrac{1}{20}`, at x = 2 `19 − \dfrac{2}{20}`: tiny gap arrows from
  each upper-row dot down to the slant; the upper-row dots get "outside" tags (red). Numbers: 1, 1/20 (on screen also the
  heights; keep them small labels on the figure, 48 px).

### sol1-sandwich, 4 lines
- L1: the lower diagonal row x + y = 20 lights up green: (1,19), (2,18), … (19,1) (labels on (1,19), (2,18), (19,1)).
  Numbers: 1, 19, 2, 18.
- L2: a dashed copy of the slant slides down one whole step to touch the lower row, then fades back (arrow "1 whole step").
  Numbers: 1.
- L3: row `\dfrac{1}{20} + \dfrac{1}{20} + \dots` → counter "after 19 steps: \dfrac{19}{20} < 1". Numbers: 19, 19/20, 1.
- L4 (aha, the strong motion beat): the two dot rows become two "bread" bands (red-orange upper, green lower) with the
  purple slant between them — the sandwich. Then the whole lower row pulses green ✓ "inside". Numbers: 2.

### sol1-count, 4 lines
Zoom out to the full figure.
- L1: the inside dots tint green column by column as a staircase; column counts appear above/below: "19" over column 1,
  "18" over column 2, "1" over column 19 (others unlabeled, or tiny). Numbers: 19, 18, 1.
- L2: pairing arcs: column 1 ↔ column 19 → "20", column 2 ↔ column 18 → "20"; the middle column (x = 10, 10 dots) circled
  "10". Then the row `9 × 20 + 10` (no result). Numbers: 19, 1, 18, 2, 9, 20, 10. Do NOT show 180 here.
- L3: lead-in, no new numbers (no 190 anywhere yet).
- L4: the row completes `9 × 20 + 10 = 190`, the 190 chip turns green ✓ (chime at line end).

### sol2 (chapter "Solution 2: spin it into a rectangle"), 9 lines
Full figure, fresh look (no staircase tint).
- L1: mark the slant's midpoint (10, 10.5) with a violet dot; a copy of the triangle rotates 180° about it (a real
  rotation animation, ~1.2 s), landing as the triangle (20,21), (0,21), (20,0). Copy in light violet fill.
- L2: rectangle outline 20 × 21 with side labels "20", "21". Numbers: 20, 21.
- L3: inside dots of the rectangle all tinted; brackets "x: 1 to 19", "y: 1 to 20"; row `19 × 20 = 380`.
  Numbers: 1, 19, 20, 380.
- L4: the slant glows; row "20 and 21 share no factor > 1". Numbers: 20, 21, 1.
- L5: a dot rides along the slant from (0,21) to (20,0) and touches no grid dot until the corner; small label
  "misses by ≥ \dfrac{1}{20}". Numbers: 1/20.
- L6: replay the spin: a few sample dots (e.g. (3,5) ↔ (17,16)) travel with the rotation to show dot ↔ dot. Halves
  labelled "same count". No new numbers (keep sample dot labels off or only (3,5) already seen; prefer unlabeled).
- L7: row `380 ÷ 2` (no result yet). Numbers: 380, 2.
- L8: `= 190`, chip ✓ again (chime at line end). Numbers: 190.
- L9: "When to use it" pill: "big legs: one multiply, one check, one halving". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, the rest dimmed.
- L1–L2 (E, 210): row `\dfrac{1}{2} × 20 × 21 = 210`; on L2 a unit square and a dot side by side: "area counts squares,
  not dots". Numbers L1: 210, 20, 21 (and 1/2). L2: none.
- L3–L4 (D, 209): mini figure; the upper row x + y = 21 (19 dots, x = 1..19) lights in red above the slant, tag "outside";
  rows `190 + 19 = 209`. Show `190 + 19 = 209` on L4 (190 is already revealed). Numbers L3: 209. L4: 19, 190 (allowed,
  post-reveal), 209.
- L5–L6 (C, 200): row `20 × 20 ÷ 2 = 200` (one equation, true as written) struck through red on L6; then `x: 1 to 19` → "19 by
  20". Numbers L5: 200, 20. L6: 1, 19, 20.
- L7–L8 (A, 180): L7 tag "20 dots on the slant?"; L8 one row `(380 − 20) ÷ 2 = 180` (no chain, no 360),
  then a big "no dots on the slant" in green. Numbers L7: 180, 20. L8: 380, 20, 2, 180.
  (verify.py checks each story: 210 = 20·21/2, 209 = 190 + 19 with those 19 dots outside, 200 = 20·20/2, 180 = (380 − 20)/2.)

### variant (chapter "Your turn: a new triangle"), 2 lines
New grid, unit 48 px, origin (200, 800): triangle (0,0), (12,0), (0,9) (corners → px (200,800), (776,800), (200,368)).
Labels "12", "9". L1 numbers: 0, 12, 9. L2: "strictly inside?" + a subtle highlight on the slant ("watch the slanted
side"). No choices, no hints. **Do not draw dots that are ON the slant in a different color** (that's the answer's key).

### try2 (pause, hold 5)
PauseCard over the variant figure; countdown 5.

### variant-answer (chapter "New triangle: the answer"), 5 lines
- L1: spin a copy → 12 × 9 rectangle; rows `11 × 8 = 88`. Numbers: 12, 9, 11, 8, 88.
- L2: rows "12 and 9 share 3"; a step triangle on the slant: "4 across, 3 down". Numbers: 12, 9, 3, 4.
- L3: dots (4, 6) and (8, 3) light up ON the slant, labels "(4, 6)", "(8, 3)", tag "on the edge". Numbers: 2, 4, 6, 8, 3.
- L4: rows `88 − 2 = 86` then `86 ÷ 2` (no result yet). Numbers: 88, 2, 86.
- L5: `= 43` badge in green (chime at line end). Numbers: 43.

### recap (chapter "Recap"), 3 lines
- L1: card "Spin the triangle into a rectangle → count the inside dots → halve." (text only).
- L2: card "First check the slanted side: legs share a factor → take its dots away before halving." (text only).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="May the fastest counter win!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Beat Dmitri's Count"** (shares no word with the title). Figure: the triangle on the
dot grid, violet slant, labels 20 and 21, a big "?" inside, a small stopwatch. Never 190, no staircase tint, no choice row.

## Title / thumb-hook options (picked: 1)
1. `Dots Strictly Inside a 20 × 21 Triangle? | AMC 8 Geometry` (57) · thumb "Beat Dmitri's Count"
2. `Count the Grid Dots in This Triangle | AMC 8 Geometry` (53) · thumb "Faster Than Dmitri?"
3. `Grid Dots Inside a 20-by-21 Right Triangle | AMC 8 Counting` (59) · thumb "Can You Beat Him?"
4. `Right Triangle (20, 21): Dots Inside? | AMC 8 Lattice Points` (60) · thumb "Dot Dare"
5. `Dmitri's Dot Dare: Inside the Triangle | AMC 8 Geometry` (55) · thumb "Count Them All?"

## meta.json
Written at `videos/2026-12-14-triangle-grid-dots/meta.json`; the builder adds chapter lines from tts.py after the kid
lines (blank line before) and "Sound effects: Freesound (CC0)." at the end.
