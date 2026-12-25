# Build brief: 2026-12-24-aba-plus-bab-1221
Question `amc_practice_amc8_number_theory_template:c1-752`. Answer **8** (index 2). Variant (sum 1554) answer **4** (A = 5, 6, 8, 9).
NEAR `2026-11-29-repdigit-product`: reuse its letter-tile look only.

Prompt (verbatim): "In \(\overline{ABA} + \overline{BAB} = 1221\), each letter stands for a digit. Different letters stand for different digits, and no number starts with \(0\). How many values can \(\overline{ABA}\) have?"
Choices in order: 6, 7, 8, 9, 10. A and B are digits here: show choices as plain values, no A-E labels.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change the maths. Line numbers are 1-based within a scene. Spaced letters have caption overrides.
- Shown == said: numbers appear only on the line that says them. Numbers >= 48 px, one idea per row, "×" and "=" in KaTeX.
- Before try1 is over, show only the prompt, the choices and what is listed for those scenes. Reveal lines: chime at the END of the line, one strong beat.
- Traps / clashes in `#ef4343`, matches in `#21c45d`, letters and variables in `#7b61ff`. No drawing here is a measured length, so nothing can be read off with a ruler.
- try1 / try2: `<PauseCard>` + `<Countdown seconds={5}>`, question card still visible.

## Scenes
- **intro**: tiles `[A][B][A]` and `[B][A][B]` stacked, a mirror line through the middle column. No digits.
- **question**: prompt card on L1, choices in by L3, pulsing on L4. L2 stacked sum with total 1221. L3 underlines the rules.
- **asked**: A tiles one purple shade, B tiles another; L2 ring around ABA, "how many?".
- **sol1-columns**: stacked column addition. L1 ones column glows, `A + B`. L2 "ends in 1", `A + B ≤ 18`, chips 1 and 11. L3 chip 1 ✗, both leading tiles marked "not 0". L4 ones column: write 1, carry 1. L5 `11 + 1 = 12`, write 2, carry 1. L6 `12`, total 1221 ✓.
- **sol1-list**: two-row table A / B. L1 greyed column 1 / 10 ✗. L2 2/9, 3/8, 4/7, 5/6. L3 6/5, 7/4, 8/3, 9/2. L4 "11 is odd: A ≠ B". L5 all columns pulse, no counter number. L6 "8", choice gets ✓.
- **sol2**: L1 `ABA = 101 × A + 10 × B`. L2 `BAB = 101 × B + 10 × A`. L3 `111 × A + 111 × B`. L4 `111 × (A + B) = 1221`. L5 `111 × 11 = 1221`, `A + B = 11`. L6 number line 2 to 9, "8 values".
- **traps**: 9: A = 1 → B = 10 ✗. 10: A = 0 → B = 11 ✗. 7: `9 − 2` struck. 6: ends 2 and 9 greyed. L5 `292 + 929 = 1221` ✓.
- **variant / try2**: stacked tiles with total 1554. Nothing else.
- **variant-answer**: L1 `1554 = 111 × 14`, `A + B = 14`. L2 table 5/9, 6/8, 7/7, 8/6, 9/5. L3 column 7/7 turns red ✗. L5 "4 values".
- **recap**: `111 × (A + B)`; pairs → rules. L3 `<SignOff>` "Happy adding!".

## Traps
9: A from 1. 10: A from 0. 7: 9 − 2. 6: both ends left out.
## Not on screen early
11, 111, any digit pair: before sol1. A count of the pairs: before sol1-list L6. 14 or "4": before variant-answer.
## Thumb
Hook "Crack the Mirror?". Figure: the stacked tiles with total 1221. No digits in the tiles.
