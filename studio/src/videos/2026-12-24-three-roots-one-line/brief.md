# Builder brief: 2026-12-24-three-roots-one-line

Question `amc_practice_amc10_algebra_template:c6-091` (AMC 10, level 4).
Smallest value over real x, y of √(x²+1) + √((y−x)²+4) + √((6−y)²+9). Choices A 4√3, B 5√2, C 6√2, D 3√10, E 6√3. **Answer 6√2 (C)**, reached at x = 1, y = 3.
Variant: √(x²+9) + √((12−x)²+36) → **15** at x = 4.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **guess first** (as assigned).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "3 Square Roots, One Hidden Path | AMC 10 Algebra". **Thumb hook: "x = y = 0? Nope!"**
Pairs considered: (1) the chosen one; (2) "Three Square Roots, Smallest Sum? | AMC 10 Algebra" + "Go Lower!"; (3) "Make x and y Zero? Nope! | AMC 10 Algebra" + "Smallest Sum?"; (4) "Bend It or Not? 3 Square Roots | AMC 10 Algebra" + "Which x and y?"; (5) "How Low Can 3 Square Roots Go? | AMC 10 Algebra" + "Not at Zero!".
(1) beat (5) because "hidden path" promises a surprise and the thumb adds a separate, true trap; (2) is too close to the existing "Smallest Sum of Two Square Roots?".

59 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- One colour per root everywhere (terms, triangles, path pieces): ① √(x²+1) purple `#7b61ff`, ② √((y−x)²+4) green `#0cc281`, ③ √((6−y)²+9) orange (or a blue from theme.ts, not the error red).
- Do not show any triangle, path, or the words "path" / "distance" / "Pythagoras" before `sol1-triangle[0]`.
- Outside the choice row, **never show 6√2, √72 or 72 before `sol1-straight[3]`**, and never highlight C before `sol1-reach[3]`.
- **Never show x = 1 or y = 3 as picks (or both joints on the diagonal) before `sol1-reach[1]`.** Sliding joints must not pass through (1,1) with (3,3) at the same time. No live total readout anywhere.
- The straight diagonal (0,0)→(6,6) appears first at `sol1-straight[1]`.
- **Never show 15, 225 or x = 4 for the variant before `variant-a[2]` / `[3]`.**
- Decimals are screen-only, never spoken: ≈ 9.71 and ≈ 8.67.
- Maths ≥ 48 px, `\dfrac` for fractions, rows end before x ≈ 1880, stage above y ≈ 860. The full sum is wide: stack the three roots as three rows with "+" between, or one row at ≥ 48 px if it fits.
- **Maths plane with y UP** and EQUAL scales on both axes. Window x ∈ [−0.7, 7], y ∈ [−0.7, 6.7] (≈ 105 px per unit), faint unit grid, axes labelled. Put the plane on the left and equation rows on the right.
- Generic path for teaching: **x = 3, y = 4**: (0,0) → P(3,1) → Q(4,3) → T(6,6). Runs 3, 1, 2; rises 1, 2, 3. It is visibly bent, and is neither the answer nor a guess card. Label the points "(x, 1)", "(y, 3)", "(6, 6)" and the legs with letters, NEVER with 3 and 4. Because the scale is fixed, add a tiny note "x and y can be any numbers".

## Scenes
**intro** (≤ 8 s). Frame 0: the stacked three-root sum, large. Line 0: two guess cards, left "x = 0, y = 0", right "x = 2, y = 4", each pops as it is named, with "total = ?" on both. Line 1: "Guess!" pill, both cards wiggle once. No totals.

**question**: full question card up by ~8 s: "What is the smallest possible value of ① + ② + ③ over all real numbers x and y?" Lines 1–3 highlight ①, ②, ③ in turn. Line 4 underlines "smallest possible value". Lines 5–6: choice row; each choice lights as it is read. Line 7 (name line): nothing new.

**asked**: the two guess cards return, sum still visible.
- line 1: left card: √1 + √4 + √45 = 1 + 2 + √45 ≈ 9.71 (from x = 0, y = 0: squares 0+1, 0+4, 36+9).
- line 2: right card: √5 + √8 + √13 ≈ 8.67 (4+1, 4+4, 4+9); green outline, "smaller!".
- line 3: pill "lowest of ALL = ?".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-triangle** (chapter): three right triangles side by side, separate, legs horizontal then vertical (across along the bottom, up on the right), hypotenuse thick in the root's colour.
- line 0: ① in the sum glows; small inset "legs a, b → long side √(a² + b²)".
- line 1: triangle ①, legs "x" and "1", hypotenuse √(x²+1). Show 1 = 1².
- line 2: first half (t ≈ 0.1) triangle ②, legs "y − x" and "2" (4 = 2²); second half (t ≈ 0.55) triangle ③, legs "6 − y" and "3" (9 = 3²).
- Draw them with the generic sizes (3 by 1, 1 by 2, 2 by 3) so the same shapes travel into the next scene.
- Small screen note at the end of line 2: "a negative leg just means: go left" (squaring makes it positive).

**sol1-chain**: the plane appears; triangles travel in one at a time and join.
- line 0: dot (0,0). line 1: ① lands, dot P "(x, 1)". line 2: ② lands from P, dot Q "(y, 3)"; tags "x + (y − x) = y" and "1 + 2 = 3". line 3: ③ lands from Q, dot T "(6, 6)"; tags "y + (6 − y) = 6" and "3 + 3 = 6". line 4: legs fade to dashed; the whole path glows start to end; label "total = length of this path".

**sol1-straight**:
- line 0: dashed horizontal rails at height 1 and height 3. P slides ON its rail, Q ON its rail, through valid picks such as (x,y) = (3,4) → (4,2) → (0,5) → (3,4). The rises stay 1, 2, 3; ends (0,0) and (6,6) pinned with a pin icon. Smooth sliding is valid here (all reals).
- line 1: the straight diagonal draws in red-free dark/gold, dashed; bent path stays visible.
- line 2: big right triangle under the diagonal, legs "6" and "6".
- line 3: √(6² + 6²) = √(36 + 36) = √72. line 4: √72 = √(36 · 2) = 6√2, with "total ≥ 6√2".

**sol1-reach**:
- line 0: "= possible?" pill; little 1-by-1 steps along the diagonal.
- line 1: P slides to (1, 1) on "x = 1", then Q to (3, 3) on "y = 3"; the path snaps straight. This is the aha beat.
- line 2: rows √(1+1) = √2, √(4+4) = √8 = 2√2, √(9+9) = √18 = 3√2, coloured to match their pieces.
- line 3: √2 + 2√2 + 3√2 = 6√2 → answer chip **6√2 · C**, light confetti, chime at the END of the line.

**sol2-rule** (chapter): no plane. One plain right triangle, legs a, b, as the only small icon.
- line 1: (a − b)² ≥ 0 → a² − 2ab + b² ≥ 0 → a² + b² ≥ 2ab (show all three).
- line 2: 2(a² + b²) ≥ a² + 2ab + b² = (a + b)².
- line 3: √2 · √(a² + b²) ≥ a + b, then boxed rule √(a² + b²) ≥ \dfrac{a+b}{\sqrt2}. Small note: "still true if a is negative".

**sol2-add**:
- line 0: three coloured rows: ① ≥ (x + 1)/√2, ② ≥ (y − x + 2)/√2, ③ ≥ (6 − y + 3)/√2.
- line 1: one fraction: x + 1 + y − x + 2 + 6 − y + 3 on top; strike BOTH x terms and BOTH y terms; → 6 + 1 + 2 + 3 = 12.
- line 2: 12/√2 = 12√2/2 = 6√2; "total ≥ 6√2".
- line 3: "legs match": x = 1 ; y − x = 2 → y = 3 ; 6 − y = 3 ✓.
- line 4: tip card "6 across = 6 up ✓ matching legs work" / "not equal → draw the path".

**traps** (chapter): from the first frame, all choices on one ladder, each under a single root: A √48, B √50, C √72, D √90, E √108 (C green). For each: 4√3 = √(16·3), 5√2 = √(25·2), 6√2 = √(36·2), 3√10 = √(9·10), 6√3 = √(36·3).
- lines 0–1, card B: ✗ 36 + (1² + 2² + 3²) = 36 + 14 = 50 ; ✓ (1 + 2 + 3)² = 6² = 36, so 36 + 36 = 72.
- line 2, card A: ✗ 6² + 6 × 2 = 36 + 12 = 48 ; ✓ 6² + 6² = 72.
- line 3: on the ladder, A and B sit under a line marked "straight line √72": "too short".
- line 4, card E: ✗ 6√3 "3 roots, so √3?" ; ✓ mini big triangle with TWO legs of 6: √(36 · 2).
- line 5, card D: √90 > √81 = 9, but x = 2, y = 4 gives ≈ 8.67 < 9; D struck. (E is bigger still, also struck.)

**variant-q** (chapter): new card, two roots stacked: √(x² + 9) purple, √((12 − x)² + 36) green, highlighted on lines 1, 2. "smallest sum = ?" on line 2.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible, no figure.

**variant-a**: new plane, y up, equal scales, window x ∈ [−0.7, 13], y ∈ [−0.7, 9.7] (≈ 70 px per unit).
- line 0: generic bent path (0,0) → (7, 3) → (12, 9), joint labelled "(x, 3)" (not 7); rises 3 and 6 marked; "3 + 6 = 9 up".
- line 1: "x + (12 − x) = 12 across"; end labelled (12, 9).
- line 2: straight line + legs 12 and 9: √(144 + 81) = √225 = 15.
- line 3: 4-across-3-up steps along the line; joint slides on the rail y = 3 from 7 to (4, 3); "x = 4".
- line 4: √(16 + 9) = 5, √(64 + 36) = 10, 5 + 10 = **15** chip, chime at END of line.
- Optional screen-only note: "matching legs would need x = 3 and 12 − x = 6: can't do both, so we draw the path."

**recap** (chapter): line 0: card "√(□² + △²) + √(□² + △²) + … → one path" with a small bent path. line 1: the same path straightens; "straight = shortest ✓ joints on the line?". line 2: `SignOff`.
Check that this chapter is ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "x = y = 0? Nope!" at 96 px, "Nope!" in red. Figure: the three roots stacked big in their colours with "+" between and a "smallest?" tag. Next to them a plain bent path with x = 0, y = 0: (0,0) → (0,1) → (0,3) → (6,6), three coloured pieces, dots at the joints, no numbers. No diagonal, no choices, no 6√2, no x = 1 / y = 3.
