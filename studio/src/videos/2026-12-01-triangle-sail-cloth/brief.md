# Build brief: 2026-12-01-triangle-sail-cloth

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-492` (difficulty 5). Answer **210** (third
choice, C, index 2). Variant (triangle with sides 13, 20, 21) answer **126**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A triangle has sides \(17\), \(25\) and \(28\). What is its area?"
Choices (in this order): (A) 168, (B) 196, (C) 210, (D) 238, (E) 420.
The bank has no SVG: draw the triangle yourself (coordinates below).

Hook pattern: **real-world setup** (Yuki's triangle sail, "How much cloth is that?"). Not trap-first: the tempting trap
238 sits next to the answer. The hook makes no size claim and names no method (no "height", no "right triangle").

## Global rules
- **Off-scale before the pause.** In intro, question, asked and try1 the triangle is drawn SQUAT (shape P below), not to
  scale; verify.py checks that no labelled side, pair of sides or perimeter used as a ruler lands nearest 210. Never draw
  the height, a foot point, a right-angle mark, 8 / 15 / 20 or any dashed line inside the triangle before sol1-split L3.
- At sol1-split L1 ("Welcome back!") the triangle eases (~0.8 s) from shape P to the TRUE shape T. From then on it is to scale.
- Never show 210, a ✓ on choice C, "÷ 2 of 420" or "60 + 150" before sol1-area L3. 15 first appears in sol1-triples L1.
- The variant triangle is drawn off-scale (shape VP) in variant / try2, and eases to true shape VT at variant-answer L1.
  Never show 126, 12, 5, 16 or 252 before variant-answer (L1 shows 5 and 12 first). The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac` for fractions
  (never `\tfrac`). Never chain equations into a false one: write `28 × 15 = 420` and then `420 ÷ 2 = 210` as two rows.
- Answer reveals (sol1-area L3, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`. Height line + right-angle marks in
  primary `#0cc281`; the left right triangle tinted pale teal, the right one pale purple `#7b61ff`.

## TTS notes
- "x" is the short bottom piece (sol2). If `--check` hears "ex" fine; if it hears "eggs"/"axe", reword minimally
  ("the letter x") and list it.
- Triples are read as lists ("eight, fifteen, seventeen"); if a number drops, add "the triangle" before it.

## Figures (coordinates)
- **Shape P (pre-pause, off-scale):** base B1 (200, 720) → B2 (960, 720), apex (405, 454). Side labels: "17" on the left
  side (outside, near (270, 570)), "25" on the right side (near (720, 560)), "28" under the base (580, 780). Apex is drawn
  obtuse-ish (~102°); that's fine, it must not look like 90°. Fill: pale sail-cloth tint. In intro you may add a small mast
  line to the LEFT of B1 (outside the triangle, vertical from (180, 740) to (180, 420)) to sell the "sail" — never inside.
- **Shape T (true, 30 px per unit):** base A (180, 760) → B (1020, 760), apex C (420, 310), foot D (420, 760).
  AD = 8 (240 px), DB = 20 (600 px), CD = 15 (450 px). Labels: 17 on AC (left of it, ~(260, 520)), 25 on CB (~(760, 500)),
  28 under the base (600, 815) — when 8 and 20 appear, put them ABOVE the base inside each piece (~(300, 735), (720, 735)) and
  move 28 below as a bracket. Height label 15 at (450, 540), right of CD.
- **Shape VP (variant, off-scale):** base (200, 720) → (960, 720), apex (382, 492). Labels 13 left side, 20 right side,
  21 under the base.
- **Shape VT (variant true, 36 px per unit):** base (200, 760) → (956, 760), apex (380, 328), foot (380, 760).
  Pieces 5 (180 px) and 16 (576 px), height 12 (432 px).
- Equation rows go in a right panel x ≈ 1100–1860.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: shape P big, center-left, as a sail (tint + optional mast outside). Labels 17, 25, 28 on from frame 0. A "?" badge
inside the sail with "cloth?" pill. Numbers: 17, 25, 28. No height.

### question, 4 lines (full question card AND the choice row on screen by ~8 s)
- L1 ("Hi, I'm Vantee."): figure shrinks to the left (shape P, still off-scale); the prompt card AND the choice row
  (A 168, B 196, C 210, D 238, E 420) appear on the right at once, so both are up by ~8 s.
- L2: highlight "sides 17, 25 and 28" in the card and pulse the three labels. Numbers: 17, 25, 28.
- L3: highlight "area".
- L4: each choice chip pulses as it's said: 168, 196, 210, 238, 420 (equal emphasis; no hint on 210).

### asked, 2 lines
Right panel "What we know / want".
- L1: row "Know: 3 sides" and row "Want: area = 1/2 × base × height" (use `\dfrac{1}{2}`). Numbers: 3 is not spoken → write
  "all three sides" as words. No new numbers.
- L2: row "Height: not given" and a small grey "no right angle" tag on the figure. No new numbers. Still no height line.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure (shape P) + prompt card + choices visible, calm.

### sol1-split (chapter "Solution 1: spot the right triangles"), 5 lines
- L1: triangle eases P → T (to scale from now on), rotating/settling with 28 flat at the bottom. Numbers: 28.
- L2: a note "longest side as base → height lands inside". No new numbers.
- L3: the height CD draws down from C to D (dashed → solid, primary green), right-angle mark at D. Label "height" (no number).
- L4: the two pieces tint (left pale teal, right pale purple); the hypotenuse labels 17 and 25 pulse. Numbers: 17, 25.
- L5: a "same height" brace on CD; a pill "hunt: whole-number right triangles". No new numbers.

### sol1-triples, 6 lines
Right panel: a "triple list" card.
- L1: row `8² + 15² = 17²` (only this row). On the figure, the left
  piece shows legs labelled 8 (base piece) and 15 (height). Numbers: 17, 8, 15.
- L2: row `15² + 20² = 25²` and under it `(3, 4, 5) × 5`. Right piece: base piece 20, height 15. Numbers: 25, 15, 20, 3, 4, 5.
- L3: grey row `7² + 24² = 25²` with tag "17 has no 7 or 24" (struck grey, it's a rejected option, not a false equation).
  Numbers: 25, 7, 24, 17.
- L4: the two right triangles slide apart slightly and back together, the shared side 15 glows. Numbers: 15.
- L5: row `8 + 20 = 28` under the base bracket; "perfect fit ✓" small tag. Numbers: 8, 20, 28.
- L6: pill "3 sides → only one triangle shape", height label 15 turns bold. Numbers: 15.

### sol1-area, 3 lines
- L1: row `Area = \dfrac{1}{2} × base × height`. No new numbers.
- L2: row `28 × 15 = 420` (a faint 28 × 15 rectangle outline around the triangle may flash), then a row `420 ÷ 2 = ?`. Numbers: 28, 15, 420.
- L3: the `?` becomes **210** (strong motion beat), choice C chip turns green with ✓. Chime at line end. Numbers: 210.

### sol2 (chapter "Solution 2: subtract the squares"), 10 lines
Figure T on the left with pieces relabelled: left piece `x`, right piece `28 − x`, height `h`. Right panel equation rows.
- L1: label the pieces x and 28 − x. Numbers: 28.
- L2: two rows: `x² + h² = 17²` and `17² = 289`. Numbers: 17, 289.
- L3: row `(28 − x)² + h² = 25²` and `25² = 625`. Numbers: 28, 625 (25 is on the figure already; show 25² in the row).
- L4: subtract: the h² terms in both rows get struck together (both cancelled, so the strike is valid). No new numbers.
- L5: row `625 − 289 = 336`. Numbers: 625, 289, 336.
- L6: row `(28 − x)² − x² = (difference) × (sum)` with brackets labelled "difference" and "sum", then `sum = (28 − x) + x = 28`. Numbers: 28.
- L7: row `(28 − 2x) × 28 = 336`, then `336 ÷ 28 = 12`. Numbers: 28, 2, 336, 12.
- L8: rows `28 − 2x = 12`, `2x = 16`, `x = 8`; the left piece label becomes 8. Numbers: 28, 2, 12, 16, 8.
- L9: rows `289 − 64 = 225`, `h² = 225`, then `h = 15` (height label 15). Numbers: 289, 64, 225, 15.
- L10: pill "When? The sides aren't a triple you know." No new numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong value; the voiced card full opacity, others dimmed.
- L1 (238): figure: the side 17 highlighted red and "used as height"; row `\dfrac{28 × 17}{2} = 238`. Numbers: 238, 17 (28 is in the row; it's on the figure).
- L2: the true height 15 (green) next to the slanted 17 (red), "15 < 17". Numbers: 17, 15.
- L3 (420): the 28 × 15 rectangle outline around the triangle, row `28 × 15 = 420`, tag "forgot 1/2". Strike the card's
  "420 = area" claim, not the true product. Numbers: 420, 28, 15.
- L4 (168, 196): rows `\dfrac{28 × 12}{2} = 168` and `\dfrac{28 × 14}{2} = 196`, each tagged "if height were 12 / 14".
  Numbers: 168, 12, 196, 14.
- L5: green "height = 15" stamp; both rows dim. Numbers: 15, 12, 14.

### variant (chapter "Your turn: sides 13, 20, 21"), 2 lines
Shape VP big, labels 13 (left), 20 (right), 21 (base). L1: card "A triangle has sides 13, 20 and 21." L2: "What is its area?".
Numbers: 13, 20, 21. No height, no choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Sides 13, 20, 21: the answer"), 5 lines
- L1: VP eases to VT, 21 flat; the height drops (green, right-angle mark); left piece legs 5 and 12, row `5² + 12² = 13²`. Numbers: 21, 13, 5, 12.
- L2: row `12² + 16² = 20²` and `(3, 4, 5) × 4`; right piece base 16. Numbers: 20, 12, 16, 3, 4, 5.
- L3: row `5 + 16 = 21`, "fits ✓". Numbers: 12, 5, 16, 21.
- L4: rows `21 × 12 = 252` and `252 ÷ 2 = ?`. Numbers: 21, 12, 252.
- L5: `?` → **126** green badge (chime at line end). Numbers: 126.

### recap (chapter "Recap"), 3 lines
- L1: card "No height? Drop one → two right triangles." (small icon of T with its height). No numbers.
- L2: card "Height: triples, or subtract the squares. Area = 1/2 × base × height" (`\dfrac`). No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Much Cloth?"** (shares no word with the title). Figure: shape P as a sail
(tint + mast outside the triangle), big, labels 17, 25, 28. No height, no 15, no 210, no choice row.

## Title + thumb pairs (picked #1)
1. "Triangle with Sides 17, 25, 28: Area? | AMC 8 Geometry" / "How Much Cloth?" ← picked
2. "17, 25, 28 Triangle: Find the Area | AMC 8 Geometry" / "Yuki's Sail?"
3. "Only 3 Sides Given: Triangle Area? | AMC 8 Geometry" / "17, 25, 28?"
4. "Yuki's Sail: Sides 17, 25, 28. Area? | AMC 8 Geometry" / "How Much Cloth?"
5. "A 17-25-28 Triangle's Area? | AMC 8 Geometry" / "No Ruler Needed?"
#1 beats #2: it starts with the words a parent types ("triangle with sides 17 25 28 area"), and reads as a question.
Query test: "AMC 8 triangle area three sides", "area of triangle sides 17 25 28" → title + description line 1/3 cover them.

## meta.json
Written (`videos/2026-12-01-triangle-sail-cloth/meta.json`). Add the chapter lines from `tts.py` and
"Sound effects: Freesound (CC0)." to the description after a blank line.
