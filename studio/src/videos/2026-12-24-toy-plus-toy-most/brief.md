# Build brief: 2026-12-24-toy-plus-toy-most
Question `amc_practice_amc8_number_theory_template:c1-757`. Answer **1758** (index 2), from 879 + 879. Variant (TOY + TOY = MOSO) answer **1484** (742 + 742, the only solution).
NEAR `2026-11-18-ten-digit-sum-puzzle`: its column-addition tiles and carry marks can be reused; the maths is different.

Prompt (verbatim): "In the sum \(\mathrm{TOY} + \mathrm{TOY} = \mathrm{MOST}\), each letter stands for a digit. Different letters stand for different digits, and no number starts with \(0\). What is the largest possible value of \(\mathrm{MOST}\)?"
Choices in order: 1246, 1256, 1758, 1798, 1958.
Voice: "toy" and "most" are read as words (captions show TOY, MOST); "M O S O" is spelled out. Letter O tiles are purple, digit 0 is dark: never let them look alike.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change the maths. Line numbers are 1-based within a scene. Spaced letters have caption overrides.
- Shown == said: numbers appear only on the line that says them. Numbers >= 48 px, one idea per row, "×" and "=" in KaTeX.
- Before try1 is over, show only the prompt, the choices and what is listed for those scenes. Reveal lines: chime at the END of the line, one strong beat.
- Traps / clashes in `#ef4343`, matches in `#21c45d`, letters and variables in `#7b61ff`. No drawing here is a measured length, so nothing can be read off with a ruler.
- try1 / try2: `<PauseCard>` + `<Countdown seconds={5}>`, question card still visible.

## Scenes
- **intro**: stacked tiles TOY + TOY over MOST; a small toy robot beside it. No digits.
- **question**: prompt card on L1, all choices on screen by L3, pulsing on L5-L6. L3 underlines the rules, L4 "largest".
- **asked**: L1 "3 digits × 2 = 4 digits". L2 the O tiles link to each other, then the T tiles.
- **sol1-start**: column addition stays on stage for all of Solution 1. L1 `TOY < 1000`, `MOST < 2000`, M = 1. L2 ones column glows, "T is even". L3 `TOY ≥ 500`, chips T = 6, T = 8. L4 T = 8 goes into its tiles.
- **sol1-o**: L1 `8 + 8 = 16`, "17 with a carry", chips O = 6, O = 7. L2 O = 6: tens at least 12, carry 1, O = 7 ✗. L3 O = 7: tens at least 14, carry 1, O = 7 ✓.
- **sol1-y**: L1 chips Y = 4, Y = 9. L2 `7 + 7 = 14`, S = 4 = Y ✗. L3 `9 + 9 = 18`, `7 + 7 + 1 = 15`, S = 5 ✓; leave the S tile and the bottom row unjoined until L6. L4 side note "T = 6: TOY < 700, MOST < 1400". L6 bottom row "1758", choice gets ✓.
- **sol2**: rows half → compare. L2 `1958 ÷ 2 = 979`, T 8 vs 9 ✗. L3 `1798 ÷ 2 = 899`, O 7 vs 9 ✗. L4 `1758 ÷ 2 = 879` ✓. L5 tiles M O S T Y = 1 7 5 8 9 "all different"; 1256 and 1246 greyed "smaller".
- **traps**: 1958 (T = 8 and 9), 1798 (O = 7 and 9), 1256 (`628 + 628`, ✓ rules, "not the largest"), 1246 (`623 + 623`, ✓ rules, "smallest").
- **variant / try2**: tiles TOY + TOY = MOSO, the last T flips to O. No digits.
- **variant-answer**: L1 "O is even", M = 1. L2 hundreds `T + T`, "no carry in". L3 `O + O < 10`, chips O = 0, 2, 4. L4 O = 0, `T + T = 10`, T = 5, Y = 0 or 5 ✗ (O has 0, T has 5). L5 O = 2, T = 6, Y = 1 or 6 ✗ (M has 1, T has 6). L6 O = 4, T = 7, Y = 2, S = 4 + 4 = 8 ✓. L7 742. L8 "1484".
- **recap**: columns → carries → clashes. L2 `<SignOff>` "Happy puzzling!".

## Traps
1958: biggest choice, T would be 8 and 9. 1798: O would be 7 and 9. 1256: a real value, not the largest. 1246: the smallest value.
## Not on screen early
Any digit in a tile: before sol1. 879, or 1758 joined up: before sol1-y L6. 742 / 1484: before variant-answer L7 / L8.
## Thumb
Hook "Crack the Word Sum". Figure: the TOY + TOY = MOST tiles with the toy robot. No digits.
