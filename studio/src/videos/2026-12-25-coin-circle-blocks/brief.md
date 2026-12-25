# Builder brief: 2026-12-25-coin-circle-blocks

Question `amc_practice_amc10_mock_test_template:c4-138` (AMC 10, level 4, no bank figure).
Prompt (question card): "Ten coins are placed in a circle and all are flipped. A block is a group of neighboring coins showing the same face that
cannot be made longer. (If all ten coins show the same face, there is just one block.) What is the expected number of blocks?"
Choices A–E: 9/2, 2559/512, 5121/1024, 2561/512, 11/2. Answer **2561/512, choice D** (index 3). Variant: 6 kids, 3 hat colors → **973/243**.
Core trick: around a circle, blocks = changes between neighbors, except when all coins match (0 changes, 1 block), so add 2 to the total.
`verify.py` asserts every number by brute force. 58 lines. Hook pattern: **trap-first** (as assigned). App-first: no mp4 (`"mp4": "pending"`).
Sign-off: `<SignOff text="You have got this!" />`. L0 = first line of a scene, as in `at(scene, i)`.
`narration.json` has a `captions` map keyed by the exact line text. If a line is reworded, change its key too.

**Near relatives, not duplicates:** `2026-12-25-heads-streaks-ten-flips` (long runs of heads in a ROW, start flags),
`2026-12-25-city-walk-random-turns` (turns of a path). New here: the circle, and the all-same exception. Use no flags; mark GAPS.

## Packaging
Title + thumb-hook pairs considered:
1. **"A Ring of 10 Coins: How Many Blocks?" + "What's the Average?"** (chosen)
2. "10 Coins in a Circle: How Many Blocks?" + "What's the Average?"
3. "2559/512 or 2561/512? A Coin Puzzle" + "Which One Is It?"
4. "Flip 10 Coins in a Circle: Expect What?" + "Count the Blocks"
5. "The Strangest Flip of 10 Coins" + "All the Same?"

Pair 1 beats pair 2 because `2026-12-24-ten-coins-flip-three` is already titled "10 Coins in a Circle, …". Pair 5 gives the exception away.
Full title: "A Ring of 10 Coins: How Many Blocks? | AMC 10 Probability" (57 chars). Searches: "AMC 10 expected value problem", "expected number of runs coin flips".

**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", hook "What's the Average?" (last word red). Figure: the 10-coin ring showing `HHTTTHTTHH`, big, with a "?" in the
middle. No gap marks, no block outlines, no count, no choice values.

## Shared visuals
- **Ring** (coins numbered clockwise, coin 1 at the top): center (600, 440), radius 300, coin diameter 120. Coin i is at angle 36°·(i − 1) from the top:
  1 (600, 140), 2 (776, 197), 3 (885, 347), 4 (885, 533), 5 (776, 683), 6 (600, 740), 7 (424, 683), 8 (315, 533), 9 (315, 347), 10 (424, 197).
  Text and equations go in the right panel, x from 1010 to 1860. When the ring is alone it may move, same proportions.
- **Gaps** sit on the same circle between coins, gap i after coin i:
  1 (693, 155), 2 (843, 264), 3 (900, 440), 4 (843, 616), 5 (693, 725), 6 (507, 725), 7 (357, 616), 8 (300, 440), 9 (357, 264), 10 (507, 155).
- **Coin**: H = warm yellow with a dark letter, T = slate with a white letter, letters ≥ 60 px; blank coin = light grey. Letters always upright.
- **Main ring** `HHTTTHTTHH`: H = coins 1, 2, 6, 9, 10; T = coins 3, 4, 5, 7, 8. Blocks: {9, 10, 1, 2}, {3, 4, 5}, {6}, {7, 8}. Changes at gaps **2, 5, 6, 8**.
- **Block outline**: green `#0cc281` band following the arc around all its coins. The {9, 10, 1, 2} band must run unbroken over the top.
- **Change mark**: purple `#7b61ff` short bar across the gap, pointing at the ring's center. **No-change gap**: a small grey dot.
- **Row** (solution 2): the main ring opened at gap 10, coins 1–10 left to right, center x = 348 + 136·(i − 1), y = 330, diameter 112. Five blocks: 1–2, 3–5, 6, 7–8, 9–10.
- **Hat ring** (variant): 6 round kid heads with hats, center (600, 440), radius 270, clockwise from the top:
  (600, 170), (834, 305), (834, 575), (600, 710), (366, 575), (366, 305). Hats red, blue, green, each with a letter R / B / G (not color alone).
  Example `RRBGGB`: changes at gaps 2, 3, 5, 6 (gap 6 is between kid 6 and kid 1), 4 blocks.
- Fractions with `\dfrac`, digits ≥ 48 px. Everything above y ≈ 860. Chimes at the END of the answer line.

## Global rules
- 2561/512 appears only as an unmarked choice until sol1-total L2. No live "average" readout anywhere.
- No change mark, gap dot or "gap" label before sol1-gaps L0. In asked, use block outlines only.
- The all-heads and all-tails rings first appear in sol1-except, except for a small all-heads ring on question L2 (it is part of the question; label "1 block", nothing about changes).
- 5120 not before sol1-lists L4; 5122 not before sol1-total L1; 11/2 as a result not before sol2-row L3; 510 not before sol2-glue L4.
- 973/243 not before variant-answer L4; 4 not before L1.
- Never say or show that the gaps are independent. They aren't (the number of changes is always even); the count over all results doesn't need it.
- Results are for numbered coins, so a turned ring is a different result. Show the small numbers 1–10 by the coins in sol1-lists.

## Scenes
1. **intro** (2 lines, ≤ 8 s). Frame 0: the main ring already on screen, "?" in the middle. L0: a big "5 blocks?" in the right panel. L1: the five choice chips
   slide in under it; the 5 gets a red ✗ "not a choice".
2. **question** (5 lines). L0: full question card at right with the choices row, up at once; the coins spin and land on `HHTTTHTTHH` again.
   L1: highlight the block definition; outline {3, 4, 5} only, with coins 2 and 6 pulsing as the different faces on its two sides. L2: small ring of ten H, one full-circle band, "1 block".
   L3: highlight "expected number of blocks". L4: chips B, C, D pulse together, equally (never D alone).
3. **asked** (4 lines). L0: name line, main ring. L1: outlines land on the words: {3, 4, 5}, {6}, {7, 8}, with tally 1, 2, 3. L2: outline {9, 10, 1, 2} drawn in one
   stroke over the top; tally 4. L3: "this circle: 4 blocks", then "expected = average over all possible flips".
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible, ring without outlines.
5. **sol1-gaps** (5 lines). L0: main ring, outlines fade, the ten gaps glow. L1: a counter ticks 1…10 around the gaps. L2: a walker dot goes clockwise from coin 1;
   at gap 2 (H→T) it stops, the purple bar appears, tag "old block ends, new block starts"; it then marks gaps 5, 6 and 8 and leaves grey dots at the others.
   L3: "4 changes" and "4 blocks" side by side. L4: a small arrow from each bar to the block that starts just after it, clockwise:
   gap 2 → {3, 4, 5}, gap 5 → {6}, gap 6 → {7, 8}, gap 8 → {9, 10, 1, 2}. Then "blocks = changes" with a small "?".
6. **sol1-except** (3 lines). L0: ring of ten H, all gaps grey dots. L1: "0 changes" next to "1 block", red "≠", tag "the exception". L2: ring of ten T beside it, same tags;
   then a card "any other circle: blocks = changes ✓" replaces the "?".
7. **sol1-lists** (5 lines). L0: numbered blank ring, "2 × 2 × … × 2 (10 coins) = 2¹⁰". L1: "= 1024 results". L2: zoom on gap 3 between coins 3 and 4, the rest dim; four pair cards
   HH, HT, TH, TT, one per word. L3: HT and TH get purple bars; `\dfrac24 · 1024 = 512`. L4: bars on all ten gaps as "512 each" (one label, not ten); `10 × 512 = 5120 changes`.
8. **sol1-total** (4 lines). L0: the two all-same rings small, "+1" on each; `5120 + 2`. L1: `= 5122 blocks`. L2: `\dfrac{5122}{1024} = \dfrac{2561}{512}` (÷2 on top and bottom shown),
   badge "D", chime at line end. L3: `\dfrac{2560}{512} + \dfrac{1}{512} = 5 + \dfrac{1}{512}`; callback to the "5?" from the intro, "missed by 1/512".
9. **sol2-row** (4 lines). L0: scissors cut the main ring at gap 10 (between coins 10 and 1), and it unrolls into the Row. Coins keep their order and stay upright.
   L1: coin 1 pulses, "+1 block, always". L2: the nine gaps get a counter 1…9, "each: new block half the time"; the purple bars land at gaps 2, 5, 6, 8.
   L3: `1 + 9·\dfrac12 = 1 + \dfrac92 = \dfrac{11}{2}`, label "average for a ROW" (no answer badge).
10. **sol2-glue** (5 lines). L0: outlines on the row's five blocks; the row curls back into the ring, coins 10 and 1 meet. L1: outlines {9, 10} and {1, 2} merge into one band;
    "5 blocks → 4 blocks". L2: end pair cards coin 10 / coin 1: HH, HT, TH, TT, matching ones highlighted; `\dfrac24 · 1024 = 512`; then the two all-same rings with "2 of these".
    L3: an all-H row, one band, curling into an all-H ring, still one band: "1 block → 1 block". L4: `512 − 2 = 510 results lose 1 block`.
11. **sol2-total** (3 lines). L0: `\dfrac{11}{2} × 1024 = 5632`. L1: `5632 − 510 = 5122` ✓, then `\dfrac{5122}{1024} = \dfrac{2561}{512}`, green check. L2: two method cards:
    "count the changes: start from zero", "cut and glue: when you know the row".
12. **traps** (5 lines). One card at a time, parked in a grid; red for each. L0: E, `1 + \dfrac92 = \dfrac{11}{2}`, a small row with open ends. L1: A, `9 × \dfrac12 = \dfrac92`, a small row
    with coin 1 flashing "forgotten". L2: B, `\dfrac{5120 − 2}{1024} = \dfrac{2559}{512}`, the minus in red, beside "0 changes, 1 block → +1".
    L3: C, `\dfrac{5120 + 1}{1024} = \dfrac{5121}{1024}`, all-H ring ✓, all-T ring "forgotten". L4: plain 5, `10 × \dfrac12 = 5`, both all-same rings "forgotten"; tag "not a choice".
13. **variant** (3 lines). L0: the hat ring, no hats. L1: hats R, B, G shown at the side as "equally likely", then the ring shows `RRBGGB`. L2: card "6 kids, 3 hat colors. Expected number of blocks?"
14. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible, ring with no change marks.
15. **variant-answer** (5 lines). L0: count six gaps; one kid with a red hat, the next kid's three options: R grey dot "same", B and G purple bars "change". L1: `6 × \dfrac23 = 4` changes on average.
    L2: `3⁶ = 729`; three mini rings all R, all B, all G. L3: each mini ring "0 changes, 1 block → +1"; `+\dfrac{3}{729} = +\dfrac{1}{243}`.
    L4: `4 + \dfrac{1}{243} = \dfrac{972}{243} + \dfrac{1}{243} = \dfrac{973}{243}`, badge and chime at line end.
16. **recap** (3 lines). L0: main ring with bars at 2, 5, 6, 8, "4 changes = 4 blocks". L1: all-H ring, "0 changes, 1 block". L2: "Test the strangest case"; SignOff from about 60% into the line.
