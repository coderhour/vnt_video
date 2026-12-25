# Build brief: 2026-12-24-triangles-perimeter-seventeen (TWIN)

Question `amc_practice_amc8_mock_test_template:c2-393` (Level 4). Answer **8** (choice C, index 2). Variant (perimeter 19): **10**.
Parent: `2026-10-30-perimeter-24-triangles` (same problem, perimeter 24). Same scene ids up to `total1`; its `gaps` scene is replaced by a new
`sol2` (its gap trick needs half the perimeter to be whole, and 17 is odd).
Prompt (verbatim): "How many triangles with different shapes have whole-number side lengths and perimeter 17? (Triangles with the same three
side lengths count as one.)" Choices: A 5, B 7, C 8, D 10, E 12.
`narration.json` and `verify.py` are the contract. Line numbers are 1-based inside a scene. Badge "AMC 8-style · Level 4".

## Must not be on screen early
- Before the pause: no longest side, no list; only 17, the choices, 2, 2, 13 and 4, 6, 7. The intro shows no side lengths.
- `8` as a COUNT (green chip C, chime, confetti) first on total1 L2. On rule, floor and list, 8 appears only inside `c = 8` or a pair.
- Variant and try2: only the question. `10` as a count on variant-answer L6 only; `5 + 3 + 2 =` on L5 with nothing after it. In the
  longest-9 row show `a + b = 19 − 9`, not 10.

## Scenes (parent scene → what changes)
- **intro**: new. A closed loop of 17 toothpicks (all equal, small gaps at the joints) slowly wobbles between triangle-like outlines, "?" on
  each side; tag "17 toothpicks". Don't stop on any finished triangle.
- **question** (3): parent Question; 17, CHOICES = 5, 7, 8, 10, 12. Card and chips visible from L1, chips pulse on L3.
- **asked** (2): parent Asked without its line 1: `a + b + c = 17` stays at the top from frame 0. L1 base 13 (parent 20) with 2 and 2.
  L2 `4, 6, 7 = 7, 6, 4`.
- **try1**: parent pause card, 17, new choices, Countdown 5.
- **rule** (4): parent Rule. L1 title and swinging sticks: use 4, 6, 7 (parent 5, 6, 8). Skip its "tie" figure (line dropped). L2 bar of 17 split into
  "longest c" and "rest = 17 − c" (draw c = 7). L3 card "longest side < half the perimeter", `2 × 9 = 18 > 17`, red cross on `c = 9`.
  L4 `17 − 8 = 9`, "a + b ≥ 9 > 8 ≥ c", green.
- **floor** (3): parent Floor with c = 5: `5 + 5 + 5 = 15 < 17`, `c ≥ 6`. L3 THREE column heads c = 8, 7, 6 (parent four).
- **list** (6): parent List, three columns, wider pitch. c = 8, sum 9: (1, 8) (2, 7) (3, 6) (4, 5), ghost `(5, 4) = (4, 5)` on L3.
  c = 7, sum 10: (3, 7) (4, 6) (5, 5). c = 6, sum 11: (5, 6). Badges 4, 3, 1 at the end of L2, L5, L6.
- **total1** (2): L1 cards 4, 3, 1 and `4 + 3 + 1 =`. L2 big `8`.
- **sol2** (8), new: table "shortest | the other two". L1 title. L2 triangle a, b, c with "c − b < a". L3 row 1: 8, 8 (`17 − 1 = 16`, "differ by less than 1").
  L4 row 2 (rest 15): 7, 8; row 3 (rest 14): 7, 7 · 6, 8.
  L5 row 4 (rest 13): 6, 7 · 5, 8; row 5 (rest 12): 6, 6 · 5, 7. Show each rest, `17 − shortest`, in its row: the voice doesn't say it. L6 row 6 red, `6 + 6 + 6 = 18`.
  L7 `1 + 1 + 2 + 2 + 2 = 8`. L8 "when to use it" pill.
- **traps** (5): L1 B 7: column c = 6 greyed, (5, 6) glows. L2 E 12: extra red column c = 9 with (1, 7) (2, 6) (3, 5) (4, 4), `8 + 4 = 12`.
  L3 `9 vs 8`: sticks 1 and 7 can't span 9. L4 D 10: column c = 7 with (6, 4) and (7, 3) added in red, 3 → 5, `4 + 5 + 1 = 10`.
  L5 A 5: column c = 7 greyed, `4 + 1 = 5`.
- **variant** (1), **try2**: as the parent, 19.
- **variant-answer** (6): L1 `c ≤ 9`. L2 `6 + 6 + 6 = 18`, `c ≥ 7`. L3 column c = 9: (1, 9) (2, 8) (3, 7) (4, 6) (5, 5), badge 5.
  L4 column c = 8: (3, 8) (4, 7) (5, 6), badge 3, then column c = 7: (5, 7) (6, 6), badge 2. L5 `5 + 3 + 2 =`. L6 `10`, chime.
- **recap** (3): L1 and L2 as the parent. L3 `<SignOff text="Have fun with it!" />` with toothpicks.

## Traps in one line each
A 5: longest-7 row skipped. B 7: longest-6 row missed. D 10: longest-7 row in both orders. E 12: longest side 9 let in.

## Thumb
Hook **"Close the Loop!"**: a loop of toothpicks bent into an open triangle, one corner not closed, tag "17". No side lengths, no list
(the parent's thumb figure must not be reused with its numbers).

## Title + thumb pair
"17 Toothpicks: How Many Triangles? | AMC 8 Counting": the title gives the number, the thumb the loop.
