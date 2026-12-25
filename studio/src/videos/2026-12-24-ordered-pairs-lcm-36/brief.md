# Build brief: 2026-12-24-ordered-pairs-lcm-36

Question `amc_practice_amc8_mixed_template:c1-385` (level 5). Answer **25** (choice C, index 2). Variant (LCM 24) answer **21**.
Parent: `2026-10-30-lcm-72-pairs` (TWIN: LCM 72 there). Twin in the same batch: `2026-12-24-ordered-pairs-lcm-12`.
`narration.json` (50 lines) and `verify.py` are the contract. Line numbers are 1-based within a scene (`at()` is 0-based). Coordinates in px on
1920×1080 (y down), stage above y ≈ 860. Numbers ≥ 48 px. Parent code: `studio/src/videos/2026-10-30-lcm-72-pairs/Composition.tsx` ("parent" below): copy its helpers,
change its numbers, and never import its data arrays unchanged. Pauses are `hold: 5` here (parent 10+): `Countdown seconds={5}`.
Everywhere: chip "AMC 8-style", "Level 5"; drop the parent's "Vantee" wordmark in the intro (the name line is question L1).

Prompt (verbatim): "How many ordered pairs of positive whole numbers \((a, b)\) have least common multiple \(36\)?"
Choices: A 9, B 16, C 25, D 36, E 81.

## Not on screen too early
- 25 as a result, or ✓ on C: not before total1 L4 (L3 shows `5 + 5 + 15` with no sum). 21: not before variant-answer L6 (L5 shows `7 × 3`).
- Before the pause show no factor table, no exponent grid, no "?" count of pairs with a size.

## Data that replaces the parent's
- `DivTable`: **3 columns × 3 rows**, columns 1, 2, 4 (powers of 2), rows ×1, ×3, ×9: 1 2 4 / 3 6 12 / 9 18 36. The parent's `r * 4 + c` badge index,
  `range(4)` and "column 3" (multiples of 8) become `r * 3 + c`, `range(3)` and **column 2 (multiples of 4)**. Row 2 = multiples of 9.
- Partner badges: 1 1 3 / 1 1 3 / 3 3 9. Row sums 5, 5, 15.
- Exponent grids: BOTH are 3 × 3 (0, 1, 2); 5 good squares each (last column + bottom row), misses = top-left 2 × 2.

## Scenes
- **intro** (1): number line 0–36; green jumps of 4 and violet jumps of 9 run along it and land together on 36 (first shared landing).
  Draw the jumps quickly; "36" pulses. No pairs list.
- **question** (4): prompt card (n = 36) + choices on screen from L1, L2 marks "ordered pairs", L3 marks "36", L4 chips pulse.
- **asked** (3): parent Asked with multiples of 4 (4 … 36) and of 9 (9, 18, 27, 36), 36 boxed: "first shared!"; `lcm(4, 9) = 36`.
  L3 chips (4, 9) and (9, 4), pill "2 different pairs".
- **try1**: parent makePause(5, "36", true).
- **divisors** (3): "a and b are factors of 36"; `36 = 4 × 9 = 2·2 × 3·3`; the 3 × 3 table fills in.
- **partners** (5): L1 small note `lcm(2, 2) = 2` ✗ on "One from each won't do", then column 2 green, pill "multiple of 4 (two 2s)". L2 row 2 violet, pill "multiple of 9 (two 3s)"; 36 has both colours.
  L3 select 6, 36 ringed, `b = 36`, badge 1. L4 select 4, `b = 9, 18, 36`; 9, 18, 36 ringed; badge 3. L5 select 36, all nine ringed, badge 9.
- **fill** (3): L1 badges 1 on 1, 2, 3, 6. L2 badges 3 on 4, 12. L3 column 2 flashes, badges 3 on 9, 18.
- **total1** (4): L1 `1+1+3 = 5`, then `5`. L2 `3+3+9 = 15`. L3 `5 + 5 + 15`. L4 `= 25`, C badge, chime at line end, confetti.
- **maxrule** (3): parent Maxrule: `4 = 2² · 3⁰`, `18 = 2¹ · 3²`, `lcm = 2² · 3² = 36`; foot text "2 twos from 4 · 2 threes from 18".
- **grid2** (4): parent Grid2 with n = 3. L2 `3 × 3 = 9`. L3 `bigger = 2`. L4 column, row, corner in turn, `3 + 3 − 1 = 5`.
- **grid3** (1): a second 3 × 3 grid ("threes") slides in beside the first, same five squares lit, `5`.
- **multiply** (3): two small 3 × 3 grids, "5 ways", "5 ways"; L2 `5 × 5 = 25`; L3 parent's text.
- **traps** (4): parent TrapCard, one per line.
  - L1 A 9: the nine factors as chips, "9 factors, not 9 pairs".
  - L2 B 16: both grids with the corner square crossed out: 4 lit squares each, `4 × 4 = 16`.
  - L3 D 36: both grids, corner marked "×2", `3 + 3 = 6`, `6 × 6 = 36`.
  - L4 E 81: full 9 × 9 dot array, `9 × 9 = 81`; chip (1, 1) with `lcm(1, 1) = 1` ✗.
- **variant** (1): prompt card n = 24, "Your turn!". **try2**: makePause(5, "24", false).
- **variant-answer** (6): parent VariantAnswer: `24 = 8 × 3 = 2³ · 3¹`; 4 × 4 grid, `16`; misses 3 × 3 red, `16 − 9 = 7`; 2 × 2 grid, `4 − 1 = 3`;
  L5 `7 × 3`; L6 `= 21` big, chime at line end.
- **recap** (3): parent Recap with two 3 × 3 grids, `5 × 5 = 25`, text "Each prime: the lcm keeps the bigger power";
  L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Where Do They Meet?"** ("Meet?" in red); figure: the number line with two jumpers landing on 36. No table, no grid, no answer.
