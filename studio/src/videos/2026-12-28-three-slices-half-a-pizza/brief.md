# Build brief: 2026-12-28-three-slices-half-a-pizza

Question `amc_practice_amc10_number_theory_template:c4-032` (AMC 10, level 4). Answer **C = 10** (index 2). Variant (sum 2/3) answer **8**.
Parent: `2026-12-21-four-slices-one-pizza` (four unit fractions, sum 1, answer 14). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac` always, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many triples \((a,b,c)\) of positive integers with \(a\le b\le c\) satisfy \(\dfrac1a+\dfrac1b+\dfrac1c=\dfrac12\)?"
Choices: A \(8\), B \(9\), C \(10\), D \(12\), E \(15\).

## What differs from the parent
- This question is the parent's a = 2 case on its own. Every letter moves up one: parent b, c, d = our **a, b, c**. There is no d and no quadruple anywhere.
- One level of cases (a = 3, 4, 5, 6), not a tree of a and b. The parent's a = 3 and a = 4 rounds are gone.
- The pizza: only HALF of it is shared. The other half is a pale grey "not ours" half in every scene, never a slice.
- All five choices, all trap stories and the variant are new (parent variant was 3/4).
- Leftovers to look for in copied code: 14, 13, 16, `= 1` as the sum, (2, 3, 7, 42)-style chips, "quadruple", "four friends".

## Not on screen too early
- 10 as a total, or C lit: not before total L0, on the word "ten". (10 inside a triple or as `b = 10` is fine.)
- No running total in solution 1: 5 + 3 passes through 8 and 9, both choices. Show only the case counts 5, 3, 1, 1.
- (6, 6, 6) not before a456 L6; (5, 5, 10) not before a456 L5. Neither in the intro, example or Thumb.
- Variant: 8 as a total not before variant-answer L5. Show only the case counts 5, 2, 1.

## Figure
Pizza centre (470, 430), r = 230. The shared half is the UPPER half (180 degrees, from the left end (240, 430) over the top to the right end (700, 430)); the
lower half is grey. Slices are laid clockwise from the left end, always TRUE size: slice 1/n = 360/n degrees.
1/3 = 120, 1/4 = 90, 1/5 = 72, 1/6 = 60, 1/7 = 51.43, 1/8 = 45, 1/42 = 8.57. Checks: 120 + 51.43 + 8.57 = 180; 90 + 45 + 45 = 180.
Label the 1/42 sliver outside the pizza with a short leader. Never draw an approximate slice. Leftover = dashed grey wedge with its fraction.
Right side (x 800-1860): the case board, one row per a, `a = 3 : 5`, `a = 4 : 3`, `a = 5 : 1`, `a = 6 : 1`, filled when a case ends.
During a case its test table replaces the board. Found triples go as green chips in a strip on top (up to 10 chips: two rows of 5, >= 40 px).

## Scenes
- **intro**: L0 frame 0 = half pizza cut into true slices 1/3, 1/7, 1/42, all labelled `1/?`, three friends. L1 "How many ways?".
- **question**: full card by ~8 s. L0 marks `a \le b \le c`. L1 marks the equation, tag "repeats allowed". L2 choices as read.
- **name**: card stays. **asked**: L0 tag "unit fraction = 1 on top", tag "each set once, smallest number first". L1 half pizza 1/4, 1/8, 1/8, row `1/4 + 1/8 + 1/8 = 1/2`, chip (4, 8, 8).
- **bound-a**: L0 `a \le b \le c` gives `1/a \ge 1/b \ge 1/c`, "1/a = biggest slice". L1 half pizza with three unlabelled slices of 54 degrees each and a red gap of
  18 degrees, "each under a third of the half: too small". Don't draw three equal 60 degree slices (that is 6, 6, 6). L2 `1/3 x 1/2 = 1/6`, `1/a \ge 1/6`, `a \le 6`.
  L3 `1/a < 1/2`, one slice of 180 degrees in red, "nothing left for b and c", `a > 2`. L4 chips `a = 3, 4, 5, 6`; the board appears with empty rows.
- **a3**: pizza 120 degrees eaten, 60 left. L0 `1/2 - 1/3 = 1/6`. L1 `1/12 \le 1/b < 1/6` ("the bigger of two is at least half of 1/6"). L2 empty table, b = 7 ... 12.
  L3 7 gives `1/42`, 8 gives `1/24`, ticks. L4 9 `1/18`, 10 `1/15`, 12 `1/12`, ticks. L5 11 `5/66` red cross; board `a = 3 : 5`. Chips (3,7,42) (3,8,24) (3,9,18) (3,10,15) (3,12,12).
- **a456**: L0 `1/2 - 1/4 = 1/4`, `4 < b \le 8`. L1 5 `1/20`, 6 `1/12`, 8 `1/8`, ticks. L2 7 `3/28` cross; board `a = 4 : 3`. Chips (4,5,20) (4,6,12) (4,8,8).
  L3 `1/2 - 1/5 = 3/10`, `1/b \ge 1/2 x 3/10 = 3/20`. L4 `b \le 20/3 = 6 2/3`, with `b \ge a = 5`: `b = 5, 6`. L5 5 `1/10` tick, 6 `2/15` cross; chip (5,5,10); board `a = 5 : 1`.
  L6 `1/2 - 1/6 = 1/3`, `1/b \ge 1/6`, `6 \le b \le 6`, chip (6,6,6), pizza = three true 60 degree slices; board `a = 6 : 1`.
- **total**: `5 + 3 + 1 + 1 = ?`, then `10` on "ten", choice C green, all 10 chips. The one strong motion beat.
- **trick**: L0 tag `a = 3`, `1/b + 1/c = 1/6`. L1 "x 6bc", `6c + 6b = bc`. L2 `bc - 6b - 6c = 0`, then `bc - 6b - 6c + 36 = 36`.
  L3 `(b - 6)(c - 6) = 36`. L4 `b > 6`, `c > 6` (each slice is less than 1/6), tag "both factors positive".
- **trick-pairs**: L0 `1 x 36, 2 x 18, 3 x 12, 4 x 9, 6 x 6`. L1 +6 on both: (7,42) (8,24) (9,18) (10,15) (12,12). L2 `(b - 4)(c - 4) = 16`: `1 x 16, 2 x 8, 4 x 4`, +4: (5,20) (6,12) (8,8).
  L3 `(b - 3)(c - 3) = 9`: `1 x 9, 3 x 3`, +3: (4,12) (6,6). L4 strikes (4,12), tag "b < a". L5 `3/10`, tag "not 1/n: test by hand", (5,10). L6 tag "leftover 1/n + long list: factor trick".
- **traps**: one red card per choice. L0 card B: `10 - 1 = 9`, chip (6,6,6) fades. L1 card A: `5 + 3 = 8`, rows a = 5 and a = 6 greyed.
  L2 card D: `5 + 3 + 2 + 2 = 12`. L3 chips (5,4,20) and (6,4,12) re-sort to (4,5,20) and (4,6,12), already in the strip.
  L4 card E: every b tried: `a = 3: 6-12 (7)`, `a = 4: 4-8 (5)`, `a = 5: 5, 6 (2)`, `a = 6: 6 (1)`, `7 + 5 + 2 + 1 = 15`; glow on 6 and 4.
  L5 `15 - 5 = 10`: crosses on (3,6) and (4,4) "nothing left", then on (3,11) `5/66`, (4,7) `3/28`, (5,6) `2/15`.
- **variant**: card `1/a + 1/b + 1/c = 2/3`, `a \le b \le c`; pizza with 240 degrees outlined, no slice sizes. **try2**: card stays.
- **variant-answer**: L0 `1/3 x 2/3 = 2/9`, `a \le 9/2`, so `a \le 4`. L1 `a = 1` crossed (`1 > 2/3`), chips 2, 3, 4. L2 `2/3 - 1/2 = 1/6`, the five pairs of 36 glow again: 5.
  L3 `2/3 - 1/3 = 1/3`: (3,4,12) (3,6,6): 2. L4 `2/3 - 1/4 = 5/12`, `2/5 < 5/12` so b is less than 5, and `b \ge 4`; `5/12 - 1/4 = 1/6`, chip (4,4,6): 1. L5 `5 + 2 + 1 = 8` on "Eight".
- **recap**: L0 "smallest number = biggest slice: bound it". L1 "then the next number, case by case; each set once". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 8: stops after a = 4 · B 9: misses (6,6,6) · D 12: lets b be smaller than a, two repeats · E 15: counts every b to try, five of them fail.
These are "what you'd get if" stories (the bank has no choice notes); keep that wording.

## Thumb
Chip "AMC 10 Practice", hook **"Find Every Slice"** ("Slice" red; no word shared with the title). Figure: the intro's half pizza (1/3, 1/7, 1/42, true size), labels `1/?`,
the other half grey. No 10, no equal slices, no choice row.

## As built (differences from the plan above)
- The case board is a row of four boxes along the bottom-left (y 720-860), visible from `bound-a` L4 to `a456` end; test tables are 2 columns x 3 rows at x >= 780, y 270-720.
- Found triples: ten chips in two rows of 5 (x 850, y 112) from `a3` on; `total` and `traps` show them all at the top.
- `a456` has no separate board/table swap: the table of one case fades before the next case's equations.
- `bound-a` L1 draws three 54-degree slices and an 18-degree red gap (no label); L2 a single true 1/6 wedge; L3 the red 1/2 wedge; L4 an empty half.
- `traps` L4-L5: a table of every b tried (7, 5, 2, 1) with red crosses on (3,6), (4,4) and amber ones on (3,11), (4,7), (5,6); `7+5+2+1=15` then `15-5=10`.
- `variant-answer`: the a=2/3/4 rows show (b, c) pairs as chips; the sum `5+2+1=8` and the answer disc replace the top rows on L5.
- Line 4 of `traps` was reworded ("counting every choice to try for b") because the voice check heard "b" as "bead".

## Changed in the review
- Narration edits to get under 7:00: shorter lines at intro L1, bound-a L4, trick-pairs L4, variant L1, recap L1; trick-pairs L6 removed (tag "leftover 1/n: use the factor trick" now on L2).
- Pizza centre is (340, 430); case board is 4 narrow boxes at x 40-638, y 690-828; test tables start at x 664, rows 190 apart; triple chips at x 640, 48 px.
- 1/8 and 1/7 labels sit inside their slices; variant-answer drops the bound row at L2 and keeps "a = 2, 3, 4".
