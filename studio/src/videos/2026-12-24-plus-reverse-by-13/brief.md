# Build brief: 2026-12-24-plus-reverse-by-13 (NEAR)

Question `amc_practice_amc8_number_theory_template:c1-724` (difficulty 4). Answer **6** = choice C, index 2 (49, 58, 67, 76, 85, 94). Variant **12** (multiple of 7: 16 25 34 43 52 61 70, 59 68 77 86 95).
Prompt (verbatim): "For how many two-digit numbers is the number plus the number formed by reversing its digits a multiple of \(13\)?"
Choices A–E: 4, 5, 6, 7, 8. Nearest video: 2026-12-21-plus-reverse-99 (same topic, other key steps); nothing of its scenes is reused.

## Global rules
- Badge "AMC 8-style · Level 4". `caption_digits` on; `captions` map in narration.json. Line numbers below are 1-based per scene.
- Pause scenes: prompt card + choice chips visible, `<Countdown seconds={5}>`. Variant card has no choices.
- Trap cards red #ef4343, correct count green #21c45d; the chip of the choice being told glows. Numbers ≥ 48 px.
- Bank has no figure; nothing on screen is drawn to scale before the pause. No leftovers from another video: every scene is new (NEAR).

## Not on screen early
11 or "digit total" before the pause; any of the six numbers before sol1-list L2, the count 6 before L4; 12 (and the two rows) before their variant-answer lines.

## Scenes
- intro: birthday cake with "? ?" candles; the pair flips, "+", badge "÷ 13".
- question: L2 "? ?" + flipped copy; L3 prompt card; L4 chips A–E.
- asked: L1 `45 + 54 = 99`; L2 `7 × 13 = 91`, `8 × 13 = 104`, 99 between them on a line, cross.
- sol1-eleven: tens tile green, ones tile violet. L1 `10 + 1 = 11` green; L2 `1 + 10 = 11` violet; L3 `sum = 11 × digit total`; L4 `4 + 5 = 9`, `11 × 9 = 99`.
- sol1-thirteen: L1 `11 × digit total` with "÷ 13"; L2 the 11 greyed, arrow to "digit total"; L3 line 1–18, 26 far off it; L4 13 glows.
- sol1-list: L1 row 3 + 10 crossed; L2 pairs drop in as spoken 49, 58, 67, 76, 85, 94; L3 "9 is the last digit"; L4 counter 6, chip C check.
- sol2: L1 badges 11 and 13; L2 `11 × 13 = 143`; L3 `99 + 99 = 198` as the ceiling; L4 column addition, result 1 4 3, ones column circled; L5 `11 × 3 = 33` crossed; L6 ones digits 4 5 6 7 8 9 over tens digits 9 8 7 6 5 4; L7 "when to pick it" card.
- traps: A 4 (58 67 76 85, both ends greyed). B 5 (`9 − 4 = 5`, fingers 4…9 count 6). D 7 (13 26 39 52 65 78 91; L4 `26 + 62 = 88`, cross). E 8 (29 38 47 56 65 74 83 92, digit total 11).
- variant: "? ?" + flip, badge "÷ 7".
- variant-answer: L1 "digit total ÷ 7"; L2 line 1–18 with 7 and 14 lit; L3 row 16 25 34 43 52 61 70; L4 `70 + 7 = 77`; L5 row 59 68 77 86 95, `7 + 5 =` empty; L6 12.
- recap: `sum = 11 × digit total`; L3 `<SignOff text="Try your house number!" />`.

## Thumb
Chip "AMC 8 Practice". Hook "Mirror Math". Figure: a "? ?" tile pair (green, violet), a curved flip arrow to the swapped pair, "+", total box "?". No 11, no digits.

## As built
Scenes follow the plan; differences: intro has a cake with "? ?" number candles; sol1-eleven shows ×10 / ×1 weights under/over the tiles (tens green, ones violet);
sol1-thirteen has a number line 1–18 (13 ringed, 26 off the end); sol2 L4 (0-based) shows `11 × 3 = 33` + "not 143"; sol2 L6 card says "only one sum can fit";
traps put a red chip on the choice being told; variant-answer says "7 is prime, doesn't divide 11, so 7 divides the digit total" in words, the 1–18 line with 7 and 14 ringed, and `7 + 5 =` into the answer box (12).
After review: sol1-eleven adds `sum = 11 × tens + 11 × ones` before `11 × digit total`; sol1-list label is "tens digit 9: the last"; each trap card stays until the next choice's
number is said; try2 shows "Reversing 20 gives 02, which is just 2." and variant-answer "70 reversed is 07, just 7"; thumb arrow runs green tile → violet tile.
