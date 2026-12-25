# Build brief: 2026-12-24-three-clues-gcf-14

Question `amc_practice_amc8_number_theory_template:c1-413` (level 4). Answer **A = 14** (index 0): the numbers are 70 and 84. Variant answer **27**: 45 and 72.
NEAR `2026-11-19-lcm-gcf-squared` and `2026-12-21-ten-apart-lcm-gcf`; nothing to copy but card styles. Own look: a case board with three clue cards, then a number line centred on 77 (sol2).
`narration.json` and `verify.py` are the contract. L0 = first line of a scene. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals. No figure, nothing to scale.
Letters a, b, x, y, m, n in violet #7b61ff italic; the common factor in green #0cc281; wrong things in #ef4343.

Prompt (verbatim): "Two positive integers have greatest common factor \(14\), least common multiple \(420\) and sum \(154\). What is their difference?"
Choices: A 14, B 28, C 56, D 98, E 406.

## Not on screen too early
- The answer 14 is also the given GCF: "difference 14" or ✓ on A only from sol1-find L5. 70 and 84 not before sol1-find L3. Partners 5 and 6 not highlighted before sol1-find L2. Before the pause: no 11, no 30.
- Variant answer 27: not before variant-answer L4; 45 and 72 not before L3.
- Thumb and intro: draw the two hidden cards with no distance label or scale.

## Scenes
- **intro**: case board, three blank clue cards, two "?" cards with a "?" gap arrow.
- **question**: prompt card and choices at L0; L1 clue "GCF 14"; L2 clues "LCM 420", "sum 154" and "difference = ?"; L3 pulses the choices.
- **asked**: L0, L1 definition chips. L2 `bigger − smaller`.
- **try1**: pause card, question and choices visible.
- **sol1-split**: L0 `[14][x]`, `[14][y]`. L1 `14 × (x + y) = 154`, then `x + y = 11`. L2 rule chip "no shared factor bigger than 1". L3 `LCM = 14 × x × y`. L4 `14 × xy = 420`, then `xy = 30`.
- **sol1-find**: L0 "add to 11, multiply to 30". L1 rows 1 × 10 = 10, 2 × 9 = 18, 3 × 8 = 24. L2 4 × 7 = 28, 5 × 6 = 30 ✓. L3 `14 × 5 = 70`, `14 × 6 = 84`. L4 `70 + 84 = 154`, then `84 − 70`, no result. L5 "14", ✓ A. L6 bars of five and six [14] blocks: one block sticks out.
- **sol2**: L0 `GCF × LCM = a × b`. L1 `14 × 420 = 5880`. L2 number line, 77 in the middle, equal arrows down and up. L3 `(77 − d)(77 + d) = 77 × 77 − d × d`. L4 small `3 × 5 = 15`, `4 × 4 = 16`. L5 `77 × 77 = 5929`, "49 more". L6 `d × d = 49`, d = 7, dots 70 and 84. L7 `7 + 7 = 14`, tip card.
- **traps** (red cards): L0 E 406: `420 − 14`. L1 "sum 154" bar shorter than a 406 gap. L2 D 98: partners 2 and 9, numbers 28 and 126. L3 `2 + 9 = 11` ✓, `2 × 9 = 18` ✗. L4 B 28: 63 and 91, `(154 − 28) ÷ 2 = 63`; C 56: 49 and 105, `(154 − 56) ÷ 2 = 49` (only 63 and 49 are spoken; label the bigger ones grey). L5 "14 doesn't go into 63 or 49" ✗.
- **variant**: L0 clue "GCF 9". L1 clues "LCM 360", "sum 117", "difference = ?" **try2**: pause.
- **variant-answer**: L0 `x + y = 13`. L1 `xy = 40`. L2 5 and 8. L3 45, 72, `72 − 45`, no result. L4 "27" green.
- **recap**: L0 blocks of sol1-split L0. L1 "sum → x + y", "LCM → x × y". L2 `<SignOff start={at(scene, 2, 0.5)} text="Enjoy your next mystery!" />`.

## Traps in one line each
B 28 needs 63, not a multiple of 14 · C 56 needs 49, not a multiple of 14 · D 98 partners 2 and 9 (product 18, not 30) · E 406 LCM minus GCF.

## Thumb
Chip "AMC 8 Practice", hook **"Crack the Three Clues"**. Figure: clue cards "GCF 14", "LCM 420", "Sum 154" pinned over two "?" cards. No numbers for the cards, no difference.
