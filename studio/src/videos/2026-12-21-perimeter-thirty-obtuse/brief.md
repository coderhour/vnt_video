# Build brief: 2026-12-21-perimeter-thirty-obtuse

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-577` (difficulty 5). Answer **9** (choice C, index 2).
Variant (perimeter 20) answer **3**. `narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning
(reword only for TTS, and list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: keep visuals different.** `2026-10-30-perimeter-24-triangles` (counts ALL triangles of perimeter 24, list by longest
side + gap trick) and `2026-11-17-acute-triangle-6-8` (acute test with a swinging hinge). Don't reuse the gap-trick bars or the
hinge animation. This video's signature visuals are: the **squares-on-sides** test (three square tiles on a triangle) and the
**16×16 area square** split into two side squares + two rectangles (Solution 2).

Bank prompt (verbatim on the question card): "How many triangles with whole-number side lengths and a perimeter of \(30\) have an
angle greater than \(90^\circ\)? (Triangles with the same three side lengths count as one.)"
Choices (in this order): A 6, B 7, C 9, D 10, E 19.

Hook pattern: **trap-first**. The bank's tempting trap is 19 (count every triangle), not adjacent to the answer 9 in the
choice row, so trap-first is safe. Character: **Dolores** (assigned name).

## Global rules
- Full question card AND the choice row on screen by ~8 s (the question scene starts at ~5 s; show card + choice row from
  question L1, highlights later).
- Never show 9 as a count, "6 + 3", a ✓ on the 9 chip, any obtuse-triangle list, or the number of triangles per longest side
  before sol1-total L2. "6 obtuse" first appears at sol1-fourteen L4; "3 more" at sol1-thirteen L4.
- Never show the variant's answer 3, its pairs (3,8,9 / 4,7,9 / 5,6,9) or "> 20" before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1): NO triangle with labelled side lengths, no squares of numbers, no "15", "10–14",
  no list. Figures there are generic, see intro.
- Shown == said: numbers listed per line are the full set of NEW numbers for that line. Every spoken result stays on screen ≥ 2 s.
- Never write chained equations: `4 + 196 = 200` then a separate `200 > 196`, not `4 + 196 = 200 > 196`.
- Fractions (none expected): `\dfrac`, never `\tfrac`. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880.
- Colors: obtuse/pass = success `#21c45d`; not obtuse/fail = error red `#ef4343`; the right triangle 5-12-13 = amber (a tie,
  neither pass nor fail-as-wrong; label "= 90°, not > 90°"). Trap cards error red.
- Answer reveals (sol1-total L2, variant-answer L6): chime at the END of the line.
- Triangles drawn AFTER the pause are drawn to scale from their side lengths (law of cosines), longest side horizontal at the
  bottom, the angle opposite it at the top with its arc colored (green if > 90°, amber if = 90°, grey otherwise).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a notebook card "Dolores" with a big handwritten **19** and a 4×5 grid of 19 small IDENTICAL grey triangle outlines
(all the same generic acute shape, no side labels, so the grid says nothing about which are obtuse). On "no angle over ninety
degrees": a small angle icon to the right, a corner wider than a square corner with arc and "> 90°" label, and a red "?" next
to the 19. Numbers on screen: 19, 90.

### question, 4 lines
Notebook shrinks to the top-left (scale 0.5). Full prompt card + choice row (A 6, B 7, C 9, D 10, E 19) appear on L1.
- L2: highlight "whole-number side lengths" and "perimeter of 30". Numbers: 8 (in "AMC 8-style" pill only), 30.
- L3: highlight "greater than 90°" and "(…count as one)". Numbers: 90.
- L4: choice chips pulse one by one as said: 6, 7, 9, 10, 19.

### asked, 2 lines
- L1: a page-corner icon (square corner with the small square mark) and next to it a wider corner whose arc is green, label
  "obtuse: > 90°". Numbers: 90.
- L2: two checklist rows: "✓ perimeter 30, whole-number sides" and "✓ one obtuse corner". Numbers: 30.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`; prompt card + choice row visible.

### sol1-test (chapter "Solution 1: list and test"), 4 lines
Figure: a triangle with a square tile drawn outward on each side (squares-on-sides), short-side squares teal `#0cc281`,
long-side square violet `#7b61ff`. No numbers (general rule).
- L1: a right triangle (proportions 3:4:5, unlabelled), square mark at the right angle; caption row `short² + short² = long²`.
- L2: the top corner opens wider (animate the apex down so the angle grows past 90°, the long side and its square grow);
  row `long² > short² + short²` grows in. Numbers: none.
- L3: green rule card "Obtuse ⇔ longest² > the other two squares added". (state it exactly: strictly greater.)
- L4: highlight the longest side and the angle opposite it; note "the widest corner is always across from the longest side".

### sol1-range, 2 lines
- L1: rows `short + short > longest`, `longest + (more than longest) = 30`, then `longest < 15` (green). Numbers: 15 (and 30
  already on screen from the card; may show).
- L2: row `9 + 9 + 9 = 27` (tag "27 < 30, too short"), then a range strip with five slots `10 11 12 13 14` labelled
  "longest side". Numbers: 9, 27, 10 (14 may appear as the slot strip's last slot; it was implied by < 15).

### sol1-fourteen, 4 lines
Left: the range strip (small) with 14 highlighted. Right: a table "longest 14, others add to 16", one row per pair as said.
- L1: header, `16`, and `14² = 196`. Numbers: 14, 16, 196.
- L2: row `2, 14, 14`: `2² + 14² = 4 + 196`, next row `4 + 196 = 200`, red tag `200 > 196: not obtuse`. Draw 2-14-14 to scale
  (tall skinny, apex grey). Numbers: 2, 14, 4, 196, 200.
- L3: row `3, 13, 14`: `9 + 169 = 178`, green tag `178 < 196: obtuse`; triangle to scale with a green arc. Numbers: 3, 13, 9, 169, 178.
- L4: four green rows drop in as two unlabelled bars each (short bars growing closer in length, no numbers), then a fifth
  row labelled `8, 8`; a note "closer pair → smaller total"; then a badge `6 obtuse`. Numbers: 8, 6 (4/12 … 7/9 are not
  said, so they are not written).

### sol1-thirteen, 4 lines
Same table style, "longest 13, others add to 17".
- L1: header, 17, `13² = 169`. Numbers: 13, 17, 169.
- L2: row `4, 13, 13`: `16 + 169` then tag "more than 169: not obtuse" (red). Numbers: 4, 16, 169.
- L3: row `5, 12, 13`: `25 + 144 = 169` amber, the triangle drawn with a square corner mark. Numbers: 5, 12, 25, 144, 169.
- L4: amber tag "= 90°, not > 90°"; rows `6, 11` `7, 10` `8, 9` green; badge `3 more`. Numbers: 90, 6, 11, 7, 10, 8, 9, 3.

### sol1-twelve, 2 lines
- L1: row `9, 9, 12`: `9² + 9² = 162`. Numbers: 12, 9, 162.
- L2: `12² = 144`, tag `162 > 144: not obtuse` (red); slots 12, 11, 10 on the range strip greyed with "✗ none". Numbers: 144, 11, 10.

### sol1-total, 2 lines
- L1: range strip: slot 14 shows `6`, slot 13 shows `3`, others `0`; row `6 + 3` (no "=" yet). Numbers: 6, 14, 3, 13.
- L2: `= 9` appended, the 9 chip (choice C) turns green ✓. Chime at line end. Numbers: 9.

### sol2-picture (chapter "Solution 2: the product shortcut"), 4 lines
Signature figure: a 16×16 square (≈ 560 px), split by one vertical and one horizontal line at 3 from the top-left:
top-left 3×3 teal square, bottom-right 13×13 teal square, two 3×13 violet rectangles. Side labels 3 and 13 on top and left edges.
(Use the general look on L1–L2, numbers only when said.)
- L1: two short sides laid end to end as one bar labelled "short" + "short" = 16 (no 3 / 13 labels anywhere in this scene:
  they are not said until sol2-products). Numbers: 14, 16.
- L2: the bar sweeps into the 16×16 square; it splits into two teal squares + two violet rectangles. Labels: "side square",
  "side square", "rectangle" ×2. Numbers: 16.
- L3: rows `16² = 256` and `side squares < 196` (green). Numbers: 256, 196.
- L4: rows `256 − 196 = 60`, `2 rectangles > 60`, `1 rectangle > 30`; "short × short > 30" card. Numbers: 60, 30.

### sol2-products, 5 lines
A product table: "longest 14: short × short > 30" etc.
- L1: `2 × 14 = 28` red ✗, `3 × 13 = 39` green ✓, then a rising arrow "products grow →". Numbers: 2, 14, 28, 3, 13, 39.
- L2: rows `17² = 289` and `289 − 169 = 120` (two rows), then `> 60`. Numbers: 13, 17, 169, 120, 60. (289 shown with
  "seventeen squared": allowed, it is that number; keep it.)
- L3: `5 × 12 = 60` amber "= right angle", then `6 × 11 > 60` green ✓ (no 66: it isn't said). Numbers: 5, 12, 60, 6, 11.
- L4: `longest 12: product > 90`, `9 × 9 = 81` red. Numbers: 12, 90, 9, 81.
- L5: "When to use it" pill: "big sides, messy squares → compare products instead". No numbers.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, the rest dimmed.
- L1 (19): Dolores' notebook returns with the 19 grid; now the 19 icons redraw to their true shapes (sorted by longest side),
  the 9 obtuse ones get green arcs, the other 10 grey. Text "every triangle, obtuse or not". Numbers: 19, 30.
- L2 (10): the 5-12-13 triangle with square corner mark, amber, `9 + 1 = 10` (with a struck "+1" tag "= 90°"). Numbers: 10, 5, 12, 13.
- L3 (7): the 7 triangles with longest side 14 in a row; 2-14-14 highlighted red ("apex under 90°"). Numbers: 7, 14.
- L4 (6): range strip with slot 13 blinking "skipped!". Numbers: 6, 14, 13.

### variant (chapter "Your turn: perimeter twenty"), 1 line
Card: "Whole-number sides, perimeter 20. How many have an angle greater than 90°?" No choices, no hints. Numbers: 20, 90.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Perimeter twenty: the answer"), 6 lines
- L1: rows `longest < 10`, `6 + 6 + 6 = 18` (tag "too short"), slots `7 8 9`. Numbers: 10, 6, 18, 7, 8, 9.
- L2: rows `11² − 81 = 40` and `product > 20` (don't show 121: it isn't said).
  Numbers: 9, 11, 81, 40, 20.
- L3: `2 × 9 = 18` red, `3 × 8`, `4 × 7`, `5 × 6` green ✓ (products not shown, only ✓). Numbers: 2, 9, 18, 3, 8, 4, 7, 5, 6.
- L4: `longest 8: product > 40`, `6 × 6 = 36` red, slot 7 greyed "✗". Numbers: 8, 40, 6, 36, 7.
- L5: lead-in, no new number on screen.
- L6: big green badge `3`. Chime at line end. Numbers: 3.

### recap (chapter "Recap"), 2 lines
- L1: card with the squares-on-sides figure: "longest² > the other two squares added → obtuse"; small note "equal → exactly 90°".
  No numbers.
- L2 (spoken: "Go square some sides tonight, and keep those corners honest. See you around!"):
  `<SignOff start={at(scene, 1, 0.1)} text="Keep those corners honest. See you around!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Not All 19!"** with "19" in red. Figure: one big obtuse triangle (8, 8, 14 shape,
unlabelled) with a green arc at the wide apex and "> 90°", plus a small stack of grey triangle icons behind it. Never 9, no
choice row, no side lengths.

## Title + thumb-hook candidates
1. **Perimeter 30: How Many Obtuse Triangles? | AMC 8 Geometry** + "Not All 19!" ← picked (57 chars; search words
   "obtuse triangles", "perimeter 30" in the title; the thumb names the trap without repeating title words)
2. Wider Than 90°: Count These Triangles | AMC 8 Geometry + "Perimeter 30"
3. 19 Triangles, Perimeter 30. Which Are Obtuse? | AMC 8 Geometry + "Over 90°?"
4. Whole Sides, Perimeter 30, One Angle Over 90° | AMC 8 Geometry + "How Many?"
5. Obtuse or Not? Perimeter-30 Triangles | AMC 8 Geometry + "Square the Sides"
Runner-up 3 leaks the full count 19 in the title and is 64 chars.

## meta.json
Written at `videos/2026-12-21-perimeter-thirty-obtuse/meta.json` (title, description without chapters, pinned_comment,
`mp4: pending`). The builder appends the chapter lines from tts.py and `Sound effects: Freesound (CC0).`
