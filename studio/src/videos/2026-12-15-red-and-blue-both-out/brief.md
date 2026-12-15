# Builder brief: 2026-12-15-red-and-blue-both-out

Question `amc_practice_amc10_counting_template:c2-031` (AMC 10, level 5): a bag holds 3 red, 3 blue, 2 green balls, drawn one at a
time without replacement. Expected number of draws until at least one red AND at least one blue are out?
Choices A 9/7, B 9/4, **C 45/14** (correct_index 2), D 18/5, E 9/2. Variant: 2 red, 3 blue, 1 green → **35/12**.
`verify.py` brute-forces all 560 colour orders and asserts every number below. 60 lines.
App-first (`"mp4": "pending"`): build the scenes and stills, but do NOT render video.mp4.

Hook pattern: trap-first (as assigned): "Wait for a red, wait for a blue, add them: nine over two?" (choice E, the bank's
"adding the waits without the overlap" note).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

Duplicate check: `2026-11-30-wait-for-both-dice` (c2-052) also uses "later = sum − earlier", but with dice rolled in rounds
(geometric waits, 1/p). Here the balls are drawn without replacement and the waits come from the gap rule (N+1)/(g+1), plus a
different first solution (ignore the greens). Different problem, same family. No sibling 2026-12-15 brief uses it.

## Packaging
- Title (60 chars): **3 Red, 3 Blue, 2 Green: How Many Draws? | AMC 10 Probability**
- Thumb hook: **"Think It's 9/2?"** ("9/2" in red `#ef4343`). Shares no word with the title.
- Pairs considered:
  1. "3 Red, 3 Blue, 2 Green: How Many Draws? | AMC 10 Probability" / "Think It's 9/2?"  ← chosen
  2. "Draw Until Red AND Blue: It's Not 9/2! | AMC 10 Probability" / "Just Add Them?"
  3. "Red AND Blue: Why It's Not 9/2 | AMC 10 Probability" / "Add the Waits?"
  4. "Wait for Red and Blue: Expected Draws | AMC 10 Probability" / "9/2? Nope."
  5. "Expected Draws Until Both Colors | AMC 10 Probability" / "Think 9/2?"
  Why #1 beat #2: the title carries the problem's own numbers (a number beats an adjective) and leaves the trap to the thumb, so
  title and thumb make one promise without repeating each other; #2 puts "9/2" in both or spends the thumb on a vaguer "Just Add Them?".
- Query test: "AMC 10 expected value balls drawn", "expected number of draws until red and blue", "drawing balls without
  replacement expected value" → title ("Draws", "AMC 10 Probability", "Red", "Blue") + description lines 1 and 4 ("expected
  number of balls drawn without replacement", "red AND a blue").
- Description: the `CHAPTERS` line is a placeholder; replace it with the chapter list from `tts.py`.

### Thumb (`Thumb`, ThumbFrame, chip "AMC 10 Practice")
- Hook "Think It's 9/2?" at 96 px: dark text, "9/2" in red (plain text "9/2" or KaTeX `\dfrac92`, ≥ 96 px).
- Figure (right ~60%): an open bag (simple rounded sack shape, light purple `#7b61ff` 15% fill, purple outline) with the 8 balls
  spilling out in a row below/through it: 3 red `#ef4343`, 3 blue `#3b82f6`, 2 green `#21c45d`, radius ≈ 55 px, glossy highlight.
  Order shown in the spill row: G, B, B, G, R, R, B, R (no numbers, no "stop" marker). Optional small "?" tag on the row.
  Never 45/14, never a choice row, no captions. Check at scale 0.25: balls and "9/2" readable.

## Global rules (lines 1-based)
- Ball colours everywhere: red `#ef4343`, blue `#3b82f6`, green `#21c45d` (glossy circles, r ≈ 50–60 px). Keep red as the ball
  colour only; use the purple `#7b61ff` for neutral highlights (gaps, "stop" markers) so red never looks like "wrong". Trap cards
  use a red outline + ✗ glyph, distinct from the balls.
- Never show 45/14 as the answer (green badge / C highlighted) before `sol1-greens` L8. The choice row may show C's value
  neutrally from `question` L4.
- Never show 5/2 before `sol1-rb` L8; 18/7 before `sol1-greens` L5; 27/7, 36/7 before L6; the 9/7 × 5/2 row before L7.
- Never show 9/4 (first-red average) before `sol2-gap` L4; 9/7 (first red-or-blue) before `sol2-gap` L6; 63/14, 18/14 before
  `sol2-answer` L2.
- Variant: 7/3, 7/4 not before `variant-sol` L2; 7/6 not before L3; 35/12 not before L5.
- Thumb never shows 45/14.
- All fractions `\dfrac`, ≥ 48 px. Stage above y ≈ 860. Draw sequences one ball per step (never tween a ball through positions).

## Scenes

### intro (chapter "The question")
- Frame 0: the bag (left, center ≈ (420, 420)) and the 8 balls in a row to its right, x = 760 + i·140 (i = 0..7), y = 420, r = 55,
  order G B B G R R B R. Two small purple timers above: "wait for red" and "wait for blue".
- L1: row at y ≈ 650: "red wait + blue wait = \dfrac92 ?" (do NOT show 9/4 here; 9/2 is the trap being named, so it's allowed).
- L2: "\dfrac92" gets a red strike + "✗ trap" stamp. Balls stay.

### question
- Left: question card (text wraps before x ≈ 1100): "A bag holds 3 red, 3 blue and 2 green balls. Balls are drawn one at a time,
  without putting any back. What is the expected number of balls drawn until at least one red ball and at least one blue ball
  have been drawn?" Right: the bag with the 8 balls inside (3R 3B 2G).
- L1: bag + balls pop in by colour group as the counts are said. L2: one ball lifts out of the bag and lands in a draw slot
  (no return arrow, small "no putting back" tag). L3: highlight "at least one red" and "at least one blue" (Mark sweep).
- L4–L5: choice row at y ≈ 760: A \dfrac97, B \dfrac94, C \dfrac{45}{14}, D \dfrac{18}{5}, E \dfrac92 (swept as read: A–C on L4,
  D–E on L5). Neutral styling.
- L6 "Hi, I'm Vantee.": no new visual.

### asked
- L1: chip "expected = average over many shuffles"; show 3 small example rows of 8 balls stacked (different shuffles) faintly.
- L2: greens dim to 40% in the main row (order G B B G R R B R at y ≈ 420); a "STOP" purple marker appears after the first moment
  both colours are out: here at ball 5 (first blue = 2, first red = 5). Label it "both colours out".
- L3: under the row, two arrows: "first blue: ball 2", "first red: ball 5"; then "stop = the LATER one" with the 5 circled.

### try1 (pause, hold 5)
- PauseCard with `<Countdown seconds={5}>`; question card + choice row still visible.

### sol1-rb (chapter "Solution 1: ignore the greens")
- L1: greens fade out of the row (ghost outlines stay for a moment, then vanish).
- L2: six slots in a row, x = 460 + i·170 (i = 0..5), y = 300; label "3 red + 3 blue".
- L3: slot 1 fills red. Side note "blue first: same, colours swapped" (small, top right).
- L4: probability tree starts under the row (left-to-right tree, root at (300, 560)): branch "ball 2 blue" → leaf
  "stop at 2: \dfrac35" (3 of the 5 left are blue: show "3 of 5 left are blue").
- L5: branch "ball 2 red" (\dfrac25) → "ball 3 blue" (\dfrac34) → leaf "stop at 3: \dfrac25 × \dfrac34 = \dfrac3{10}".
  Fill slots 2 and 3 to match (red, blue) — step, don't tween.
- L6: last branch: "ball 3 red" → "stop at 4: \dfrac1{10}" (slots R R R B). Tree leaves now: 2 → 3/5, 3 → 3/10, 4 → 1/10.
- L7–L8: right panel row: "average stop = 2·\dfrac35 + 3·\dfrac3{10} + 4·\dfrac1{10}" (L7, first two terms; L8 the third),
  then "= \dfrac52" on L8 with the tag "(reds and blues only)". If the row is too wide, split over two rows; end before x ≈ 1880.

### sol1-greens
- L1: six red/blue balls in a row (use R B R B R B, x = 400 + i·190, y = 330); seven purple gap slots appear between/around them,
  numbered 1–7 (gap centres at x = 305 + i·190, i = 0..6).
- L2: one green ball hops through the 7 gaps one by one (step, leave faint ghosts), "each gap: \dfrac17".
- L3: purple STOP marker on red/blue ball 2 (x = 590); gaps 1 and 2 (in front of it) glow.
- L4: "each green in front: \dfrac27" → "2 greens: 2 × \dfrac27 = \dfrac47 on average".
- L5: table on the right (x ≈ 1100..1850), row "stop at 2: 2 + \dfrac47 = \dfrac{18}7".
- L6: rows "stop at 3: 3 + \dfrac67 = \dfrac{27}7", "stop at 4: 4 + \dfrac87 = \dfrac{36}7".
- L7: each row gets "= \dfrac97 × 2 / × 3 / × 4"; then a combined row "answer = \dfrac97 × \dfrac52".
- L8: "= \dfrac{45}{14}" + green answer badge "C" (chime at the END of the line). Optional small check line under it, not voiced:
  none (keep voice = screen).

### sol2-trick (chapter "Solution 2: later = sum - earlier")
- L1: the full 8-ball row back (G B B G R R B R, x = 300 + i·170, y = 330), position numbers 1–8 above each ball.
- L2: blue ball 2 tagged "first blue = 2", red ball 5 tagged "first red = 5".
- L3: two rows: "later + earlier = 5 + 2 = 7" and "red + blue = 5 + 2 = 7", both 7s highlighted together.
- L4: the rule card: "later = first red + first blue − earlier" (big, purple border).
- L5: the rule card gets "average:" in front: "avg later = avg red + avg blue − avg earlier".

### sol2-gap
- L1: row of 8 slots with the 3 reds and 5 grey "other" balls (order: O O R O R O O R, x = 300 + i·170); 4 purple gap brackets
  under the runs of other balls (gap sizes here 2, 1, 2, 0: real example, not equal).
- L2: one grey ball highlighted; a mini row of 4 balls (it + 3 reds) appears at (1300, 620) and it slides to the front, chip
  "first: \dfrac14".
- L3: "5 others × \dfrac14 = \dfrac54 before the first red".
- L4: "first red: 1 + \dfrac54 = \dfrac94" then "first blue: \dfrac94" (same row style, blue ball icon).
- L5: back to the 8-ball row, reds and blues both bright, greens grey: "first red-or-blue".
- L6: "each green first among 7: \dfrac17" → "1 + 2 × \dfrac17 = \dfrac97".
- L7: rule card "first special ball: \dfrac{9}{g+1} on average (8 balls, g special)"; with two tiny checks beside it:
  "g = 3: \dfrac94", "g = 6: \dfrac97".

### sol2-answer
- L1: "\dfrac94 + \dfrac94 − \dfrac97".
- L2: "= \dfrac{63}{14} − \dfrac{18}{14} = \dfrac{45}{14}" (one row; if too wide, two rows).
- L3: both methods side by side: "ignore the greens → \dfrac{45}{14}", "later = sum − earlier → \dfrac{45}{14}", green check;
  then a tip chip "waiting for the LATER of two things? use this".

### traps (chapter "Common traps")
- Trap cards (red outline + ✗), one per choice, stacked or in a 2×2 grid + one, each with its sum:
  - L1–L2 E: "\dfrac94 + \dfrac94 = \dfrac92" ✗; on L2 under it: the 8-ball row with the draws up to the earlier first (balls 1–2
    in G B B G R R B R) bracketed twice ("counted in both waits"), and "− \dfrac97" to fix it.
  - L3 A: "\dfrac97 = first red OR blue" ✗ "only one colour".
  - L4 B: "\dfrac94 = first red only" ✗ "blue may be missing".
  - L5 D: "\dfrac{18}5" ✗ "no correct step gives this"; next to it "both methods: \dfrac{45}{14}".
  - L6: number line from 1 to 5 (x 300..1700, y ≈ 700) with ticks at \dfrac94, \dfrac{45}{14}, \dfrac92 (positions to scale:
    2.25, 3.214, 4.5); \dfrac{45}{14} green between them.

### variant (chapter "Your turn: a variant")
- Bag with 2 red, 3 blue, 1 green (6 balls). Question card text: "2 red, 3 blue, 1 green. Expected draws until at least one red
  AND one blue are out?" No choices.

### try2 (pause, hold 5)
- PauseCard `<Countdown seconds={5}>`, variant card visible.

### variant-sol
- L1: rule card "first special: \dfrac{7}{g+1} on average (6 balls)".
- L2: "first red (g = 2): \dfrac73", "first blue (g = 3): \dfrac74".
- L3: "first red-or-blue (g = 5): \dfrac76".
- L4: "\dfrac73 + \dfrac74 − \dfrac76".
- L5: "= \dfrac{28 + 21 − 14}{12} = \dfrac{35}{12}" + answer badge (chime at end of line).

### recap (chapter "Recap")
- L1: card "later = first + second − earlier" (the waits-for-two rule).
- L2: card "first of g special among N: \dfrac{N+1}{g+1} on average".
- L3: SignOff "Keep exploring!".
