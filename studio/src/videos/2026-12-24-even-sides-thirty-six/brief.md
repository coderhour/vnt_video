# Build brief: 2026-12-24-even-sides-thirty-six

Question `amc_practice_amc8_geometry_template:c1-573` (Level 4). Answer **7** (choice B, index 1). Variant (multiples of 3, perimeter 39): **5**.
Nearest video `2026-12-14-longest-eleven-even` has a fixed longest side and an even PERIMETER: a different problem. `2026-10-31-scalene-perimeter-36`
shares the perimeter but asks for three different sides. Borrow triangle drawing helpers only.
Prompt (verbatim): "A triangle has a perimeter of 36, and all three of its side lengths are even whole numbers. How many such triangles are
there? (Triangles with the same three side lengths count as one.)" Choices: A 5, B 7, C 10, D 14, E 27.
`narration.json` and `verify.py` are the contract. Line numbers are 1-based inside a scene. Badge "AMC 8-style · Level 4".

## Centrepieces
1. **Row list** (sol1): three rows "longest 16 / 14 / 12"; pairs drop in as chips, the row count appears only when said.
2. **Halving** (sol2, the aha): a big triangle 10, 12, 14 shrinks to a half-size copy 5, 6, 7 with the same angles; a two-way arrow
   "÷ 2 / × 2" joins them. Draw both to true scale (28 px per unit), so the copy really is half as long.

## Must not be on screen early
- Before the pause: only 36, "even", the choices, and 10, 12, 14 with its copy 14, 12, 10. No halving, no list, no other triple.
- `7` as a count (green chip B, chime) first on sol1-total L2. No running total beside the rows.
- Variant and try2: only the question. `5` as a count only on variant-answer L5; L4 shows `3 + 2 =` with nothing after it. On L3 the second row
  label is "longest 5" (needed for the list); don't enlarge it.

## Scenes
- **intro**: a straight wire "36 inches" bends into a closed loop; tag "even sides only"; the corners slide, no side labels.
- **question** (5): full card + chips from L1. L2 "36"; L3 "even whole numbers"; L4 "same three = one"; L5 chips pulse.
- **asked** (2): L1 `even + even + even = 36`. L2 triangles 10, 12, 14 and 14, 12, 10 with "=".
- **try1**: PauseCard, Countdown 5.
- **sol1-rule** (4): L1 "short + short > longest". L2 bar of 36 split at 18, "longest < 18". L3 "16 at most". L4 `10 + 10 + 10 = 30`, "too short",
  then "12 at least".
- **sol1-list** (6): L1 row 16, `36 − 16 = 20`, chip 4, 16. L2 ghost chip 2, 18 red, "18 > 16". L3 chips 6, 14 · 8, 12 · 10, 10; "4".
  L4 row 14, `36 − 14 = 22`, 8, 14 · 10, 12; "2". L5 ghost 11, 11 red "odd". L6 row 12, `36 − 12 = 24`, 12, 12; "1".
- **sol1-total** (2): L1 `4 + 2 + 1 =`. L2 big `7`.
- **sol2** (8): L1–L2 the halving move, "perimeter 36" becomes "perimeter 18". L3 arrow back "× 2". L4 "same count". L5 "longest 6 to 8",
  `6 + 6 + 6 = 18`. L6 row 8: 2, 8 · 3, 7 · 4, 6 · 5, 5. L7 row 7: 4, 7 · 5, 6; row 6: 6, 6; `4 + 2 + 1 = 7`. L8 pill.
- **traps** (7): L1 E "every whole-number triangle". L2 11, 12, 13 with 11 and 13 red "odd". L3 D `7 × 2 = 14`. L4 one small triangle linked
  to one big one. L5–L6 C row 16 with mirrored chips (6, 14 and 14, 6 …; 10, 10 has no mirror): 7 chips, `7 + 2 + 1 = 10`.
  L7 A row 14 greyed, `4 + 1 = 5`.
- **variant** (2), **try2**: card "Every side a multiple of 3, perimeter 39. How many?".
- **variant-answer** (5): L1 `39 ÷ 3 = 13`, triangle shrinks. L2 "longest < 6 1/2", `4 + 4 + 4 = 12`. L3 row 6: 1, 6 · 2, 5 · 3, 4; row 5: 3, 5 · 4, 4.
  L4 `3 + 2 =`. L5 `5`, chime.
- **recap** (2): L1 big and small triangle, "same count". L2 `<SignOff text="Enjoy that shortcut!" />`.

## Traps in one line each
A 5: row 14 skipped. C 10: row 16 in both orders. D 14: count doubled back after halving. E 27: odd sides let in.

## Thumb
Hook **"Even Sides Only!"**: a bent wire triangle with "?" on each side and a tag "36". No halving, no list.

## Title + thumb pair
"All-Even Sides, Perimeter 36: How Many? | AMC 8 Geometry": the title gives both rules, the thumb the wire.
