# Build brief: 2026-12-24-different-sides-longest-8

AMC 8-style explainer, `amc_practice_amc8_geometry_template:c1-563` (difficulty 4). Answer **9** (choice C, index 2). Variant answer **25**.
Nearest video: `2026-12-14-longest-eleven-even` (NEAR: format only; build new scenes). Line numbers are 1-based within a scene.

Prompt (verbatim): "A triangle has three different whole-number side lengths, and its longest side is \(8\). How many such triangles are there?"
Choices (in order): A 6, B 8, C 9, D 12, E 16

## Scenes
- intro / question / asked: triangle with base (520,700)-(1400,700) labelled 8, apex (900,330), the other two sides "?" (short side violet, middle side green). Drawn off-scale (sides about 4.8 and 5.7 in units of the base = 8). Card + 5 chips by question L2-L4. asked L1: "less than 8", "different"; L2: "short + middle > 8".
- sol1-rule: L1 the apex sinks until both sides lie flat on the base (1 + 7 is NOT named). L2 "sum at least 9". L3 name tags.
- sol1-list: grid, rows = middle side 7, 6, 5, 4 (green), columns = short side 1 to 7 (violet). L1 cell 2 in row 7 with "2 + 7 = 9"; L2 cells 2-6, row count 5; L3 cells 3-5, count 3; L4 cell 4, count 1; L5 ghost cell 5 in row 4, red, "stop".
- sol1-answer: L1 "5 + 3 + 1"; L2 "9"; L3 tick on chip C.
- sol2: numbers 1 to 7 as dots. L2 "7 x 6 = 42", then "21 pairs". L3 pair (2, 7) flips to (6, 1) with "8 - 2", "8 - 7". L4 "16 - old sum". L5 two equal piles "above 8", "below 8", no size shown. L6 the three pairs 1-7, 2-6, 3-5. L7 "21 - 3 = 18", then half = 9.
- traps: L1-2 chip D (12): 5-5-8, 6-6-8, 7-7-8 in red.
  - L3 chip E (16): extra grid row for middle side 8, cells 1-7, "9 + 7".
  - L4 chip B (8): row 5 greyed, "5 + 3".
  - L5-6 chip A (6): cells (2,7), (3,6), (4,5) fall off.
- variant: same triangle, base 12. variant-answer: same grid, rows 11 to 7, counts 9, 7, 5, 3, 1 as spoken; L5 row 6: ghost cell 7, red, "stop"; L7 "25".
- try1 / try2: pause card, question (or variant) still visible, `<Countdown seconds={5}>`.
- recap: one card per line; last line = `<SignOff text="Pick your own longest side and count again. Keep exploring!" />`.

## Not on screen too early
- 9 as the count, "5 + 3 + 1" or a tick on C before sol1-answer. (9 is also the minimum sum from sol1-rule L2: keep it in a "sum" tag, neutral grey.)
- No named pair of short sides before sol1-list L1. Variant: 25 not before variant-answer L7.
- Shown = said: a number appears on the line that speaks it. Numbers at least 48 px, KaTeX at least 56 px. Traps red `#ef4343`, answers green `#21c45d`.

## Thumb
Hook **"Which Ones Close?"** ("Close?" in red); the triangle with base 8 and two "?" sides, slightly open at the top. Chip "AMC 8 Practice". No answer, no choices.
