# Build brief: 2026-12-28-three-thirteens-tower

Question `amc_practice_amc10_mixed_template:c2-006` (AMC 10, level 4). Answer **C = 53** (index 2). Variant (9^(9^9) by 100) answer **89**.
Parent (TWIN): `2026-12-28-three-tower-over-hundred` (3^(3^27) by 100, answer 87). Copy its `Composition.tsx`, `parts.tsx` and `figs.tsx`; its `review.md` lists layout bugs already fixed there.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.
`caption_digits` is on, `captions` overrides the lines with powers or two-digit endings. The bank has no figure. Script length is close to the parent's 6:59:
if the timeline passes 7:00, lower `line_gap` (0.3) before touching a line.

Prompt (verbatim): "What is the remainder when \(13^{\,13^{13}}\) is divided by \(100\)?"
Choices: A \(13\), B \(37\), C \(53\), D \(73\), E \(97\).

## What differs from the parent
- Base 13, not 3: every table entry, clock spot, small-wheel number and product is new. N = 13^13 = 302,875,106,592,253 (over 300 trillion), not 3^27.
- Small wheel is 13, 9, 17, 1 (not 3, 9, 7, 1). Top power 13 = 3 x 4 + 1: ONE step, so N leaves **13**. The clock stops at step **13** = **53**.
- `check` is 13^13, which is N itself written out (the parent tests a smaller tower). No 7,625,597,484,987, no "3 trillion" or "7 trillion".
- `square` climbs 13^2, 13^4, 13^8, 13^16, then 16 + 4 = 20 (the parent: 3^5, 3^10, 3^20). `jump` ends with 13 = 8 + 4 + 1, 1281 and 1053 (the parent: 2187).
- All choices and letters are new; the four trap cards are new (only the line "A cycle of four is right for the last digit alone..." is the parent's).
- The variant is a tower of three nines, loop of 10, answer 89 (the parent: base 7, loop of 4, answer 43). Sign-off text is new.
- Same words as the parent: `asked` L2, both pauses, `list` L4, `cycle20` L0, `square` L0, `jump` L0 and L6, `traps` L1, `recap` L0-L1.

## Colours
Bottom floor and "divided by 100" endings green `#0cc281`; N and "divided by 20" violet `#7b61ff`; cycle lengths and `01` amber `#f59f0a`;
dropped digits grey; traps red `#ef4343`; correct answer `#21c45d`.

## Figures (nothing is measured, so nothing is "to scale")
- **Tower**: base 13 with exponent `13^{13}` (hand-built as in the parent), centred (960, 340), base green, exponent violet, tag "divided by 100" on the right.
  The base is two digits wide, not one: move the exponent and the tag right, and keep the N box around the exponent only.
- **Ending table**: 4 columns x 5 rows, x 120-1000, y 170-800, cells `13^k` over the ending:
  13, 69, 97, 61 / 93, 09, 17, 21 / 73, 49, 37, 81 / 53, 89, 57, 41 / 33, 29, 77, 01. Equation rows at x 1060-1880.
- **Clock**: centre (520, 490), radius 300, 20 equal spots, `01` (step 20) at the top, clockwise 13 (step 1), 69, 97, ... 77 (step 19). Spot k is at angle 18k degrees
  clockwise from the top: (520 + 300 sin, 490 - 300 cos). Step 1 = (613, 205), step 3 = (763, 314), step 9 = (613, 775), step 11 = (427, 775), step 13 = (277, 666).
- **Small cycle**: violet wheel of 4 at centre (1450, 480), radius 170: 1 at the top (1450, 310), 13 at the right (1620, 480), 9 at the bottom (1450, 650),
  17 at the left (1280, 480), clockwise arrows `x13`.
- **Variant loop**: 10 equal spots, centre (520, 490), radius 300, `01` (step 10) at the top, clockwise 09 (step 1), 81, 29, 61, 49, 41, 69, 21, 89 (step 9).
  Spot k at angle 36k degrees: step 9 = 89 at (344, 247), just left of the top.

## Not on screen too early
- Before `keep`: no list, no "20", no cycle. Before `asked` L2: nothing says "last two digits".
- 53 is an ordinary entry in the table and on the clock from `list` L1: no highlight, no tick on C, no `53` badge before `cycle20` L8. L7 stops on 81 with `?` next.
- "N leaves 13" not before `cycle20` L5. N's digits not before `check` L1 (they end in 53).
- `jump` L4 stops at 81; `1053` only on L5.
- Variant: the card shows no loop length. 89 is an ordinary entry from `variant-answer` L1: no highlight before L4; L3 stops the marker on 21 with `?` next.

## Scenes
- **intro**: L0 the tower, under it a long strip of blank digit boxes running off the left edge, tag "over 300 trillion digits", the last two boxes `? ?` glow on "how it ends". No real digits.
- **question**: L0 card with the full prompt (choices too, dim). L1 tower and "100" marked as read. L2 chips A-E light as read.
- **asked**: L0 box the exponent, tag `N`, rewrite as `13^N`. L1 `N = 13^{13}`, "over 300 trillion". L2 blank boxes: all but the last two fade, "remainder = last two digits".
- **try1**: pause card with the question card.
- **keep**: L0 empty table, cell 1 = 13. L1 `13 x 13 = 169`, the 1 turns grey on "sixty-nine", cell 2 = 69. L2 `100 x 13 = 1300`, tag "whole hundreds stay whole hundreds". L3 `69 x 13 = 897`, the 8 grey, cell 3 = 97.
- **list**: L0 cells 4-10, on the words. L1 tag "10 steps" on cell 10, then cells 11-15. L2 cells 16-20, `01` amber. L3 `01 x 13 = 13`, cell 1 flashes. L4 the clock, amber tag "20 steps per lap".
- **cycle20**: L0 row "N divided by 20 leaves ?", the small wheel's empty frame, violet box on the small tower's exponent. L1 `13 -> 13`, `13 x 13 = 169 = 8 x 20 + 9 -> 9`.
  L2 `9 x 13 = 117 = 5 x 20 + 17 -> 17`, tag "full twenties stay full twenties". L3 `17 x 13 = 221 = 11 x 20 + 1 -> 1`. L4 `1 x 13 = 13`, the wheel closes, amber tag "cycle of 4".
  L5 `N = 13^{13}`, `13 = 3 x 4 + 1`, marker on the wheel takes one step to 13; "N leaves 13". L6 marker on the clock starts at 01 and goes 13, 69, 97, 61, 93, 09, on the words.
  L7 it goes on 17, 21, 73, 49, 37, 81. L8 it lands on 53, badge `53`, chip C green, chime. A step counter 1-13 beside the clock helps.
- **check**: L0 `13^{13}` (no tower), `13 = 0 x 20 + 13`, "predict ...53". L1 `302,875,106,592,253` appears on "Written out", the final `53` green, tick.
- **square** (ladder, one rung per line, each rung keeps its ending): L0 heading "square to jump ahead". L1 `13^2 = 169`, 69. L2 `13^4`: `69 x 69 = 4761`. L3 61 kept, `13^8`: `61 x 61 = 3721`.
  L4 21 kept, `13^{16}`: `21 x 21 = 441`. L5 41 kept, `13^{16} x 13^4 = 13^{20}`, `41 x 61 = 2501`, the 01 amber.
- **jump**: L0 `...01 x ...01 = ...01`. L1 `13^{20 + r}` ends like `13^{r}`; N as a bar, full twenties slide off. L2 "divided by 20": `13^2 = 169 -> 9`, `9 x 9 = 81 -> 1`, `13^4 -> 1`.
  L3 13 dots labelled 13 in three groups of 4 and one alone: `N = 13^4 x 13^4 x 13^4 x 13`, under each group "leaves 1"; the groups dim in place, "N leaves 13".
  L4 `13^{13} = 13^8 x 13^4 x 13`, endings `21 x 61 = 1281`. L5 81 kept, `81 x 13 = 1053`, the 53 green, chime. L6 chip "long list? square to jump ahead".
- **traps**: one red card per choice, the 20-spot clock on the left with that choice's step ringed red.
  L0 card A: `N / 4 leaves 1`, step 1 = 13. L1 "last digit: cycle 4 (3, 9, 7, 1) | last two digits: cycle 20". L2 card E: `N / 10 leaves 3` (N ends in 3), step 3 = 97, half the ring shaded "10 steps = half a lap".
  L3 card D: `(13^{13})^{13}`. L4 `= 13^{169}`, `169 = 8 x 20 + 9`, step 9 = 73; then the true tower with a "top first" arrow.
  L5 card B: step 11 = 37; the small wheel 13, 9, 17, 1 with a crossed-out 11 beside it.
- **variant**: L0 card and tower `9^{9^9}`, "divided by 100". **try2**: pause with that card.
- **variant-answer**: L0 cells `9`, `9 x 9 = 81`, `81 x 9 = 729`, the 7 grey, 29. L1 the loop fills 61, 49, 41, 69, 21, 89, 01 on the words, amber tag "loop of 10".
  L2 "9^9 divided by 10 leaves its last digit"; `9, 81, 729, 6561: ends 9, 1, 9, 1`, tag "odd power -> 9", "leaves 9". L3 marker runs 09, 81, ..., 21 (step 8), then `?`. L4 lands on 89, badge `89`, chime.
- **recap**: L0 card "find the cycle length". L1 card "keep the exponent's remainder; power on top? its own cycle", small tower. L2 `<SignOff text="You have got this!" />`.

## Traps in one line each
A 13: divides N by 4, the last-digit cycle · B 37: step 11, but N can only leave 13, 9, 17 or 1 · D 73: climbs from the bottom, 13^169 · E 97: divides N by 10, half a lap.

## Thumb
Chip "AMC 10 Practice", hook **"Unlucky Tower"** ("Tower" red). Figure: the tower 13, 13, 13 huge, "÷ 100" beside it, blank digit boxes ending in `? ?`. No 53, no clock, no choices.

## As built (differs from the plan above)
- Square: one row per rung (`13^k -> a x a = ...`) with a green "13^k ends in XX" card per rung (amber for 01); the "square to jump ahead" tag becomes "16 + 4 = 20" on L5.
- Jump L3: 13 round dots labelled 13 (84 px), "leaves 1" tags under the three groups; table cells have no x13 hop arrows (too wide for the 70 px gap).
- Small wheel at (1560, 450), R 165 (cycle20) / (1560, 450), R 130 (trap B); clock for the variant at (520, 465); trap E shades the right half of the clock; trap B shows a struck-out 11.
- Thumb hook "Unlucky Tower".
- The `check` scene was removed in review (the video ran 7:16; Solution 2 works out the same 13^13 ending).
