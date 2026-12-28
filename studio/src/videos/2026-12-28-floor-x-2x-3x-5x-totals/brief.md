# Build brief: 2026-12-28-floor-x-2x-3x-5x-totals

Question `amc_practice_amc10_mixed_template:c2-019` (AMC 10, level 5). Answer **C = 73** (index 2). Variant (floors of x, 2x, 3x, 6x; 1 to 75) answer **38**.
Parent: `2026-12-28-floor-sums-up-to-100` (x, 2x, 3x; 1 to 100; answer 67). `sol2` is adapted from `2026-12-28-round-down-x-2x-4x`.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
`\dfrac` for fractions, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of `reveal` L0 and `variant-answer` L7. The bank has no figure.

Prompt (verbatim): "How many positive integers \(n\le100\) can be written as \(\lfloor x\rfloor+\lfloor2x\rfloor+\lfloor3x\rfloor+\lfloor5x\rfloor\) for some real number \(x\)?"
Choices: A \(71\), B \(72\), C \(73\), D \(74\), E \(75\).

## What differs from the parent
- A fourth floor, 5x. Period 11, not 6. Remainders 0 to 7 work; 8, 9, 10 are skipped (three per block, not two).
- 100 = 9 x 11 + 1, and 100 itself IS makeable (in the parent it is skipped). Skips 9 x 3 = 27, and 100 - 27 = 73.
- Answer letter D -> **C**. All choices and trap cards are new. Solution 2 counts jumps, not rows.
- Variant: 5x becomes 6x, where two floors step together at 1/3, 1/2 and 2/3 (the main question has no double step inside the unit).
- Parent leftovers that must NOT appear: "÷ 6", 4 or 5 in red, 16, 17, 33, 64, 67, 96, "three floors", a fourth floor 4x.

## Not on screen too early
- 73 or a tick on C: not before `reveal`. No running count of hits or skips anywhere (it would pass through choice values).
- Intro: only 8 is marked "never". 9 and 10 go red first in `jump` L2.
- `count`: stop at `9\times3=27`; no `100-27` before `reveal`. Never draw the whole 1 to 100 grid with 71 to 75 highlighted.
- Variant: 36 not before `variant-answer` L5, 38 not before L7 (L6 shows `36+2=\,?`).

## Colours and graph rules (as parent)
`\lfloor x\rfloor` grey `#8a8a8a`, `\lfloor 2x\rfloor` purple `#7b61ff`, `\lfloor 3x\rfloor` green `#0cc281`, `\lfloor 5x\rfloor` (variant: `\lfloor 6x\rfloor`) blue, total dark `#333333` thick; can make = `#21c45d`, skipped and traps = `#ef4343`.
Graphs: y up, each step is a horizontal segment with a FILLED dot at its left end and a HOLLOW dot at its right end. Jumps are faint dashed verticals, never solid risers.

Unit graph, x = 0..1, about 1500 px wide (1/3 and 2/5 are only 1/15 = 100 px apart at that width: check the labels). Ticks 0, 1/5, 1/3, 2/5, 1/2, 3/5, 2/3, 4/5, 1 at true scale.
Total: 0 on [0,1/5), 1 on [1/5,1/3), 2 on [1/3,2/5), 3 on [2/5,1/2), 4 on [1/2,3/5), 5 on [3/5,2/3), 6 on [2/3,4/5), 7 on [4/5,1), then 11 from x = 1.
Two-unit graph, x = 0..2, y = 0..22: the second unit is the first one moved by (1, 11), 11 to 18, then 22 at x = 2 (start only). Label only 0, 7, 11, 18, 22 on the steps, and only 0, 1, 2 on the x axis.

## Scenes
- **intro**: L0 four boxes "number", "double", "triple", "5 times", each with a round-down arrow, into a "+" box (no specific x). L1 `7` with a green check, `8` with a red "never" stamp.
- **question**: the full card (prompt, formula, choices) is up from L0. L0 marks `1\le n\le100`. L1 `n=\lfloor x\rfloor+\lfloor 2x\rfloor+\lfloor 3x\rfloor+\lfloor 5x\rfloor`, terms light up as read. L2 "x = any real number", then choices A to E light up together. L3 name line, card stays.
- **asked**: L0 "floor = round DOWN to a whole number". L1 `\left\lfloor \dfrac72 \right\rfloor = 3` (number line, 7/2 halfway between 3 and 4, arrow down to 3) and `\lfloor 5\rfloor = 5`. L2 goal row "pick x -> round down x, 2x, 3x, 5x -> add. Which totals?". L3 "x < 0 -> total < 0".
- **try1**: pause card with formula, range and choices.
- **steps**: four thin strips, one per floor, on one shared x axis. L0 empty axes. L1 floor x flat at 0; floor 2x steps at 1/2. L2 floor 3x steps at 1/3 and 2/3. L3 floor 5x steps at 1/5, 2/5, 3/5, 4/5 (values 1 to 4), each tick lit as read. L4 the strips stack into the total graph; "+1" tag at each of the seven steps. L5 labels 0 to 7 pop left to right.
- **jump** (the "aha" beat): L0 marker reaches x = 1, all four floors flash. L1 `1+2+3+5=11`, step 11 starts at x = 1. L2 gap 7 -> 11 tagged "+4", y levels 8, 9, 10 red. L3 `f(x+1)=f(x)+11` with +1, +2, +3, +5 under the floors; the first staircase copies up and right. L4 labels 11, 18, 22; levels 19, 20, 21 red. L5 strip "remainder (÷ 11)": 0 to 7 green, 8 9 10 red (stays into `count`).
- **count**: L0 `100 = 9\times11+1`; blocks `1-11, 12-22, …, 89-99`, brace "9 blocks", then 100 alone, neutral. L1 in each drawn block the cells 8 9 10, 19 20 21, …, 96 97 98 go red; `9\times3=27` "can't make". L2 100 turns green, tag "remainder 1".
- **reveal**: `100-27=` then **73**, badge "C · 73", the strong motion beat.
- **sol2**: L0 clear the blocks; the total staircase returns, jump arrows only. L1 a dot hops from step to step, always up (no in-between values). L2 seven arrows in floor colours, `1+2+4=7` (1 purple, 2 green, 4 blue). L3 one tall arrow at x = 1, `7+1=8` "jumps per stretch".
  L4 `x=9:\ 9+18+27+45=99`. L5 number line 0 to 9 with nine equal stretches, `9\times8=72`. L6 a tick just past 9 at `9\dfrac15` -> 100, `72+1=73`, "same answer". L7 chip "use when: you can list every jump from 0 to 1".
- **traps**: one red card per choice. L1 A `73-2=71`, 99 and 100 crossed out. L2 B `73-1=72`, 100 crossed out. L3 D `73+1=74`, a 0 in front of the list, crossed ("n starts at 1"). L4 E `100-25=75`, "1 in 4 skipped?".
  L5 stays on card E: the 11-cell strip with 3 red, `\dfrac{3}{11}>\dfrac14`. L6 habit card "Check both ends", a list 1 … 100 with both ends ringed.
- **variant**: L1 formula with `\lfloor 6x\rfloor` highlighted in place of `\lfloor 5x\rfloor`. L2 `1\le n\le75`, "how many?". No choices. **try2**: pause card with both.
- **variant-answer**: x axis 0 to 1 with ticks every 1/6, labelled 1/6, 1/3, 1/2, 2/3, 5/6, 1; y axis 0 to 12.
  L0 step 0 on [0,1/6), 1 on [1/6,1/3). L1 at 1/3 the 3x and 6x terms flash, "+2", step 3 on [1/3,1/2), level 2 red. L2 at 1/2 the 2x and 6x terms flash, step 5 on [1/2,2/3), level 4 red; at 2/3 the 3x and 6x terms flash, step 7 on [2/3,5/6), level 6 red.
  L3 step 8 on [5/6,1), leap to 12 at x = 1, levels 9, 10, 11 red. L4 `1+2+3+6=12`; one row 1 to 12 with 1 3 5 7 8 12 green, the rest red. L5 `75=6\times12+3`, `6\times6=36`. L6 row 73 74 75: 73 and 75 green, 74 red; `36+2=\,?`. L7 `=38`, badge **38**.
- **recap**: L0 mini staircase with the 7 -> 11 leap lit. L1 the ÷ 11 strip, "repeats every 11". L2 `<SignOff start={at(scene, 2, 0.1)} text="Try it without me!" />`.

## Traps in one line each
A 71: missed 99 and 100 · B 72: stopped at 99 · D 74: counted 0 (bank's note) · E 75: guessed one in four skipped.

## Thumb
Chip "AMC 10 Practice", hook **"Which Sums Work?"** ("Work?" red). Shares no key word with the title. Figure: `\lfloor x\rfloor+\lfloor 2x\rfloor+\lfloor 3x\rfloor+\lfloor 5x\rfloor` big, over a plain strip 1 2 3 … 100. No staircase, no red cells, no 73.

## As built (differences from the plan above)
- **intro** L1 also shows the formula and the five choices (visible by about frame 235), because the question scene only starts at frame 335.
- **steps**: the four floors are drawn as thin overlaid lines on one 0..1 graph (offset a few px) and fade to the total at L4 instead of four separate strips.
- **jump**: baseline 740, unit 27 px; skipped levels 8, 9, 10 and 19, 20, 21 are red marks on the y axis with one combined red label each; the remainder strip (11 cells) sits at x 1130.
- **sol2**: graph of the unit staircase with a hopping dot and coloured arrows (1 purple, 2 green, 4 blue), then a number line 0 to 9 with nine "8" chips.
- **traps**: E card stays, L5 adds the 11-cell strip and 3/11 > 1/4 under it; L6 fades the cards for the habit card and a 1 ... 100 list with both ends ringed.
- **variant-answer**: only the red skipped levels and 0, 12 are labelled on the y axis (step values are labelled above the steps).
- **Thumb**: four floors stacked (one per line) over a plain strip 1 2 3 ... 100.
