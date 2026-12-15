# Build brief: 2026-12-15-parabola-square-corners

AMC 10-style explainer (app-first), question `amc_practice_amc10_counting_template:c2-067` (difficulty 5).
Answer **45** (choice C, index 2). Variant (same curve, −16 ≤ x ≤ 16, 17 points) answer **33**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twins (publish spacing, keep visuals different): `2026-12-15-radius-65-right-triangles` (same batch: right triangles
on a circle's lattice points, Thales/diameters) and the dot-grid right-triangle videos `2026-11-17-right-triangles-two-rows`,
`2026-11-29-eight-dot-right-triangles`, `2026-12-14-nine-dot-right-triangles`, `2026-12-14-twelve-gon-right-triangles`.
Not the same problem: here the method is chord slopes on a parabola → a whole-number product. Don't use graph-paper
grids, circles or diameters; this video's look is the curve + a **label strip** (number line of labels a).

Bank prompt (verbatim on the question card): "There are \(21\) points \((x, y)\) on the curve \(y=\dfrac{x^2}{4}\) with both
coordinates integers and \(-20\le x\le 20\). How many triangles with three of these points as vertices have a right angle?"
Choices (in this order): A 15, B 30, C 45, D 49, E 90.

Hook pattern: **guess prompt with a person** (Yannick). Trap-first was assigned but NOT used: the bank's most tempting trap
is 49 (choice D), adjacent to the answer 45. No size claim, no method named, no choice ruled out in the intro.

## Global rules
- **The full question card AND the choice row are on screen by ~8 s**: the card appears at the start of `question` L1, the
  choice chips A–E are visible from `question` L1 (read on L4; pulse each as it's read).
- Never show 45, a ✓ on C, "15 + 15 + 15", "= −4", "(a+c)(b+c)" or any factor split before the lines that say them
  (the product rule first appears on sol1-right L3–L4; the splits on sol1-splits L2; "15" first on sol1-count L4;
  45 only on sol1-total L3).
- Before the pause (intro, question, asked, try1): no triangle drawn, no right-angle mark, no slope numbers.
- Variant: never show 12, 13, 11 or 33 before variant-answer; the variant and try2 cards show only the variant question
  (no choices). 33 appears only on variant-answer L3.
- Shown == said: the numbers on screen per line are the numbers spoken on that line (plus ones already up).
  Every spoken result stays on screen ≥ 2 s.
- No chained equations: e.g. `16 − 1 = 15` is one row; never `16 + 16 + 17 = 49 − 4 = 45` (two rows: `16 + 16 + 17 = 49`,
  then `49 − 4 = 45`).
- Math ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use `\dfrac` (never `\tfrac`), × for times.
- Answer reveals (sol1-total L3, variant-answer L3): chime at the END of the line; the reveal number gets the one strong
  motion beat. The lead-in lines (sol1-total L2, variant-answer L2) must not show the answer.
- Colors: corner label **c** and its dot in secondary `#7b61ff`; the two far labels **a**, **b** in primary `#0cc281`;
  collisions / traps in error red `#ef4343`; correct counts success `#21c45d`; curve stroke #333, 4 px.
- Steps through c values move dot to dot (discrete jumps, ~0.12 s each), never a smooth tween through non-dots.

## TTS notes
- "y equals x squared over four", "two times a", "a squared": never start a line with a bare letter (none do; keep it).
- Lines with single letters a, b, c mid-sentence: if `--check` mishears "a" as an article, reword minimally ("label a") and list it.

## Figures

### F1: full curve (21 dots), deliberately NOT to scale
The true curve is 40 wide and 100 tall; drawn to scale the bottom dots crowd. Use separate scales and a small grey
"not to scale" tag at the bottom right of the figure:
- dot for label a (x = 2a, y = a²) at **px = (560 + 38·a, 800 − 6.3·a²)** (a = −10…10): x px 180…940, y px 800…170.
- Curve: the same map applied to y = x²/4 for x ∈ [−20.5, 20.5]. Axes in #9aa0a6 through (560, 800) (x-axis) and x px 560 (y-axis).
- Dots radius 10, fill #333. Under the x-axis, a **label strip**: small 32 px labels −10…10 under each dot (at y px 850).
  These labels ARE the a-values (show "a =" at the left end). The question card's numbers are the only coordinates shown.
- Because the scales differ, **never draw a right-angle mark or a triangle on F1** (angles look wrong). Triangles go on F2.
- No length ruler issue: it's a counting question; no labelled length appears near 45.

### F2: zoom of the bottom, TO SCALE (equal axes) — for example triangles
Labels a = −5…5 only (x −10…10, y 0…25). Map (x, y) → **(1400 + 22·x, 820 − 22·y)** (x px 1180…1620, y px 820…270).
Same dot / curve style. Used for:
- sol1-splits L3: triangle a = 2, b = −2, c = 0 → dots (4, 4), (−4, 4), (0, 0). Legs green, corner dot violet, right-angle
  mark (square, 26 px) at (0, 0). It is a true right angle at equal scale (slopes 1 and −1).
- Thumb (see below).

### F3: label strip (the counting tool)
A horizontal number line of the 21 labels −10…10, centered, y = 640, spacing 72 px (x px = 960 + 72·k, −10…10 → 240…1680),
tick circles r 22 with the label inside (36 px). A violet ring marks c; green rings mark a and b; a translucent violet band
shows the allowed c window. Counter tile top-right (x ≈ 1500, y ≈ 180).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: F1 big (centered, shift right by 300 px), name tag "Yannick" near the dot for a = −8, a small chip top right with
a grey right-angle icon and "?" (an icon, not on the curve). Numbers: 21 (a "21 dots" tag can pop on "twenty-one").

### question, 5 lines
F1 scales to 0.75, moves left; prompt card on the right from L1 with `y = \dfrac{x^2}{4}` and `-20 \le x \le 20` in KaTeX;
choice chips row under it (A 15, B 30, C 45, D 49, E 90) visible from L1.
- L1: highlight "21" and the equation. Numbers: 10 (from "AMC 10"), 21, 4.
- L2: highlight "integers" and "−20 ≤ x ≤ 20". Numbers: 20.
- L3: highlight "right angle".
- L4: pulse chips A–E as read. L5 ("Hi, I'm Vantee."): nothing new.

### asked, 2 lines
- L1: tag "x even" on the x-axis, then rows `x = 2a` and `y = a^2` (two rows). No sample coordinates. Numbers: 2.
- L2: the label strip under F1 lights up −10 … 10 left to right; tag "21 labels = 21 dots". Numbers: 10, 21.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices visible, calm.

### sol1-slope (chapter "Solution 1: turn slopes into a product"), 4 lines
Right panel equations; F1 dimmed left.
- L1: two generic dots on F1 tagged "a" and "b" (use a = 1, b = 3 positions), chord between them in green.
- L2: row `\text{slope} = \dfrac{b^2 - a^2}{2b - 2a}`.
- L3: next row `= \dfrac{(b-a)(b+a)}{2(b-a)}`, the two (b−a) strike out in red, then boxed row `\text{slope} = \dfrac{a+b}{2}`
  (separate rows, not one chained line). Numbers: 2.
- L4: chips "(2, 1)" and "(6, 9)" on the a = 1 and a = 3 dots; row `\dfrac{8}{4} = 2`, then `\dfrac{1+3}{2} = 2` with a ✓.
  Numbers: 1, 3, 2, 1, 6, 9, 8, 4, 2.

### sol1-right, 4 lines
- L1: a vertical dashed line through one dot touches no other dot; tag "no vertical sides".
- L2: corner dot c (violet) with two chords to a and b; row `\dfrac{a+c}{2} \times \dfrac{b+c}{2} = -1`. Numbers: 1.
- L3: keep that row highlighted. Numbers: 2, 1.
- L4: row `(a+c)(b+c) = -4` boxed (the key rule, stays on screen through sol1-count2). Numbers: 4.

### sol1-splits, 3 lines
- L1: "? × ? = −4" row. Numbers: 4.
- L2: three split cards appear one by one: `1 × (−4)`, `(−1) × 4`, `2 × (−2)`. Numbers: 1, 4, 1, 4, 2, 2.
- L3: F2 appears (right half) with triangle a = 2, b = −2, c = 0 → dots (4, 4), (−4, 4), (0, 0); right-angle mark at (0, 0)
  pops on "a square corner". Small rows `c = 0`, `a = 2`, `b = -2`. Numbers: 2, 2, 0, 2, 2.

### sol1-count, 4 lines
F3 label strip takes the stage; split card `1 × (−4)` highlighted top.
- L1: rows `a = 1 - c` and `b = -4 - c`. Numbers: 1, 4.
- L2: c steps dot to dot from −10 to 10; a and b rings move with it (a = 1 − c, b = −4 − c); whenever a or b leaves −10…10
  the c ring turns grey. Then the violet band covers c = −9 … 6, counter "16". Numbers: 10, 10, 9, 6, 16.
- L3: c jumps to −2: b's ring lands ON c's ring, both flash red, tag "b = c: not a triangle". Numbers: 2, 2.
- L4: row `16 − 1 = 15` in green; split card gets a "15" badge. Numbers: 16, 1, 15.

### sol1-count2, 3 lines
- L1: split card `(−1) × 4`: band c = −6 … 9 ("16"), red flash at c = 2, badge "15". (On screen: `16 − 1 = 15`.)
  Numbers: 1, 4, 16, 15 (the band ends −6, 9 and the collision 2 are shown, not spoken: OK as labels on the strip only).
- L2: split card `2 × (−2)`: band c = −8 … 8, counter "17". Numbers: 2, 2, 8, 8, 17.
- L3: red flashes at c = 1 and c = −1; row `17 − 2 = 15`, badge "15". Numbers: 2, 1, 1, 17, 2, 15.

### sol1-total, 3 lines (hold 1.2)
- L1: tag "1 triangle = 1 right angle = counted once".
- L2: three "15" badges slide together into row `15 + 15 + 15 =` (blank answer slot). Numbers: 15, 15, 15.
- L3: "45" lands in the slot (strong motion beat, success green), chip C gets ✓. Numbers: 45.

### sol2 (chapter "Solution 2: slide a fixed gap"), 6 lines
F3 strip again, but now a green **bracket** joins the two far labels.
- L1: bracket spans a and b for split `1 × (−4)` with gap label "gap".
- L2: row `1 - (-4) = 5`; then tags "gap 5" (split 1), "gap 5" (mirror split), "gap 4" (split 3). Numbers: 1, 4, 5, 5, 2, 2, 4.
- L3: the gap-5 bracket slides one step at a time along the strip; the violet c ring follows inside the strip (always
  on a label). Tag "c is fixed".
- L4: rows `21 - 5 = 16` and `17` (gap 4: show `21 - 4 = 17` as its own row). Numbers: 5, 21, 5, 16, 4, 17.
- L5: rows `16 + 16 + 17 = 49`, then `49 - 4 = 45`. Numbers: 16, 16, 17, 49, 4, 45.
- L6: tag "messy ranges → slide the gap".

### traps (chapter "Common traps"), 4 lines
Choice chips row centered; each trap chip turns red with a one-line reason.
- L1: chip A 15: "only 1 of 3 splits". Numbers: 15, 3.
- L2: chip B 30: "only 2 of 3 splits" (`15 + 15 = 30`). Numbers: 30, 2, 3.
- L3: chip D 49: "kept the collisions" (`16 + 16 + 17 = 49`). Numbers: 49.
- L4: chip E 90: "a, b and b, a both counted" (`2 × 45 = 90` is fine: 45 is already revealed). Numbers: 90.

### variant (chapter "Your turn: a variant"), 2 lines
Variant card: "Same curve \(y = \dfrac{x^2}{4}\), now \(-16 \le x \le 16\): 17 integer points. How many right triangles?"
F1 redrawn with labels −8…8 only (same map, a = −8…8). Numbers: L1 16, 16; L2 17.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card only, no choices.

### variant-answer (chapter "Your turn: the answer"), 3 lines (hold 1.2)
F3 strip with 17 labels −8…8 (spacing 90 px).
- L1: rows `17 - 5 = 12` and `17 - 4 = 13` (two rows). Numbers: 8, 8, 5, 12, 4, 13.
- L2: rows `12 - 1 = 11`, `12 - 1 = 11`, `13 - 2 = 11`; then `11 + 11 + 11 =` (blank slot). Numbers: 1, 1, 2, 11.
- L3: "33" lands (strong beat, green). Numbers: 33.

### recap (chapter "Recap"), 2 lines (hold 1.5)
- L1: summary card: `\text{slope} = \dfrac{a+b}{2}` → `(a+c)(b+c) = -4` → "count the splits". Numbers: 2, 4 (shown).
- L2: `<SignOff start={at('recap', 1, 0.1)} text="Next time a curve hides corners, turn its slopes into a product. Until then, keep hunting!" />`

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Square Corners Hiding?"** (no word shared with the title). Figure: F2-style
equal-scale curve, labels −5…5 dots, with the triangle (4, 4), (−4, 4), (0, 0) in green + right-angle mark and a big violet
"?" near the other dots. No numbers, no answer, no choices.

## Title / thumb candidates
1. **21 Dots on a Parabola: Right Triangles? | AMC 10 Counting** + "Square Corners Hiding?" ← picked
2. Right Triangles on y = x²/4: Count Them | AMC 10 Counting + "Find Every Corner"
3. Parabola Dots, Square Corners: How Many? | AMC 10 Counting + "Count the Corners"
4. 3 Dots on y = x²/4 Make a Right Angle? | AMC 10 Counting + "Spot the Corners"
5. Right Angles on a Parabola: Count Them All | AMC 10 Counting + "Hunt the Corners"
Why 1 over 2: a number from the problem first and "parabola right triangles" are the words a searcher types; "y = x²/4"
is hard to type and reads as noise in the feed.
