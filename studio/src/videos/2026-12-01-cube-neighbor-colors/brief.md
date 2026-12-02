# Build brief: 2026-12-01-cube-neighbor-colors

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-749` (difficulty 5). Answer **96** (choice B,
`correct_index` 1). Variant (same fixed cube, **5** colors) answer **780**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (a few `captions` overrides turn "one" into "1" in maths lines). Line numbers
below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A cube sits on a table and does not move, so each of its \(6\) faces has a
fixed place. Each face is painted one of \(4\) colors. Faces that share an edge must be different colors. Not every color
has to be used. How many ways can the cube be painted?"
Choices (in this order, lettered A–E): 72, 96, 144, 192, 216.

Hook pattern: **real-world setup + question** ("Tamsin paints a cube, and no two touching faces match. How many ways?").
No size claim, no method named, no choice ruled out.

## Global rules
- **Full question card AND the A–E choice row are on screen by ~8 s** (the card + choice row land at question L1,
  "Hi, I'm Vantee."; L4 only highlights each chip as it's said).
- Never show 96, a ✓ on the 96 chip, "24 + 72", "4 ways" for the far corner, or "one pair splits" before the pause.
  The pre-pause scenes show only the cube, the four paint swatches and the rule. "96" first appears at sol1-total L2.
  "24" first at sol1-cases L2, "72" (as a case total) at sol1-cases L6.
- Never show the variant answer 780, "60", "360" or "two pairs can split" before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. One equation per row, never chained (`4×3×2 = 24` and
  `3×24 = 72` are two rows). Use "×", "+", "=", words; no `\tfrac`.
- Answer reveals (sol1-total L2, variant-answer L6): chime at the END of the line, strong motion beat; the 96 chip turns
  success green `#21c45d` with ✓ at sol1-total L2.
- Traps use error red `#ef4343`. Strike only trap products/claims, never a true equation.
- **Paint colors** (never red or green: those mean trap / correct): P1 blue `#3b82f6`, P2 yellow `#facc15`,
  P3 pink `#f472b6`, P4 orange `#fb923c`. The narration never names colors; any example cube just uses these swatches.
- Pair color-coding for outlines/labels (not paint): top–bottom teal `#0cc281`, front–back purple `#7b61ff`,
  left–right amber `#f59e0b`.

## Shared figures (no lengths, so nothing to scale-check)
**Cube (oblique view).** Front face square F = (660,420)–(960,420)–(960,720)–(660,720). Depth offset (+150, −110):
top face (660,420),(960,420),(1110,310),(810,310); right face (960,420),(1110,310),(1110,610),(960,720).
Hidden back-bottom-left corner H = (810,610): dashed edges H→(660,720), H→(1110,610), H→(810,310). Visible faces get
labels "top", "front", "right"; the hidden faces get small tags with leader lines: "bottom" (below the cube),
"back" (upper right, behind), "left" (left side). Scale/translate as a group when it moves (keep the 150/−110 skew;
don't make it isometric with equal angles: no accidental symmetry claims are needed either way).
**Net (cross).** 130 px squares, row at y = 430–560: left (520), front (650), right (780), back (910) (x = left edge);
top above front (650, 300), bottom below front (650, 560). Outline each square in its pair color. A small note under the
net: "back and left meet when folded" (a curved double arrow from back's right edge round to left's left edge).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the cube big, center (scale 1.15), faces blank white with dark outlines; the 4 paint swatches as round blobs in
a column to the right (x ≈ 1300). On "no two touching faces match", a brush paints top = P1, front = P2; a red ✗ flashes on
an edge if front tries P1, then front settles on P2. On "How many ways?" a big "?" pill. Numbers: none.

### question, 4 lines
Cube shrinks to the left third (center ≈ (420,470), scale 0.7). Full prompt card on the right + choice row
(A 72, B 96, C 144, D 192, E 216) under it, both in at L1.
- L2: highlight "does not move … fixed place" and "6 faces". Numbers: 6.
- L3: highlight "one of 4 colors", "share an edge must be different", "Not every color has to be used". Numbers: 4.
- L4: each chip pulses as said. Numbers: 72, 96, 144, 192, 216.

### asked, 2 lines
- L1: a "↻ ✗" badge on the cube ("no turning"); two small cubes side by side differing only on the right face, with
  "different!" between them. Numbers: none.
- L2: highlight the front face; its 4 neighbors (top, right, bottom, left) glow one after another; then the back face
  (dashed tag) in grey with the label "opposite: doesn't touch". Numbers: 4.

### try1 (pause, hold 5)
PauseCard, prompt + choices visible, `<Countdown seconds={5}>`.

### sol1-pairs (chapter "Solution 1: match the opposite pairs"), 5 lines
Net (above) on the left half; rows on the right half (x ≥ 1080).
- L1: the three pairs light up in their pair colors, one per spoken pair (top–bottom, front–back, left–right).
- L2: front glows; arrows from front to top AND bottom ("both faces of another pair"). Row "pairs never share a color".
- L3: two chips: "matched pair → 1 color", "split pair → 2 colors"; and "4 colors to spend". Numbers: 1, 2, 4.
- L4: rows `2 + 2 + 2 = 6` (red tag "> 4") and `2 + 2 + 1 = 5` (red tag "> 4"). Numbers: 3, 6, 2, 1, 5.
  (The trap is the color budget, not the sums: tag, don't strike.)
- L5: two case cards appear: "Case 1: all 3 pairs match" and "Case 2: exactly 1 pair splits". Numbers: 3, 1.

### sol1-cases, 6 lines
Net stays left; work in the case cards.
- L1: paint the net: top+bottom P1 (badge "4 choices"), front+back P2 ("3"), left+right P3 ("2"). Numbers: 1, 4, 3, 2.
- L2: row `4 × 3 × 2 = 24` in Case 1 card. Numbers: 4, 3, 2, 24.
- L3: Case 2 card: three mini-nets with the split pair outlined, "3 ways". Numbers: 2, 3.
- L4: net repainted: top+bottom P1 ("4"), front+back P2 ("3"); left and right empty, outlined amber. Numbers: 4, 3.
- L5: left = P3 ("2 left"), right = P4 ("last one"). Numbers: 2.
- L6: rows `4 × 3 × 2 × 1 = 24` (per split pair) then `3 × 24 = 72`. Numbers: 4, 3, 2, 1, 24, 72.

### sol1-total, 2 lines
- L1: row `24 + 72 =` (blank after "="). Numbers: 24, 72.
- L2: `= 96` fills in, 96 chip green ✓ (beat + chime at line end). Numbers: 96.

### sol2 (chapter "Solution 2: near corner, far corner"), 8 lines
Cube back, center-left (scale 0.95). Right side: rows.
- L1: the near corner (960,420) gets a glowing dot; top, front, right faces outlined. No numbers.
- L2: paint top P1, front P2, right P3; row `4 × 3 × 2 = 24`. Numbers: 3, 4, 2, 24.
- L3: the far corner H glows; the three hidden faces' tags (bottom, back, left) turn bold. For "bottom", draw arrows to
  front and right (the two near faces it touches) and a grey dashed link to top labelled "opposite". Numbers: 2.
- L4: three option rows: `bottom: P1 or P4`, `back: P2 or P4`, `left: P3 or P4`, shown as swatch pairs (P4 tagged
  "spare"). Numbers: 2, 4.
- L5: a red ✗ example: bottom P4 and back P4 side by side with a clash spark on their shared edge; tag "at most one spare".
  Numbers: none.
- L6: four mini-cubes (or mini-nets) in a row: "none spare", "bottom spare", "back spare", "left spare", counter "4".
  Numbers: 4.
- L7: row `24 × 4 = 96` (green, small beat; the answer is already revealed). Numbers: 24, 4, 96.
- L8: "When to use it" pill: "Faces meet at corners → paint one corner, then the rest". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card at a time, headed by its choice letter + value; the others dim.
- L1 (A 72): row `72` with Case 2 card glowing and Case 1 card (`24`) sliding in with tag "left out". Numbers: 72, 24.
- L2–L3 (D 192): row `24 × 2 × 2 × 2 = 192`; L3: the clash example from sol2 L5 again, then strike the 192 row.
  Numbers L2: 192, 24, 2. L3: 2.
- L4–L6 (C 144): L4: net with left/right empty, each with both leftover swatches P3/P4 ("either, on its own").
  Numbers: 144, 2. L5: row `3 × 4 × 3 × 2 × 2 = 144`; then left = right = P3 ("same color → not split!"). Numbers:
  3, 4, 2, 144. L6: that net flies into the Case 1 card with a "counted again" tag; strike the 144 row. Numbers: 1.
- L7 (E 216): row `216 > 192` with tag "too many: at most 2 options per far face". Numbers: 216, 2, 192.
(verify.py checks all four stories: 72 = case 2; 24·8 = 192 ≥ true count; 3·4·3·2·2 = 144 = 72 + 72 counted again;
216 > 192.)

### variant (chapter "Your turn: five colors"), 2 lines
Cube center, blank, with **5** swatches (P1–P4 + P5 purple-grey `#94a3b8`). L1: "5 colors" badge; L2: "How many ways?".
Numbers: 5. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Five colors: the answer"), 6 lines
Three case cards in a row.
- L1: new card "2 pairs split" + row `2 + 2 + 1 = 5`. Numbers: 5, 2, 1.
- L2: card 1 row `5 × 4 × 3 = 60`. Numbers: 5, 4, 3, 60.
- L3: card 2 row `3 × 5 × 4 × 3 × 2 = 360` (no 120 sub-step: it isn't said). Numbers: 3, 5, 4, 2, 360.
- L4: card 3 row `3 × 5 × 4 × 3 × 2 × 1 = 360`. Numbers: 3, 5, 4, 2, 1, 360.
- L5: row `60 + 360 + 360 =` (blank). Numbers: 60, 360.
- L6: `= 780`, green badge, chime at line end. Numbers: 780.

### recap (chapter "Recap"), 3 lines
- L1: card "Only opposite faces can match → sort by which pairs match" with the net in pair colors. No numbers.
- L2: card "Multiply inside each case, then add the cases". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have a colorful day!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Touching Faces Differ!"**. Figure: the oblique cube big, top P1, front P2, right P3,
with a "?" on the hidden-face tags, and the four paint swatches beside it. Never 96, no choice row, no case rows.

## Titles (5 title + thumb-hook pairs)
1. Paint a Cube in 4 Colors: How Many Ways? | AMC 8 Counting (57) / "Touching Faces Differ!" ← picked
2. Touching Faces Can't Match: Paint the Cube | AMC 8 Counting (59) / "How Many Ways?"
3. Cube Coloring, No Two Neighbors Alike | AMC 8 Counting (54) / "4 Colors. Count Them!"
4. Tamsin's Cube: Every Neighbor Differs | AMC 8 Counting (53) / "Count the Paint Jobs?"
5. 4 Colors on a Fixed Cube: Count the Paint Jobs | AMC 8 Counting (63, too long) / "Touching Faces Differ"
Picked 1 over 2: it carries the number 4 and the parent's search words ("paint a cube", "4 colors", "how many ways") in the
first 40 chars, while the thumb supplies the rule. Queries: "AMC 8 cube coloring problem", "paint cube faces 4 colors
adjacent different" → title + description line 1.

## meta.json
Written at `videos/2026-12-01-cube-neighbor-colors/meta.json` (builder adds chapter lines to the description).
