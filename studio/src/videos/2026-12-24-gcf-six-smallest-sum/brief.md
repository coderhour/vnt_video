# Build brief: 2026-12-24-gcf-six-smallest-sum

Question `amc_practice_amc8_number_theory_template:c1-405` (level 4). Answer **B = 66** (index 1), from 30 and 36. Variant answer **130**, from 40 and 90.
Sibling with the SAME clues but another question (how many pairs): `2026-12-24-both-bigger-than-six` (NEAR). Also `2026-12-24-gcf-six-lcm-360`. Borrow the
factor-times-partner blocks; keep it visually apart: here every pair is a two-part length bar, and the shortest bar wins.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y = 860, maths >= 48 px.
Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, soft tick on both pauses.
Show each number when it is spoken, never before.

Prompt (verbatim): "Two positive integers have greatest common factor \(6\) and least common multiple \(180\). What is the smallest possible sum of the two numbers?"
Choices: A 36, B 66, C 78, D 102, E 186.

## Not on screen too early
- 66, or a tick on B: not before sol1-sums L5. The pair 30 and 36 not before sol1-sums L4. No list of pairs before sol1-sums.
- Variant: the pair 40 and 90 not before variant-answer L3; 130 not before L4. The "sneaky split" stays unnamed until variant-answer L1.

## Scenes
- **intro**: two "?" tiles, two sealed clue envelopes; the tiles shrink a little on "small". No numbers.
- **question**: L1 prompt card, chip "GCF 6". L2 chip "LCM 180". L3 `? + ? = smallest`. L4 choices one by one.
- **asked**: L0 chip "greatest common factor = biggest number that goes into both". L1 chip "least common multiple = smallest positive number both go into". L2 several blank pair bars, the shortest marked "?".
- **try1**: pause card.
- **sol1-split**: L0 blocks `[6][x]` and `[6][y]`. L1 rule chip "x and y share no factor bigger than 1". L2 ghost: x and y both even, a 2 in each; 6 and 2 merge into 12, cross. L3 tiles 6, x, y line up. L4 `LCM = 6 x x x y` (use a dot for times). L5 `6xy = 180`, `xy = 30`.
- **sol1-sums**: L0 `6x + 6y = 6(x + y)`. L1 split chips 1 and 30, 2 and 15, 3 and 10, 5 and 6. L2 `30 = 2 . 3 . 5`. L3 sums 31, 17, 13, 11 under the chips; 11 glows. L4 `6 . 5 = 30`, `6 . 6 = 36`, then `30 + 36`. L5 `66` big, B ticked.
- **sol2**: L0 `6x . 6y = 6 . 6xy`. L1 `6 . 180 = 1080`. L2 chip "same product: closest pair, smallest sum". L3 three rectangles of equal area, long and thin to nearly square, no numbers, perimeter lines shrinking.
  L4 equal tiles n and n: "GCF = n, LCM = n", but 6 is not 180, cross. L5 multiples of 6 on a number line, gap 6. L6 `30 . 36 = 1080`, gap 6. L7 chips "GCF 6" and "LCM 180" ticked, `30 + 36 = 66`.
- **traps** (red cards, each with its pair bar): L0 A 36 = the larger number only. L1 C `18 + 60 = 78`. L2 D `12 + 90 = 102`. L3 E `6 + 180 = 186`. L4 all four bars sorted, longest marked "biggest".
- **variant**: card "GCF 10, LCM 360. Smallest possible sum?". **try2**: pause.
- **variant-answer**: L0 `360 / 10 = 36`, `xy = 36`. L1 6 and 6 (share 6), 3 and 12 (share 3), 2 and 18 (share 2), each struck. L2 4 and 9, 1 and 36; `4 + 9 = 13`. L3 `40 + 90`. L4 `130` big.
- **recap**: L0 blocks from sol1-split L0. L1 "closest partners that share nothing". L2 `<SignOff start={at(scene, 2, 0.1)} text="Have fun!" />`.

## Traps in one line each
A 36 only the bigger number | C 78 the pair 18, 60 | D 102 the pair 12, 90 | E 186 adds the clues (bank note), which is also the pair 6, 180.

## Thumb
Chip "AMC 8 Practice", hook **"How Low Can It Go?"**. Figure: two "?" tiles with a plus between them, chips "GCF 6" and "LCM 180". No pairs, no sums.

## As built (where it differs from the plan above)
- **asked**: the figure is "? + ?" (always up) plus three blank bars, not to scale (`BLANK`, checked in `verify.py`).
- **sol1-split**: the blocks stay up all scene; L2 writes "has a 2" beside x and y, then `6 x 2 = 12`, "bigger than 6"; the LCM is a row of tiles whose dots appear on L4.
- **sol1-sums**: L3 bars (26 px per unit) grow as each sum is spoken; the choice row is up all scene.
- **sol2**: L0 chip "6xy is the LCM"; L5-L7 share one number line.
- **traps**: four full-width rows on one scale (8 px per unit), so A, C, D, E are already sorted; the struck part is the choice value, never an equation.
- **variant-answer**: struck splits left, survivors 4|9 and 1|36 with bars right, then the 40|90 bar.
- **sol2** L3: the line under each rectangle is its true perimeter. Confetti (`Burst`) is behind the text and lasts 1 s.
