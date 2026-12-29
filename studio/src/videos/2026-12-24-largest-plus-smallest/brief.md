# Build brief: 2026-12-24-largest-plus-smallest

AMC 8-style, Level 4, `amc_practice_amc8_number_theory_template:c1-739`. Answer **3 sets (choice B, index 1): {9,6,3}, {8,6,4}, {7,6,5}**. Variant answer **2 sets for the total 1453: {9,7,4}, {8,7,5}**.
Bank prompt (verbatim on the card): "Three different digits from \(1\) to \(9\) are used to make the largest and the smallest possible three-digit numbers. These two numbers add up to \(1332\). How many sets of three digits work?"
Choices A-E: 2, 3, 4, 5, 6.
No parent: written new (building blocks adapted from `2026-12-24-flip-and-add-888`). `2026-12-01-six-shuffles-sum` adds all six orders, a different total rule; no numbers shared. L numbers are 1-based within a scene.

## Global rules
- Question card (verbatim prompt) and the choice row A-E on screen from the start of `question` and through try1.
- Shown = said: per line show only the numbers spoken in it, plus the standing figure. One equation per row, plain Nunito text (no KaTeX) at 52-62 px, everything >= 48 px.
- Traps in red #ef4343, right counts in green #21c45d, primary #0cc281, secondary #7b61ff. Badge "AMC 8-style · Level 4".
- Pause scenes: `Countdown seconds={5}`. Sign-off: `SignOff`. Tiles are all the same size (no lengths carry meaning).
- The answer appears first in its own reveal line (green tick on its chip, chime at the line's end); same for the variant.

## Figure
Column addition: three cards on top, three below, a line, the total 1 3 3 2. Cards: big = green, middle = violet, small = orange, shown as the WORDS
big / middle / small (no letters). Before try1 the two numbers stand side by side in one grey colour (stacking or role colours would give the mirror idea away); blue = column outlines and carries.

## Scenes
- intro: three face-down cards "?", two number frames, one total frame with "?".
- question: card + choices; L2 chips 1-9, three picked face down, frames "largest" and "smallest"; L3 total 1332; L4 choice chips.
- asked: L1 cards 1, 2, 5 build 521 and 125. L2 521 + 125 = 646, "too small", target 1332.
- sol1: L1 names on the cards. L2 rows big-middle-small and small-middle-big. L3 stacked; ones and hundreds columns outlined in one colour.
- sol1-ones: L1 ones column outlined, ends in 2. L2 "at most 18", "2 or 12". L3 "big ≥ 3, small ≥ 1", 2 struck. L4 big + small = 12, 2 written, carry 1.
- sol1-tens: L1 hundreds column: 12, but the total has 13 hundreds. L2 carried 1 from the tens, the tens column = 13. L3 middle + middle + 1 = 13, then 2 middles = 12, middle = 6.
- sol1-list: L1 the stack with 6 in the middle, big + small = 12. L2 rows 9 6 3, 8 6 4, 7 6 5 one by one. L3 6 6 6 struck. L4 963 + 369 = 1332. L5 "3 sets".
- sol2: L2 big's card at 100 and at 1: "101 × big", same for small. L3 "20 × middle".
- sol2-fit: header 101 × (big + small) + 20 × middle = 1332. L1 "middle ≤ 8 → at most 160". L2 11: 1111, "over 200 short". L3 13: 1313, 19 left, struck; 14: over.
  L4 12: 1212, 120 left = 20 × 6, green; the three rows reappear. L5 pill. Wrong rows get a red cross, never a strike through a true equation.
- traps (four scenes `traps`, `traps-c`, `traps-d`, `traps-e`, so each result can stay up >= 2 s; the three right sets stand on the left): A the row 7 6 5 faded, then lit. C (the three sixes sit at fixed offsets +4 / +12 / +19 from the first cue, read off the waveform: words.json bunches them) 666 + 666 = 1332, "digits repeat". D pairs 11 + 1 and 10 + 2, with a red cross on the 11 and the 10 (the sums themselves are true). E 9, 3 and 3, 9 merge into one set.
- variant: a full question card (three DIFFERENT digits: with repeats 7, 7, 6 also gives 1453) that builds up with the voice, the digits 1-9 and the same frames, total 1453, no choices.
- sol2-fit L3: the "14" row at a fixed offset, 14 frames before its words.json cue (waveform).
- variant-answer: L1 ones column: 3 struck, 23 struck, 13 stays. L2 14 hundreds = 13 + 1; tens column = 15. L3 2 middles = 14, middle = 7. L4 rows 9 7 4, 8 7 5 green; 7 + 6 struck. L6 "2 sets".
- recap: L1 the big idea; L1-L2 stacked frame with the outer columns, then the middle column, lit.

## Not on screen early
No big/middle/small stack, no 12, no 6 as middle before try1 ends. "3 sets" only at sol1-list L5 (no running count of the rows); "2 sets" only at variant-answer L6.

## Traps (the bank has no notes; own stories)
A 2 = one pair missed. C 4 = {6,6,6} kept. D 5 = all pairs of different whole numbers with sum 12, also 11 + 1 and 10 + 2. E 6 = each pair counted in both orders.

## Thumb
Hook "Crack the Digits" Figure: "? ? ?" over "? ? ?", line, total 1332. No digits filled in.
