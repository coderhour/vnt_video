# Build brief: 2026-12-28-success-letters-apart

Question `amc_practice_amc10_mock_test_template:c1-611` (level 4, no bank figure). Answer **C = 96** (index 2). Variant (TATTOO) answer **10**.
Parent: `2026-11-18-address-letters` (ADDRESS, 660). `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 51 lines.
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "How many arrangements of the letters in SUCCESS have no two S's next to each other and the two C's not next to each other?"
Choices: A \(72\), B \(84\), C \(96\), D \(108\), E \(120\).

## What differs from the parent
- Reuse from the parent's `parts.tsx`: letter tiles, glue block, gap arrows, trap cards. Do NOT reuse the two-ring Venn, the count-all row (1,260) or any parent number (360, 660, 900, 60 x 15).
- S comes THREE times, C twice. Parent's Solution 2 (gaps, then fix) is Solution 1 here. Solution 2 here is new: add 60 + 36, nothing subtracted.
- Gaps are chosen by which stay EMPTY (5 choose 3 shown as `5 x 4 / 2`). No factorials or binomials on screen; write products.
- Traps and the TATTOO variant are new. The total 420 is never said: don't show it.

## Tiles
**S** purple `#7b61ff` fill, white letter; **C** green `#0cc281` fill, white letter; U, E white tile, grey outline, `#333333` letter. Variant: **T** purple, **O** green, A white.
Red `#ef4343` only for touching pairs, bad ones and trap cards; `#21c45d` for the answer badge. Letters >= 64 px.
Glue block: two C tiles slide together, a clip crosses the seam, then they move as ONE piece.
Tile row: tiles 120 wide, pitch 170, centred on x = 960, so the 50 px space between tiles is a gap slot. Four tiles: x = 705, 875, 1045, 1215; five gap arrows at x = 620, 790, 960, 1130, 1300.
Block row [CC] U E: block 240 wide centred x = 790, U x = 1020, E x = 1190; four gap arrows at x = 645, 935, 1105, 1275. Dropped tiles push the row apart; never draw a tile over another.

## Not on screen too early
- 96, or any mark on choice C, not before sol1-fix L5 (after the short pause). 120 not before sol1-gaps L3, 24 as the bad count not before sol1-fix L4 (the 24 in sol1-line L1 is a different count: label it "orders, C's marked").
- Outside the choices row, 72, 84 and 108 appear first on their trap cards. 10 for TATTOO not before variant-answer L5.
- Never show a full list of arrangements that could be counted. No counter that ticks through choice values.

## Scenes
- **intro** L0: tile row `S U C C E S S`, red "touching" brackets under CC and the last SS; shuffle arrows; two pills "more than 100?" "fewer?". No other numbers.
- **question** L0: prompt card (verbatim), tiles shrink below it, chip "7 letters". L1: mark-sweep "no two S's next to each other", then "the two C's not next to each other". L2: choices row.
- **asked** L0: name line, nothing new. L1: piles S x3, C x2, U x1, E x1. L2: back to `S U C C E S S`, red brackets under CC and the last SS, red cross.
- **try1**: PauseCard, prompt and choices visible.
- **sol1-line** L0: three S tiles lift aside; `U C C E` lines up. L1: row `4 x 3 x 2 x 1 = 24`, C tiles swap places ("same word"), then `24 / 2 = 12`. L2: five arrows appear one by one, end ones tinted, label "5 gaps", "1 + 3 + 1". L3: S tiles drop into gaps 1, 3, 5 of `U C C E`: `S U C S C E S`; soft highlight on the tiles between the S tiles.
- **sol1-gaps** L0: back to `U C C E` with five empty slots; "fill 3 of 5". L1: the same slots, 3 purple and 2 hollow "empty"; both labels. L2: `5 x 4 = 20`; show the two empty slots picked in both orders with "=" between; `20 / 2 = 10`. L3: `12 x 10 = 120`, check "S's apart".
- **sol1-fix** L0: `U S C C S E S`, red bracket under CC. L1: CC clips into a block: `[CC] U E`, chip "3 pieces". L2: `3 x 2 x 1 = 6`. L3: four arrows, three filled, one hollow; the hollow one steps through the four places; "4 ways". L4: `6 x 4 = 24`, red label "C's touch". L5: `120 - 24 = 96`, badge **C · 96**, strong beat. L6: the intro pills return, "fewer" ticked, `96 < 100`.
- **sol2-split** L0: `U C C E`, chip "12 orders". L1: the 12 split into two bins labelled only "C's together: 6" and "C's apart: 6" (don't list the orders). L2: `C U C E` with five arrows, `10 ways` (reuse the `5 x 4 / 2 = 10` row small). L3: `6 x 10 = 60`.
- **sol2-rescue** L0: `U C C E`, red bracket under CC; one S drops between them, bracket turns green: `U C S C E`. L1: that S gets a lock; the other four gaps light up (before U, after U, before E, after E). L2: `4 x 3 = 12`, `12 / 2 = 6`. L3: `6 x 6 = 36`. L4: `60 + 36 = 96`, small check "same as Solution 1". L5: tag "build the good ones, or take away the bad ones?".
- **traps**: one red card per choice, choice chip at its left. L0 card E `120`: `S's apart` tick, `C's apart` cross, example `U S C C S E S`. L1 card A: `120 - 24 - 24 = 72`. L2: one "bad" tile word sits once in the 120 pile; strike the WHOLE card A row. L3 card D: `6 / 2 = 3`. L4: `3 x 4 = 12`, `120 - 12 = 108`; [CC] block with "one piece"; strike the whole row. L5 card B: `120 - 36 = 84`. L6: `S U C S C E S` with green tick, S between the C tiles highlighted; strike the card B row.
- **variant** L0: card "How many arrangements of the letters in TATTOO have no two T's next to each other and the two O's not next to each other?" plus tiles `T A T T O O`.
- **try2**: PauseCard, variant card visible.
- **variant-answer** L0: piles T x3, O x2, A x1, chip "6 tiles". L1: `A O O`, `O A O`, `O O A` stacked, "3 orders". L2: `A O O` with four arrows, one hollow, "4 ways". L3: `3 x 4 = 12`; then `[OO] A` and `A [OO]`, "2 orders". L4: three arrows around each, all filled: `T O O T A T` and `T A T O O T`, red brackets under OO; `2 x 1 = 2`. L5: `12 - 2 = 10`, green badge **10**.
- **recap** L0: `U C C E` with S tiles dropping into gaps. L1: CC block gets clipped and lifted away once. No numbers. L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 72: `120 - 24 - 24` · B 84: `120 - 36`, throws out the words where an S splits the C tiles · D 108: `6 / 2 = 3`, `3 x 4 = 12`, `120 - 12` · E 120: forgets the C rule.
Only A, D and E have bank notes; B's story is ours, so keep "what you'd get if".

## Thumb
Chip "AMC 10 Practice", hook **"No Touching Allowed!"** ("Allowed!" red). Figure: big tile row `S U C C E S S`, red brackets under CC and the last SS. No gap arrows, no block, no numbers.

## As built
Scenes follow the plan. Differences: choices row is visible from frame 4 of `question`/`asked`/`try1` (pulses on the spoken line); sol1-fix L5 is a clean full-screen reveal (`120 - 24 = 96`, badge, then the pills return in L6); the TATTOO "all filled" rows in variant-answer L4 are drawn as the two six-tile words after the T tiles drop in (crossfade from the block rows). Every scene is keyed to `words.json`; unknown phrases throw.
After review: trap cards strike the choice chip (never the true equation); empty gap circles carry no letter; the two empty gaps are numbered 2 and 4 while the pair is counted twice; sol2-split shows one example order per bin; the recap dims the whole [CC] U E row with a minus stamp.
