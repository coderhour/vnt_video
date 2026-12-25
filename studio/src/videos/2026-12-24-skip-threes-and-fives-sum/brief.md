# Build brief: 2026-12-24-skip-threes-and-fives-sum

Question `amc_practice_amc8_arithmetic_template:c1-053`. Answer **2632, choice B** (index 1). Variant: **1 to 50, neither 2 nor 5: 500**.
NEAR `2026-11-15-multiples-2-or-3` (same overlap idea; there it counts, here we SUM).
Prompt (verbatim, LaTeX as plain text): "What is the sum of all whole numbers from 1 to 100 that are multiples of neither 3 nor 5?"
Choices: A 2317, B 2632, C 2733, D 2947, E 3367. Lines are 1-based inside a scene. `narration.json` and `verify.py` are the contract.
Badge everywhere "AMC 8-style". Try1 / try2: question card, countdown 5 s, choices only on try1.

## Must not be on screen early
- `2632` as the answer and the green chip B: sol1-fix L5 (L4 ends on `2317 + 315 =`).
- The overlap (15 in both lists) from sol1-fix L2 only; `315` from sol1-fix L3. Before the pause don't cross off the whole grid: only the examples 7, 9, 10.
- `500`: variant-answer L7 (L6 ends on `350 + 150 =`).

## Scenes
- **intro**: a 10 × 10 grid 1–100; a "3" stamp and a "5" stamp hover over it.
- **question**: L2 the grid. L3 card "multiples of neither 3 nor 5: sum?". L4 chips A, B, C. L5 chips D, E.
- **asked**: L1 7 gets a tick. L2 9 crossed "3 × 3", 10 crossed "5 × 2".
- **sol1-total**: L2 arcs 1–100, 2–99, `50 pairs of 101`. L3 `50 × 101 = 5050`.
- **sol1-groups**: 3s amber, 5s violet `#7b61ff`. L1 `3 + 6 + … + 99 = 3 × (1 + 2 + … + 33)`. L2 rows `1 2 … 33` and `33 32 … 1`, each column 34: `33 × 34 ÷ 2 = 561`. L3 `3 × 561 = 1683`,
  then `5 + 10 + … + 100 = 5 × (1 + … + 20)`. L4 `10 × 21 = 210`, `5 × 210 = 1050`.
- **sol1-fix**: L1 `5050 − 1683 − 1050 = 2317`. L2 two circles, 15 in the overlap, "− −". L3 15, 30, 45, 60, 75, 90 fly in, `315`.
  L4 `2317 + 315 =`. L5 `2632`, tick on B.
- **sol2**: L1 the grid re-wraps into rows of 15. L2 1, 2, 4, 7, 8, 11, 13, 14 green. L3 six rows, `6 × 8 = 48`. L4 arcs 1–89, 2–88, 4–86, "90".
  L5 `90 = 3 × 30 = 5 × 18`, partner rule. L6 `24 × 90 = 2160`. L7 91, 92, 94, 97, 98, `472`. L8 `2160 + 472 = 2632`. L9 "when to use it" pill.
- **traps**: L1 A `2317`, overlap never put back. L2 D `2317 + 315 + 315 = 2947`. L3 E `5050 − 1683 = 3367`, multiples of 5 still there.
  L4 C `1683 + 1050 = 2733`, "crossed off, not what stays".
- **variant**: grid 1–50, stamps 2 and 5. **variant-answer**: L1 `25 × 51 = 1275`. L2 `2 × 325 = 650`. L3 `5 × 55 = 275`. L4 `1275 − 650 − 275 = 350`.
  L5 10, 20, 30, 40, 50, `150`. L6 `350 + 150 =`. L7 `500`.
- **recap**: L1 "all − 3s − 5s + both" in the two-circle picture. L2 `<SignOff text="Watch the overlaps!" />`.

## Traps in one line each
A: overlap not added back. C: the two unwanted lists added. D: overlap added back twice. E: only the 3s taken away.

## Thumb
Hook **"Add the Leftovers"**. Figure: the 1–100 grid with stamps "3" and "5", some cells crossed (3, 5, 6, 9, 10), "+ + + = ?". No overlap circles, no totals.
