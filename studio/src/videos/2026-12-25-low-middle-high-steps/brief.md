# Builder brief: 2026-12-25-low-middle-high-steps

Question `amc_practice_amc10_counting_template:c5-046` (AMC 10, level 4)
Prompt: How many sequences of length \(6\) made of the numbers \(1\), \(2\) and \(3\) have neighboring terms that differ by at most \(1\), and contain both a \(1\) and a \(3\)?
Choices: A 64, B 111, C 112, D 175, E 239. Answer **C = 112**. Variant (numbers 1–4, length 5, both a 1 and a 4) = **12**.
Core trick: count all smooth sequences with a running tally (239), then inclusion-exclusion: 239 − 64 − 64 + 1 = 112.

Hook pattern: "trap-first" (as assigned), on 111. App-first: no mp4 (`"mp4": "pending"`). `verify.py` asserts every number and every example path below.
Nearest relatives, not duplicates: `2026-12-21-seven-digit-code` (equal neighbors banned, all four digits used), `2026-11-15-no-neighbor-digits` (orders of 1–5).

## Global rules
- 112 may stand as one of five equal choices from `question` L2. Never highlight chip C or show `111 + 1 = 112` before `sol1-answer` L2.
- The flat path 2,2,2,2,2,2 must NOT be drawn, not even as an example or ghost, before `sol1-remove` L5. Never say or show "off by one" before then.
- 239 first appears as a result in `sol1-tally` L7; 64 in `sol1-remove` L2; 175 and 111 as results in `sol1-answer` L0 / L1; 56 in `sol2-total` L3.
- Never show 12 as the variant's answer, or 210, before `variant-answer` L4. No list of the twelve before the end of L4.
- Colours: low / level 1 = purple `#7b61ff`, level 2 = grey `#8a94a6`, high / level 3 = blue `#2f80ed`. Red `#ef4343` = traps and removed paths only. Green `#0cc281` = good paths, winning moment, answer.
- Level 1 is at the BOTTOM, level 3 at the TOP, in every path picture AND in the tally table, so "up", "down" and "upside down" match the screen.
- Maths ≥ 48 px, stage above y = 860. "Spot" = position 1–6 left to right; "level" = the value. Label both: "spot 1 … spot 6" under the columns, "1, 2, 3" at the left.
- `cue(scene, line, offset)` for timing; chimes at the END of the answer lines.

## Shared drawings
- `Path`: 6 columns, x = 420 + 200·(spot − 1) (420 … 1420), levels y = 700 (1), 520 (2), 340 (3); faint horizontal level lines; dots radius 22, straight segments 8 px,
  the value printed above each dot at 48 px. Paths step dot to dot; never tween a path through in-between levels. Small version: scale 0.35.
- `Tally`: columns = "how many numbers" 1–6, rows level 3 (top), 2, 1 (bottom). Column x = 420 + 200·(n − 1), row y = 340, 480, 620. Digits 56 px. Column head at y = 230. A total row at y = 760.
- Example good paths: P1 = 2,1,2,2,3,3; P2 = 3,3,2,1,1,2 (3 before 1); P3 = 1,2,3,2,1,1.

## Scenes (L0 = first line)
**intro** (chapter "The question"). Frame 0: `Path` with P1 already drawn. L0: big "111?" card at the right-top, red strike on "It's wrong". L1: P1 fades to P2, then P3, one at a time.

**question**. Full question card from the scene's first frame, small P1 below it. L0 marks "length 6" and "1, 2 and 3"; L1 marks "differ by at most 1", then "both a 1 and a 3".
L2: chips A 64, B 111, C 112; L3: D 175, E 239. One row, y about 760.

**asked**. L0 name line, P1 stays. L1: the sequence 2, 1, 2, 2, 3, 3 as tiles turns into P1; labels "1 low", "2 middle", "3 high" at the left. L2: three step icons "same", "up 1", "down 1" with checks;
a 1 → 3 jump in red with a cross. L3: on P1 the dot on level 1 and the first dot on level 3 get rings, "touches 1 ✓", "touches 3 ✓"; then P2, same rings, tag "either order".

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`, question and choices visible.

**sol1-tally** (chapter "Solution 1: Count All, Then Remove").
L0: plan strip at the top: "all gentle paths − miss 1 − miss 3" (no "+ overlap" yet). L1: empty `Tally`, column 1 fills 1, 1, 1; three single dots as mini paths.
L2: column 2, row 1: arrows from level 1 and level 2 of column 1; `1 + 1 = 2`; mini paths "1,1" and "2,1". L3: arrows from all three into row 2; `1 + 1 + 1 = 3`; mini paths "1,2", "2,2", "3,2" (the short pair 2,2 is fine; it isn't the flat path).
L4: row 3 of column 2 fills 2 by a mirror flip about the middle row; tag "top = bottom". L5: column 3: arrows; `2 + 3 = 5` (rows 1 and 3), `2 + 3 + 2 = 7` (row 2).
L6: column 4: 12, 17, 12 with `5 + 7`, `5 + 7 + 5`; column 5: 29, 41, 29 with `12 + 17`, `12 + 17 + 12`. L7: column 6: 70, 99, 70 with `29 + 41`, `29 + 41 + 29`; then `70 + 99 + 70 = 239`.

**sol1-remove**. Left half: `Path` stage at 0.55 scale. Right: two groups "misses 1" and "misses 3".
L0: level 1 line greys out with a cross; path 2,3,3,2,2,3 drawn. L1: six slots, each "2 or 3". L2: `2^6 = 64`, group card "misses 1: 64".
L3: the picture flips top to bottom: level 3 crossed, path 1,1,2,1,2,2, slots "1 or 2", card "misses 3: 64". L4: two overlapping circles (64 and 64), "?" in the overlap.
L5: the flat path 2,2,2,2,2,2 draws itself, levels 1 and 3 both untouched; it lands in the overlap. L6: the flat path's removal counter "− 1, − 1", then "+ 1"; the plan strip becomes "all − miss 1 − miss 3 + both".

**sol1-answer**. Rows: L0 `239 - 64 = 175`; L1 `175 - 64 = 111` with a red "trap" tag; L2 `111 + 1 = 112`, chip C green, chime at the line END (the one strong beat).

**sol2-moment** (chapter "Solution 2: Catch the Winning Moment"). `Path` stage with 1,2,2,3,2,3.
L0: path draws; "touched 1?" and "touched 3?" lights. L1: the "touched 1" light is on; the path lands on spot 4. L2: both lights on, green star "winning moment". L3: ring on spot 3 (value 2); a red crossed jump 1 → 3.
L4: spots 1 and 2 get "1 or 2" slots; tag "not all 2s". The path shrinks to the top; a table with rows win spot 3, 4, 5, 6 and columns "ways before", "ways to finish", "product".
L5: `2 - 1 = 1` (1 free spot). L6: `2\times2 - 1 = 3` (2 free spots). L7: `8 - 1 = 7` (3 free), `16 - 1 = 15` (4 free).
Small pictures beside each row: k − 2 free slots, a fixed 2, the star.

**sol2-total**. L0: the part after the star glows, "any gentle steps". L1: a short path 3, 2, 2, 1 with its arrow reversed to 1, 2, 2, 3; the tally's level 3 row 1, 2, 5, 12 shown again, headed "1, 2, 3, 4 numbers".
L2: the finish column fills: spot 3 → 12 ("spots 3, 4, 5, 6: 4 numbers"), spot 4 → 5, spot 5 → 2, spot 6 → 1. The win spot itself counts as the first of those numbers: bracket it in.
L3: products `1\times12 = 12`, `3\times5 = 15`, `7\times2 = 14`, `15\times1 = 15`; `12 + 15 + 14 + 15 = 56`. L4: the star path flips to 3,2,2,1,2,1, "3 first, then 1"; `56 + 56 = 112`, check. L5: pill "no overlap to fix".

**traps** (chapter "Common traps"). One card at a time, red border, choice chip top left; old cards shrink to a strip.
- B (L0): `239 - 64 - 64 = 111`, the flat path beside it with "removed twice".
- D (L1): `239 - 64 = 175`; path 1,1,2,1,2,2 still inside, "never touches 3".
- E (L2): `70 + 99 + 70 = 239`, tag "all gentle paths".
- A (L3): `2^6 = 64`, path 2,3,3,2,2,3, "never touches 1".

**variant** (chapter "Your turn: a variant"). Four-level stage, 5 spots, levels 1 (bottom) to 4 (top). L0: levels and empty spots. L1: full text card "Neighbors differ by at most 1. Both a 1 and a 4. How many?"
No example that touches both 1 and 4; if one is wanted use 2,2,3,4,3.
**try2** pause, `hold: 5`, `<Countdown seconds={5}>`, the variant's text visible.

**variant-answer**. L0: four-row tally fills column by column: (1,1,1,1), (2,3,3,2), (5,8,8,5), (13,21,21,13), (34,55,55,34); side note `13 + 21 = 34`, `13 + 21 + 21 = 55`. L1: `34 + 55 + 55 + 34 = 178`.
L2: level 1 crossed, levels 2–4 bracketed "3 levels, 5 numbers"; the old tally's column 5: `29 + 41 + 29 = 99`; then level 4 crossed, 99.
L3: levels 1 and 4 crossed, slots "2 or 3", `2^5 = 32`. L4: `178 + 32 = 210`, `210 - 99 - 99 = 12`, green, chime at the line END.
During the hold, a small check list: 11234, 12234, 12334, 12344, 12343, 21234 and, upside down (each number → 5 minus it), 44321, 43321, 43221, 43211, 43212, 34321.

**recap** (chapter "Recap"). L0: two overlapping circles, "all − miss − miss". L1: "+ both"; overlap "1 path" (question) beside "32 paths" (variant). L2: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Title and Thumb
Pairs considered (title hook / thumb hook):
1. "Must Hit 1 AND 3 in Small Steps" / "Think it's 111?" (chosen)
2. "Six Numbers, Small Steps: How Many?" / "Touch Both Ends"
3. "1, 2, 3 With No Big Jumps: How Many Rows?" / "Think it's 111?"
4. "One Path Got Removed Twice" / "Which One?"
5. "Low, Middle, High: Count the Paths" / "Touch Top AND Bottom"
1 beats 3 because it states the condition that makes the problem hard, and "Counting Sequences" still fits after it. Pair 4 gives the trap away.

`Thumb` (`ThumbFrame`): chip "AMC 10 Practice". Hook 96 px "Think it's 111?", "111?" in red. Figure: big three-level `Path` with P1 (2,1,2,2,3,3), level numbers 1, 2, 3 at the left, green rings on one level-1 dot and one level-3 dot.
No 112, no choices, no flat path.
