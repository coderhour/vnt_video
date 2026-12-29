# Build brief: 2026-12-24-largest-die-exactly-four

Question `amc_practice_amc8_mock_test_template:c2-088` (difficulty 4). Answer **37/216**, choice C (index 2). Variant answer **61/216**.
Parent: NEAR; no parent scenes needed (cousin: 2026-10-30-middle-die, the middle of three dice).

Prompt (verbatim): Three fair six-sided dice are rolled. What is the probability that the largest number rolled is exactly \(4\)?
Choices: A \(\frac{1}{8}\), B \(\frac{1}{6}\), C \(\frac{37}{216}\), D \(\frac{8}{27}\), E \(\frac{91}{216}\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based per scene (`at()` is 0-indexed). 1920x1080, stage above y = 860.
- Badge "AMC 8-style · Level 4". Numbers >= 48 px, `\dfrac` always, one equation per row, rows end before x = 1880.
- Question card + choice row (A-E) up from question L1 and still visible in try1. Pause cards: `<Countdown seconds={5}>`.
- Success #21c45d for the answer, #ef4343 for traps, primary #0cc281, secondary #7b61ff. Chime at the END of each reveal line.
- No lengths or areas are asked, so there is no off-scale figure: dice are plain pip faces. try2 shows only the variant question.
## Not on screen before
- 64 (sol1-atmost L3), 27 (sol1-subtract L2), 37 (L3), 37/216 (L4, tick on C).
- 61 and 61/216: not before variant-answer L4, L5.
## Main visual
A 4x4x4 block of small cubes (every die 4 or less) with the 3x3x3 block (every die 3 or less) that lifts out of its corner, leaving an L-shaped shell of 37 cubes. Block at x 200-820; equations at x 940-1860.
## Scenes
- intro: three dice with "?" faces, a crown over the biggest spot, a "4?" tag.
- question: card + choices; L3 highlight "largest" and "exactly 4".
- asked: L1 two chips "at least one 4", "nothing higher". L2 dice 1, 4, 2 tick; dice 4, 6, 1 cross, the 6 ringed.
- sol1-atmost: L1 "6 × 6 × 6 = 216". L2 a die with faces 5 and 6 struck. L3 "4 × 4 × 4 = 64", cube block builds.
- sol1-subtract: L1 dice 3, 1, 2 "no 4". L2 "3 × 3 × 3 = 27", the small block turns red and lifts out. L3 "64 − 27 = 37", shell turns green. L4 reveal 37/216, choice C.
- sol2: three columns "one 4", "two 4s", "three 4s". L2-L3 dice 4, ?, ? with the 4 hopping through three places, "3 × 3 × 3 = 27" with the factors labelled (which die, number, number): it is NOT the red block's 27. L4 "3 × 3 = 9". L5 dice 4, 4, 4, "1". L6 "27 + 9 + 1 = 37". L7 tip card.
- traps: A L1 `27/216`, L2 the red block. B L3 `1/6`, one die lit, two faded. D L4 `64/216`, L5 dice 3, 1, 2. E L6 `91/216` "at least one 4", L7 dice 4, 6, 1. (The bank's story for E is "at least one 6"; both counts are 91.)
- variant: three dice, arrow to the smallest, "exactly 2?".
- variant-answer: L1 a die with face 1 struck. L2 "5 × 5 × 5 = 125". L3 "4 × 4 × 4 = 64" (faces 3-6). L4 "125 − 64 = 61". L5 61/216.
- recap: L1 "4 or less, minus 3 or less". L2 "up to it − below it". L3 `<SignOff text="Watch the biggest one!">`.
## As built (differences from the plan above)
- Slides: the 3x3x3 block slides out to the right (along one axis and slightly up), it never crosses a wall. One small cube = one roll (label on screen).
- sol1-atmost L1-L2: three rows of six faces, one per die; 5 and 6 struck in every row. The block then builds row, layer, cube on "four times four times four".
- sol2 L1 opens on the green shell "37 good rolls"; the tip (L7) is eight "?" dice with "4 or less − 3 or less".
- traps: choice row on top all the time (current one red) with "We want: at least one 4, nothing higher". D shows the 4x4x4 block with the red block still inside.
- variant: "?" dice only, the small one ringed. variant-answer reuses the block at 5x5x5 / 4x4x4 (shell of 61).
- recap: shell = 4 or less − 3 or less; the sign-off starts on "watch" (L3), so "below it" keeps its 2 s.
- Cue fixes: words.json is 5-20 frames early on some words (mostly the 2nd and 3rd factor of "four times four times four"); the frames heard in the cut clips are in `HEARD` in the code, which throws if a line changes.
- Confetti is clipped to the empty corner right of the answer (x > 1200, y > 585), never between the digits.
## Thumb
Hook "Crown the Top Die" (Top in red). Three dice showing 2, 4, 3 and a crown floating above. No cube block, no fraction.
