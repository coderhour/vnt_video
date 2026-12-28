# Build brief: 2026-12-28-b-c-switched-common-root

Question `amc_practice_amc10_algebra_template:c2-034` (AMC 10, level 4). Answer **C = 78** (index 2). Variant answer **22**.
Parent (TWIN): `2026-12-15-swapped-quadratics-root`. Same scene ids and layouts, but letters, range, choices, traps and variant differ.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many ordered pairs of integers \((b,c)\) with \(-20\le b\le20\) and \(-20\le c\le20\) have the property that \(x^2+bx+c=0\) and \(x^2+cx+b=0\) have a common real root?"
Choices: A \(40\), B \(76\), C \(78\), D \(81\), E \(82\).

## What differs from the parent (leftover check)
- Letters: the parent's a is now **b**, its b is now **c**. No letter `a` anywhere on screen. b green `#0cc281`, c purple `#7b61ff`, in every formula.
- Range -20..20 (was -10..10), grid 41 x 41 (was 21 x 21). Counts 21 + 17 = 38 and 40 (were 11 + 7 = 18 and 20). Total 78 (was 38).
- Answer is C, not D. NOTE: 38 is now the case one count, not the answer; 40 is choice A and the case two count.
- Trap cards A 40, B 76, D 81, E 82 are new. case2 has 6 lines (the parent has 7), variant-answer has 5 (the parent has 6).
- Variant: `x^2 + bx - c`, `x^2 + cx - b`, range -6..6, shared root -1 (the parent's was 2b / 2a, root 2, with an overlap; here there is NO overlap).

## Not on screen too early
- 78, or a highlight on choice C (after it is read out): not before case2 L5. The grid counter reaches 78 only on grid L3, in steps (38, then +40), no rolling number.
- 38 not before case1 L5. 40 as a count not before case2 L3. `r = 1` / "x = 1" not before sol1 L4.
- 22 not before the END of variant-answer L4; show `10 + 12 = ?` first.

## Scenes
- **intro**: two notebook cards from frame 0, `x^2 + bx + c` and `x^2 + cx + b`; L0 a curved arrow swaps the b and c chips. L1 "share a root?" pops between them.
- **question**: full card with the prompt by ~8 s. L1, L2 light each quadratic, L3 the range, L4 `= 0` on both and "common real root". L5-L6 choices as read.
- **asked**: L0 chips "(2, 3)" and "(3, 2)" with a not-equal sign. L1 both equations stacked with one shared box "x = ?".
- **try1**: pause card.
- **sol1** (rows): L0 "r = shared root". L1 `r^2 + br + c = 0`, `r^2 + cr + b = 0`. L2 minus bracket, `\cancel` on BOTH `r^2`. L3 `br - cr + c - b = 0`.
  L4 faint row `r(b-c) - (b-c) = 0`, then `(b-c)(r-1) = 0`. L5 two boxes "b = c" and "r = 1"; they stay as the case labels.
- **case1**: left plane x in [-4, 4], y in [-4, 4], parabolas y = x^2 + bx + b. L0 row only. L1 draw b = 2 (vertex (-1, 1), above the axis, red tag "no real root"),
  b = 4 (touches at (-2, 0), dot), b = -2 (vertex (1, -3), crosses at 1 +- root 3). L2 `b^2 - 4b \ge 0`. L3 `b(b-4) \ge 0`, "same signs, or zero", number line -20..20:
  -20..0 and 4..20 green, 1, 2, 3 red. L4 labels "21 values" (0 counts) and "17 values". L5 `21 + 17 = 38`; tag 1, 2, 3 "fail".
- **case2**: L0 `1 + b + c`. L1 `1 + b + c = 0`, `c = -1 - b`. L2 second `1 + c + b`, "same sum" bracket. L3 list (-20, 19), (-19, 18), (-18, 17), ..., (18, -19), (19, -20),
  then "40 pairs" (`20 + 19 + 1`: negatives, positives, zero). L4 `b + b = -1`, `b = -1/2` red "not an integer". L5 `38 + 40 = 78`, choice C green, chime.
- **sol2** plane x in [-4.5, 4], y in [-5, 8]. L0 b = 3, c = 1: y = x^2 + 3x + 1 (green), y = x^2 + x + 3 (purple). L1 dashed line x = 1, dot (1, 5), "1 + b + c = 5".
  L2 row `(x^2+bx+c) - (x^2+cx+b) = (b-c)(x-1)`. L3 step (no tween) to b = 2, c = -3: y = (x+3)(x-1), vertex (-1, -4), and y = (x-1)(x-2), vertex (1.5, -0.25);
  dot (1, 0) ON the axis, "1 + b + c = 0", tag "case two". L4 one parabola y = x^2 - 2x - 2 drawn as a green + purple dashed curve, "same parabola: case one".
- **grid**: 41 x 41 dots, b right, c up, spacing 16 px (640 px box), dot radius ~4, centred about (560, 440); ticks -20, 0, 20. L0 dots fade in by row.
  L1 diagonal green, (1,1), (2,2), (3,3) red hollow rings; add a zoom inset of b, c from -2 to 5 (the rings are tiny). Counter "38".
  L2 line b + c = -1 purple from (-20, 19) to (19, -20), counter "+ 40". L3 inset moves to (-1/2, -1/2): the lines cross BETWEEN dots; `38 + 40 = 78`.
  L4 cards "Subtract: fastest" / "Picture: why x = 1".
- **traps** (red header = the choice): L0-L1 A `40`: diagonal greyed, "missed: 38"; L1 `x^2 + bx + b` twice with "=". L2-L3 B `36 + 40 = 76`, `b^2 - 4b > 0` with `>` red;
  L3 `b = 0: x^2 = 0, x = 0` and `b = 4: (x+2)^2 = 0, x = -2`. L4 D `41 + 40 = 81`, 41 corrected to 38. L5-L6 E `41 + 41 = 82`; L6 `b = 20, c = -21` red
  "out of range", second 41 corrected to 40, and a small note that the first 41 also needs the real root check (38).
- **variant**: L0 card `x^2 + bx - c`, `x^2 + cx - b` (bold minus signs, so the change is seen). L1 range -6..6. **try2**: pause card.
- **variant-answer**: L0 `(b-c)(x+1) = 0` (faint row above: `bx - cx - c + b = 0`). L1 `x^2 + bx - b = 0`, `b^2 + 4b \ge 0`. L2 number line -6..6: 0..6 green "7", -6..-4 green "3",
  -3, -2, -1 red; `7 + 3 = 10`. L3 `1 - b - c = 0`, `b + c = 1`. L4 list (-5, 6) ... (6, -5) "12 pairs", row `b + b = 1`: "no integer, so no overlap", then `10 + 12 = 22`, chime.
- **recap**: L0 "Shared root? Subtract the equations." L1 squares cancel. L2 "Then check: are they the same?", `<SignOff start={at(scene, 2, 0.5)} text="Keep that pencil moving!" />`.

## Traps in one line each
A 40: only the shared root 1 · B 76: discriminant > 0, loses b = 0 and b = 4 (36 + 40) · D 81: all 41 of b = c, no real root check · E 82: 41 in both cases (b = 20 gives c = -21).

## Title and Thumb
Title "1,681 Pairs. How Many Share a Root? | AMC 10 Quadratics" (41 x 41 = 1,681 pairs in all). Beat "Same Two Numbers, Swapped: How Many Pairs? | AMC 10 Algebra": the number leads and "root" + "quadratics" are search words.
Chip "AMC 10 Practice", hook **"Switch b and c"** ("c" red). Figure: `x^2 + bx + c` over `x^2 + cx + b` with a curved swap arrow between the b and c chips, two plain parabola outlines behind
(y = x^2 + 3x + 1 and y = x^2 + x + 3, no dot, no x = 1 line: the meeting point is the key insight). No 78, no choice row.

## As built
case1 plane is x, y in [-4, 4] (k = 75); number line -20..20 (unit 22). Grid spacing is 15 px (not 16) so the tick labels clear the chapter pill; grid has two insets (b, c in -2..5 for the rings, then (-1/2, -1/2)).
Asked and Try1 also show the choice chips. Traps: A 40 / B 76 / D 81 / E 82 as briefed; E ends with a note that the first 41 needs the real root check (38).
After review: intro hold 0; choices on the question card from its first frame; asked shows both equations and the range from L0; case1 curves run over L1-L2 (b = 2 "no real root", b = 4 on "but", b = -2 on L2 "b squared"); no vertex labels in sol2.
