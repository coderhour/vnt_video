# Builder brief: 2026-12-25-three-corners-same-size

Question `amc_practice_amc10_mock_test_template:c4-149` (AMC 10, level 4).
Prompt: Rectangle \(ABCD\) has \(AB=6\) and \(BC=4\). Point \(E\) is on side \(\overline{BC}\) and point \(F\) is on side \(\overline{CD}\) so that triangles \(ABE\), \(ECF\) and \(FDA\) all have the same area. What is the area of triangle \(AEF\)?
Core trick: BE and DF are the same fraction x of their sides, and the corner at C then gives x = (1 - x)^2.

Choices A 18 − 6√5, **B 18√5 − 30 (correct, ≈ 10.25)**, C 12√5 − 12, D 30 − 6√5, E 6√5 + 6. Variant (5 by 4, corner C twice as big) = **40√3 − 60** (≈ 9.28).
59 lines; line refs are L1 = first line of a scene. `verify.py` asserts every number and pixel below. App-first (`"mp4": "pending"`): scenes + Thumb, do NOT render video.mp4.
Replace `CHAPTERS` in meta.json with the lines from tts.py. Captions are keyed by the exact line text in narration.json: reword a line, change its key too.
Hook pattern: **real-world setup** (as assigned): snipping corners off a card. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />` (index 2 = the last line).
Not a duplicate of `2026-11-19-rectangle-three-triangles` (three different areas given, no sides, whole-number answer): here the sides are given, the equal area is unknown, and Solution 1 (matching side fractions, a quadratic) is new. Solution 2 uses the same strip picture.

Title: "3 Corners, Same Area: What's Left? | AMC 10 Geometry" (52). **Thumb hook: "Snip, snip, snip!"**
Pairs considered:
1. "3 Corners, Same Area: What's Left?" → "Snip, snip, snip!" (chosen)
2. "Snip 3 Corners Off a 6×4 Card" → "What's left?"
3. "Can You Cut 3 Equal Corners?" → "6 by 4 card"
4. "The Same-Fraction Trick for This Rectangle" → "Middle = ?"
5. "Are the Midpoints Right? 3 Equal Triangles" → "Fair cuts?"
1 beats 2: it states the unusual condition (same area) in the first 21 characters, and the thumb adds the action without repeating a word.

## Figure (all scenes, true to scale)
130 px per unit, y grows down: A (120, 750) bottom-left, B (900, 750) bottom-right, C (900, 230) top-right, D (120, 230) top-left.
**Real E (900, 551), F (418, 230)** (BE = 6 − 2√5 ≈ 1.528, DF = 9 − 3√5 ≈ 2.292). Labels outside the rectangle. Lengths "6" under AB, "4" outside BC, right of E's label.
Never put E or F at a midpoint except in `sol1-test`. Variant figure: A (120, 750), B (770, 750), C (770, 230), D (120, 230), E (770, 611), F (294, 230).
Equation panel on the right, x ≥ 1010, longest row must end before x ≈ 1880, digits ≥ 48 px, `\dfrac` for every fraction.
Colours: ABE green `#0cc281`, FDA purple `#7b61ff`, ECF amber, AEF (the goal) soft blue, wrong red `#ef4343`. Keep each corner's colour everywhere.

## Global rules
- Never show 18√5 − 30 as the answer, nor a green choice B, before `sol1-area` L3. The neutral choice row in `question` / `try1` is fine.
- No fraction x, no "same fraction" and no BE / DF value before `sol1-fraction`. No strips or overlap box before `sol2-double`.
- No decimal for AEF or the corners before `sol1-area` L3. Decimals are never spoken; on screen keep them small with ≈.
- Every "≈" is rounded: √5 ≈ 2.236, corner ≈ 4.58, AEF ≈ 10.25.
- `variant` / `try2` show no equation and no value. Draw the variant figure to scale; label it only 5, 4 and "area k, k, 2k".

## Scenes
**intro** (frame 0: the full card with both cut lines dashed, corners tinted, no letters, "6" and "4" on the sides).
L1 scissors-style snips along AE, EF, FA (three quick strokes); the corners lift out a few px, "same area" tag with an = between them. L2 corners fade to 30 %, AEF glows with "?".

**question**: full prompt card from the first frame, figure left with letters.
L1 AB and BC light up with 6 and 4. L2 E and F dots pop. L3 the three corners pulse in turn, then "= =" between them. L4 AEF glows. L5 choice row (A to E, KaTeX, equal size), neutral. L6 name line.

**asked**: L1 AEF glows; the corners get equal tags "same area" (their shapes differ). L2 `AEF = 24 − 3 × corner`, with `6 × 4 = 24` small above it.

**try1**: calm pause card, question + choices visible, `<Countdown seconds={5}>`.

**sol1-test**: here only, E at (900, 490), F at (510, 230), tag "test: midpoints".
L1 E and F jump to the midpoints with tick marks. L2 `½ · 6 · 2 = 6`, `½ · 4 · 3 = 6`, each in its corner colour, legs highlighted. L3 `½ · 2 · 3 = 3` amber, red "too small". L4 arrows: E down toward B, F left toward D (corner C grows, the other two shrink); then slide to the real positions with "x = ?".

**sol1-fraction**:
L1 bracket on BE `4x`, whole side `4`. L2 `½ · 6 · 4x = 12x`. L3 `½ · 4 · DF = 12x`, then `2 · DF = 12x`, then `DF = 6x`; bracket on DF. L4 two bars, one of length 4 and one of length 6, each filled to the same fraction x (0.382 of its own length), "same fraction" pill.

**sol1-corner**:
L1 the remaining parts of both bars light up, "1 − x". L2 brackets EC `4(1 − x)`, CF `6(1 − x)`. L3 `½ · 4(1 − x) · 6(1 − x) = 12(1 − x)²`. L4 `12(1 − x)² = 12x`, strike both 12s, `(1 − x)² = x` boxed.

**sol1-solve** (rows stay): L1 `1 − 2x + x² = x`. L2 `x² − 3x + 1 = 0`. L3 `x = (3 ± √(9 − 4))/2`, then `(3 ± √5)/2`. L4 plus root struck red, "> 2, but x ≤ 1"; `x = (3 − √5)/2` boxed.

**sol1-area**: L1 `12x = 12 · (3 − √5)/2 = 6(3 − √5) = 18 − 6√5`; each corner gets the tag. L2 `3(18 − 6√5) = 54 − 18√5`. L3 `24 − (54 − 18√5)`, `= 24 − 54 + 18√5`, `= 18√5 − 30`; choice B green, small "≈ 10.25", chime at line END. The one strong motion beat.

**sol2-double** (figure without x labels):
L1 ABE gets its twin (half turn) and becomes a rectangle. L2 bottom strip: x 120–900, y 551–750 (green); left strip: x 120–418, y 230–750 (purple). L3 box at C: x 418–900, y 230–551 (amber); tag P on each of the three, "P = 2 × one corner". L4 overlap box at A: x 120–418, y 551–750, hatched. Show that no gap is left. L5 `3P = 24 + overlap`, then `overlap = 3P − 24`.
Use outlines + one hatch, not three stacked transparent fills.

**sol2-product**:
L1 `P · P = (AB · BE) · (AD · DF)`. L2 the factors swap: `(AB · AD) · (BE · DF)`, braces "whole card = 24" and "overlap"; light up the overlap box (its sides are DF and BE). L3 `P² = 24(3P − 24) = 72P − 576`. L4 `P² − 72P + 576 = 0`, then `P² − 72P + 1296 = 720`, then `(P − 36)² = 720`. L5 `√720 = √(144 · 5) = 12√5`; `P = 36 ± 12√5`, plus struck "> 24"; `P = 36 − 12√5`. L6 `P ÷ 2 = 18 − 6√5`, then `24 − 3(18 − 6√5) = 18√5 − 30 ✓`. L7 tip card: "sides known → fractions" / "only areas known → double"; the 6 and 4 on the figure fade, 24 stays.

**traps** (neutral choice row on top; mark cards as they are named):
L1 strips figure small, `corners > 24 ÷ 2 = 12`, so `AEF < 12`. L2 `2 < √5 < 3`; C `12√5 − 12 > 12`, D `30 − 6√5 > 30 − 18 = 12`, E `6√5 + 6 > 18`; three red "too big" stamps. L3 C `24 − 2(18 − 6√5) = 12√5 − 12`; E `24 − (18 − 6√5) = 6√5 + 6`; mini figures with 2 and 1 corners removed. L4 D `12 + (18 − 6√5) = 30 − 6√5`. L5 A: one corner lit, `18 − 6√5 = one corner`; B stays with a green tick.

**variant**: variant figure. L1 5 and 4. L2 tags `k`, `k`, `2k` (C corner). L3 AEF glows "?".
**try2**: pause card, variant and its figure visible, `<Countdown seconds={5}>`.
**variant-sol**: L1 `BE = 4x, DF = 5x`; `½ · 5 · 4x = 10x`, `½ · 4 · 5x = 10x`. L2 `½ · 4(1 − x) · 5(1 − x) = 10(1 − x)² = 20x`. L3 `(1 − x)² = 2x`, `x² − 4x + 1 = 0`, `(x − 2)² = 3`, `x = 2 ± √3`, plus struck "> 1", `x = 2 − √3`. L4 `10x + 10x + 20x = 40x = 80 − 40√3`. L5 `5 × 4 = 20`, `20 − (80 − 40√3) = 40√3 − 60`, chime at line END.

**recap**: L1 the main figure with the two equal-fraction bars. L2 `(1 − x)² = x`. L3 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook at 96 px on two lines: "Snip, snip," / "snip!" (last word red). Figure big: the 6 by 4 card with E and F at their true positions, three tinted corners pulled slightly away along the cuts, "6" and "4" on the sides, "?" in the middle triangle. No x, no strips, no choice values.
