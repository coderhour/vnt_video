# Builder brief: 2026-12-28-roots-climb-three-four-five

Question `amc_practice_amc10_algebra_template:c3-008` (AMC 10, level 4). Badge "AMC 10-style · Level 4". The bank has no figure.
Prompt (verbatim): "What is the minimum value of \[\sqrt{x^2 + 9} + \sqrt{(x - y)^2 + 16} + \sqrt{(12 - y)^2 + 25}\] over all real numbers \(x\) and \(y\)?"
Choices: A \(10\sqrt2\), B \(12\sqrt2\), C \(17\), D \(14\sqrt2\), E \(20\). **Answer B = 12√2** (index 1), reached at x = 3, y = 7.
Variant: √(x²+36) + √((20−x)²+81) → **25** at x = 8.
Parent: `2026-12-24-three-roots-one-line` (same scene ids; adapt its Composition.tsx).
`narration.json` and `verify.py` are the contract. APP ONLY: `"mp4": "pending"`, do NOT render video.mp4. 57 lines; refs are `scene[line]`, 0-based.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

## What differs from the parent (check every one for leftovers)
| | parent | here |
|---|---|---|
| rises | 1, 2, 3 (joint heights 1, 3, end 6) | 3, 4, 5 (joint heights 3, 7, end 12) |
| second root | (y − x)² + 4 | **(x − y)² + 16**, as printed; the leg is y − x (same square), said in `sol1-triangle[2]` |
| end point / line | (6, 6), √72 = 6√2 | (12, 12), √288 = 12√2 |
| winning pick | x = 1, y = 3 | x = 3, y = 7 |
| guess cards | (0,0) ≈ 9.71, (2,4) ≈ 8.67 | (0,0) = 20 exactly, (4,8) ≈ 17.06 |
| answer | C | **B** |
| choice ladder | √48, √50, √72, √90, √108 | √200, √288, √289, √392, √400 |
| solution 2 top | 12 | 24 |
| variant | rises 3, 6, across 12, → 15 | rises 6, 9, across 20, → 25 |
Trap stories are all new (4 lines, parent 6). `sol1-triangle` has 4 lines (parent 3): the third root has its own line.

## Not on screen too early
- No triangle, path, or the words "path" / "distance" / "Pythagoras" before `sol1-triangle[0]`.
- Outside the choice row, no 288 before `sol1-straight[3]`, no √288 or 12√2 before `[4]`. B is not highlighted before `sol1-reach[3]`.
- x = 3, y = 7 as picks, or both joints on the diagonal, not before `sol1-reach[1]`. The heights 3 and 7 are fine (they are fixed). No live total readout anywhere.
- The diagonal (0,0)→(12,12) appears first at `sol1-straight[1]`. ≈ 16.97 only in `traps[1]`.
- Variant: no 25 or 625 before `variant-a[2]`, no x = 8 before `[3]`.
- Decimals are screen-only, never spoken.

## Global rules
- One colour per root everywhere: ① √(x²+9) purple `#7b61ff`, ② √((x−y)²+16) green `#0cc281`, ③ √((12−y)²+25) orange (not the error red).
- Maths ≥ 48 px, `\dfrac`, rows end before x ≈ 1880, stage above y ≈ 860. Stack the three roots as three rows with "+" between.
- Maths plane with **y UP** and EQUAL scales. Window x, y ∈ [−0.8, 12.8], ≈ 55 px per unit (≈ 750 px square), faint unit grid. Plane on the left, equation rows on the right.
- Generic path: **x = 6, y = 8**: (0,0) → P(6,3) → Q(8,7) → T(12,12). Runs 6, 2, 4; rises 3, 4, 5; visibly bent, and neither the answer nor a guess card. Label the points "(x, 3)", "(y, 7)", "(12, 12)" and the legs with letters, NEVER 6, 2, 4, 8. Tiny note "x and y can be any numbers".

## Scenes
**intro**: frame 0 = the stacked sum, large. Line 0: cards "x = 0, y = 0" and "x = 4, y = 8", each pops as named, "total = ?" on both. On "which": "Guess!" pill, both wiggle once (no second line).

**question**: full question card up by ~8 s. Lines 1–3 highlight ①, ②, ③. Line 4 underlines "minimum value". Lines 5–6: choices light as read. Line 7: nothing new.

**asked**: the guess cards return, sum visible.
- line 1, left card: √9 + √16 + √(144 + 25) = 3 + 4 + √169 = 3 + 4 + 13 = 20.
- line 2, right card: √(16+9) + √(16+16) + √(16+25) = 5 + √32 + √41 ≈ 17.06; green outline, "smaller!".
- line 3: pill "lowest of ALL = ?".

**try1**: `<Countdown seconds={5}>`, question + choices visible.

**sol1-triangle** (chapter): three separate right triangles side by side at one scale, across along the bottom, up on the right, hypotenuse thick in the root's colour. Sizes 6 by 3, 2 by 4, 4 by 5 (they travel into the next scene).
- line 0: ① glows; a plain triangle with legs a, b; inset "legs a, b → long side √(a² + b²)".
- line 1: triangle ①, legs "x", "3" (9 = 3²).
- line 2: first row "(x − y)² = (y − x)²", then triangle ②, legs "y − x", "4" (16 = 4²).
- line 3: triangle ③, legs "12 − y", "5" (25 = 5²). Note at the end: "a negative leg just means: go left".

**sol1-chain**: the plane appears; triangles travel in one at a time.
- line 0: dot (0,0). line 1: ① lands, P "(x, 3)". line 2: ② lands from P, Q "(y, 7)"; tags "x + (y − x) = y", "3 + 4 = 7". line 3: ③ lands from Q, T "(12, 12)"; tags "y + (12 − y) = 12", "7 + 5 = 12". line 4: legs fade to dashed, the path glows start to end, "total = length of this path".

**sol1-straight**:
- line 0: dashed rails at heights 3 and 7. P and Q slide ON their rails: (x, y) = (6,8) → (9,5) → (1,11) → (6,8), linear in both at once (verify.py: never near the winning pick). Rises stay 3, 4, 5; ends pinned.
- line 1: the diagonal draws in, dashed; the bent path stays.
- line 2: right triangle under the diagonal, legs "12", "12".
- line 3: 12² + 12² = 144 + 144 = 288 = 144 · 2. line 4: length = √288 = √(144 · 2) = 12√2, "total ≥ 12√2".

**sol1-reach**:
- line 0: "= possible?" pill; 1-by-1 steps along the diagonal.
- line 1: P slides to (3, 3) on "x is three", Q to (7, 7) on "y is seven"; the path snaps straight. The aha beat.
- line 2: √(9+9) = √18 = 3√2, √(16+16) = √32 = 4√2, √(25+25) = √50 = 5√2, in their colours.
- line 3: 3√2 + 4√2 + 5√2 = 12√2 → chip **12√2 · B**, light confetti, chime at the END of the line.

**sol2-rule** (chapter): no plane, one plain right triangle with legs a, b.
- line 1: (a − b)² ≥ 0 → a² − 2ab + b² ≥ 0 → a² + b² ≥ 2ab.
- line 2: 2(a² + b²) ≥ a² + 2ab + b² = (a + b)².
- line 3: √2 · √(a² + b²) ≥ a + b, then boxed √(a² + b²) ≥ \dfrac{a+b}{\sqrt2}. Note: "still true if a is negative".

**sol2-add**:
- line 0: ① ≥ (x + 3)/√2, ② ≥ (y − x + 4)/√2, ③ ≥ (12 − y + 5)/√2.
- line 1: one top: x + 3 + y − x + 4 + 12 − y + 5; strike BOTH x terms and BOTH y terms → 12 + 3 + 4 + 5 = 24.
- line 2: 24/√2 = 24√2/2 = 12√2; "total ≥ 12√2".
- line 3: x = 3 ; y − x = 4 → y = 7 ; 12 − y = 5 ✓.
- line 4: tip "12 across = 12 up ✓ matching legs work" / "not equal → draw the path".

**traps** (chapter): all choices on one ladder, each under one root: A √200, B √288 (green), C √289, D √392, E √400. Ladder positions are ordered, not to scale (B and C almost touch).
- line 0, card E: x = 0, y = 0: 3 + 4 + 13 = 20; second half: mini plane, path (0,0) → (0,3) → (0,7) → (12,12), straight up then a bend, with the dashed diagonal: "longer".
- line 1, card C: ✗ 12√2 ≈ 16.97 → 17 ; second half: 17 = √289 > √288 = 12√2.
- line 2, card A: ✗ √(10² + 10²) = √200 = 10√2 ; ✓ legs 12 and 12; ladder tag "too short".
- line 3, card D: √(14² + 14²) = √392 = 14√2 ≈ 19.80 ; x = 4, y = 8 gives ≈ 17.06, smaller; D struck.

**variant-q** (chapter): new card, √(x² + 36) purple + √((20 − x)² + 81) green, lit on lines 1, 2; "smallest sum = ?" on line 2.

**try2**: `<Countdown seconds={5}>`, variant card visible, no figure.

**variant-a**: new plane, y up, equal scales, window x ∈ [−1, 21], y ∈ [−1, 16], ≈ 44 px per unit.
- line 0: generic bent path (0,0) → (13, 6) → (20, 15), joint labelled "(x, 6)" (not 13); rises 6 and 9; "6 + 9 = 15 up".
- line 1: "x + (20 − x) = 20 across"; end labelled (20, 15).
- line 2: straight line + legs 20 and 15: √(400 + 225) = √625 = 25.
- line 3: 4-across-3-up steps; the joint slides on the rail y = 6 from 13 to (8, 6); "x = 8".
- line 4: √(64 + 36) = 10, √(144 + 81) = 15, 10 + 15 = **25** chip, chime at the END.
- Optional screen-only note: "matching legs would need x = 6 and 20 − x = 9: can't do both, so we draw the path."

**recap** (chapter): line 0: card "√(□² + △²) + √(□² + △²) + … → one path" with a small bent path. line 1: it straightens; "straight = shortest ✓ joints on the line?". line 2: `SignOff`. Check this chapter is ≥ 10 s after TTS (raise the hold if not).

## Traps in one line each
A 10√2: both big legs taken as 10 · C 17: 12√2 rounded · D 14√2: both big legs taken as 14 · E 20: the total at x = y = 0. A and D are "what you'd get if" stories, never facts about kids.

## Thumb (`<slug>-thumb`, ThumbFrame)
Title "How Low Can These 3 Square Roots Go? | AMC 10 Algebra". Chip "AMC 10 Practice". Hook **"Is Zero Best?"** at 96 px, "Best?" in red.
Figure: the three roots stacked big in their colours with "+" between, and a tag "x = 0, y = 0 ?". No path, no diagonal, no choices, no totals, no 12√2, no x = 3 / y = 7.

## As built
Plane 55 px/unit without axis numbers; ③ orange `#f97316`, straight line / whole path blue. Straight-line sums are split over two rows; traps ladder positions B and C adjacent. Reveals keyed to `words.json` (`wf`, `lineEnd`). Intro shows the stack and guess cards only (choices appear from the start of `question`, dimmed until read).
