# Build brief: 2026-12-28-three-tower-over-hundred

Question `amc_practice_amc10_number_theory_template:c1-421` (AMC 10, level 5). Answer **E = 87** (index 4). Variant (7^(3^27) by 100) answer **43**.
Parent: `2026-11-18-tens-digit-3-2026` (tens digit of 3^2026): the ending table, 20-spot clock and squaring ladder come from it. The tower with a boxed N
and the "one floor up" second cycle look like `2026-11-15-power-tower-mod-7` (its `parts.tsx`); copy what you need.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.
`caption_digits` is on, `captions` overrides the lines with towers. The bank has no figure.

Prompt (verbatim): "What is the remainder when \(3^{3^{27}}\) is divided by \(100\)?"
Choices: A \(3\), B \(27\), C \(43\), D \(83\), E \(87\).

## What differs from the parent
- The exponent is N = 3^27, not 2026. No "101 laps", no "six steps", no `3^6 = 729`, no tens-digit box: the whole two-digit ending is the answer.
- New scenes: `cycle20` (small cycle of 4 for the exponent) and `check`. `keep`, `list`, `square`, both pauses, `jump` L0 and L6, and `variant-answer` L0-L2 are the parent's lines.
- The choices are remainders. The parent's choice letters, trap cards and tens-digit highlight don't apply.
- The variant has the parent's base 7 but the tower exponent 3^27 (the parent asks 7^2026, tens digit 4).

## Colours
Bottom floor and "divided by 100" endings green `#0cc281`; N and "divided by 20" violet `#7b61ff`; cycle lengths and `01` amber `#f59f0a`;
dropped digits grey; traps red `#ef4343`; correct answer `#21c45d`.

## Figures (coordinates checked: nothing is measured, so nothing is "to scale")
- **Tower**: KaTeX `3^{3^{27}}` centred (960, 340), base about 200 px high, base green, exponent violet, tag `/ 100` right of it as "divided by 100".
- **Ending table**: 4 columns x 5 rows, x 120-1000, y 170-800, cells `3^k` over the ending:
  3, 9, 27, 81 / 43, 29, 87, 61 / 83, 49, 47, 41 / 23, 69, 07, 21 / 63, 89, 67, 01. Equation rows at x 1060-1880.
- **Clock**: centre (520, 500), radius 260, 20 equal spots, `01` (step 20) at the top, clockwise 3 (step 1), 9, 27, ... 67 (step 19). Spot k is at angle 18k degrees
  clockwise from the top: (520 + 260 sin, 500 - 260 cos). Step 5 = (780, 500), step 7 = (730, 653), step 9 = (600, 747). Labels sit outside the ring (radius 315).
- **Small cycle**: violet wheel of 4 at centre (1450, 480), radius 170: 1 at the top (1450, 310), 3 at the right (1620, 480), 9 at the bottom (1450, 650),
  7 at the left (1280, 480), clockwise arrows `x3`.

## Not on screen too early
- Before `keep`: no list, no "20", no cycle. Before `asked` L2: nothing says "last two digits".
- 87 sits in the table and on the clock from `list` L0 as an ordinary entry: no highlight, no tick on E, no "87" badge before `cycle20` L7. L6 stops on 29 with `?` next.
- "N leaves 7" not before `cycle20` L5.
- 43 is a table entry and choice C. In the variant, no 43 highlight before `variant-answer` L5; L4 stops on 49 with `?` next. The variant card shows no loop length.

## Scenes
- **intro**: L0 the tower, under it a long strip of blank digit boxes running off the left edge, tag "over 3 trillion digits", the last two boxes `? ?` pulse on "how it ends". No real digits.
- **question**: L0 card with the full prompt appears (choices too, dim). L1 tower and "100" marked as read. L2 chips A-E light as read.
- **asked**: L0 box the exponent, tag `N`, rewrite as `3^N`. L1 `N = 3^{27}`, "more than 7 trillion" (don't show N's digits). L2 blank boxes: all but the last two fade, "remainder = last two digits".
- **try1**: pause card with the question card.
- **keep** (table starts): L0 empty table. L1 cells 1-4, `81 x 3 = 243`. L2 the 2 turns grey, cell 5 = 43. L3 `200 x 3 = 600`, tag "whole hundreds stay whole hundreds". L4 `43 x 3 = 129`, cell 6 = 29.
- **list**: L0 cells 7-10. L1 cells 11-16. L2 cells 17-20, `01` amber. L3 `01 x 3 = 03`, cell 1 flashes. L4 the clock, amber tag "20 steps per lap".
- **cycle20**: L0 row "N divided by 20 leaves ?"; the small wheel's empty frame, an arrow to the upper floor of a small tower. L1 `3 -> 3`, `9 -> 9`, `27 = 20 + 7 -> 7`.
  L2 `7 x 3 = 21 = 20 + 1 -> 1`, tag "full twenties stay full twenties". L3 `1 x 3 = 3`, the wheel closes, amber tag "cycle of 4". L4 `N = 3^{27}`, `27 = 6 x 4 + 3`.
  L5 marker on the wheel goes 3, 9, 7; "N leaves 7". L6 marker on the clock starts at 01 and goes 3, 9, 27, 81, 43, 29, on the words. L7 it lands on 87, badge `87`, chip E green, chime.
- **check**: L0 small tower `3^{3^3} = 3^{27}`. L1 `27 = 20 + 7`, "predict ...87". L2 `7,625,597,484,987` appears on "Written out", the final `87` green, tick. Don't tag this number `N`.
- **square** (ladder): as the parent. L1 `3^5 = 243`. L2 `3^5 x 3^5 = 3^{10}`, the 2 of 243 grey. L3 `43 x 43 = 1849`, ends in 49. L4 `49 x 49 = 2401`, ends in 01.
- **jump**: L0 `...01 x ...01 = ...01`. L1 `3^{20 + r}` ends like `3^{r}`; N as a bar, full twenties slide off. L2 `3^4 = 81 = 4 x 20 + 1`, then `81 x k = 80k + k` with `80k` tagged "full twenties".
  L3 27 threes as dots in six groups of 4 and one group of 3: `N = 81 x 81 x 81 x 81 x 81 x 81 x 27`. L4 the six 81s fade, `27 = 20 + 7`, "N leaves 7".
  L5 `3^7 = 3^5 x 3^2 = 243 x 9 = 2187`, the 87 green, chime. L6 chip "long list? square to jump ahead".
- **traps**: one red card per choice, small clock on the left with that choice's step marked.
  L0-L1 card A: `(3^3)^{27} = 3^{81}`, `81 = 4 x 20 + 1`, step 1 = 3; then the true tower with a "top first" arrow. L2-L3 card B: `N / 4 leaves 3`, `3^3 = 27`; "last digit: cycle 4 | last two digits: cycle 20".
  L4 card D: the small wheel stopped at 9, step 9 = 83. L5 card C: step 5 = 43; `N = 3 x 3 x ... x 3`, no 5 inside.
- **variant**: L0 card and tower `7^{3^{27}}`, "divided by 100". **try2**: pause with that card.
- **variant-answer**: L0 cells `7`, `7 x 7 = 49`. L1 `49 x 7 = 343`, 43. L2 `43 x 7 = 301`, 01, a 4-spot loop 7, 49, 43, 01. L3 powers of 3 divided by 4: 3, 1, 3, 1, tag "odd power -> 3".
  L4 "27 is odd, N leaves 3"; marker 7, 49, `?`. L5 lands on 43, badge `43`, chime.
- **recap**: L0 card "find the cycle length". L1 card "keep the exponent's remainder; power on top? its own cycle", small tower. L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
A 3: climbs from the bottom, 3^81 · B 27: divides N by 4, the last-digit cycle · C 43: step 5, but N is never a multiple of 5 · D 83: step 9, the small cycle stopped one early.

## Thumb
Chip "AMC 10 Practice", hook **"Climb This Tower"** ("Tower" red). Figure: the tower huge, "divided by 100" beside it, blank digit boxes ending in `? ?`. No 87, no clock, no choices.

## As built (scene changes)
- Prompt card uses a hand-built tower (base 3 + exponent `3^{27}` at 1.4x) so the nested exponent stays readable; `Tower` (parts.tsx) is the figure everywhere.
- Table cells 170x122 (labels 48 px, endings 56 px); clock R=300 (traps R=285), spots r=42 with 48 px labels; `Wheel` (figs.tsx) = the cycle-of-4 wheel (cycle20 and trap D).
- cycle20: the "arrow to the upper floor" is the violet box on the small tower's exponent; the left rows end at L6, then the clock + choice chips + `87` badge.
- jump: N bar of three `20` blocks + `r` slides its twenties off on "away"; the six `81` factors and "N =" collapse so only `27` is left.
- traps: red card per choice with the full 20-spot clock on the left, that choice's step ringed; card D has the small wheel stopped at 9.
