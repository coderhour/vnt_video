# Builder brief: 2026-12-24-floor-chop-quarters

Question `amc_practice_amc10_algebra_template:c2-070` (AMC 10, level 4): sum of all real x with ⌊x²⌋ = 4x − 3.
Choices A 4, B 6, C 7, D 8, E 10. Answer **D, 8** (x = 3/4, 1, 3, 13/4). Variant ⌊x²⌋ = 4x − 4 → **14** (x = 5/4, 6/4, …, 11/4).
`verify.py` asserts everything. 58 lines. Hook: trap-first (assigned). Sign-off "Keep exploring!".
Line numbers are 0-based within a scene.

## Packaging
Title: "⌊x²⌋ = 4x − 3: Don't Erase the Floor! | AMC 10 Algebra". Thumb hook: **"Just 1 and 3?"** (red).
Pairs considered (title hook / thumb hook):
1. "⌊x²⌋ = 4x − 3: Don't Erase the Floor!" / "Just 1 and 3?" (chosen)
2. "Think It's Just 1 and 3? ⌊x²⌋ = 4x − 3" / "Some Are Hiding"
3. "Floor Equation ⌊x²⌋ = 4x − 3: Add Every x" / "Think It's 4?"
4. "Why Only Quarters Solve ⌊x²⌋ = 4x − 3" / "Not Just Whole!"
5. "A Staircase Meets a Line: ⌊x²⌋ = 4x − 3" / "Count the Hits"
1 beats 2 because the title names the mistake and the search word "floor", while the thumb shows its result; 4 gives the method away.

## Global rules
- Before `sol1-low` L1 never mark a solution. x = 3/4 and 13/4 first appear as x-values at `sol1-sum` L1; 8 as the sum
  only at `sol1-sum` L4 (the 8s in the table, m = 8 and "need 8" at m = 11, are fine; never highlight them).
- The staircase graph appears only at `sol1-sum` L2 and in the Thumb. Not in intro / question / asked / pause (it would show all four hits).
- The x² = 1.5625, 2.25, 10.5625 decimals are never spoken; show fractions (`\dfrac`), decimals at most as a small side note.
- Variant: no 7 or 14, and no dots on the number line, before `variant-solve` L2 (dots), L3 (seven), L4 (fourteen).
- Floor brackets drawn clearly (`\left\lfloor … \right\rfloor`), all maths ≥ 48 px. Colours for the whole video: floor / left side
  green #0cc281, line / right side (4x − 3, m − 3) purple #7b61ff, false or missing things red #ef4343.

## Scenes
**intro**: from frame 0 the equation ⌊x²⌋ = 4x − 3, big, "Sum of all x?". Red chip "4?" on "four", struck on "wrong"; on
"hiding" a few grey "x = ?" chips fade in (use 3 and an ellipsis, so the picture does not state how many).

**question** L0: full question card with the five choices, complete from the start of the scene. L1: definition row
"⌊y⌋ = greatest whole number ≤ y". L2: name line, nothing new.

**asked** L0: test panel x = 3/2: (3/2)² = 9/4 → ⌊9/4⌋ = 2 (show a short number line 2 to 3 with 9/4 a quarter of the way, dropping to 2).
L1: 4·(3/2) − 3 = 3, then "2 ≠ 3" with a red ✗. L2: goal pill "find every matching x, then add".

**try1**: pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-name** L0: ⌊x²⌋ boxed "whole", so 4x − 3 boxed "whole". L1: "+3 → 4x is whole", then m = 4x. L2: x = m/4, with a number line
0 to 4 and quarter ticks (all ticks alike, no dots on any). L3: x² = m²/16, so ⌊m²/16⌋ = m − 3 (box it; it stays at the top through sol1-stop).

**sol1-low / sol1-high**: one table that keeps growing, left to right or in two columns, rows m = 3…14:

| m | m²/16 | floor | need m − 3 | |
|---|---|---|---|---|
| 3 | 9/16 | 0 | 0 | ✓ |
| 4 | 16/16 | 1 | 1 | ✓ |
| 5 | 25/16 | 1 | 2 | ✗ |
| 6 | 36/16 | 2 | 3 | ✗ |
| 7 | 49/16 | 3 | 4 | ✗ |
| 8 | 64/16 | 4 | 5 | ✗ |
| 9 | 81/16 | 5 | 6 | ✗ |
| 10 | 100/16 | 6 | 7 | ✗ |
| 11 | 121/16 | 7 | 8 | ✗ |
| 12 | 144/16 | 9 | 9 | ✓ |
| 13 | 169/16 | 10 | 10 | ✓ |
| 14 | 196/16 | 12 | 11 | ✗ |

- sol1-low L0: m² /16 ≥ 0 so m − 3 ≥ 0, m ≥ 3; empty table header and the 3 in the m column. L1, L2, L3: rows 3, 4, 5, each floor first, then need, then ✓/✗.
- sol1-high L0: rows 6 to 11 fill one after another, tag "1 short" on the group. L1, L2, L3: rows 12, 13, 14.
- Twelve rows do not fit in one column at 48 px above y = 860: use two blocks of six (3–8 | 9–14).

**sol1-stop** L0: two bars at m = 14, "m − 3" (11) and "m²/16" (196/16 = 12¼); a "+1" on the m − 3 bar per step.
L1: gap bracket "1¼, more than 1". L2: step m = 14 → 15: "+29/16 > 1" on the green bar, and "later steps add even more" (step size (2m + 1)/16). End pill "no more matches".
The bars must be to scale with each other.

**sol1-sum** L0: m = 3, 4, 12, 13 with ÷ 4 arrows. L1: x = 3/4, 1, 3, 3¼, each on its words.
L2: the graph. Axes x 0 to 3.6, y −3 to 12. Staircase y = ⌊x²⌋: for k = 0…12 a flat green step at height k from x = √k (closed end) to √(k+1)
(open end), last one clipped at x = 3.6; no vertical risers, or very faint dashed ones. Purple line y = 4x − 3 from (0, −3) to (3.6, 11.4).
Hits: (0.75, 0), (1, 1), (3, 9), (3.25, 10), with x labels only. Step 9 is x 3 to 3.162 and step 10 is 3.162 to 3.317, so give x at least 280 px per unit
and put the labels 3 and 3¼ on opposite sides of the line. Compute all of it from the formulas.
L3: pair the values: 3/4 + 3¼ = 4 (one colour), 1 + 3 = 4 (other colour). L4: 4 + 4 = 8, choice D green, chime at the END of the line.

**sol2-piece** L0: a bar of length x² cut into "⌊x²⌋" and a small loose "chopped piece". L1: piece = x² − ⌊x²⌋, with 0 ≤ piece < 1.
L2: in-between row x² − (4x − 3), then x² − 4x + 3. L3: "+1" on it: x² − 4x + 4 = (x − 2)². L4: add 1 to all three parts:
0 ≤ x² − 4x + 3 < 1 → 1 ≤ (x − 2)² < 2 (box it, keep through sol2-steps).

**sol2-steps**: number line 0 to 4, quarter ticks, centre 2 marked with a hollow ring (2 is not a solution).
L0: quarter-step arrows leave 2 both ways, no dots yet. L1: shade the open zone 1 to 3 grey "too close", (x − 2)² < 1.
L2: dots at 1 and 3 green, 1² = 1 ✓. L3: dots at 3/4 and 13/4, (5/4)² = 25/16 < 2 ✓. L4: red ✗ at 1/2 and 7/2, (3/2)² = 9/4 > 2, "and farther is worse".
L5: mirror arcs pairing 1 ↔ 3 and 3/4 ↔ 13/4 about 2. L6: 4 × 2 = 8. L7: "When to pick it" card: "the table would be long".

**traps**: red cards, each with its sum.
- L0: card A "4": the floor brackets of ⌊x²⌋ get erased. L1: x² = 4x − 3 → (x − 1)(x − 3) = 0 → 1 + 3 = 4. L2: 1 and 3 get ✓, two red dashed slots "missing" fill with 3/4 and 13/4.
- L3: card B "6": 1 + 2 + 3 = 6 ("if you add 1, 2 and 3"). L4: x = 2: ⌊2²⌋ = 4, 4·2 − 3 = 5, 4 ≠ 5 ✗; strike the 2.
- L5: card E "10": 3/4 + 1 + 3 + 13/4 + 2 = 10, the 2 in red.
- L6: card C "7": 3/4 + 3 + 13/4 = 7, a red dashed slot where 1 is missing.
B, C and E are "what you'd get if" stories (the bank only explains A): don't label them as common mistakes.

**variant**: card ⌊x²⌋ = 4x − 4, "sum of all x?", with the changed 4 highlighted. **try2**: pause, `<Countdown seconds={5}>`, the variant visible.

**variant-solve** L0: x = m/4; x² − (4x − 4) = x² − 4x + 4. L1: = (x − 2)², then 0 ≤ (x − 2)² < 1.
L2: number line 1 to 3, quarter ticks, open rings at 1 and 3; dots at 2, then ±1/4, ±1/2, ±3/4 on their words (label 1/2 as 2/4).
L3: bracket "3 + 1 + 3 = 7". L4: 7 × 2 = 14, with a chime at the end; small check row 1¼ + 1½ + 1¾ + 2 + 2¼ + 2½ + 2¾ = 14.

**recap** L0: ⌊ … ⌋ = expression → "expression is whole: name it". L1: 0 ≤ piece < 1. L2: `<SignOff text="Keep exploring!" />` at 0.1 into the line.

## Thumb
Chip "AMC 10 Practice". Hook "Just 1 and 3?" at 96 px, red. Figure: the staircase and line graph from sol1-sum, big, thick strokes, with solid
dots only at x = 1 and x = 3, labelled "1" and "3". Do not mark or label the other two crossings, and show no sum. No equation text beyond an optional ⌊x²⌋.
