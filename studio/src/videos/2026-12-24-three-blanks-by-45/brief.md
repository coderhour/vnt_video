# Build brief: 2026-12-24-three-blanks-by-45

AMC 8-style explainer, `amc_practice_amc8_mock_test_template:c2-139` (difficulty 4). Answer **22** (choice D, index 3). Variant answer **23**.
Nearest video: `2026-11-19-2a3b4c-by-9` (NEAR: format only; build new scenes). Line numbers are 1-based within a scene.

Prompt (verbatim): "The six-digit number \(3a2b5c\), where \(a\), \(b\) and \(c\) are digits, is a multiple of \(45\). How many such numbers are there?"
Choices (in order): A 11, B 18, C 20, D 22, E 24

## Scenes
- intro / question / asked: six big digit cards 3 [a] 2 [b] 5 [c]; blanks a (green), b (violet), c (orange). Letters are lower case on screen (and in captions). Card + 5 chips by question L2-L4. asked: "0 to 9" drops under each blank, "repeats OK". Pill "multiple of 45".
- sol1-split: L1 "45 = 5 x 9". L2 card c shows 0 / 5. L3 "digit sum: multiple of 9", then cards 3, 2, 5 glow, "3 + 2 + 5 = 10".
- sol1-zero (left panel, c = 0): L1 "10 + a + b". L2 number line 10 to 28. L3 18 and 27 circled, then "a + b = 8 or 17". L4 nine pairs 0-8, 1-7, ..., 8-0, count 9. L5 8-9, 9-8, count 2, then "11".
- sol1-five (right panel, c = 5): L1 "15 + a + b". L2 number line 15 to 33, 18 and 27, "a + b = 3 or 12". L3 0-3, 1-2, 2-1, 3-0, count 4. L4 3-9, 4-8, ..., 9-3, count 7; 2-10 crossed in red.
- sol1-answer: L1 "4 + 7 = 11", both panels side by side; L2 "22"; L3 tick on chip D.
- sol2: grid, columns a = 0 to 9, two rows c = 0 and c = 5; each cell holds the digit(s) for b. c = 0: 8 7 6 5 4 3 2 1 (0,9) 8. c = 5: 3 2 1 (0,9) 8 7 6 5 4 3. L2 fill the single cells, L4 / L5 the double cells flash, L6 "10 + 1" per row, then 22.
- traps: L1 chip A (11): right panel greyed.
  - L2 chip C (20): the two pairs for 17 fall off.
  - L3 chip B (18): the four pairs for 3 fall off.
  - L4-5 chip E (24): 1-11, 2-10 crossed, "7, not 9".
- variant: cards 6 [a] 2 [b] 1 [c]. variant-answer: L1-2 "a + b = 0, 9, 18" with 1, 10, 1, then 12; L3-4 "4, 13" with 5, 6, then 11; L5 "23".
- try1 / try2: pause card, question (or variant) still visible, `<Countdown seconds={5}>`.
- recap: one card per line; last line = `<SignOff text="Now try the nine test on your house number. Happy counting!" />`.

## Not on screen too early
- 22, "11 + 11" or a tick on D before sol1-answer L2. "0 / 5" on card c or the digit sum before sol1-split L2-L3.
- Variant: 23 not before variant-answer L5.
- Shown = said: a number appears on the line that speaks it. Numbers at least 48 px, KaTeX at least 56 px. Traps red `#ef4343`, answers green `#21c45d`.

## Thumb
Hook **"Which Digits Fit?"** ("Fit?" in red); the six digit cards 3 _ 2 _ 5 _ with empty blanks, pill "multiple of 45". Chip "AMC 8 Practice". No answer, no choices.
