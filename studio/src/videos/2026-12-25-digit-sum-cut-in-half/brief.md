# Builder brief: 2026-12-25-digit-sum-cut-in-half

Question id: `amc_practice_amc10_number_theory_template:c1-699` (AMC 10, level 4, no bank figure).
Prompt: For how many four-digit numbers \(n\) is the sum of the digits of \(n\) twice the sum of the digits of \(n+1\)?
Choices: A 2 / B 26 / C 28 / **D 30** (correct_index 3) / E 32. Answer **30** = 28 (one 9 at the end) + 2 (8899, 9799). Variant (three times) → **6**: 1029, 1119, 1209, 2019, 2109, 3009.
Core trick: k trailing nines drop the digit sum by 9k - 1; a drop to half fixes S(n) = 2(9k - 1), then count the front digits.
Contract: `narration.json` (`caption_digits: true` + `captions` map: if TTS forces a reword, change its `captions` key too) and `verify.py` (asserts the numbers below).
Hook pattern: **which is bigger / guess first** (299 or 300), as assigned. Sign-off "Now go try the variant again without me!".
Duplicate check: not a duplicate. Nearest: `2026-12-24-digit-sum-25-to-17` and `2026-11-16-digit-sum-drop-8` use the same carry fact, but there the drop (8) is given. Here the drop is unknown,
the sum itself has to be found from "half", and there are two cases. Reuse their odometer widget (digit boxes, "+1", sum pills), not their numbers.

## Packaging
Title: "Add 1, Halve the Digit Sum: How Many? | AMC 10 Number Theory" (60). **Thumb hook: "Where Did It Go?"** ("Go?" in red `#ef4343`).
Pairs considered: (1) chosen; (2) "299 or 300: Which Digit Sum Is Bigger? | AMC 10 Digit Sum" / "Guess First!" (runner-up); (3) "Can Adding 1 Cut a Digit Sum in Half? | AMC 10 Digits" / "Plus One, Minus What?";
(4) "28 or 30? Count the Digit Sums That Halve | AMC 10 Digits" / "Two More Hiding?" (gives the answer away); (5) "Four Digits, Plus One, Half the Sum | AMC 10 Number Theory" / "Lost Digits?".
(1) beat (2): it states the actual puzzle, where (2) asks only the warm-up.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): four blank tiles with a long full orange bar beneath, a "+1" arrow, four blank tiles with a bar exactly half as long and a dashed ghost of the missing half.
No digits in the tiles, no 9s, no 16 / 8 / 34 / 17, no choice row, no 30.

Lines are 0-based within a scene (L0 = first). Coordinates are px on 1920×1080, y down.

## Global rules
- Never show 30 as a count or a ✓ on D before `sol1-two` L3 (chime at the END of that line). The neutral choice row on the question card is fine.
- Never show 28 as a count before `sol1-one` L5, or 2 as a count before `sol1-two` L2. No running total through the rows 7, 6, 5…: the sum appears whole.
- In the variant, never show 6 as a result before `variant-sol` L6 (chime at the end). The row counts 3, 2, 1 at L3 are fine; don't list the six numbers as a numbered list.
- Nothing before `sol1-drop` L1 highlights a trailing 9.
- Colours: digits = purple `#7b61ff`; trailing nines = amber `#f59e0b`; sum that is left = green `#0cc281`; sum that is lost = red hatch `#ef4343`; correct = `#21c45d`; crossed out = `#ef4343`.
- Maths ≥ 48 px, one idea per row, stage above y = 860, rows end before x = 1880. Every spoken number is on screen on its line.

## Recurring widgets
- **Odometer**: two rows of four digit tiles, 150×170 px, centre x = 400 + 180i (i = 0..3, so 400…940); row n at y = 300, row n + 1 at y = 620, "+1" arrow between them at x = 1080. Sum pill of each row at x = 1300. Three-digit numbers use i = 1..3.
- **Sum bar**: one bar, left edge x = 360, y = 520, height 110, scale 20 px per unit: green "left" part first, red hatched "lost" part after it. Widths to scale: 8 + 8 = 160 + 160, 17 + 17 = 340 + 340, 26 + 26 = 520 + 520, 1 + 35 = 20 + 700.
  A dashed vertical line at 36 (x = 1080) labelled "four digits: at most 9 + 9 + 9 + 9 = 36", drawn only at `sol1-half` L3 and `variant-sol` L5.
- **Case board** (right side, x = 1240…1880 when the bar isn't there): "one 9 → sum 16", "two 9s → sum 34", then their counts when found.

## Scenes
**intro**: frame 0, big tiles `299` (left, centre x 560) and `300` (right, centre x 1360), "digit sum?" pill with "?" under each, "or" between them. No sums yet.

**question**: the full question card (prompt verbatim) and the choice row are up from the scene start. L0 name line. L1: Mark sweeps "sum of the digits of n", then "twice", then "sum of the digits of n + 1". L2: the choices pulse in order.

**asked**:
- L0: the intro tiles come back; `2 + 9 + 9 = 20` under 299, `3 + 0 + 0 = 3` under 300 (pays off the intro).
- L1: two generic bars, "digit sum of n" and, exactly half as long, "digit sum of n + 1", with "÷ 2". No numbers on them.

**try1**: PauseCard, question and choices visible, `Countdown seconds={5}`.

**sol1-drop** (odometer left, drop table right at x = 1480…1880 from L3):
- L0: `2346 → 2347`, sums `15 → 16`, chip "+1". L1: the last tile becomes an amber 9, "n = _ _ _ 9".
- L2: `2349 → 2350`: the 9 rolls to 0, the 4 grows to 5. L3: `−9 + 1 = −8`, sums `18 → 10`. Table row "one 9: −8".
- L4: `2399 → 2400`: `−18 + 1 = −17`, sums `23 → 6`. Row "two 9s: −17". L5: `2999 → 3000`: `−27 + 1 = −26`, sums `29 → 3`. Row "three 9s: −26".
- These are examples of the drop only; put a small "not half" ✗ next to none of them (the voice doesn't say it).

**sol1-half** (sum bar; the key idea, strongest teaching beat at L0):
- L0: the bar splits in the middle: green "left" and red "lost", equal, "lost = left".
- L1: `lost 8 = left 8`, `8 + 8 = 16`. L2: `17 + 17 = 34`. L3: `26 + 26 = 52`, bar runs past the 36 line, ✗.
- L4: `9999 → 10000`, `36 → 1`, bar 1 left + 35 lost, ✗. After L4 the board keeps two rows: "one 9 → 16", "two 9s → 34".

**sol1-one**:
- L0: tiles `a b c 9` (9 amber and locked), `16 − 9 = 7`, brace "a + b + c = 7". L1: "c = 9" struck, "7 < 9".
- L2: a = 1, `b + c = 6`; a = 0 struck. L3: row of chips `1069 1159 1249 1339 1429 1519 1609`, label "7".
- L4: a = 2, `b + c = 5`, chips `2059 2149 2239 2329 2419 2509`, label "6". L5: staircase bars for a = 1…7 of heights 7, 6, 5, 4, 3, 2, 1 (one unit = one number), then `7 + 6 + 5 + 4 + 3 + 2 + 1 = 28`. Board: "one 9 → 28".

**sol1-two**:
- L0: tiles `a b 9 9`, `34 − 18 = 16`, "a + b = 16". L1: `8 8 9 9`, `9 7 9 9`, `7 9 9 9`, all neutral. L2: in 7999 the second digit turns amber too, "three 9s", struck; board "two 9s → 2".
- L3: `28 + 2 = 30`, Answer badge "D) 30", chime at the end.

**sol2-back**:
- L0: odometer with the "+1" arrow reversed, row n + 1 in focus. L1: `_ _ _ 9 → _ _ _ 0` and `_ _ 9 9 → _ _ 0 0`, 9s and 0s paired by colour.
- L2: `n + 1 = a b c 0`, "left = 8", "a + b + c = 8" (new digits; label them "digits of n + 1"). L3: a ≥ 1 and c ≥ 1 rings, "c = 0 would make two zeros".

**sol2-dots** (three trays labelled a, b, c on top; dot row below):
- L0: eight green dots, trays empty, a pill "8 < 9". L1: one dot flies into tray a and one into tray c and stay there; `8 − 1 − 1 = 6`.
- L2: a row of eight slots, 130 px apart, centre x = 505 + 130i (i = 0..7), y = 600: `● ● | ● ● ● | ●`. Groups 2, 3, 1 drop into the trays: with the two fixed dots a = 3, b = 3, c = 2, so `3320`.
- L3: the two dividers hop to other slots (once side by side: an empty group is fine, it adds 0 dots to that tray); `8 × 7 ÷ 2`, first divider "8 spots", second "7 spots", then swap the two: same picture, "÷ 2". L4: `= 28`.
- L5: `a b 0 0`, "a + b = 17", `9800` and `8900`. L6: `a 0 0 0` and `10000`, both ✗. L7: `28 + 2 = 30` ✓, small struck `7 9` with "fake". L8: two cards "List: short cases" and "Dots and dividers: long lists".

**traps** (choice row on top, the spoken one lit; order C, A, B, E):
- L0 C: "one 9: 28" ticked, "two 9s" empty. L1: `8899 → 8900`, `34 → 17` ✓. L2 A: only `8899, 9799`, count 2. L3 B: `28 − 2 = 26`, the minus in red, corrected to `28 + 2`.
- L4 E: `30 + 2 = 32` with big struck tiles `7999` and `9999` (the voice says "these two fakes", so they must be up from the start of the line). L5: `7999 → 8000`: `34 → 8` ✗, `9999 → 10000`: `36 → 1` ✗.

**variant**: card "For how many four-digit numbers n is the sum of the digits of n **three times** the sum of the digits of n + 1?" No choices.
**try2**: PauseCard with the variant card, `Countdown seconds={5}`.
**variant-sol** (sum bar in thirds):
- L0: bar in three equal parts, one green, two red: "lost = 2 × left". L1: `8 = 2 × 4`, `8 + 4 = 12`. L2: `12 − 9 = 3`, tiles `a b c 9`, "a + b + c = 3".
- L3: rows a = 1: `1029 1119 1209` → 3; a = 2: `2019 2109` → 2; a = 3: `3009` → 1. L4: `17 = 2 × ?` ✗, "odd".
- L5: `26 = 2 × 13`, `26 + 13 = 39 > 36` ✗; `9999 → 10000`, `36 → 1` ✗. L6: `3 + 2 + 1 = 6`, Answer badge "6", chime at the end.

**recap**: L0 odometer, one amber 9 → 0, `−9 + 1`. L1 three steps: "1. nines at the end  2. digit sum  3. digits in front". L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 2 = only the two-nines case. B 26 = 28 − 2. C 28 = forgot two nines (bank note). E 32 = 30 plus 7999 and 9999, whose sums don't halve.
