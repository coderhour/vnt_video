# Builder brief: 2026-11-30-four-dice-equal-pairs

Question `amc_practice_amc10_counting_template:c5-088`. Answer **7/27** (choice C) = 336/1296.
Variant (four 4-sided dice, faces 1-4): **11/32** = 88/256. `verify.py` asserts every number below. 60 lines.
Hook pattern: surprise ("tripling one pairing gets it WRONG"). Sign-off: `<SignOff text="Happy solving!" />` on the last recap line.
Title: "Roll 4 Dice: Two Pairs, Same Sum? | AMC 10 Probability". Thumb hook: **"Just Triple It?"** (shares no word with the title).

No geometry. Recurring visual: **four dice drawn as rounded squares with pips**, coloured red / blue / green / gold
(use soft tints with a dark outline so pips read; gold = amber, not Vantee green). Pairing = a curved bracket/band joining
two dice, with its sum in a bubble under it (≥ 48 px). Equal sums → both bubbles green #21c45d; unequal → red #ef4343.
Line numbers below are 1-based within the scene. Math ≥ 48 px; fractions with `\dfrac`.

## intro (2 lines), figure from frame 0
- Four dice in a row (show 6, 2, 5, 3 faces). Under them, three small "pairing" diagrams side by side:
  RB|GGo (red-blue vs green-gold), RG|BGo, RGo|BG — i.e. the three ways to split into two pairs (just brackets, no sums).
- Line 1: a "× 3" tag slides next to one pairing, then a red stamp "WRONG" crosses the × 3 on the word "WRONG".
- Line 2: the dice change to 2, 2, 5, 5 and TWO of the three pairing diagrams light up green at once (RG|BGo and RGo|BG: 7=7),
  the third (RB|GGo: 4 vs 10) stays grey. Do not show any probability.

## question (5 lines)
- Line 1 "Hi, I'm Vantee." plain. Lines 2-3: question card: "Four fair six-sided dice are rolled. What is the probability that the
  four numbers can be split into two pairs with the same sum?" Lines 4-5: choice chips A 73/648, B 55/216, C 7/27, D 1/3, E 73/216
  (A, B appear on line 4; C, D, E on line 5).

## asked (2 lines)
- Line 1: dice 6, 2, 5, 3; bracket 6+2 = 8 and 5+3 = 8, both bubbles green, ✓.
- Line 2: dice 1, 1, 1, 6; cycle the three splits quickly (6+1 = 7 vs 1+1 = 2 each time), all red, ✗. Mark "every split puts 6 with a 1".

## try1: pause card, `<Countdown seconds={5}>`, question + choices visible.

## sol1-total (chapter "Solution 1: sort by pattern")
- Line 1: 6 × 6 × 6 × 6 = 1296 (the big denominator; keep it pinned top-right for the whole solution as "out of 1296").
- Line 2: an empty 4-row tally table appears: Pattern | Example | Sets | Orders | Rolls. Rows: "all same", "two twins",
  "twins + 2 different", "all different". (Three of a kind gets its own crossed-out mini row in sol1-pairs.)

## sol1-pairs
- Line 1: row 1: 4 4 4 4, 4+4 = 8 = 4+4 → Rolls **6** (one per number 1-6; show six tiny all-same dice strips).
- Line 2: row 2 example 2 2 5 5; brackets 2+5 = 7, 2+5 = 7 green.
- Line 3: "6 × 5 ÷ 2 = 15" (pick the two numbers; the ÷2 because {2,5} = {5,2}) → Sets 15.
- Line 4: the four coloured dice, the two "small" slots highlighted moving through all 6 choices of 2 dice of 4
  (RB, RG, RGo, BG, BGo, GGo) — step one by one, a ×6 counter. Then 15 × 6 = **90**.
- Line 5: mini row "three of a kind" 3 3 3 1: every split = 3+1 = 4 vs 3+3 = 6, red ✗, row crossed out (0 rolls).

## sol1-halfway
- Line 1: row 3 example 3 3 1 5.
- Line 2: first show twins split: 3+1 = 4 vs 3+5 = 8 (red); then twins together: 3+3 = 6.
- Line 3: 1+5 = 6 (green). Then a number line 1-6 with 1 and 5 marked and 3 at the midpoint (arc arrows "2 steps each way").
- Lines 4-5: list the 6 sets on the number line style, one by one: twin 2: (1,3); twin 3: (1,5), (2,4); twin 4: (2,6), (3,5);
  twin 5: (4,6). Counter reaches 6 → Sets 6. (Twin 1 and twin 6 have no room: optional faint note.)
- Line 6: "4 × 3 = 12" (two slots for the two different numbers: 4 choices of die, then 3) → 6 × 12 = **72**.

## sol1-distinct
- Line 1: sorted dice small → big: 1 2 3 4. Show pairing smallest-with-second (1+2 vs 3+4) with arrows
  "3 > 1, 4 > 2: bigger die for die" — red; same for 1+3 vs 2+4. Then smallest-with-biggest highlighted.
- Line 2: a "pairs by sum" board: columns Sum 5, 6, 7, 8, 9. Sum 5: (1,4), (2,3) → one set {1,2,3,4}.
- Line 3: Sum 6: (1,5), (2,4) → {1,2,4,5}. Sum 7: (1,6), (2,5), (3,4) — show the 3 ways to choose two of them: {1,2,5,6},
  {1,3,4,6}, {2,3,4,5} → 3 sets.
- Line 4: Sum 8: (2,6), (3,5) → {2,3,5,6}. Sum 9: (3,6), (4,5) → {3,4,5,6}. Faint: sums 3, 4, 10, 11 have one pair only.
- Line 5: tally "1 + 1 + 3 + 1 + 1 = 7 sets", "4 × 3 × 2 × 1 = 24 orders".
- Line 6: 7 × 24 = **168**.

## sol1-answer
- Line 1: table Rolls column sums: 6 + 90 + 72 + 168 = 336.
- Line 2: 336/1296, both ÷ 48.
- Line 3: answer reveal 7/27, choice C chip glows green (chime at line END).

## sol2-one (chapter "Solution 2: three pairings")
- Line 1: the four coloured dice; red's bracket swings to blue, green, gold in turn → three pairing diagrams (same as intro).
- Line 2: R + B = G + Go.
- Line 3: a bar chart / row of counts for two-dice sums 2…12: 1 2 3 4 5 6 5 4 3 2 1 (sum 7 tallest).
- Line 4: sum 7 column: 6 (red+blue) × 6 (green+gold) = 36.
- Line 5: squares row: 1 + 4 + 9 + 16 + 25 + 36 + 25 + 16 + 9 + 4 + 1 = 146 (split into two KaTeX rows if wide; must end before x≈1880).

## sol2-overlap
- Line 1: 3 × 146 = 438 (red question mark on "But wait!").
- Line 2: dice R2 B2 G5 Go5: two pairing diagrams green (R+G = B+Go = 7 and R+Go = B+G = 7), one grey (4 vs 10). "counted twice" tag.
- Line 3: two equations stacked: R + B = G + Go ; R + G = B + Go.
- Line 4: subtract row by row: B − G = G − B → B = G, and then R = Go (show the step R + B = B + Go ⇒ R = Go if space; the voice
  says "red equals gold", so it must appear).
- Line 5: "6 × 6 = 36" per pair of pairings, 3 pairs of pairings: 3 × 36 = 108 (show −108).
- Line 6: all-same roll (4 4 4 4): counter "+3 then −3 = 0" → "+6".
- Line 7: big row 438 − 108 + 6 = 336 → 336/1296 = 7/27 (green).
- Line 8: tip card "Each way easy to count, but they overlap → inclusion-exclusion".

## traps (chapter "Common traps"), one red trap card per line, each with its sum:
- A 73/648 = 146/1296 (one pairing only).
- E 73/216 = 438/1296 (3 × 146, no fix).
- B 55/216 = 330/1296 (438 − 108, forgot + 6).
- D 1/3 = 432/1296 (438 − 6 only; "what you'd get if").
Show the correct 438 − 108 + 6 = 336 faintly as the reference row.

## variant (chapter "Your turn: four-sided dice")
- Four dice drawn as tetrahedra (triangles) with numbers 1-4, or square dice labelled "1-4". Question text on screen.
## try2: pause card, `<Countdown seconds={5}>`, variant visible. Must not show 88 or 11/32.

## variant-answer (chapter "Four-sided dice: the answer")
- Line 1: 4 × 4 × 4 × 4 = 256.
- Line 2: counts for sums 2…8: 1 2 3 4 3 2 1; squares 1 + 4 + 9 + 16 + 9 + 4 + 1 = 44.
- Line 3: 4 × 4 = 16 (matching pairs); all same: 4.
- Line 4: 3 × 44 − 3 × 16 + 4 = 88.
- Line 5: 88/256 = 11/32 (chime at line end). Optional small check row: 4 + 36 + 24 + 24 = 88 (patterns) — only if it doesn't clutter.

## recap (chapter "Recap")
- Line 1: key card "Ways overlap → count each way, then fix the overlaps".
- Line 2: "− counted twice, + taken away too often" with the 438 − 108 + 6 row as the example.
- Line 3: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb` on `ThumbFrame`)
- Chip "AMC 10 Practice". Hook at 96 px: **"Just Triple It?"** with "Triple" in red.
- Figure: the four big coloured dice (2, 2, 5, 5 faces) with the three pairing brackets drawn under them, a "× 3" tag with a red
  question mark. No probability, no choices, no 7/27.
