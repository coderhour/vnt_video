# Build brief: 2026-12-28-right-triangles-hypotenuse-325

Question `amc_practice_amc10_geometry_template:c1-103` (level 4). Answer **E = 7** (index 4). Variant (hypotenuse 85) answer **4**.
Parent: `2026-12-21-hypotenuse-sixty-five` (hypotenuse 65, AMC 8, answer 4 = choice D, variant 125).
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, `caption_digits` on, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many right triangles with integer side lengths have hypotenuse \(325\)? Count congruent triangles only once."
Choices: A \(3\), B \(4\), C \(5\), D \(6\), E \(7\).

## What differs from the parent
- 325 = 5 x 5 x 13, so FIVE useful shared factors (65, 25, 13, 5, 1), not three. Five columns, seven triangle cards.
- The recipe comes before factor 13 and is used three times (25, 65, 325). The parent's `m^2 + k^2 = 65` table is now the factor-5 step.
- New: 15 and 10 are crossed out in the 325 table (they share a 5).
- Solution 2 is new (exponent rule). There is NO long-leg ladder. Traps, choices, variant and sign-off are new.
- Leftovers to look for when copying code: 4 / choice D, "#1: 39, 52, 65", "4225", the ladder 64...46, hypotenuse 125 variant, "AMC 8".

## Not on screen too early
- Before sol1-share: no real leg pair, no 3-4-5, no 5 x 5 x 13, no words "shrink", "factor", "recipe".
- 7 as a total, or a tick on E, not before sol1-answer L1. Number the cards #1, #2, ... only as each one parks; card #7 may park on sol1-one L4,
  but no "count: 7" counter. sol1-answer L0 shows `5 + 2 = ?`.
- sol2: the final `14 / 2 = 7` only on L5.
- Variant: no choices and no hints on variant / try2. 4 not before variant-answer L4 (no counter; L3 shows the last two cards without numbers).

## Figure: right triangle, not to scale
Right angle P = (300, 760), Q = (880, 760), R = (300, 470): legs 580 and 290, ratio 2. No real triangle of either question has this shape
(325: 1.24, 1.33, 1.70, 2.40, 3.43, 3.94, 8.97; 85: 1.33, 1.88, 2.14, 6.46). Right-angle box at P, small tag "not to scale".
Hypotenuse QR labelled **325** (`#7b61ff`), legs **a** (vertical) and **b** (horizontal) in `#0cc281`; intro and question show "?" for the legs.
In sol1 the small and grown triangles are drawn in their TRUE shape; growing = a smooth scale, similar at every frame.
Very thin ones (36, 323, 325): draw at true shape, labels outside.

## Scenes
- **intro**: L0 the triangle big and centered from frame 0, "325" pulses once, legs "?".
- **question**: L0 figure slides left, full card (x 900-1860) and all five choices in. L1 mark "integer side lengths". L2 mark "hypotenuse 325".
  L3 mark "Count congruent triangles only once" (two equal copies stack into one), then choice chips pulse as read.
- **asked**: L0 hypotenuse glows, label "hypotenuse", right-angle box flashes. L1 row `a^2 + b^2 = 325^2`.
- **try1**: pause card.
- **sol1-share**: L0 header "Biggest factor both legs share". L1 rows `a = g x ...`, `b = g x ...`, then `325 = g x ...`. L2 `325 = 5 x 5 x 13`.
  L3 chips 1, 5, 13, 25, 65, 325 as read. L4 chip 325 struck red, tag "legs >= 325: too big". L5 the five chips become five columns
  (order 65, 25, 13, 5, 1), one triangle drops into exactly one column.
- **sol1-sixtyfive**: column 65. L0 big triangle shrinks, `325 ÷ 65 = 5`. L1 chips 1 no, 2 no, 3 yes, triangle 3-4-5.
  L2 grows: `3 x 65 = 195`, `4 x 65 = 260` (two rows), card "195, 260, 325" parks.
- **sol1-twentyfive**: column 25. L0 `325 ÷ 25 = 13`. L1 chips 1-9, only 5 green, triangle 5-12-13. L2 `5 x 25 = 125`, `12 x 25 = 300`,
  card "125, 300, 325" parks.
- **sol1-recipe**: purple card. L0 title "Recipe: legs share no factor". L1 rows "m > k", "no shared factor", "one odd, one even".
  L2 rows `legs: m^2 - k^2 and 2mk`, `hypotenuse: m^2 + k^2`. The card stays small in a corner through sol1-one.
- **sol1-thirteen**: column 13. L0 `325 ÷ 13 = 25`. L1 `m^2 + k^2 = 25`: `25 - 1 = 24` no, `25 - 4 = 21` no, `25 - 9 = 16` yes (k < m stops the list), so `16 + 9 = 25`, `m = 4, k = 3`, legs `16 - 9 = 7` and `2 x 4 x 3 = 24`.
  L2 `7 x 13 = 91`, `24 x 13 = 312`, card "91, 312, 325" parks.
- **sol1-five**: column 5. L0 `325 ÷ 5 = 65`. L1 `m^2 + k^2 = 65`, heads `65 - k^2`, k = 1 to 5, note "k < m stops the list".
  L2 values 64, 61, 56, 49, 40 as read; 64 and 49 green. L3 `m = 8, k = 1 -> 63 and 16`, `m = 7, k = 4 -> 33 and 56`.
  L4 times 5: cards "80, 315, 325" and "165, 280, 325" park.
- **sol1-one**: column 1. L0 `m^2 + k^2 = 325`. L1 a 12-cell table (2 rows of 6), k = 1 to 12, note "k < m stops the list"; cells fill with
  324, 321, 316, 309, 300, 289, 276, 261, 244, 225, 204, 181. L2 324, 289, 225 turn green as read, the rest grey.
  L3 tags `18^2, k = 1`, `17^2, k = 6`, `15^2, k = 10` as read, then the 15 and 10 pair crossed red: `15 = 5 x 3`, `10 = 5 x 2`, "share a 5".
  L4 `324 - 1 = 323`, `2 x 18 x 1 = 36`, card "36, 323, 325" parks; then `289 - 36 = 253`, `2 x 17 x 6 = 204`, card "204, 253, 325" parks.
- **sol1-answer**: L0 the five scaled cards glow, then the two in column 1; `5 + 2 = ?`. L1 big **7**, E turns green (strong beat, chime).
- **sol2**: L0 header "Count without building". L1 `5 = 4 + 1`, `13 = 3 x 4 + 1`, remainder 1 in green; small note "known rule: every prime
  factor must leave remainder 1". L2 `325 = 5^2 x 13^1`. L3 `2 x 2 + 1 = 5`, `2 x 1 + 1 = 3`, `5 x 3 = 15`.
  L4 one triangle flips so its legs swap ("2 orders"), and a flat segment with legs 325 and 0. L5 `15 - 1 = 14`, `14 ÷ 2 = 7`.
  L6 pill "Use it when the question asks how many".
- **traps**: one red card each, voiced card full opacity. L0 A: 3-4-5, 5-12-13, 7-24-25 only. L1 B: the four hypotenuse-65 triangles, x 5:
  (80, 315), (125, 300), (165, 280), (195, 260). L2 C: five scaled cards, two empty slots "missed". L3 D: the 325 table cut after k = 5,
  k = 6 (289) beyond the cut.
- **variant**: same figure shape, hypotenuse **85**, legs "?". **try2**: pause card.
- **variant-answer**: L0 `85 = 5 x 17`, columns 17, 5, 1 (85 itself struck, too big). L1 3-4-5 grows x 17: 51, 68. L2 8-15-17 grows x 5: 40, 75.
  L3 `81 + 4 = 85`: legs 77, 36; `49 + 36 = 85`: legs 13, 84. L4 big **4** (chime).
- **recap**: L0 card "Shared factor -> small triangle" and "Recipe -> brand-new ones". L1 `<SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />`.

## Traps in one line each (all "what you'd get if...")
A 3: scales hypotenuses 5, 13, 25 only · B 4: only hypotenuse 65, times 5 (misses 91-312 and both new ones) · C 5: no brand-new ones ·
D 6: the 325 list stops at k = 5, so 17 and 6 is missed.

## Thumb
Chip "AMC 10 Practice", hook **"Whole Sides Only"** ("Only" red). Figure: the not-to-scale triangle, hypotenuse 325, legs "?".
No 7, no leg pairs, no factors.

## As built
- Layout: five columns along the bottom (g = 65 | 25 | 13 | 5 | 1), heads y 600, card rows y 688 / 760. Stage above y ~ 590.
- Recipe card: big in sol1-recipe, small top-right (x 1260-1880) from sol1-thirteen to sol1-one. Table cells (`Cell`) for sol1-five (5) and sol1-one (12).
- `asked` also shows the choices. sol1-thirteen swaps `325 ÷ 13 = 25` for `m^2 + k^2 = 25` at L1 and the three k rows (k = 1, 2, 3) at the start of L1; the drop-in triangle in sol1-share L5 lands in column 5.
- Variant answer uses three columns (17, 5, 1) and a struck "g = 85" chip.
