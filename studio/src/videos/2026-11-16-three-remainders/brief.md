# Build brief: 2026-11-16-three-remainders

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-584` (difficulty 5). Answer **779, choice D**.
`narration.json` (57 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on; a few captions are overridden in `narration.json` `captions` (lone 1/0 kept as digits: the remainder countdown, the wrap line, variant L2). Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above
y ≈ 860 (captions). No figure in the bank, so the key visuals are the **three test badges** and the **number ladder** below.

Prompt (on screen, KaTeX/Text ≥ 48 px): "What is the largest three-digit number that leaves a remainder of 3 when divided by 4,
a remainder of 2 when divided by 7, and a remainder of 5 when divided by 9?"
Choices (letters fixed): A 275, B 527, C 755, D 779, E 1031.

## Colors (one meaning each, whole video: badges, chips AND KaTeX)
- **÷4 test** = blue `C.blue` #3c83f6. **÷7 test** = violet #7b61ff. **÷9 test** = amber `C.amber` #f59f0a.
- **step / jump** (252, 28, 180, 45) = primary green #0cc281 (arc arrows on the ladder).
- Traps red #ef4343; the correct answer success green #21c45d. Passed test = small ✓ in the test's own color; failed = red ✗.

## Figure A: the three test badges (reused everywhere)
Three rounded pills in a row, each 300×96, 52 px bold: `÷4 → 3`, `÷7 → 2`, `÷9 → 5` (blue / violet / amber border + tint).
Read "÷4 → 3" as "divided by 4 leaves 3". When a number is tested, a check/cross pops into the pill's right end.
Default slot: top band y ≈ 120, x = 300, 660, 1020 (centers 450, 810, 1170). In the variant the badges change to
`÷4 → 1`, `÷5 → 2`, `÷9 → 3` (÷5 badge = violet slot, keep amber for ÷9).

## Figure B: the number ladder (Solution 1, traps, Thumb)
A horizontal number line x 160–1760 at y ≈ 520, ticks and labels 52 px: 0, 100 … 1000 (scale 1.6 px per unit, 0 at x=160).
A shaded green band over 100–999 labelled `three digits` (48 px, above the band) and a red tick at 1000.
Dots for 23, 275, 527, 779, 1031 at x = 160 + 1.6·n (≈ 197, 600, 1003, 1406, 1810 → clamp 1031 to the right edge, it
sits just past the red 1000 tick; shift the whole axis left / shrink to 1.5 px if it clips at 1880). Labels under each dot
(52 px). Green arcs between consecutive dots labelled `+252` above the arc (48 px). Never show 779 as green before climb L4.

## Scenes

**intro** (frame 0: full question card already on screen: prompt across the top, 5 choice chips in a row below it,
Figure A badges small to the right or under the chips.)
- L1: chip A (275) pulses; three small ✓ pop on it in blue/violet/amber (it does pass all three), then a red "still wrong" tag
  above it. Don't mark D. Full question readable from frame 0.

**question** (question card stays)
- L1 name line: nothing new. L2 highlight "largest three-digit number" (Mark sweep). L3 highlight "remainder of 3 when divided by 4"
  (blue) then "remainder of 2 when divided by 7" (violet). L4 "remainder of 5 when divided by 9" (amber).
- L5 choice chips light one by one as each is read (A → E). No chip turns green.

**asked** (question card shrinks to the top; Figure A badges big in the middle)
- L1 the ÷4 badge expands into a little block picture: 11 dots = two rows of 4 (blue, = 8) plus 3 loose dots, label `11 = 8 + 3`.
  Show `3 more than a multiple of 4` under it. Numbers on screen: 3, 4, 11, 8, 3.
- L2 the three badges in a row + a goal card: `pass all 3 tests` and `LARGEST with three digits` ("LARGEST" marked). No 100/999 here (not said).

**try1** pause card `<Countdown seconds={5}>`, question + choices still visible.

**first** (Figure A at top; a vertical list on the left, x ≈ 300, rows 100 px apart from y ≈ 300, numbers 60 px)
- L1 the ÷9 badge glows amber; tag `start with the biggest divisor: 9`.
- L2 list appears: 5, 14, 23, 32 (amber), with `+9` arrows between them on the right side.
- L3 test column ÷7 to the right of each number: `5 → 5` ✗, `14 = 2 × 7 → 0` ✗ (red crosses, violet text).
- L4 `23 = 21 + 2 → 2` ✓ violet. L5 ÷4 column for 23 only: `23 = 20 + 3 → 3` ✓ blue. All three badge ✓ light up for 23.
  (32 stays untested, greyed.)
- L6 23 gets a green ring and label `smallest that fits`.

**step** (23 sits left; right panel KaTeX rows x ≈ 900–1860, ≥ 56 px)
- L1 a `?` arc from 23 to the right. L2 row: `+4,\ +8,\ +12,\dots` keep `÷4` remainder (blue). Numbers: 4.
- L3 three small rows: `\text{multiple of }4`, `7`, `9` stacked, all needed (blue, violet, amber).
- L4 row `4,\ 7,\ 9` with "no shared factor" tag; row `4 \times 7 \times 9`.
- L5 rows `4 \times 7 = 28`, `28 \times 9 = 252` (252 green).
- L6 tag `every gap = multiple of 252`.

**climb** (Figure B builds)
- L1 dot 23 → green arc `+252` → 275, then 527, then 779 (dots step dot to dot; no smooth readout that passes through other numbers).
  Each dot gets the three small ✓.
- L2 arc to 1031 lands past the red 1000 tick; 1031 turns red, tag `4 digits`.
- L3 side row: `777 = 7 \times 111`, `779 = 777 + 2` (violet). Numbers: 777, 7, 111, 779, 2.
- L4 answer reveal: 779 dot + chip D turn success green, `Answer` badge "779 (D)", chime at the END of the line.

**plus5** (KaTeX rows on the right, x ≈ 900–1860; left side: Figure A badges stacked vertically, x ≈ 160–600)
- L1 big `n + 5\ ?` (use the word "our number" in a label: `our number + 5`).
- L2 blue row: `3 \text{ more than a multiple of } 4 \;+5 \to 8 \text{ more}`, then `8 = 2 \times 4` ✓. Numbers: 3, 4, 5, 8.
- L3 violet row: `2 \text{ more} + 5 \to 7 \text{ more}` ✓. Numbers: 2, 5, 7.
- L4 row `our number + 5 = \text{multiple of } 28` (28 green; small `4 × 7` under it).
- L5 rows `our number \le 999`, `our number + 5 \le 1004`.
- L6 rows `28 \times 36 = 1008` (red ✗, too big), `28 \times 35 = 980` ✓.
- L7 row `980 - 5 = 975`; the ÷4 and ÷7 badges get ✓ for 975, ÷9 badge shows `?`.

**down** (left: a vertical column of remainder chips; right: rows)
- L1 card: `\text{number} \to \text{digit sum}`: same remainder ÷9 (amber). No example numbers beyond the next lines.
- L2 (why) chips `10`, `100`, `1000` in a row, each with a green `+1` tag, under the card `1 more than a multiple of 9`.
  (Don't write 9 / 99 / 999: not said.)
- L3 row `9 + 7 + 5 = 21`, `21 \to 3`, need 5 → `3 \ne 5`.
- L4 row `28 = 27 + 1` with 27 tagged `multiple of 9`; arrow `−28` and `remainder −1`, and a small `0 → 8` wrap note.
- L5 the remainder chips appear one per word, top to bottom: 3, 2, 1, 0, 8, 7, 6, 5 (amber; the 0 → 8 wrap gets a small
  curved arrow), with seven `−28` arrows between them and a counter `7 steps`. Only the remainders, NOT the numbers
  947, 919 … (they're not said). Last chip 5 gets ✓.
- L6 rows `7 \times 28 = 196`, `975 - 196 = 779` (779 green after the short pause, soft chime at line end).
- L7 tag `answer near the top → start from the top`.

**traps** (Figure B again, faint, with the choice chips across the top; one card per choice, red)
- L1 chip A 275 red, its dot on the ladder pulses; tag `fits, but 2nd in the list`. L2 chip B 527, tag `fits, 3rd in the list`.
- L3 chip E 1031: dot past 1000, tag `4 digits`.
- L4 chip C 755 card: `\text{one short of a multiple}` with small `3 = 4 - 1` (blue: true for the ÷4 rule).
- L5 rows `3 \times 252 = 756`, `756 - 1 = 755`, ÷4 badge ✓ for 755. Numbers: 3, 252, 756, 1, 755.
- L6 rows `749 = 7 \times 107`, `755 = 749 + 6` → ÷7 badge ✗ `6 ≠ 2`.
- L7 habit card: `check EVERY rule + the range` with the three badges and `three digits`.

**variant** (new card; badges change to `÷4 → 1`, `÷5 → 2`, `÷9 → 3`)
- L1 card "largest three-digit number". L2 badges pop in one per sentence.

**try2** pause card `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (vertical list left, rows right, like `first`)
- L1 list 3, 12, 21 (amber, `+9`), `12 = 10 + 2` ✓ ÷5.
- L2 `12 \to 0` ✗ ÷4; row `5 \times 9 = 45` (green jump).
- L3 `12 + 45 = 57`, `57 = 56 + 1` ✓; all three badges ✓ for 57.
- L4 row `4 \times 5 \times 9 = 180`; `6 \times 180 = 1080` ✗ too many.
- L5 `5 \times 180 = 900`, `57 + 900 = 957` (green, chime at line end). Numbers: 5, 180, 900, 57, 957.

**recap**
- L1 card `1. find the smallest that passes every test`. L2 card `2. step by the smallest common jump, up to the range`
  (with `4 \times 7 \times 9 = 252` as the small example).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy puzzling!" />`.

## Thumb (`ThumbFrame`, chip "AMC 8 Practice")
Hook (96 px, 2 lines max): **"275 fits. Still wrong!"** with 275 in red. Figure: the three test badges `÷4 → 3`, `÷7 → 2`,
`÷9 → 5`, big (≥ 72 px), each with a ✓, and a small "largest 3-digit?" tag. Never show 779, no ladder dots past 275, no choice row.

## meta.json text
- **title** (66 chars): `AMC 8 Practice: Remainders with Three Divisors — Which Is Largest?`
- **description** line 1: `AMC 8 practice problem on remainders: find the largest three-digit number that fits three remainder rules, solved by listing and stepping, then by working down from the top. (Level 5 of 5)`
  Lines 2–3: `275 passes every test, so why isn't it the answer? Vantee finds the smallest number that fits, the step that keeps every remainder, and a slick digit-sum shortcut from the top.`
  `Then try a variant on your own!` Then a blank line and the chapter lines from `tts.py`.
- **pinned_comment**: `What is the largest three-digit number that leaves a remainder of 3 when divided by 4, a remainder of 2 when divided by 7, and a remainder of 5 when divided by 9? Comment your answer before you watch the solution!`
- `"created": "2026-11-16"`, `"question_id": "amc_practice_amc8_number_theory_template:c1-584"`, `"posts": []`.
