# Build brief: 2026-12-24-twenty-one-then-times-six
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-188`. Answer **32** (choice D, index 3): n = 2⁶ × 3², 6n = 2⁷ × 3³.
Variant answer **30**: n = 2⁴ × 3², 18n = 2⁵ × 3⁴.
TWIN of `2026-12-14-ten-factors-times-six` (the row's second video). Reuse its **factor grid**; say "divisors", not "factors", on every label.
Its Jolie bubble, 48, 288, 80 and all its choice cards do not belong here.

Prompt: "The number \(n = 2^a \cdot 3^b\), where \(a\) and \(b\) are positive integers with \(a > b\), has exactly \(21\) positive divisors. How many positive divisors does \(6n\) have?"
Choices A-E: 21, 24, 28, 32, 35.

## Global rules
- `narration.json` + `verify.py` are the contract; line numbers below are 1-based in each scene. Numbers >= 48 px, stage above y = 860.
- Shown == said: no result appears before its line. Reveal lines: big number, green check on the choice chip, chime at line END.
- Pause scenes: `<Countdown seconds={5}>` with the question card still visible. Traps red #ef4343, correct green #21c45d.
- No figure to scale before the pause (cards and text only).

- Not on screen before sol1-count L5: "= 32" or an 8 × 4 grid. Before the pause: no 7 × 3, no powers 6 and 2, no grid.
- Powers of 2 green #0cc281 (columns), powers of 3 violet #7b61ff (rows).
- Grid cells for n and 6n stay EMPTY (headers only: 1, 2, 2², … and 1, 3, 3², …), so no big unspoken products appear.

## Scenes
- intro: tile "n: 21 divisors", arrow "× 6", tile "6n: ?".
- question: prompt card on L1; `n = 2^a × 3^b` pulses on L2, "a > b" on L3, "21" and "6n" on L4, choice row on L5.
- asked: parent's scene. L1 chips 12 → 1, 2, 3, 4, 6, 12. L2 plan "① find a and b → ② count divisors of 6n".
- try1: pause card.
- sol1-recipe: parent's scene. L1 `12 = 2² × 3`. L2 the 3 × 2 grid of 12, filled in. L3 "3 × 2 = 6 divisors", the headers 1 (= 2⁰, 3⁰) pulse on "start at one", rule pill "add 1 to each power, then multiply".
- sol1-powers: L1 `(a + 1)(b + 1) = 21`. L2 two cards "7 × 3" and "21 × 1". L3 card "21 × 1" gets a red cross, "a power of 0".
  L4 "7 − 1 = 6", "3 − 1 = 2". L5 `n = 2⁶ × 3²`, "a = 6, b = 2".
- sol1-count: L1 `6 = 2 × 3`, a "+1" over each power. L2 `6n = 2⁷ × 3³`. L3 "7 + 1 = 8", "3 + 1 = 4". L4 "8 × 4" (no result).
  L5 "= 32 divisors", check on D.
- sol2: parent's grid-grows scene. L1 empty frame. L2 7 columns × 3 rows, "7 × 3 = 21". L3 a green column slides in (8). L4 a violet row drops in (4).
  L5 "8 × 4 = 32". L6 a small 3 × 7 grid grows to 4 × 8. L7 pill.
- traps: chips turn red. L1 "21 = divisors of n". L2 grid 8 × 3, missing row dashed. L3 grid 7 × 4, missing column dashed. L4 grid 7 × 5. L5 `6 = 2 × 3`: one column + one row.
- variant: card "n = 2^a × 3^b, a > b, both positive, 15 divisors. Divisors of 18n?"; no choices. try2: pause.
- variant-answer: L1 "15 = 5 × 3", powers 4 and 2. L2 `n = 2⁴ × 3²`. L3 `18 = 2 × 3 × 3`, "+1" on the 2, "+2" on the 3.
  L4 `18n = 2⁵ × 3⁴`, "6 across, 5 down". L5 "6 × 5" (no result). L6 "= 30 divisors".
- recap: L1 powers adding. L2 rule pill. L3 `SignOff` "Make a grid grow!".

## Traps
21: divisors of n, not 6n. 24: only the 2's power raised (8 × 3). 28: only the 3's power raised (7 × 4). 35 = 7 × 5: two rows, no column ("what you'd get if").

## Thumb
Hook "Bigger. By How Much?". Tile "n" with "21 divisors", arrow "× 6", tile "6n" with "?". No grid, no 32.
Space apart from the parent, `2026-12-24-fifteen-divisors-twos-threes` and `2026-11-29-square-to-cube-divisors` when publishing.
