# Build brief: 2026-12-28-three-tower-top-2026

Question `amc_practice_amc10_mixed_template:c1-251` (AMC 10, level 4). Answer **D = 83** (index 3). Variant (11^(3^2026) by 100) answer **91**.
Parent (TWIN): `2026-12-28-three-tower-over-hundred` (3^(3^27) by 100, answer 87). Copy its `Composition.tsx`, `parts.tsx` and `figs.tsx`; its `review.md` lists layout bugs already fixed there.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.
`caption_digits` is on, `captions` overrides the lines with towers. The bank has no figure. Script length is close to the parent's 6:59:
if the timeline passes 7:00, lower `line_gap` (0.3) before touching a line.

Prompt (verbatim): "What is the remainder when \(3^{3^{2026}}\) is divided by \(100\)?"
Choices: A \(27\), B \(29\), C \(43\), D \(83\), E \(87\).

## What differs from the parent
- N = 3^2026 (967 digits, never written out), not 3^27. N leaves **9**, not 7, when divided by 20; the clock stops at step **9** = **83**, not step 7 = 87.
- 2026 = 506 x 4 + 2 (two steps on the small wheel), not 27 = 6 x 4 + 3. The six drawn 81s and the 27 dots of `jump` can't be reused.
- `check` uses 3^(3^2) = 3^9 = 19,683. No 7,625,597,484,987 and no "trillion" anywhere.
- `jump` ends with 3^9 = 3^5 x 3^4, endings 43 x 81 = 3483. No 3^7, no 2187.
- Choice letters all move and 29 replaces 3 as a choice. 87 is now a TRAP (E) and 83 the answer. Trap cards A, B, E are new; card C is the parent's.
- The variant has base 11 and a loop of 10 (the parent: base 7, loop of 4, answer 43). Sign-off text is new.
- Same as the parent: `keep`, `list`, `square`, both pauses, `cycle20` L0-L3, `jump` L0-L2 and L6, `recap` L0-L1.

## Colours
Bottom floor and "divided by 100" endings green `#0cc281`; N and "divided by 20" violet `#7b61ff`; cycle lengths and `01` amber `#f59f0a`;
dropped digits grey; traps red `#ef4343`; correct answer `#21c45d`.

## Figures (nothing is measured, so nothing is "to scale")
- **Tower**: base 3 with exponent `3^{2026}` (hand-built as in the parent), centred (960, 340), base green, exponent violet, tag "divided by 100" on the right.
  `2026` is four digits wide, not two: widen the N box and move the tag right.
- **Ending table**: 4 columns x 5 rows, x 120-1000, y 170-800, cells `3^k` over the ending:
  3, 9, 27, 81 / 43, 29, 87, 61 / 83, 49, 47, 41 / 23, 69, 07, 21 / 63, 89, 67, 01. Equation rows at x 1060-1880.
- **Clock**: centre (520, 490), radius 300, 20 equal spots, `01` (step 20) at the top, clockwise 3 (step 1), 9, 27, ... 67 (step 19). Spot k is at angle 18k degrees
  clockwise from the top: (520 + 300 sin, 490 - 300 cos). Step 5 = (820, 490), step 6 = (805, 583), step 7 = (763, 666), step 9 = (613, 775).
- **Small cycle**: violet wheel of 4 at centre (1450, 480), radius 170: 1 at the top (1450, 310), 3 at the right (1620, 480), 9 at the bottom (1450, 650),
  7 at the left (1280, 480), clockwise arrows `x3`.
- **Variant loop**: 10 equal spots, centre (520, 490), radius 300, `01` (step 10) at the top, clockwise 11 (step 1), 21, 31, 41, 51, 61, 71, 81, 91 (step 9).
  Spot k at angle 36k degrees: step 5 = 51 at the bottom (520, 790), step 9 = 91 at (344, 247), just left of the top.

## Not on screen too early
- Before `keep`: no list, no "20", no cycle. Before `asked` L2: nothing says "last two digits".
- 83 sits in the table and on the clock from `list` L0 as an ordinary entry: no highlight, no tick on D, no `83` badge before `cycle20` L7. L6 stops on 61 with `?` next.
- "N leaves 9" not before `cycle20` L5.
- Variant: the card shows no loop length. 91 is an ordinary entry from `variant-answer` L2: no highlight before L6; L5 stops the marker on 81 with `?` next.

## Scenes
- **intro**: L0 the tower, its exponent boxed, a strip of blank digit boxes above the exponent running off the edge, tag "967 digits"; below the tower a second blank strip whose last two boxes `? ?` glow on "how it ends". No real digits.
- **question**: L0 card with the full prompt (choices too, dim). L1 tower and "100" marked as read. L2 chips A-E light as read.
- **asked**: L0 box the exponent, tag `N`, rewrite as `3^N`. L1 `N = 3^{2026}`, "967 digits". L2 blank boxes: all but the last two fade, "remainder = last two digits".
- **try1**: pause card with the question card.
- **keep**: L0 empty table. L1 cells 1-4, `81 x 3 = 243`. L2 the 2 turns grey, cell 5 = 43. L3 `200 x 3 = 600`, tag "whole hundreds stay whole hundreds". L4 `43 x 3 = 129`, cell 6 = 29.
- **list**: L0 cells 7-10. L1 cells 11-16. L2 cells 17-20, `01` amber. L3 `01 x 3 = 03`, cell 1 flashes. L4 the clock, amber tag "20 steps per lap".
- **cycle20**: L0 row "N divided by 20 leaves ?", the small wheel's empty frame, violet box on the small tower's exponent. L1 `3 -> 3`, `9 -> 9`, `27 = 20 + 7 -> 7`.
  L2 `7 x 3 = 21 = 20 + 1 -> 1`, tag "full twenties stay full twenties". L3 `1 x 3 = 3`, the wheel closes, amber tag "cycle of 4". L4 `N = 3^{2026}`, `2026 = 506 x 4 + 2`.
  L5 marker on the wheel goes 3, 9; "N leaves 9". L6 marker on the clock starts at 01 and goes 3, 9, 27, 81, 43, 29, 87, 61, on the words. L7 it lands on 83, badge `83`, chip D green, chime.
- **check**: L0 small tower `3^{3^2} = 3^9`. L1 "9 leaves 9", "predict ...83". L2 `19,683` on "Written out", the final `83` green, tick. Don't tag this number `N`.
- **square** (ladder): L0 heading "square to jump ahead". L1 `3^5 = 243`. L2 `3^5 x 3^5 = 3^{10}`, the 2 of 243 grey. L3 `43 x 43 = 1849`, ends in 49. L4 `49 x 49 = 2401`, ends in 01.
- **jump**: L0 `...01 x ...01 = ...01`. L1 `3^{20 + r}` ends like `3^{r}`; N as a bar, full twenties slide off. L2 `3^4 = 81 = 4 x 20 + 1`, then `81 x k = 80k + k` with `80k` tagged "full twenties".
  L3 `N = 3^{2026}` from the start of the line, then `N = 81 x 81 x ... x 81 x 9` with a brace "506 of them" under the 81s and "3 x 3" under the 9.
  L4 the 81s dim in place, 9 stays, "N leaves 9". L5 `3^9 = 3^5 x 3^4` (show `3^5` ends in 43, `3^4 = 81`), `43 x 81 = 3483`, the 83 green, chime. L6 chip "long list? square to jump ahead".
- **traps**: one red card per choice, the 20-spot clock on the left with that choice's step ringed red.
  L0 card B: `2026 = 101 x 20 + 6`, step 6 = 29. L1 `3^{2026}` crossed next to the true `3^{N}`, "N = 3^{2026}, not 2026".
  L2 card A: `3^3 = 27`, step 3, the top 2026 of the tower ghosted. L3 card E: the small wheel stopped at 7 (three steps; the right stop, 9, marked green), step 7 = 87.
  L4 card C: step 5 = 43; `N = 3 x 3 x ... x 3`, no 5 inside.
- **variant**: L0 card and tower `11^{3^{2026}}`, "divided by 100". **try2**: pause with that card.
- **variant-answer**: L0 cells `11`, `11 x 11 = 121`, 21 (the 1 of 121 grey). L1 `21 x 11 = 210 + 21`, the `10` of 210 marked. L2 `= 231`, 31; the loop fills 11, 21, 31, ..., 91, then `91 x 11 = 1001`, 01 amber.
  L3 amber tag "loop of 10", "N divided by 10 leaves its last digit". L4 powers of 3 end in 3, 9, 7, 1 (small wheel), `2026 = 506 x 4 + 2`, "N ends in 9".
  L5 "N leaves 9"; marker runs 11, 21, ..., 81, then `?`. L6 lands on 91, badge `91`, chime.
- **recap**: L0 card "find the cycle length". L1 card "keep the exponent's remainder; power on top? its own cycle", small tower. L2 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 27: stops at 3^3 · B 29: 2026 leaves 6 by 20, 3^6 = 729 (treats the top power as the whole exponent) · C 43: step 5, but N is never a multiple of 5 · E 87: step 7, one small-cycle step too many.

## Thumb
Chip "AMC 10 Practice", hook **"Tower of Threes"** ("Threes" red). Figure: the tower 3, 3, 2026 huge, "divided by 100" beside it, blank digit boxes ending in `? ?`. No 83, no clock, no choices.

## As built (differs from the plan above)
- intro: plain blank strip at y 110 (no "?"), tower at y 270 with the exponent boxed, tag "967 digits" beside the box, "? ?" strip at y 660.
- jump L3-L4: N = 81 x 81 x ... x 81 x 3 x 3 with brackets "506 of them" / "2 more" (no dots); L5 rows 3^9 = 3^5 x 3^4, 3^5 -> 43 and 3^4 = 81, 43 x 81 = 3483.
- variant-answer: the 10-spot loop (centre 520, 476, radius 285) is on screen from L0 (11 and 21 fill when spoken, 31..91 spread over L2); no 11^k cells.
- line_gap lowered 0.3 -> 0.2 (7:03 -> 6:59). Captions with 3^2026 are spelled "3 to the 2026th" (the superscript glyphs render unevenly).
- traps C also shows "20k + 5 is a multiple of 5".
