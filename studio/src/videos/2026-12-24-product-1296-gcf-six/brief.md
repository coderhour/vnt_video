# Build brief: 2026-12-24-product-1296-gcf-six

Question `amc_practice_amc8_number_theory_template:c1-428` (level 4). Answer **78** (second choice, index 1), from 24 and 54. Variant answer **63**, from 28 and 35.
NEAR `2026-11-19-lcm-gcf-squared`. Very close sibling `2026-12-24-product-1200-neither-divides` (same three clues, other numbers, asks for the larger number): space them apart and keep the look different.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y = 860, maths >= 48 px.
Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, soft tick on both pauses.
Colours: 6 (GCF) green `#0cc281`, x and y purple `#7b61ff`, wrong `#ef4343`, right `#21c45d`. Show each number when it is spoken, never before.

Prompt (verbatim): "Two positive integers \(a < b\) have product \(1296\) and greatest common factor \(6\). Neither number divides the other. What is \(a + b\)?"
Choices (in this order): 60, 78, 108, 222, 432.
**Letters:** the prompt uses a and b, so the choice chips have NO A–E letters, and the narration names choices by value.

Look: a row of doors, one per possible smaller number; a door shuts (red) when a clue rules it out.

## Not on screen too early
- No list of multiples and no pair before the pause. The pair 24, 54 not before sol1-check L4 (24 as one of six doors from sol1-list L2 is fine); 78 as a result, or a tick on its chip, not before sol1-check L7.
- Variant: 28 and 35 not before variant-answer L3; 63 not before L4.

## Scenes
- **intro**: many "? × ?" cards floating, `1296` in the middle; one card glows. No factor pairs.
- **question**: L0 full prompt card + choices row. L1 highlight "product 1296". L2 highlight "greatest common factor 6", "Neither number divides the other", then "a + b". L3 chips pulse one by one.
- **asked**: L0 chip "GCF = biggest number that goes into both". L1 chip "smaller does not go into larger". Three clue chips: `product 1296`, `GCF 6`, `neither divides`.
- **try1**: pause card.
- **sol1-list**: L0 chip "both are multiples of 6". L1 `36 × 36 = 1296`, "smaller ≤ 36". L2 six doors: 6, 12, 18, 24, 30, 36.
- **sol1-check**: L0 door 6: partner 216, shuts. L1 door 12: 108, door 18: 72, both shut. L2 door 30: `30 × 43 = 1290`, "6 short", shuts. L3 door 36: 36, shuts. L4 door 24 opens: 54. L5 chips 8, 12, 24. L6 the three chips struck, `GCF = 6`, three clue chips tick, `24 + 54 = ?`. L7 `78` big, its chip ticked.
- **sol2**: L0 tiles `6 · x`, `6 · y`, note "x < y". L1 note "x and y share no factor bigger than 1". L2 `36 · x · y`. L3 `1296 ÷ 36 = 36`, `xy = 36`. L4 chips 1·36, 2·18, 3·12, 4·9, 6·6. L5 strike 2·18, 3·12, 6·6. L6 1·36 → 6, 216, strike. L7 4·9 → 24, 54 green. L8 tiles stay.
- **traps** (red cards): L0 `30 × 30 = 900 < 1296`, chip 60. L1 `12 × 108 = 1296`, chip 108. L2 `6 + 216 = 222`, "6 divides 216". L3 `3 × 432 = 1296`, chip 432.
- **variant**: card "Product 980, GCF 7, neither divides the other. Sum?". **try2**: pause.
- **variant-answer**: L0 `7 × 7 = 49`, `980 ÷ 49 = 20`, `xy = 20`. L1 chips 1·20, 2·10, 4·5; strike 2·10. L2 1·20 → 7, 140, strike. L3 28 and 35, `28 + 35 = ?`. L4 `63` big.
- **recap**: L0 `product ÷ GCF ÷ GCF = x · y`. L1 chips "share no factor > 1", "neither is 1". L2 `<SignOff start={at(scene, 2, 0.5)} text="Until next time!" />`.

## Traps in one line each
60 cannot reach product 1296 (no natural slip) | 108 the partner of 12, not a sum (no natural slip) | 222 the pair 6, 216, where 6 divides 216 (bank note) | 432 the partner of 3, not a sum (no natural slip).

## Thumb
Chip "AMC 8 Practice", hook **"Only One Fits"**. Figure: closed doors around `? × ? = 1296`, chip "GCF 6". No pairs, no sum.

## As built (Composition.tsx)
Six arched doors (6…36) in sol1-list/sol1-check at y 150, "?" until the number is spoken, the whole pair under each (`6 × 216`), door shuts red with ✗ / 24 opens green. Notes row y 470 (one chip per line, replaced each line); L5-6 factor chips 8, 12, 24 struck, `GCF = 6` chip right of them, three ticked clue chips + `24 + 54 = ?` below, `78` badge right. No choice chips after the pause (only the `78` badge).
sol2: tiles + `x < y` + "share no factor" chip stay on top; L2/L3 rows, then `x · y = 36` header, five pair chips (strikes with "share 2/3/6"), L6/L7 rows at y 700, "big product?" chip beside the L7 row. Traps: 2×2 red cards (chip with ✗, label, row; in the lower two the equation sits beside the chip). Variant: card + pause; variant-answer rows at left, chips y 470, results y 640, badge `63` top right. Thumb: five closed doors, `? × ? = 1296`, `GCF 6`.
