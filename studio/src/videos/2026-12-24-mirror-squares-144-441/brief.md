# 2026-12-24-mirror-squares-144-441 (scene brief)

Question `amc_practice_amc8_number_theory_template:c1-736` (AMC 8-style, level 4). Relation: NEAR. Parent: 2026-12-21-plus-reverse-99 (look only); also 2026-11-18-reversed-product (column idea, one line word for word).
Answer: **6** (index 2, choice C). Variant answer: **16**.
Prompt (verbatim): Since \(12^2 = 144\) and \(21^2 = 441\), reversing the digits of \(12\) reverses the digits of its square. How many two-digit numbers with no zero digits have this property?
Choices, in order (chips A to E): 3, 4, 6, 7, 9.
No figure in the bank, nothing drawn to scale. Numbers appear with the line that says them; reveal lines get the chime at the line's end.

## Scenes (L = line in the scene, from 1)
Shared visual: a vertical mirror line; number and square left (violet), the flip and its square right (green). On screen always write "number" and "flip" over the sides.
- intro: `12² = 144 | 441 = 21²` across the mirror.
- question: mirror top, prompt card, chips from L1. L2 the two squares. L3 swap arrows. L4 "no 0". L5 chips pulse in order.
- asked: L1 `15² = 225`, flipped `522`. L2 `51² = 2601`, red cross.
- try1: PauseCard, Countdown 5, prompt and chips stay.
- sol1-idea: with 12: L2 the last digit 4 of 144 jumps to the front of 441. L3 number 12, its last digit 2 = first digit of 21. L1 is only the heading "match the ends".
- sol1-small: table, one row per last digit of the number: "square ends in" / "flips" / "pass". L1 row 1: ends in 1. L2 121, 144, 169, 196 under 11 to 14, `225` red. L3 row 2: ends in 4, `21² = 441`, `22² = 484`. L4 `23² = 529` red. L5 row 3: ends in 9, `31² = 961`, "32² to 39²: start with 1" red.
- sol1-big: rows 4 to 9, columns "need" / "start with": 4: 6 / 1, 2. 5: 5 / 2, 3. 6: 6 / 3, 4. 7: 9 / 5, 6. 8: 4 / 6, 7. 9: 1 / 8, 9. All red. Each row appears with its words.
- sol1-check: the passed flips 11, 12, 13, 14, 21, 22, 31. L1 `14² = 196`, `41² = 1681`, 14 drops out. L2 `13² = 169`, `31² = 961`. L3 `11² = 121`, `22² = 484`. L4 the winners glow, no counter. L5 6, chip C green.
- sol2: column multiplication. L2 12 x 12: columns `1 | 4 | 4`. L3 21 x 21: `4 | 4 | 1`, outside columns swap. L4 no carry, tag "flips". L5 `3 x 3 = 9`, "digits up to 3". L6 `2 x 3 x 2 = 12` and `3 x 3 x 2 = 18` red; 11, 12, 13, 22 L7 their flips 21, 31 join: six numbers, then the pill.
- traps: one card per choice (below).
- variant: mirror with `12 x 2 = 24 | 42 = 21 x 2`. try2: Countdown 5, variant text only.
- variant-answer: L1 4 x 4 grid of digits 1 to 4, no count. L2 example 50s to 90s: "doubles 100 to 198", first digit 1. L3 "last digit 1?" red, "doubles are even". L4 `4 x 4 =` empty. L5 16.
- recap: L1 mirror with 12. L2 ends linked. L3 `112` and its flip `211`, no squares; SignOff "Happy squaring!".

## Traps (no bank notes)
- D 7: 14 kept, its flip 41 never checked (196 starts with 1, but 41² = 1681).
- E 9: all pairs of digits 1 to 3, so 23, 32 and 33 too; 23² = 529, 32² = 1024.
- B 4: number and flip counted as one (11, 22, 12/21, 13/31).
- A 3: only 11, 12, 13.

## Not on screen too early
No carries, no "digits up to 3", no winners besides 12 and 21 before the pause. 6 only as a chip before sol1-check L5 (as a needed digit in sol1-big it is said, fine). 16 not before variant-answer L5.

## Thumb
Hook "Mirror Squares?", chip "AMC 8 Practice". `144 | 441` across a mirror line, small "?" pair below. No other winner, no answer.
Title: "12² = 144, 21² = 441: Who Else? | AMC 8 Number Theory".

## As built
Scenes follow the plan with these differences: sol1-idea uses digit tiles (144 | 441, then 12 | 21) with an arc from the last digit to the first; sol1-small and sol1-big are tables ("number ends in" / "its square ends in" / "flips that pass"; "flips in the" / "need" / "but start with"); sol1-check has a "passed" strip of the 7 flips (14 struck, six glow); sol2 uses column tiles (12×12 over 21×21, crossing arrows for the outside columns); E-trap shows the 3×3 grid of digit pairs; the recap ends on tiles 112 | 211, then the sign-off. Composition: `Composition.tsx` (own `Mirror`, `Digs`, `Arc`, `Arrow`).

After review: sol1-small has two lines in rows 1 and 2 ("up to 19²: 2 or 3", "up to 29²: 5 or more") and the matching digits in amber; sol1-big shows why each digit is needed (4² = 16 → 6 ...); sol2 L5 to L7 share one board (3 × 3 = 9 ✓, 4 × 4 = 16 ✗, middle column, winners, flips); E-trap also gives 33² = 1089; trap cards change when the next choice is named; try2 shows the doubling example.
