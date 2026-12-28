# Build brief: 2026-12-28-round-down-x-2x-4x

Question `amc_practice_amc10_mock_test_template:c1-700` (level 5). Answer **B = 40** (index 1). Variant (x, 3x, 6x up to 75) answer **45**.
Parent: `2026-11-07-floor-sum-values` (x, 2x, 3x up to 1000, answer 667). Reuse its staircase, definition cards and remainder strip.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, `\dfrac` for fractions, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of the reveal, sol2 L6 and variant-answer L7. The bank has no figure.

Prompt (verbatim): "How many integers \(n\) with \(1 \le n \le 70\) can be written as \(\lfloor x \rfloor + \lfloor 2x \rfloor + \lfloor 4x \rfloor\) for some real number \(x\)? (Here \(\lfloor t \rfloor\) is the greatest integer less than or equal to \(t\).)"
Choices: A \(35\), B \(40\), C \(50\), D \(56\), E \(70\).

## What differs from the parent
- Third floor is 4x, not 3x. Period 7, not 6. Skipped remainders 2, 5, 6, not 4, 5. There is a DOUBLE jump inside the unit, at x = 1/2 (1 to 3).
- The range ends on a full row (70 = 7 x 10): no leftovers, no counting of the skipped numbers, no "check the last number" card.
- Solution 2 is new (count quarter steps). Trap cards are new. The parent's variant is this question, so the variant is new.
- Parent leftovers that must NOT appear: 1000, 667, 166, 333, ticks at 1/3 and 2/3 (they belong only to the variant), "÷ 6", 3x in the main question.

## Not on screen too early
- No "makeable so far" counter anywhere. 40 only as a choice before `reveal`; no tick on B before the end of the reveal line. `count` stops at "4 per row" and "10 rows".
- Never draw the whole 1 to 70 grid: 35, 40, 50, 56 are choice values. Show rows 1-7, 8-14, 15-21, a "⋮", then 64-70.
- In the variant, 42 not before variant-answer L5 and 45 not before L7 (L6 shows `42 + 3 = ?`).

## Drawing the staircases (maths coordinates, y up)
- Each step is a horizontal segment, filled dot at its left end, hollow dot at its right end. Jumps are faint dashed verticals, never solid risers.
- Colours: floor x grey `#8a8a8a`, floor 2x purple `#7b61ff`, floor 4x green `#0cc281`, total dark `#333333` thick, skipped red `#ef4343`, makeable `#21c45d`.
- Unit graph: x = 0..1 about 1100 px wide, ticks 0, 1/4, 1/2, 3/4, 1 evenly spaced. Total steps: 0 on [0,1/4), 1 on [1/4,1/2), 3 on [1/2,3/4), 4 on [3/4,1), 7 from x = 1.
- Two-unit graph: x = 0..2, y = 0..14. Second unit 7, 8, 10, 11 on the same quarters, 14 from x = 2 (start only).

## Scenes
- **intro**: L0 three boxes `x`, `2x`, `4x`, each with a round-down arrow, into a "+" box. L1 big `100` with a red "can't make" stamp, then "which CAN you get?".
- **question**: L0 question card with the full prompt already up (by about 8 s). L1 mark `1 ≤ n ≤ 70`. L2 the formula terms light up left to right. L3 choices light up as read.
- **asked**: L0 definition card "floor = round DOWN to a whole number". L1 `\left\lfloor \dfrac72 \right\rfloor = 3` (3.5 on a number line, arrow down to 3) and `\lfloor 5\rfloor=5`.
  L2 "pick x → round down x, 2x, 4x → add". L3 note "x < 0 → total < 0".
- **try1**: pause card with formula, range, choices.
- **steps**: L0 empty axes 0 to 1. L1 floor x flat at 0 (hollow dot at 1); floor 2x steps at 1/2. L2 floor 4x steps at 1/4, 1/2, 3/4, values 1, 2, 3.
  L3 total steps 0 then 1, tag "+1". L4 both the purple and green steps at 1/2 flash, tag "+2", total 3. L5 level 2 red "skipped"; total 4 from 3/4, tag "+1".
- **jump**: L0 marker slides to x = 1, all three floors flash. L1 `1 + 2 + 4 = 7`. L2 tag "+3" from 4 to 7, levels 5 and 6 red. L3 `f(x+1) = f(x) + 7`, the first unit copies itself up and right.
  L4 labels 7, 8, 10, 11, then 14 (9, 12, 13 red). L5 strip "÷ 7": 0 1 3 4 green, 2 5 6 red; keep it into `count`.
- **count**: L0 the shortened grid, `70 = 7 × 10`, brace "10 rows". L1 columns 1, 3, 4, 7 green with remainder tags 1, 3, 4, 0, "4 per row". L2 columns 2, 5, 6 red and struck.
- **reveal**: L0 `10 × 4 =`, then `40` lands with the badge "B · 40". The one strong motion beat.
- **sol2**: L0 clear the grid; staircase of the first unit. L1 ticks every 1/4, green floor pulses at each. L2 purple marks at 1/2 and 1, grey mark at 1 only, all sitting on green ticks.
  L3 hop a dot through x = 1/4, 1/2, 3/4, 1 with totals 1, 3, 4, 7 (dot hops, no in-between values). L4 `x = 10: 10 + 20 + 40 = 70`.
  L5 number line 0 to 10, each unit cut in 4, `10 × 4 = 40`. L6 list `1, 3, 4, 7, …, 70`, brace 40, "same answer". L7 chip "use when: one floor steps at every jump".
- **traps**: L1 card A `70 ÷ 2 = 35`, "every second one? no: 3 in every 7". L2 card C `10 × 5 = 50`, remainder 2 kept, crossed. L3 card D strip `0 1 3 4 | 5 6 8 9` in rows of five, the leap from 4 to 7 marked as missed.
  L4 `14 × 4 = 56`. L5 card E `70`, "nothing skipped?" with 2, 5, 6 red. L6 habit card "two or more floors at once = a skip".
- **variant**: L1 `n=\lfloor x\rfloor+\lfloor 3x\rfloor+\lfloor 6x\rfloor`, 3x and 6x highlighted. L2 `1 ≤ n ≤ 75`. **try2**: pause card with both.
- **variant-answer**: staircase 0 to 1, ticks at every 1/6 with labels 1/6, 1/3, 1/2, 2/3, 5/6, 1, y 0..10. L0 total 0, then 1 at 1/6. L1 "+2" at 1/3, total 3, level 2 red.
  L2 total 4 at 1/2; "+2" at 2/3, total 6, level 5 red. L3 total 7 at 5/6; leap to 10 at 1, levels 8, 9 red. L4 strip of last digits: 0 1 3 4 6 7 green, 2 5 8 9 red.
  L5 `7 × 6 = 42`. L6 cells 71 to 75: 71, 73, 74 green, 72 and 75 red; `42 + 3 = ?`. L7 `= 45`, badge.
- **recap**: L0 small staircase, the +2 and +3 jumps lit. L1 the ÷ 7 strip. L2 `<SignOff start={at(scene, 2, 0.1)} text="Try it without me!" />`.

## Traps in one line each
A 35: every second number skipped · C 50: remainder 2 kept, 5 x 10 · D 56: leap at x = 1 missed, rows of five, 14 x 4 · E 70: nothing skipped.

## Thumb
Chip "AMC 10 Practice", hook **"Round Down, Then Add"** ("Add" red). Figure: three boxes `⌊x⌋ + ⌊2x⌋ + ⌊4x⌋` into a "?" box. No staircase, no remainders, no 40.

## As built
Scenes follow the plan above. Differences: choice chips are visible (dim) from frame 100 of `question` and light up as read; `sol2` L7 chip is plain text;
the `traps` D card shows `0 1 3 4 | 5 6 8 9` cells with the leap note, swapped for `14 × 4 = 56` at L4; badge on `reveal` is "B" beside the big `40`; the Vantee name card is dropped (L0 of `question` says it).
After the review: the question card with its choices comes up in `intro` L1 at "So" (replaces the "which CAN you get?" text); the strip label is "remainder (÷ 7)"; in the D card 8 is green (it is makeable).
