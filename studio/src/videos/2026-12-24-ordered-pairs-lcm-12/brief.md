# Build brief: 2026-12-24-ordered-pairs-lcm-12

Question `amc_practice_amc8_mock_test_template:c2-326` (level 5). Answer **15** (choice D, index 3). Variant (LCM 30) answer **27**.
Parent: `2026-10-30-lcm-72-pairs` (TWIN: LCM 72 there). Twin in the same batch: `2026-12-24-ordered-pairs-lcm-36`.
`narration.json` (50 lines) and `verify.py` are the contract. Line numbers are 1-based within a scene (`at()` is 0-based). Coordinates in px on
1920×1080 (y down), stage above y ≈ 860. Numbers ≥ 48 px. Parent code: `studio/src/videos/2026-10-30-lcm-72-pairs/Composition.tsx` ("parent" below): copy its helpers,
change its numbers, and never import its data arrays unchanged. Pauses are `hold: 5` here (parent 10+): `Countdown seconds={5}`.
Everywhere: chip "AMC 8-style", "Level 5"; drop the parent's "Vantee" wordmark in the intro (the name line is question L1).

Prompt (verbatim): "How many ordered pairs \((a, b)\) of positive integers have least common multiple \(12\)?"
Choices: A 6, B 9, C 12, D 15, E 18.

## Not on screen too early
- 15 as a result, or ✓ on D: not before total1 L4 (L3 shows `5 + 10` with no sum). The intro lists stop at 12, so 15 never appears there.
- 27: not before variant-answer L5 (L4 shows `3 × 3 × 3`). Before the pause: no factor table, no exponent grid.

## Data that replaces the parent's
- `DivTable`: **3 columns × 2 rows**, columns 1, 2, 4 (powers of 2), rows ×1, ×3: 1 2 4 / 3 6 12. The parent's `r * 4 + c` badge index, `range(4)`,
  "column 3" (multiples of 8) and "row 2" (multiples of 9) become `r * 3 + c`, `range(3)`, **column 2 (multiples of 4)**, **row 1 (multiples of 3)**.
- Partner badges: 1 1 3 / 2 2 6. Row sums 5, 10.
- Exponent grids: twos 3 × 3 (0, 1, 2) with 5 good squares; threes **2 × 2** (0, 1) with 3 good squares, one miss at (0, 0).

## Scenes
- **intro** (1): two columns of chips: 3, 6, 9, 12 (violet) and 4, 8, 12 (green), appearing as counted; the two 12s glow and join. Stop at 12.
- **question** (4): prompt card (n = 12) + choices on screen from L1, L2 marks "ordered pairs", L3 marks "12", L4 chips pulse.
- **asked** (3): parent Asked with multiples of 3 (3, 6, 9, 12) and of 4 (4, 8, 12), 12 boxed "first shared!"; `lcm(3, 4) = 12`.
  L3 chips (3, 4) and (4, 3), pill "2 different pairs".
- **try1**: parent makePause(5, "12", true).
- **divisors** (3): "a and b are factors of 12"; `12 = 4 × 3 = 2·2 × 3`; the 3 × 2 table fills in.
- **partners** (5): L1 small note `lcm(2, 2) = 2`, red "not 12" on "One from each won't do", then column 2 green, pill "multiple of 4 (two 2s)". L2 row 1 violet, pill "multiple of 3 (one 3)"; 12 has both colours.
  L3 select 2, "b: 12", 12 ringed, badge 1. (The partners of a are written out beside `a = …` for L3–L5.) L4 select 4; 3, 6, 12 ringed; badge 3. L5 select 12, all six ringed, badge 6.
- **fill** (2): L1 select 1, its partner 12 lights up, badge 1. L2 column 2 flashes, badges 2 on 3 and 6.
- **total1** (4): L1 `1+1+3 = 5`. L2 `2+2+6 = 10`. L3 `5 + 10`. L4 `= 15`, D badge, chime at line end, confetti.
- **maxrule** (3): parent Maxrule: `4 = 2² · 3⁰`, `6 = 2¹ · 3¹`, `lcm = 2² · 3¹ = 12`; foot text "two 2s from the 4, one 3 from the 6".
- **grid2** (4): parent Grid2 with n = 3. L2 `3 × 3 = 9`. L3 `bigger = 2`. L4 column, row, corner in turn, `3 + 3 − 1 = 5`.
- **grid3** (2): parent Grid3 with n = 2. L1 `2 × 2 = 4`. L2 square (0, 0) red "miss", three squares lit, `4 − 1 = 3`.
- **multiply** (3): small 3 × 3 and 2 × 2 grids, "5 ways", "3 ways"; L2 `5 × 3 = 15`; L3 parent's text.
- **traps** (5): parent TrapCard, one per line.
  - L1 A 6: the six factors as chips, "6 factors, not 6 pairs".
  - L2 B 9: twos grid with only the last column lit (3), threes grid 3: `3 × 3 = 9`, "b can bring them too!" (the bottom row blinks).
  - L3 C 12: twos grid with the corner crossed out (4 lit): `4 × 3 = 12`.
  - L4 E 18: twos grid, corner marked "×2", `3 + 3 = 6`, `6 × 3 = 18`.
  - L5 green card: column and row cross, corner glows once: "Corner: exactly once".
- **variant** (1): prompt card n = 30, "Your turn!". **try2**: makePause(5, "30", false).
- **variant-answer** (5): `30 = 2 × 3 × 5`; three 2 × 2 grids side by side headed twos / threes / fives, each with (0, 0) as the miss. L2 first grid,
  `4 − 1 = 3`. L3 the other two, 3 and 3. L4 `3 × 3 × 3`. L5 `= 27` big, chime at line end.
- **recap** (3): parent Recap with a 3 × 3 and a 2 × 2 grid, `5 × 3 = 15`, text "Each prime: the LCM keeps the bigger power";
  L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"3 and 4. Who Else?"** ("Else?" in red); figure: chips 3 and 4 with arrows into a big 12. No table, no grid, no answer.
