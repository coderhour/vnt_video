# Builder brief: 2026-12-15-two-roots-straight-down

Question `amc_practice_amc10_algebra_template:c2-059` (AMC 10, level 5).
Smallest value over real s of  √((2s−3)² + (s²−5)²) + √(4s² + (s²−1)²).  Choices 4, 5, 6, 7, 8. **Answer 6 (C)**, reached at s = 3/2.
Variant: √((4s−8)² + (s²−5)²) + √(16s² + (s²−4)²) → **9** at s = 2.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4 (user: no mp4 yet, only for the vnt repo).
`verify.py` asserts every number below (grid brute force, sympy expansions, trap sums, segment-AF-above-curve check, variant).
56 narration lines. Hook pattern: **surprise** (true: the second root equals s² + 1 exactly, no root left).
Sign-off: "Keep that pencil moving!" → `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
Title: "Smallest Sum of Two Square Roots? | AMC 10 Algebra". **Thumb hook: "One Is Fake!"**
(Runner-up "This Square Root Isn't Really One" + thumb "Smallest Sum?": lost because the chosen title carries the search words
"smallest", "square roots", "AMC 10 Algebra" and the thumb adds the twist instead of repeating them.)

Line refs are `scene[line]`, 0-based.

## Global rules
- Name the two radicals on screen with tags: **①** = √((2s−3)² + (s²−5)²) (purple `#7b61ff`), **②** = √(4s² + (s²−1)²) (green `#0cc281`). Keep these colours everywhere (also in Solution 2: PA purple, drop-to-floor green).
- **Never show 6 as a value before `sol1-add[1]`** ("at least six"). Answer chip "6 · C" on `sol1-add[6]`, chime at the END of that line.
- **Never show the point P at x = 3 (s = 3/2), nor the vertical drop from A, before `sol2-drop[2]`.** While P slides in `sol2-picture`, keep it in x ∈ [−3, 2] (s ∈ [−1.5, 1]); step it, don't sweep it past x = 3. No live total readout in Solution 2 (it would pass through 6 and the choices).
- Never speak or show decimals except 6.83 on screen in `traps[6]` (optional, "√34 + 1 ≈ 6.83"); voice says "under seven".
- KaTeX: use `\dfrac` for 3/2, 9/4, 11/4, 13/4, 24/4; all maths ≥ 48 px; longest row must end before x ≈ 1880 (the full question expression is wide: split it into two rows ① and ② stacked, with a big "+" between).
- Coordinate plane (Solution 2 + traps B): maths plane with **y UP** (like `2026-10-29-triangle-in-square`). Window x ∈ [−4.5, 5.5], y ∈ [−2, 6.5], unit grid faint. Curve y = x²/4 for x ∈ [−4.6, 4.6] (top ≈ 5.3). Points: A = (3, 5) (red dot, label "A(3, 5)" up-right), F = (0, 1) (only in traps), floor line y = −1 (dashed grey, label "y = −1" at left). Check: A is above the curve (curve at x = 3 is 2.25), F is inside the curve, and segment FA stays above the curve all the way (min gap 1, at F); so the figure is honest.
- Stage above y ≈ 860 px; captions own the bottom.

## Scenes
**intro** (≤ 8 s, chapter "The question" at 0:00). From frame 0: the two radicals ① and ② stacked, big, with "+" between. Line 0: a red "?" wobble/shake on ② (which one is fake? do not reveal it is ②: shake BOTH briefly, then a "?" over each). Line 1: a soft glow sweeps across both; a "smallest = ?" pill fades in.

**question**: full question card by ~8 s: "What is the smallest possible value of [①] + [②] over all real numbers s?" Line 1 highlights ① as it is read, line 2 highlights ②. Line 4: choices row A 4 · B 5 · C 6 · D 7 · E 8 (Choices component). Line 5 (name line): nothing new.

**asked**: Line 0: a small "s" dial chip with sample s values ticking (−2, 0.5, 4 … avoid 1.5 and 0); each gives a "total" box with "?". Line 1: underline "smallest total" in the goal pill. No numbers for totals.

**try1** (pause): `<Countdown seconds={5}>`, question card still visible.

**sol1-expand** (chapter "Solution 1: simplify, then bound"): focus on ② (green). Rows:
- line 1: (s² − 1)² = s⁴ − 2s² + 1
- line 2: 4s² + s⁴ − 2s² + 1 = s⁴ + 2s² + 1 (the 4s² travels into the row; −2s² + 4s² merge into +2s²)
- line 3: s⁴ + 2s² + 1 = (s² + 1)² , "perfect square!" sparkle
- line 4: ② = √((s²+1)²) = s² + 1 (the √ fades away: "the fake root"). Note "s² + 1 ≥ 1 > 0" small side note.

**sol1-bound**: focus on ① (purple).
- line 0: show ① with its two squares boxed: [(2s−3)²] and [(s²−5)²].
- line 1: (2s−3)² box gets a "≥ 0" tag and slides out/fades; a "≥" sign appears: ① ≥ √((s²−5)²).
- line 2: ① ≥ √((s²−5)²).
- line 3: = |s² − 5| ≥ 5 − s². Small number-line sketch: points s² and 5 with the gap bracketed (the gap is at least 5 − s²). Keep it generic (no s value).

**sol1-add**:
- line 0: ① + ② ≥ (5 − s²) + (s² + 1)
- line 1: −s² and +s² get `\cancel`-struck (both terms), row → "① + ② ≥ 6". First time 6 appears.
- line 2: question pill "= 6 ever?"; the dropped (2s−3)² comes back with "= 0 needed".
- line 3: 2s − 3 = 0 → s = 3/2
- line 4: s² = 9/4; ① = √(0 + (9/4 − 5)²) = 11/4 (show the in-between: 9/4 − 5 = −11/4, its square root of the square = 11/4)
- line 5: ② = 9/4 + 1 = 13/4
- line 6: 11/4 + 13/4 = 24/4 = 6 → answer chip **6 · C** + chime at end of line, confetti light.

**sol2-picture** (chapter "Solution 2: see it as a distance"): coordinate plane appears.
- line 0: point P = (2s, s²) label; show P at s = −1 → (−2, 1).
- line 1: the curve y = x²/4 draws itself; P steps along it (s = −1 → −0.5 → 0 → 0.5 → 1, i.e. x = −2, −1, 0, 1, 2), then rests at x = −2 (P = (−2, 1)).
- line 2: a right triangle sketch: legs a, b, hypotenuse √(a² + b²) labelled "distance" (Pythagoras), side inset.
- line 3: A = (3, 5) appears; purple segment PA from P = (−2, 1); legs drawn dashed: across 2s − 3, up s² − 5 (labels in purple), so ① = PA.

**sol2-drop**:
- line 0: floor line y = −1 (dashed); green vertical segment from P down to the floor, labelled "s² + 1" (height from y = −1 up to y = s²). So ② = this drop.
- line 1: animate the "trip": a dot travels A → P (purple) → straight down to floor (green). Repeat once with P at x = 0 (P = (0, 0)) as a second ghost trip. Still no x = 3.
- line 2: NOW the red straight drop from A to the floor at x = 3: label "5 + 1 = 6" (5 from A down to y = 0, 1 more to y = −1; draw tick at y = 0 to show the split).
- line 3: the drop's crossing with the curve lights up: P = (3, 9/4), label "x = 3, s = 3/2", trip = 6 ✓ (chip "6 again!").
- line 4: tip card: "√(□² + △²) → think distance".

**traps** (chapter "Common traps"): two-column trap cards (red `#ef4343` header, choice letter + value).
- lines 0–1, card A 4: "② ≠ s² − 1" ; sum row: (5 − s²) + (s² − 1) = 4 ; then red note: 4s² + (s² − 1)² = (s² + **1**)², flips −1 to +1.
- lines 2–4, card B 5: back to the plane. line 2: F = (0, 1) dot; green segment PF from a sample P (x = −2) with label "② = PF" (since (2s − 0)² + (s² − 1)² is exactly what's under ②). line 3: dashed segment F→A with legs "3 across", "4 up" and "FA = 5". line 4: the segment FA glows and the curve glows; red "never touches the curve ✗" label on the segment (it lies entirely above the curve). Card text: "P must be on the curve".
- lines 5–7, card D/E 7, 8: s = 0 → √(9 + 25) + 1 = √34 + 1 ; "√25 < √34 < √36 → 5 < √34 < 6" ; "√34 + 1 < 7" (optional small "≈ 6.83"). Line 7: 7 and 8 struck through.

**variant-q** (chapter "Your turn: a variant"): new card: smallest value of √((4s − 8)² + (s² − 5)²) + √(16s² + (s² − 4)²), stacked like the original (① purple, ② green), highlighted per line 1/2.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: rows
- line 0: (s² − 4)² = s⁴ − 8s² + 16; 16s² + s⁴ − 8s² + 16 = s⁴ + 8s² + 16
- line 1: = (s² + 4)², ② = s² + 4
- line 2: ① ≥ 5 − s²; ① + ② ≥ (5 − s²) + (s² + 4) = 9 (cancel ±s²)
- line 3: 4s − 8 = 0 → s = 2
- line 4: ① = √(0 + (4 − 5)²) = 1, ② = 4 + 4 = 8, 1 + 8 = **9** chip + chime at end.
(Optional geometry ghost, not narrated: skip it.)

**recap** (chapter "Recap"): line 0: card "√(□² + △²) = a distance · look for a hidden perfect square". line 1: "distance ≥ its up-down part → check the bound is reached". line 2: `SignOff` "Keep that pencil moving!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "One Is Fake!" at 96 px (the word "Fake!" in red). Figure: the two radicals ① and ② stacked big (purple / green), with a red dashed circle + "?" next to EACH (don't say which is fake), plus a small faint parabola sketch with point A in a corner. No answer, no choices, no 6, no s = 3/2.
