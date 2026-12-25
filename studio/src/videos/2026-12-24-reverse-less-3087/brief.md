# Build brief: 2026-12-24-reverse-less-3087

Question `amc_practice_amc8_number_theory_template:c1-733` (level 5). Answer **54** (choice B, index 1). Variant (5175 more than its reverse) answer **32**.
Parent: `2026-11-29-reverse-sum-8778` (TWIN: there the number and its reverse are ADDED; here the reverse is SUBTRACTED). `narration.json` and `verify.py` are the contract.
Line numbers are 1-based within a scene (`at()` is 0-based). Copy the parent's helpers, change the data. Numbers ≥ 48 px, stage above y ≈ 860.

Prompt (verbatim): "How many four-digit numbers with ones digit not \(0\) are exactly \(3087\) more than the number formed by reversing their digits?"
Choices: A 48, B 54, C 60, D 63, E 70.

## Big changes from the parent
- `Board`: the "+" becomes "−", the result row is `3 0 8 7`, headed by columns "thousands · hundreds · tens · ones". Tiles as in the parent: outer pair green, inner pair violet,
  second row = the top row mirrored. No carries: small "borrow" tags instead ("−1" above the column lent from, "+10" at the borrowing column).
- `PairList`: pairs have a fixed GAP, not a fixed total. Write them as "4 · 1" (first · last) and "1 · 0" (second · third), bigger digit first; order matters.
- On screen say "first, second, third, last digit"; no letters a, b, c, d. No figure, nothing to scale.

## Not on screen too early
- Before the pause: no gaps, no 999 or 90, no pair lists, no borrow tags.
- 54 or ✓ on B: not before sol1-count L5 (L4 shows `6 × 9 =` with an empty slot). "6 pairs" at L2, "9 pairs" at L3.
- Variant's 32 not before variant-answer L6 (L5 shows `4 × 8 =`); its gaps 5 and 2 not before variant-answer L1 / L2.

## Scenes
- **intro** (1): parent Intro board with "−" and result 3087; tiles "?".
- **question** (4): parent Question; card + five choices from L1. L3 mark "3087 more". L4 chips pulse.
- **asked** (2): L1 parent strip `1234 → 4321`. L2 `number − reverse = 3087`.
- **try1**: parent Pause.
- **sol1-outer** (5): parent Outer. L1 board builds. L2 brackets. L3 thousands column lit, "first digit > last digit". L4 ones column lit, "+10" tag there, "−1" tag on the tens column.
  L5 `10 + last − first = 7`, then boxed `first = last + 3`.
- **sol1-inner** (6): parent Inner. L1 tens column lit, `third − second − 1`. L2 case card "second = third + 1": `10 − 1 − 1 = 8` ✓.
  L3 red test row: `9 − 0 − 1 = 8`, ghost digits third 9, second 0. L4 hundreds column `0 − 9 + 10 = 1`, needs 0, red ✗ (don't strike true sums, only the case).
  L5 boxed `second = third + 1`. L6 hundreds `1 − 1 = 0` ✓, thousands 3 ✓; result row 3 0 8 7 all ticked.
- **sol1-count** (5): parent Count. Left list 4·1, 5·2, 6·3, 7·4, 8·5, 9·6. Right list 1·0, 2·1, … 9·8. L4 `6 × 9 =`. L5 `= 54`, B chip ✓, chime at line END.
- **sol2** (8): parent Sol2. L1 green first tile "× 1000" / "× 1". L2 `1000 − 1 = 999` per outer step. L3 `100 − 10 = 90` per inner step.
  L4 `3 × 999 = 2997`, `2997 + 90 = 3087` ✓. L5 `2 × 999 + 9 × 90 = 2808`, "too small". L6 `4 × 999 − 9 × 90 = 3186`, "too big".
  L7 boxed "outer gap 3 · inner gap 1", `6 × 9 = 54` ✓. L8 when-to-use pill.
- **traps** (7), one card per wrong choice:
  - L1–L2 D 63: red extra outer chip "3 · 0", `7 × 9 = 63`; last tile "≠ 0", strike the card's chip.
  - L3–L4 A 48: inner chip "1 · 0" faded, `6 × 8 = 48`; L4 `4101 − 1014 = 3087` ✓.
  - L5–L6 C 60: `6 × 10 = 60`, "10 options"; L6 inner pair "10 · 9" in red, 10 is not a digit.
  - L7 E 70: "3 · 0" and "10 · 9" both red, `7 × 10 = 70`.
- **variant** (2): board with result `5 1 7 5`, "ones digit ≠ 0", "How many?". No choices.
- **try2**: parent Pause2.
- **variant-answer** (6): L1 `5 × 999 = 4995`. L2 `5175 − 4995 = 180 = 2 × 90`. L3 list 6·1, 7·2, 8·3, 9·4, "4 pairs". L4 list 2·0, 3·1, … 9·7, "8 pairs".
  L5 `4 × 8 =`. L6 `= 32` badge, chime at line END.
- **recap** (3): parent Recap; L2 card "Subtract: each pair has a fixed gap → count the pairs → multiply". L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy reversing!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Minus Its Mirror?"** (last word red). Parent's thumb board with "−" and result 3087, blank "?" tiles, swap arrow. No digits in the tiles, no gaps, no 54.

Built: `Composition.tsx` adapted from the parent. Differences: the board is wider (column headings), the intro pill says "Which?", trap cards are D, A, C, E in spoken order.
Reviewed: solution-1 tiles are named "1st / 2nd / 3rd / last" (the parent's dots looked like the values 1 to 4); before the pause they are blank; the pause board sits under the choices.
