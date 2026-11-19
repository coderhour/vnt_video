# Builder brief: 2026-11-16-staircase-same-moves

Contract: `narration.json` + `verify.py` (re-run `python3 verify.py` after any reword). Don't change any maths or meaning.
Question: bank `amc_practice_amc8_counting_template:c1-822` (NO figure in the bank: you draw the staircase). AMC 8-style, Level 5.
Answer: **D, 63/169**. Hook pattern = which is bigger / guess first ("better or worse than a coin flip?", paid off on
sol1-pairs L7). 57 lines (~6:30). Copy layout from `2026-11-15-spinner-four-colors` (newest layout, probability) and
`2026-10-29-dot-grid-squares` (counting visuals, `Slide` + ghosts + ×n counter).
Line indices below are 0-based (L0 = first line of the scene), matching `at(scene, i, t)`.

## Visual language for this video
- **Staircase**: 6 steps rising left→right (up and to the right), plus the ground (step 0). Each step ~110 px wide ×
  65 px tall, so the whole thing is ~660 × 390 px; keep it above y ≈ 860. Number the steps 1–6 small (≥ 48 px only where
  a number is spoken; otherwise they're decoration, keep them faint or omit).
- **Climbers**: Amy and Ben as two simple round markers with initials "A" (secondary purple `#7b61ff`) and "B"
  (blue `#3b82f6`). Not red/green (those are trap/success). Moves = hop arcs from step to step.
- **Move tiles** (the core counting object): a way up = a row of tiles. **single** = 1-unit tile, **double** = 2-unit tile
  (twice as wide), so every way is a 6-unit-long row (5 units in the variant). Singles amber `#f5b301`, doubles pink
  `#ec4899` (not green: green reads as "correct"); the width difference carries it for colour-blind viewers. Label tiles "1" / "2" inside (≥ 48 px).
  A row's **number of moves** = number of tiles; show it as a small chip at the row's right end ("6 moves").
- **Group colours** (by move count, used in sol1 lists, sol2 grid bands and traps): 6 moves slate `#64748b`,
  5 moves blue `#3b82f6`, 4 moves purple `#7b61ff`, 3 moves brown `#a16207` (not amber: that is the single tile). Keep the same mapping everywhere.
- Fractions with `\dfrac`, ≥ 48 px. Every spoken product/sum = a KaTeX row on screen, exactly as spoken.

## THE ANSWER LEAK (most important)
- No total "13" before sol1-ways L5. No "169" before sol1-pairs L1 (except in the question's choices, where `\dfrac{63}{169}`
  is just choice D, neutral). No 63, no `\dfrac{63}{169}` as a result, no choice-D highlight before sol1-pairs L6.
  No "< ½" / coin-flip verdict before sol1-pairs L7.
- The intro may show Amy and Ben on the stairs with DIFFERENT move tags (e.g. Amy 4 moves, Ben 5 moves) and a coin icon:
  that doesn't leak. Don't show a "match" ✓ or any count.
- No grid before sol2. Variant: no 8 / 64 / 26 / `\dfrac{13}{32}` before their lines.
- Thumb: no numbers at all except the staircase itself (no 63, 169, 13, no choice row).

## Scenes (key visuals per line)
- **intro** (frame 0, figure on screen at once): the big staircase, Amy and Ben at the bottom. L0: Amy hops up with a
  seeded route (e.g. 2,1,2,1 → 4 moves, tag "4 moves"), Ben with another (e.g. 1,1,2,1,1 → 5 moves, tag "5 moves"),
  then a coin icon and a big "same number of moves: better or worse than a coin flip?" → keep it short on screen:
  `P(same # of moves)` vs a coin with `\dfrac{1}{2}`, a "?" between them. (½ is fine here: it's the hook, not the answer.)
- **question**: full prompt card + choices by ~6 s (intro is one ~5 s line). Staircase shrinks to the left.
  Prompt: "Amy and Ben each climb a 6-step staircase, going up 1 or 2 steps each move. Each of them picks one of all the
  possible ways at random, every way equally likely. What is the probability that they make the same number of moves?"
  Choices: A `\dfrac{1}{13}` B `\dfrac{1}{4}` C `\dfrac{4}{13}` D `\dfrac{63}{169}` E `\dfrac{1}{2}`.
  L4 highlights A, B, C in turn; L5 D, E (all neutral). L6 "Hi, I'm Vantee." nothing new.
- **asked**: L0 two tiles appear: a 1-wide "1" tile labelled "single", a 2-wide "2" tile labelled "double".
  L1 the example way as a tile row `1 2 2 1` (single, double, double, single) while a marker hops it up the staircase;
  row `1 + 2 + 2 + 1 = 6` ("That's six steps"). L2 Amy's and Ben's rows both show the SAME row (1 2 2 1) side by side,
  tag "allowed". L3 goal: two different rows with the same number of tiles, e.g. Amy `2 2 1 1`, Ben `1 2 1 2`, the 4 tiles
  each counted 1-2-3-4 → chip "same LENGTH ✓" (a tile row of 4 vs 4; this is a demo, not a count). Tag "not the same moves".
- **try1**: PauseCard, `Countdown seconds={5}`, prompt + choices visible.
- **sol1-ways**: title "List the ways". A list board with 4 group columns (or rows) headed "0 doubles", "1 double",
  "2 doubles", "3 doubles", each in its group colour.
  - L0 headers appear (empty columns).
  - L1 column 1: row `1 1 1 1 1 1`, chip "6 moves", group count "1 way".
  - L2 column 2: one row `2 1 1 1 1` (5 tiles, chip "5 moves"); then the double tile SLIDES through its 5 positions
    (tile position 1→2→3→4→5, step from slot to slot, no smooth tween through half-positions), leaving faint ghost rows
    `2 1 1 1 1`, `1 2 1 1 1`, `1 1 2 1 1`, `1 1 1 2 1`, `1 1 1 1 2`; a ×n counter ticks 1…5 and lands on "5 ways" as it's said.
  - L3 column 3: four tile slots, chip "4 moves"; the 6 rows appear ONE BY ONE in this order:
    `2 2 1 1`, `2 1 2 1`, `2 1 1 2`, `1 2 2 1`, `1 2 1 2`, `1 1 2 2`; counter lands on "6 ways" exactly on "six ways".
    (This list is the only "where from" for the 6, so all six rows must be readable.)
  - L4 column 4: row `2 2 2`, row `2 + 2 + 2 = 6`, chip "3 moves", "1 way".
  - L5 row `1 + 5 + 6 + 1 = 13` under the four group counts (each group count sits above its addend).
- **sol1-pairs**: the 4 group chips stay (compact: "6 moves: 1", "5 moves: 5", "4 moves: 6", "3 moves: 1").
  - L0 "Amy: 13 ways", "Ben: 13 ways" chips. L1 row `13 \times 13 = 169` "pairs", tag "all equally likely".
  - L2 row `1 \times 1 = 1` (6 moves, slate). L3 row `5 \times 5 = 25` (blue). L4 rows `6 \times 6 = 36` (purple) then
    `1 \times 1 = 1` (brown, appears on "Three moves"). L5 row `1 + 25 + 36 + 1 = 63`.
  - L6 `\dfrac{63}{169}` Answer chip + choice D highlight; chime at END of the line.
  - L7 `63 < 169 \div 2 = 84.5` (show it as said: "less than half of 169"), coin icon with a red ✗ / "worse than a coin flip".
    No chime here.
- **sol2**: title "The square picture". A 13×13 grid (cells ~40 px → 520 px square; leave room for labels).
  - L0 grid draws itself. L1 rows labelled "Amy" (left side, vertical), columns "Ben" (top).
  - L2 colour bands along the left edge and top edge in the spoken order: 1 slate, 5 blue, 6 purple, 1 brown
    (band lengths 1, 5, 6, 1 cells), labels "6", "5", "4", "3" moves on the bands.
  - L3 the four diagonal blocks shade in their group colours in turn, labels `1 \times 1`, `5 \times 5`, `6 \times 6`,
    `1 \times 1` synced to the words.
  - L4 row `1 + 25 + 36 + 1 = 63` and tag "63 of 169 cells" (169 was said on sol1 and this line's "cells" refers to it; ok).
  - L5 the purple band on Amy's side glows with `\dfrac{6}{13}`, then Ben's side `\dfrac{6}{13}`.
  - L6 row `\dfrac{6}{13} \times \dfrac{6}{13} = \dfrac{36}{169}`.
  - L7 the 6×6 block pulses ("That's the big square!"), then the rule row
    `\left(\dfrac{1}{13}\right)^2 + \left(\dfrac{5}{13}\right)^2 + \left(\dfrac{6}{13}\right)^2 + \left(\dfrac{1}{13}\right)^2`
    labelled "square each chance, add" (no "= 63/169" on this row: it was shown already; if you want the total, write
    `= \dfrac{63}{169}`, it's been revealed).
  - L8 two badges "list: small groups" / "squares: big groups".
- **traps**: one card per wrong choice, wrong value in red `#ef4343`, fix underneath (all stories are "what you'd get if…").
  - L0–L1 A: the 13×13 grid with ONLY the 13 main-diagonal cells shaded red, `\dfrac{13}{169} = \dfrac{1}{13}` red;
    then the 63 block cells reappear green-outlined with tag "same number of moves".
  - L2–L3 B: four equal bars labelled 6, 5, 4, 3 moves each `\dfrac{1}{4}`, red tag "1 in 4"; then the bars morph to the
    real sizes 1, 5, 6, 1 (ways), with "4 moves: 6 ways" and "3 moves: 1 way" called out. Don't show a `4 × ¼ × ¼` row (unsaid).
  - L4–L5 C: `\dfrac{4 \text{ move counts}}{13 \text{ ways}} = \dfrac{4}{13}` red, then struck through with tag "not a chance".
  - L6 E: a coin with `\dfrac{1}{2}` red. L7 Amy's purple "4 moves" chip; Ben's 13 ways with the 6 purple ones lit:
    `\dfrac{6}{13}`. L8 `\dfrac{6}{13} < \dfrac{1}{2}` and tag "every other count is even less", then the overall
    `\dfrac{63}{169} < \dfrac{1}{2}` ✓ (both said: "under one over two").
- **variant**: card "Same game, 5-step staircase. P(same number of moves)?" + a 5-step staircase with Amy and Ben.
  **try2** PauseCard seconds=5.
- **variant-sol**: same group-column board, 5-unit rows.
  - L0 `1 1 1 1 1`, "5 moves", "1 way". L1 the double slides through its 4 positions: `2 1 1 1`, `1 2 1 1`, `1 1 2 1`,
    `1 1 1 2`, counter → "4 ways", chip "4 moves". L2 rows `1 2 2`, `2 1 2`, `2 2 1` (the single first, middle, last),
    "3 ways", chip "3 moves". L3 rows `1 + 4 + 3 = 8`, `8 \times 8 = 64`.
  - L4 `1 \times 1 = 1`, `4 \times 4 = 16`, `3 \times 3 = 9`, then `1 + 16 + 9 = 26`.
  - L5 `\dfrac{26}{64} = \dfrac{13}{32}` (show "÷ 2" on top and bottom), Answer chip, chime at END.
- **recap**: L0 rule row "Group the ways by what must match (here: number of moves)" + the 4 group chips 1, 5, 6, 1.
  L1 rule row "Match chance = add up each group's chance, squared" + a small thumbnail of the 13×13 grid with its 4 diagonal
  squares. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep climbing!" />` (line index 2).

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Beat a coin flip?"** Figure: the big staircase with Amy (purple "A") and Ben
(blue "B") mid-climb on different steps, hop arcs behind them, and a coin beside the stairs. NO numbers (no fractions,
no counts, no choice row).

## Packaging (write `videos/2026-11-16-staircase-same-moves/meta.json`)
- title: `AMC 8 Practice: Stair Climbing Probability — Better Than a Coin Flip?` (69 chars)
- description:
  ```
  AMC 8 practice problem on probability with stair climbing, solved by listing the ways and by a square-grid picture (Level 5 of 5).
  Amy and Ben each climb a 6-step staircase, 1 or 2 steps at a time, each picking a random way up. What's the chance they make the same number of moves?
  We sort the ways by how many double steps they use, count the matching pairs, then see the same count as squares on a grid.
  Plus the trap behind every wrong choice, and a five-step variant to try yourself.

  CHAPTERS
  ```
  (replace the literal CHAPTERS line with the tts.py chapter list)
- pinned_comment: `Amy and Ben each climb a 6-step staircase, going up 1 or 2 steps each move, and each picks one of all the possible ways at random. What's the probability that they make the same number of moves? Comment your answer before you watch the solution!`
- created `2026-11-16`, question_id `amc_practice_amc8_counting_template:c1-822`, posts `[]`, no `status`.
