# Build brief: 2026-12-24-ab-times-b-cab
Question `amc_practice_amc8_number_theory_template:c1-755`. Answer **500** (index 3), from 125 + 375. Variant (AB × 6 = CAB) answer **4** (120, 240, 360, 480).
NEAR `2026-11-29-repdigit-product` (AB × C = DDD): reuse its letter-tile equation and factor-row look; the maths is different.

Prompt (verbatim): "In \(\overline{AB} \times B = \overline{CAB}\), each letter stands for a digit. Different letters stand for different digits, and no number starts with \(0\). What is the sum of all possible values of \(\overline{CAB}\)?"
Choices in order: 125, 375, 450, 500, 625.
The letters A, B, C are digits here: show choices as plain values, no A-E labels.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change the maths. Line numbers are 1-based within a scene. Spaced letters have caption overrides.
- Shown == said: numbers appear only on the line that says them. Numbers >= 48 px, one idea per row, "×" and "=" in KaTeX.
- Before try1 is over, show only the prompt, the choices and what is listed for those scenes. Reveal lines: chime at the END of the line, one strong beat.
- Traps / clashes in `#ef4343`, matches in `#21c45d`, letters and variables in `#7b61ff`. No drawing here is a measured length, so nothing can be read off with a ruler.
- try1 / try2: `<PauseCard>` + `<Countdown seconds={5}>`, question card still visible.

## Scenes
- **intro**: tile equation `[A][B] × [B] = [C][A][B]` from frame 0; the two AB pairs glow together.
- **question**: prompt card on L1, choices in by L3, pulsing on L5. L2 lights each part, L3 underlines the rules, L4 "sum of all".
- **asked**: L1 AB in the product boxed, C tile separate.
- **sol1-ones**: row of digits 0-9. L2 0, 1, 5, 6 turn green with 0, 1, 25, 36. L3 2, 3, 4, 7, 8, 9 grey with last digits 4, 9, 6, 9, 4, 1. L4 0 and 1 crossed out ("= 0", "= AB"). L5 5 and 6 stay.
- **sol1-take**: L1 left: 5 AB bars; right: block "C hundreds" + 1 AB bar. L2 one AB bar leaves each side: `4 × AB = C × 100`. L3 `AB = C × 25`. L4 chips 25, 50, 75, 100: 100 "too big", 50 ✗ "B = 5".
- **sol1-six**: same bars with 6: `5 × AB = C × 100`, `AB = C × 20`, tag "ends in 0" ✗.
- **sol1-add**: L1 `25 × 5 = 125`, L2 `75 × 5 = 375`, digits as tiles. L3 `125 + 375`. L4 "500", choice gets ✓.
- **sol2**: table number / product. L2 15 → 75, 25 → 125. L3 the rest 35 ... 95 → 175, 225, 275, 325, 375, 425, 475 with only the endings 75 / 25 lit. L4 rows 25 and 75 green. L5 second table 16 ... 96 → 96, 156, 216, 276, 336, 396, 456, 516, 576, all grey. L6 125 + 375 = 500.
- **traps**: cards 125 (one value), 375 (one value), 625 (`25 × 25`, struck second factor), 450 (`125 + 325`); L5 `65 × 5 = 325`, endings 25 and 65 in red.
- **variant / try2**: tile equation `[A][B] × 6 = [C][A][B]`, chip "a letter may be 6". No products.
- **variant-answer**: bars again; L2 chips 20, 40, 60, 80, 100 "too big"; L3 products 120, 240, 360, 480; L4 B tiles 0 with "not in front"; L6 "4 values".
- **recap**: `CAB = C × 100 + AB`, AB slides away. L2 `<SignOff>` "Happy multiplying!".

## Traps
125: stopped at the first value. 375: found only the second. 625: AB × AB. 450: 325 added instead of 375; 325 = 65 × 5, which doesn't end in 65.
## Not on screen early
5, 6, 25, 75 as candidates: before sol1. `125 + 375`: before sol1-add L3. A ✓ on 500: before sol1-add L4. 20/40/60/80 and "4": before variant-answer.
## Thumb
Hook "It Comes Back?". Figure: the tile equation with "?" under every tile. No numbers.
