# Build brief: 2026-11-29-corner-cut-grid

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-908` (difficulty 5). Answer **51** (third
choice, index 2, choice C). Variant (lopsided L: bottom arm 2 rows × 5 wide, left arm 2 columns × 4 tall) answer **66**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (no caption overrides needed). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "The L-shape is a \(4\) by \(4\) grid with a \(2\) by \(2\) block removed
from one corner, as shown. How many rectangles of any size are in the figure? (A square counts as a rectangle.)"
Choices (in this order): (A) 30, (B) 42, (C) 51, (D) 60, (E) 100.

Hook pattern: **real-world setup** (a person: "Owen snipped a corner off his grid paper. How many rectangles can he still
find?"). Not trap-first: the bank traps sit on both sides of 51 and would narrow it. The hook makes no size claim, rules out
no choice and names no method.

Near-twin note: `2026-11-29-rectangles-dodge-corners` (c1-913) is also "rectangles in a 4×4 grid" and uses
"count ALL, take away the bad ones" + "sort by the sides". This video deliberately uses different routes: Solution 1 =
split into two arms and take the overlap away once (union, not complement); Solution 2 = short vs tall piles. The
complement (100 − 49) appears only as a cross-check inside the 100 trap. Keep the visuals distinct too (different colors
for the arms, no "ALL − bad" pill).

## Figure (no scale issue)
A grid has no lengths, areas or sums on it, so nothing can act as a ruler: keep every cell an equal square. Redraw the
bank SVG with our helpers. Cells: `col` 0–3 left→right, `row` 0–3 bottom→top. The L = all cells except the missing block
(cols 2–3, rows 2–3). Do NOT draw the missing block's cells (no outline) except where a scene below says "ghost"
(then: dashed `#bbb` 2 px outline, no fill). Grid lines `#333`, 3 px; cell fill white.
- **Main grid G (solution + trap scenes)**: cell 120 px, left x = 140, bottom y = 760. Vertical line i (i = 0..4) at
  x = 140 + 120·i; horizontal line j (j = 0..4, from the bottom) at y = 760 − 120·j. So the L spans x 140–620, y 280–760;
  missing block = x 380–620, y 280–520. Right side (x ≥ 760) holds equation rows.
- **Intro/question grid**: same L, cell 140 px, centered at x ≈ 480, y ≈ 470 (fits beside the question card).
- Arm colors: bottom arm = primary green `#0cc281` tint (25 %), left arm = purple `#7b61ff` tint (25 %); where both tints
  overlap (bottom-left 2×2, x 140–380, y 520–760) it reads as the shared block — give it an amber `#f5a524` 4 px outline
  when the overlap is named.
- A "rectangle" on screen = translucent fill + 6 px outline snapped exactly to grid lines. **Never animate a rectangle
  through a non-grid state or through the missing block**: step from line to line.
- **Counting many copies**: slide ONE rectangle through its positions with faint ghosts and a "×n" counter. Never pop all
  copies in at once, never draw inset copies.

## Global rules
- Full question card AND the 5-chip choice row on screen by ~8 s (they appear on question L1, "Hi, I'm Vantee.", while the
  L is already there from frame 0). Chips: "A 30 · B 42 · C 51 · D 60 · E 100".
- Before the pause (intro, question, asked, try1) show no numbers but 4, 4, 2, 2 and the choices; no arm tints, no line
  labels, no counts, no "overlap".
- Never show 51, "9", "21", a ✓ or the C chip highlighted before sol1-overlap L5. sol1-overlap L4 shows "30 + 30 − 9 = ?" only.
- Never show the variant answer 66 before variant-answer L5 (L4 shows "45 + 30 − 9 = ?"). No other number in the variant
  card or pause before variant-answer starts except the arm sizes (2, 5, 2, 4).
- Shown == said: each line's listed numbers are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use "×", "−", "=".
- Trap cards use error red `#ef4343`; correct counts success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the L (intro grid). On "snipped a corner", the missing 2×2 block shows as a ghost square that lifts off and fades
(scissors-free, just a quick slide up-right + fade). On "How many rectangles", one green 1×2 rectangle (col 0, rows 1–2)
flashes, then a 2×1 one (cols 1–2, row 0), then fades. "How many?" pill. Numbers: none.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): L slides to the left (question grid position); the full prompt card + choice row appear on the right.
- L2: highlight "4 by 4 grid" and "2 by 2 block removed"; a ghost 4×4 outline flashes around the L for "four by four",
  the ghost missing block flashes for "two by two". Numbers: 4, 4, 2, 2.
- L3: highlight "rectangles of any size" and "(A square counts as a rectangle.)". Numbers: none.
- L4: choice chips pulse one by one as said: 30, 42, 51, 60, 100.

### asked, 2 lines
- L1: on the L, three example rectangles one after another: the 1×1 cell (col 1, row 1), a 1×3 vertical one (col 0,
  rows 0–2), a 4×2 one (cols 0–3, rows 0–1). Each snaps to grid lines. Numbers: none.
- L2: a 2×2 rectangle at cols 1–2, rows 1–2 appears red with an ✗ (it pokes into the missing corner; show the ghost cell
  (col 2, row 2) in red dashes). Rule pill "Every square must be in the L". Numbers: none.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-arms (chapter "Solution 1: two arms, one overlap"), 3 lines
Grid G on the left.
- L1: bottom arm tints green (label "bottom arm" under the grid), then left arm tints purple (label "left arm" left of the
  grid, rotated or stacked). Numbers: 2, 2 ("2 rows", "2 columns").
- L2: a tall rectangle (col 0–1, rows 1–3) appears; a ghost rectangle shows it trying to widen to col 2 and hitting the
  missing block (red flash on ghost cell col 2 row 3), then snaps back — step, don't tween. Numbers: 2, 2.
- L3: a short rectangle (cols 1–3, row 0–1) appears inside the green arm. Pill "every rectangle fits in an arm". Numbers: 2.

### sol1-count, 5 lines
- L1: bottom arm only (left arm tint dims). Show one rectangle with its 2 across sides and 2 up-and-down sides glowing.
  Numbers: 2, 2.
- L2: the 3 horizontal lines of the bottom arm (j = 0, 1, 2, across x 140–620) glow one by one; row `3 lines → 3 pairs`.
  Numbers: 3, 3 ("two" in "pick any two" → show "pick 2").
- L3: the 5 vertical lines (x = 140..620, y 520–760) glow; row `5 × 4 = 20`, then `20 ÷ 2 = 10 pairs` with a small note
  showing pair {1st, 3rd} = {3rd, 1st}. Numbers: 5, 5, 4, 20, 10.
- L4: row `3 × 10 = 30` (green), chip "bottom arm: 30". Numbers: 3, 10, 30.
- L5: the green arm's outline rotates a quarter turn onto the purple left arm (ghost), chip "left arm: 30". Numbers: 30.

### sol1-overlap, 5 lines
- L1: row `30 + 30 = 60 ?` with "?" amber; the shared 2×2 block gets its amber outline. Numbers: 30, 30, 60, 2, 2.
- L2: one rectangle inside the block (col 0, rows 0–1) shows up in both chips' mini lists with a "×2" mark. Numbers: 2 ("twice" → "×2").
- L3: the block's 3 across + 3 up-and-down lines glow; row `3 × 3 = 9`. Numbers: 3, 3, 3, 3, 9.
- L4: row `30 + 30 − 9 = ?`. Numbers: 30, 30, 9.
- L5: "?" becomes big green **51**; the C chip gets a ✓ (the strong motion beat, chime at line END). Numbers: 51.

### sol2 (chapter "Solution 2: short ones and tall ones"), 8 lines
Grid G left; two pile boxes on the right: "SHORT" and "TALL".
- L1: the two pile boxes appear. No numbers.
- L2: bottom two rows highlight green; SHORT box fills "30". Numbers: 2, 30.
- L3: top two rows of the L (cols 0–1, rows 2–3) highlight purple; a tall rectangle (col 1, rows 1–3) appears; left two
  columns outlined. Numbers: 2, 2.
- L4: the 3 vertical lines of the left arm (x = 140, 260, 380) glow; "3 pairs". Numbers: 3, 3.
- L5: across lines j = 3 (y = 400) and j = 4 (y = 280) glow amber ("top edge here"). With top on j = 3, one rectangle
  (col 0) steps its bottom over j = 0, 1, 2 (ghosts, ×3). Numbers: 2, 3.
- L6: top on j = 4: steps its bottom over j = 0..3 (ghosts, ×4); row `3 + 4 = 7`, `7 × 3 = 21`; TALL box fills "21".
  Numbers: 4, 7, 3, 21.
- L7: row `30 + 21 = 51` (green). Numbers: 30, 21, 51.
- L8: "When to use it" pill: "piles that never overlap → nothing to take away". Numbers: none.

### traps (chapter "Common traps"), 7 lines
One red trap card at a time headed by its choice; others dimmed. Grid G stays on the left.
- L1 (30): bottom two rows outlined; card `30 = bottom 2 rows only`. Numbers: 30, 2.
- L2: the tall rectangle (col 0, rows 0–3) appears green with "missed!"; then a chip "21 missed"; 30 card struck. Numbers: 21.
- L3 (60): row `30 + 30 = 60` with the shared block flashing "counted twice", struck. Numbers: 60 (30s shown as row).
- L4 (42): row `60 − 9 − 9 = 42`. Numbers: 42, 60, 9, 9.
- L5: the 2×2 block with a "×2" tag that becomes "×1" after one "− 9"; the second "− 9" turns red, 42 struck. Numbers: none new (show "×2", "×1" as small tags; "once"/"twice" are words — keep them as icons, not numerals, if you want shown == said strict).
- L6 (100): the missing block appears as a ghost, the full 4×4 outline; card `100 = whole 4 by 4 grid`. Numbers: 100, 4, 4.
- L7: one rectangle covering a ghost cell (cols 1–2, rows 1–2) shows in red; row `100 − 49 = 51` (51 already revealed);
  100 card struck. Numbers: 49, 100, 51.

### variant (chapter "Your turn: a lopsided L"), 2 lines
Variant grid V: 5 columns × 4 rows minus the block cols 2–4, rows 2–3. Cell 110 px, left x = 360, bottom y = 700
(bottom arm x 360–910, y 480–700; left arm x 360–580, y 260–700).
- L1: bottom arm draws in; labels "2 rows", "5 wide". Numbers: 2, 5.
- L2: left arm draws in; labels "2 columns", "4 tall"; "How many rectangles?" No other numbers, no hints, no tints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Lopsided L: the answer"), 5 lines
Grid V slides left and shrinks (cell 90, left x = 120, bottom y = 700), rows on the right.
- L1: bottom arm green; "3 across lines → 3 pairs"; "6 up-and-down lines: 6 × 5 ÷ 2 = 15 pairs". Numbers: 3, 3, 6, 6, 5, 2, 15.
- L2: row `3 × 15 = 45`. Numbers: 3, 15, 45.
- L3: left arm purple; "5 across → 10 pairs", "3 up-and-down → 3"; row `10 × 3 = 30`. Numbers: 5, 10, 3, 3, 30.
- L4: shared 2×2 amber, "9"; row `45 + 30 − 9 = ?`. Numbers: 9, 45, 30.
- L5: "?" → big green **66** (chime at line end). Numbers: 66.

### recap (chapter "Recap"), 3 lines
- L1: card "Split the shape into parts you can count. Add them up." (tiny L with green + purple arms). No numbers.
- L2: card "Parts overlap? Take the overlap away ONCE." (amber block). No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the hunt!" />` (line text: "Snip a corner off some grid paper,
  and count your own rectangles. Enjoy the hunt!").

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Squares Count Too?"** (no word shared with the title). Figure: the L big, the
missing block as a faint dashed ghost, one green rectangle (cols 0–1, rows 0–2) and one purple 1×1 square (col 3, row 0)
inside. Never 51, no choice row, no counts, no arm tints with numbers.

## Title + thumb pairs
1. `L-Shaped Grid: How Many Rectangles? | AMC 8 Counting` (52) / "Squares Count Too?"  ← picked
2. `Rectangles in an L-Shape: How Many? | AMC 8 Counting` (52) / "Corner Cut Out!"
3. `Snip a 2×2 Corner: Rectangles Left? | AMC 8 Counting` (52) / "Count Every Size?"
4. `Owen Cut a Corner Off: How Many Rectangles? | AMC 8 Counting` (60) / "Any Size Counts!"
5. `4×4 Grid, Corner Cut Out: Count the Rectangles | AMC 8` (54, loses "Counting") / "L for Lots?"
Pick 1 beat 2 because its hook reads as a question on its own in ~35 chars, and it carries both search words a parent
types ("L shaped grid rectangles", "how many rectangles AMC 8 counting").

## meta.json — written at `videos/2026-11-29-corner-cut-grid/meta.json` (builder appends chapters to the description
after the kid lines, then "Sound effects: Freesound (CC0).").
