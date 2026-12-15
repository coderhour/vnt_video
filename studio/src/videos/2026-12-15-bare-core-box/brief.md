# Build brief: 2026-12-15-bare-core-box

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c1-939` (difficulty 5). Answer **980** (choice D,
index 3). Variant (one-face cubes = TWICE the bare cubes, still ≥ 1 bare cube) answer **144** (6 × 6 × 4).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (same topic, NOT the same problem): `2026-11-16-painted-box-36` (n × n × (n+1) box, 36 bare cubes → one-face
count) and `2026-11-19-painted-cubes` (painted-cube formula video).** Keep visuals different: no 3×3×3 / 5×5×5 Rubik-style
cube peeling; here the hero visual is a LOW square-based box with its core shown as a solid purple block, and the
algebra (two brackets, factor-pair table) carries the video. Space publishing apart from painted-box-36.

Bank prompt (verbatim on the question card): "An \(a\) by \(a\) by \(b\) box, where \(a\) and \(b\) are whole numbers, is
painted on the outside and cut into unit cubes. At least one cube has no paint, and the number of cubes with no paint
equals the number of cubes with paint on exactly one face. What is the largest possible volume of the box?"
Choices (in this order, lettered A–E): 512, 588, 600, 980, 1176.

Hook pattern: **number prompt** ("Biggest volume? Lock in a number!"): asks for a number, no "guess", no comparison, no
size claim, names no method. Character: Orlando (the bank has no name; only in the hook line).

## LETTER COLLISION (important)
The box's dimensions are a and b, and the choices are lettered A–E. The narration says "a" and "b" only once (question L2),
then calls them **"the side"** and **"the height"**, and works with x and y.
- On screen: dimension labels `a`, `a`, `b` in italic purple `#7b61ff`; choice chips keep their A–E letters in the normal
  chip style (grey), so the two never look alike. After `asked` L1, also show "side" / "height" word tags next to the
  `a` / `b` labels.
- x and y (sol1 onward) are italic green `#0cc281` (x = side − 2, y = height − 2).

## TTS notes
- question L2 "an a by a by b box, where a and b are whole numbers": if `--check` hears "an a" wrong or drops a letter,
  reword minimally ("an a-by-a-by-b box", or "a box that is a by a by b") and list the change.
- Lines with x / y algebra ("x squared y equals two x squared plus four x y") must keep every letter; if a letter drops,
  add "times" ("x squared times y"). Never start a line with a bare letter (none does now).
- Sign-off line has no hyphen.

## Global rules
- Never show 980, a ✓ on D, "14 × 14 × 5", x = 12 or y = 3 before sol1-boxes L4. The list "5, 6, 8, 12" first appears in
  sol1-solve L3. The 980 chip turns green and gets ✓ at sol1-boxes L6 (chime at line END).
- Never show 144, "6 × 6 × 4", "5 × 5 × 5" or "(x − 2)(y − 1) = 2" before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1) show NO formula (no (a − 2), no x², no "8"). The figure has no numeric
  lengths, only the letters a, a, b.
- Shown == said: each line's numbers are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s (results persist in a side "results" column).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for y = 2x/(x−4), never `\tfrac`.
  Never chain a false equation: write `y(x − 4) = 2x` and `y = \dfrac{2x}{x-4}` and `= 2 + \dfrac{8}{x-4}` as separate rows
  (the last one is a true chain, fine on one row: `y = \dfrac{2x}{x-4} = 2 + \dfrac{8}{x-4}`).
- Traps use error red `#ef4343`; correct answer success `#21c45d`. Primary `#0cc281`, secondary `#7b61ff`, text `#333333`.

## Shared visual: the box (isometric, no lengths)
A cuboid drawn in isometric projection, built from unit cubes, painted faces tinted light orange `#ffb86b` (paint) with
thin cube grid lines. **Sample size 5 × 5 × 3 cubes (side 5, height 3)** for every pre-pause scene and the thumb.
Off-scale rule (checked in verify.py): 5:3 is NOT the answer box's 14:5 proportion; never draw a 14 × 14 × 5 or other
answer-shaped box before sol1-boxes L4. Labels: `a` on two base edges, `b` on a vertical edge (purple italic).
Each cube ~56 px on screen at scale 1; box centered ~(560, 520) in split layouts, (960, 480) when alone.
"Core" view: the painted shell fades to 25 % opacity and the inner block (here 3 × 3 × 1) shows as solid purple
`#7b61ff` at 70 %. "One-face" view: on each visible face, the outer ring of cubes greys out and the inner rectangle is
highlighted green `#0cc281`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the painted box big, center (960, 470). On "bare cubes" a cut-away corner shows the purple core flicker once;
on "one-face cubes" one face's inner rectangle flashes green. Pill "Lock in a number!" fades in at the line end.
Small "Orlando" name tag near the box (optional). Numbers on screen: none.

### question, 5 lines
L1 ("Hi, I'm Vantee."): box slides left (center ~(480, 500), scale 0.75); the full prompt card appears on the right
(x 900–1860, y 120–620) AND the five choice chips row under it (y ≈ 720): **full card + choice row on screen by ~6 s**.
- L2: highlight "\(a\) by \(a\) by \(b\)" and "whole numbers"; box labels a, a, b pulse.
- L3: highlight "painted on the outside", "unit cubes", "At least one cube has no paint".
- L4: highlight "no paint" (purple underline) and "exactly one face" (green underline).
- L5: highlight "largest possible volume"; chips pulse one by one as each value is said: 512, 588, 600, 980, 1176.

### asked, 2 lines
- L1: on the box, word tags "side" (next to both `a` labels) and "height" (next to `b`). No numbers.
- L2: two count tiles appear: purple "bare cubes" and green "one-face cubes" with an "=" between them, then a small
  "biggest volume?" tag. No numbers, no formulas.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-core (chapter "Solution 1: count, then solve for y"), 4 lines
Box on the left (center (520, 520)), algebra column on the right (x ≥ 1000).
- L1: shell fades to 25 %, purple core appears (3 × 3 × 1 for the sample). No numbers.
- L2: one layer peels off each face (animate the shell sliding outward a little and fading); an arrow on the side edge
  with a tag "− 2". Numbers: 2.
- L3: rows `x = \text{side} - 2` and `y = \text{height} - 2` (x, y green). Numbers: 2.
- L4: core labeled x, x, y; row `\text{bare} = x^2 y`. Results column (top right) gets "bare = x²y".

### sol1-faces, 3 lines
- L1: on the top face, outer ring greys out with a small red-free note "touches 2 faces"; inner green rectangle stays.
- L2: top and bottom inner squares labeled x by x; row `2x^2`. Numbers: 2.
- L3: the four side faces' inner rectangles labeled x by y; row `4xy`; then `\text{one-face} = 2x^2 + 4xy` to results.
  Numbers: 4.

### sol1-equation, 2 lines
Box shrinks to a small icon top-left; algebra center.
- L1: row `x^2 y = 2x^2 + 4xy`. Numbers: 2, 4.
- L2: tag "at least 1 bare cube → x ≠ 0" then each term divides by x (x's fade out): row `xy = 2x + 4y`.
  Numbers: 1 (in the tag), 2, 4. (Spoken "zero" → show "x ≠ 0".)

### sol1-solve, 3 lines
- L1: `4y` travels to the left: row `xy - 4y = 2x`, then `y(x - 4) = 2x`. Numbers: 4, 2.
- L2: rows `y = \dfrac{2x}{x-4}` and `y = 2 + \dfrac{8}{x-4}` (second row appears under the first). Numbers: 2, 4, 8.
- L3: tag "y whole → (x − 4) divides 8"; four chips `x − 4 = 1, 2, 4, 8` then `x = 5, 6, 8, 12` beneath them.
  Numbers: 4, 8, 5, 6, 8, 12.

### sol1-boxes, 6 lines
A 4-row table (columns x | y | box | volume), filled one row per line. A small box sketch per row is OK (proportions
true to that row's box, since the boxes are now computed).
- L1: `5 | 10 | 7 × 7 × 12 | 588`. Numbers: 5, 10, 7, 12, 588.
- L2: `6 | 6 | 8 × 8 × 8 | 512`. Numbers: 6, 8, 512.
- L3: `8 | 4 | 10 × 10 × 6 | 600`. Numbers: 8, 4, 10, 6, 600.
- L4: `12 | 3 | 14 × 14 × 5 | ?`. Numbers: 12, 3, 14, 5.
- L5: under the table `14^2 = 196`, then `196 \times 5 = ?` (volume cell still "?"). Numbers: 14, 196, 5.
- L6: the "?" becomes **980**, row turns green, choice D chip (mini chip row at bottom) ✓ green; one strong motion beat;
  chime at line end. Numbers: 980.

### sol1-check, 2 lines
Draw the answer box 14 × 14 × 5 (now allowed) small, left; right column:
- L1: core `12 \times 12 \times 3 = 432` (purple). Numbers: 12, 3, 432.
- L2: `2 \times 144 + 4 \times 36` on one row, then `= 432` (green), with a purple "=" link to the bare count.
  (Spoken "four times thirty-six" = 4 side faces of 12 × 3.) Numbers: 2, 144, 4, 36, 432.

### sol2 (chapter "Solution 2: two brackets"), 5 lines
- L1: row `xy = 2x + 4y` → terms slide to the left: `xy - 2x - 4y = 0`. Numbers: 2, 4, 0 (spoken: none for 0; show it).
  Note: "move it all to one side" is said; the 0 on screen is the result of that move (ok).
- L2: row `(x - 4)(y - 2) = xy - 2x - 4y + 8` (brackets green/purple). Numbers: 4, 2, 8.
- L3: the first three terms get a brace "= 0" → big row `(x - 4)(y - 2) = 8` (strong beat). Numbers: 3, 2, 8.
- L4: small side panel "both negative?": `y - 2 = -1` then `x = -4` with a red ✗ (the −8 step is not spoken: don't
  show it). Numbers: 2, 1 (shown as "−1"), 4.
- L5: factor-pair grid 1 × 8, 2 × 4, 4 × 2, 8 × 1 linking to the same four boxes (reuse the table, dimmed); tag "when 2
  letters multiply → brackets". Numbers: 2.

### traps (chapter "Common traps"), 4 lines
Choice chips row big.
- L1: chips A 512, B 588, C 600 get an amber "works, not largest" tag each; then a red tag "stopped too early" on L1's
  second sentence. Numbers: none new (letters only).
- L2: chip E 1176 turns red; row `14 \times 14 \times 6 = 1176`. Numbers: 1176, 14, 6.
- L3: two mini boxes "14 × 14 × 5" and "10 × 10 × 6" with arrows: 14 from the first, 6 from the second →
  "14 × 14 × 6" (red). Wording on screen: "mixed two boxes". Numbers: 2, 14, 6.
- L4: two counts: purple `12 \times 12 \times 4 = 576` bare, green `480` one-face, a red "≠" between them.
  Numbers: 576, 480.

### variant (chapter "Your turn"), 2 lines
Card: "Same a × a × b box, at least one cube with no paint. Now: one-face cubes = 2 × bare cubes. Largest volume?"
- L1: first sentence appears. L2: second appears (with "twice" highlighted). Numbers: 2 (as "twice"/"2 ×").
No choices.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "Your turn: the answer"), 5 lines
- L1: row `2x^2 y = 2x^2 + 4xy`, then "÷ 2x". Numbers: 2, 4.
- L2: row `xy = x + 2y`, then `(x - 2)(y - 1) = 2`. Numbers: 2, 1.
- L3: two rows: `1 \times 2 → x = 3, y = 3 → 5 \times 5 \times 5` and `2 \times 1 → x = 4, y = 2 → 6 \times 6 \times 4`.
  (Spoken numbers: 1, 2, 5, 6, 4; x/y values 3, 3 / 4, 2 may appear small since they connect the rows.)
- L4: `5^3 = 125`, and `6 \times 6 \times 4` with "bigger" and "= ?". Numbers: 5, 125, 6, 4.
- L5: "?" → **144** green, chime at line end. Numbers: 144.

### recap (chapter "Recap"), 2 lines
- L1: card "Shrink each length by 2 → count the inside. Then factor into two brackets." Numbers: 2.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Have a great one!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Inside Ties Outside?"**. Figure: the 5 × 5 × 3 sample box (NOT answer-shaped),
painted shell semi-transparent with the purple core visible, one face's inner rectangle green. Never 980, no choice row,
no formula.

## Title + thumb-hook candidates
1. `No Paint = One Face: Largest Box? | AMC 10 Painted Cubes` + "Inside Ties Outside?" ← picked
2. `Bare Cubes Equal One-Face Cubes | AMC 10 Painted Box` + "How Big Can It Get?"
3. `Paint a Box, Count the Inside | AMC 10 Painted Cubes` + "Same Count Inside?"
4. `When Inside = Outside: Biggest Box? | AMC 10 Algebra` + "Painted Box Puzzle"
5. `Hidden Cubes, Equal Counts: How Big? | AMC 10 Painted Cubes` + "Core vs. Skin"
Pick 1 over 2: its hook is the puzzle's exact condition in 5 short words plus the question, and it carries "Painted Cubes"
(what a parent types: "AMC 10 painted cube problem").

## meta.json
Already written at `videos/2026-12-15-bare-core-box/meta.json`; the builder adds the chapter lines.
