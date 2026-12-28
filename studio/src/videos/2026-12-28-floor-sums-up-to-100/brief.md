# Build brief: 2026-12-28-floor-sums-up-to-100

Question `amc_practice_amc10_mock_test_template:c1-669` (AMC 10, level 5). Answer **D = 67** (index 3). Variant (floors of x, 2x, 3x, 4x; 1 to 75) answer **46**.
Parent: `2026-11-07-floor-sum-values` (same function, 1 to 1000). `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac` for fractions, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Let \(f(x) = \lfloor x \rfloor + \lfloor 2x \rfloor + \lfloor 3x \rfloor\), where \(\lfloor y \rfloor\) is the greatest integer not more than \(y\). How many integers \(n\) with \(1 \le n \le 100\) equal \(f(x)\) for some real number \(x\)?"
Choices: A \(50\), B \(60\), C \(66\), D \(67\), E \(100\).

## What differs from the parent
- Range 1000 -> 100: 166 blocks -> **16**, 996 -> **96**, 167 + 166 = 333 -> **17 + 16 = 33**, 664 -> **64**, 667 -> **67**. Last row 97 to 100.
- Answer letter A -> **D**. All five choices and all four trap cards are new.
- Intro is a "guess first" question (the parent's "you can NEVER get one thousand" is gone). Name line is in `question` L3. Pauses are 5 s.
- Variant: a fourth floor `4x`, range 1 to 75, repeats every 10 (the parent's was x, 2x, 4x, repeats every 7).
- Can be reused as is: the graph scenes `steps` and `jump`, and the remainder strip.

## Not on screen too early
- 67 or a tick on D: not before `reveal`. No running count of hits or skips anywhere (it would pass through choice values).
- Intro and question: no red or "can't make" mark on any number (it would give the skipping away). 4 and 5 go red first in `jump` L2.
- The row totals 64 and 64 + 3 only in `rows`. Variant: no 42 before `variant-answer` L4, no 46 before L6.

## Colours and graph rules (as parent)
`\lfloor x\rfloor` grey `#8a8a8a`, `\lfloor 2x\rfloor` purple `#7b61ff`, `\lfloor 3x\rfloor` green `#0cc281`, `\lfloor 4x\rfloor` (variant) blue, total dark `#333333` thick; can make = `#21c45d`, skipped and traps = `#ef4343`.
Graphs: y up, each step is a horizontal segment with a FILLED dot at its left end and a HOLLOW dot at its right end. Jumps are faint dashed verticals, never solid risers. No ticks at 1/6 or 5/6 (nothing happens there).

## Scenes
- **intro**: L0 three boxes "number", "double", "triple", each with a round-down arrow, into a "+" box (no specific x). L1 a plain strip 1, 2, 3 … 100, "every total?".
- **question**: the full card is up from L0. L0 marks `1 \le n \le 100`. L1 `n=\lfloor x\rfloor+\lfloor 2x\rfloor+\lfloor 3x\rfloor`, terms light up as read. L2 choices A to E. L3 name line, card stays.
- **asked**: L0 "floor = round DOWN to a whole number". L1 `\left\lfloor \dfrac72 \right\rfloor = 3` (number line, 7/2 halfway between 3 and 4, arrow down to 3) and `\lfloor 5\rfloor = 5`. L2 goal row "pick x -> round down x, 2x, 3x -> add. Which totals?". L3 "x < 0 -> total < 0".
- **try1**: pause card with formula, range and choices.
- **steps**: x axis 0 to 1, about 1100 px wide, ticks 0, 1/3, 1/2, 2/3, 1. L0 axes. L1 floor x: 0 on [0,1); floor 2x: 0 on [0,1/2), 1 on [1/2,1). L2 floor 3x: 0 on [0,1/3), 1 on [1/3,2/3), 2 on [2/3,1). L3 total: 0 on [0,1/3), 1 on [1/3,1/2), 2 on [1/2,2/3), 3 on [2/3,1), labels 0 1 2 3 pop left to right. L4 "+1" tags at 1/3, 1/2, 2/3.
- **jump** (the "aha" beat): x axis to 2, y axis 0 to 12. L0 marker reaches x = 1, all three floors flash. L1 `\lfloor x\rfloor=1,\ \lfloor 2x\rfloor=2,\ \lfloor 3x\rfloor=3`, total 6, step 6 on [1,4/3). L2 gap 3 -> 6 tagged "+3", y levels 4 and 5 red. L3 `f(x+1)=f(x)+6` with +1, +2, +3 under the floors; the first staircase copies up and right. L4 labels 6 on [1,4/3), 7 on [4/3,3/2), 8 on [3/2,5/3), 9 on [5/3,2), then 12 at x = 2; 10 and 11 red. L5 strip "÷ 6": 0 1 2 3 green, 4 5 red (stays into `count`).
- **count**: L0 `100 = 6\times16+4`. L1 blocks `1-6, 7-12, …, 91-96`, brace "16 blocks", remainder-4 cells red (4, 10, …, 94), tag 16. L2 100 after the last block, red, `16+1=17`. L3 remainder-5 cells red (5, 11, …, 95), tag 16. L4 `17+16=33` "can't make".
- **reveal**: `100-33=` then **67**, badge "D · 67", the strong motion beat.
- **rows**: L0 "count what we CAN make". L1 grid of 6 columns, rows 1-6, 7-12, 13-18, 19-24: columns 1, 2, 3, 6 green, 4 and 5 red. L2 dots, then row 91-96, `6\times16=96`, brace "16 rows". L3 `16\times4=64`. L4 short row 97 98 99 100, neutral. L5 97 98 99 green (remainders 1, 2, 3), 100 red (remainder 4). L6 `64+3=67`. L7 tag "use when: the end of the list is tricky".
- **traps**: one red card per line. L1 A `67-17=50` (17 numbers with remainder 3: 3, 9, …, 99). L2 B `15\times4=60`, "stopped at 90". L3 C `\dfrac23\times100=66.6…`, rounded down to 66. L4 stays on card C: `\dfrac46=\dfrac23`, and the short row 97 98 99 100 with three green out of four. L5 E "all 100?", with 4 and 5 struck. L6 habit card "Watch for big jumps. Check the last number."
- **variant**: L1 `n=\lfloor x\rfloor+\lfloor 2x\rfloor+\lfloor 3x\rfloor+\lfloor 4x\rfloor`, last term highlighted. L2 `1\le n\le75`, "how many?". No choices. **try2**: pause card with both.
- **variant-answer**: x axis 0 to 1, about 1100 px wide, ticks 0, 1/4, 1/3, 1/2, 2/3, 3/4, 1 at true scale (1/4 and 1/3 are only about 92 px apart: check the labels), y axis 0 to 10.
  L0 step 0 on [0,1/4), 1 on [1/4,1/3), 2 on [1/3,1/2). L1 at 1/2 the 2x and 4x terms flash, "+2" tag, step 4 on [1/2,2/3), y level 3 red. L2 step 5 on [2/3,3/4), 6 on [3/4,1), leap to 10 at x = 1; 7, 8, 9 red.
  L3 `1+2+3+4=10` "repeats every 10"; one row 1 to 10 with 1 2 4 5 6 10 green, 3 7 8 9 red. L4 `75=7\times10+5`, `7\times6=42`. L5 row 71 72 73 74 75, only 73 red, tag 4. L6 `42+4=46`, badge **46**.
- **recap**: L0 mini staircase with the +3 jump. L1 the ÷ 6 strip, "repeats every 6". L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 50: left out remainder 3 · B 60: stopped at 90 (15 rows of 4) · C 66: two thirds of 100, rounded down · E 100: never noticed the skips.

## Thumb
Chip "AMC 10 Practice", hook **"Hit Every Number?"** ("Number?" red). Shares no key word with the title. Figure: `\lfloor x\rfloor+\lfloor 2x\rfloor+\lfloor 3x\rfloor` big, over a plain strip 1 2 3 … 100. No staircase, no red cells, no 67.

## As built (differences from the plan above)
- **intro** L1 also shows the formula and the five choices (visible by about frame 230), because the question scene only starts at frame 302.
- **traps**: A, B, C cards stack; on L4 the C card keeps its place and shows `4/6 = 2/3` with the short row 97 to 100; on L5 card E (with 4 and 5 struck) replaces C. All text >= 48 px (rem tags are "r1" to "r4").
- **variant-answer**: graph baseline at y 660, unit 52 px; the graph stays until "each row" in L3, then the row 1 to 10 (1 2 4 5 6 10 green) stays to the end with the 71 to 75 row under it. Steps are keyed to words.json (`wf`).
- **Thumb**: the three floors stacked over a plain strip 1 2 3 ... 100.
