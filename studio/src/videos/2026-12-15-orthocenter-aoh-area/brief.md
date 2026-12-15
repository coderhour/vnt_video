# Build brief: 2026-12-15-orthocenter-aoh-area

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c3-019` (difficulty 5). Answer **100** (choice B,
index 1). Variant (radius 17, BC = 30, altitude 23, acute) answer **64**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same topic, different problem): keep visuals different** from `2026-11-30-orthocenter-corner-sum`
(AH+BH+CH, 25-39-40 triangle; it used a half-size medial "copy" triangle for AH = 2·OM and D at the origin). Publish them
apart. Here: grid with M at the origin, the antipode P and a parallelogram for the shortcut. No medial triangle anywhere.

Bank prompt (verbatim on the question card): "Acute triangle \(ABC\) is inscribed in a circle with center \(O\) and radius
\(26\). Side \(\overline{BC}\) has length \(48\), and the altitude from \(A\) to \(\overline{BC}\) has length \(34\). Let \(H\)
be the orthocenter of triangle \(ABC\). What is the area of triangle \(AOH\)?"
Choices A–E (in this order): 50, 100, 170, 200, 240.

Hook pattern: **number prompt** ("Priya's triangle hides two special points. What's your gut number for this area?", 12
words): invites a number, no "guess", no size claim, names no method, rules out no choice. The assigned name Rosalind was
already used in hooks.txt (rooks-off-diagonal), so the character is Priya. Show "Priya" nowhere but the intro (a small
name tag on the figure is fine).

## Global rules
- Never show 100, a ✓ on B, `AH = 20`, `= 14` for H, or `OM = 10` before their lines: OM = 10 first on sol1-o L5;
  H's height 14 on sol1-h L5; AH = 20 on sol1-h L6; 100 only on sol1-area L3 (its own line; L2 ends "That's…" with no number).
- Pre-pause scenes (intro, question, asked, try1) never show M, D, P, OM, coordinates, slopes, a grid, or "2·OM".
- Never show the variant's answer 64 (or OM = 8, AH = 16) before variant-answer L1/L2; 64 first on variant-answer L5. The
  variant and try2 cards are TEXT ONLY (no figure, no choices).
- Full question card AND the A–E choice row on screen by ~8 s: both appear on question L1 ("Hi, I'm Vantee."); L5–L6
  just highlight the chips as they are read.
- Shown == said: the numbers listed per line are the new numbers on that line. Every spoken result stays on screen ≥ 2 s.
- Never a chained false equation; one equation per row. Use `\dfrac`, never `\tfrac`. Math/labels ≥ 48 px, KaTeX rows
  ≥ 56 px, rows end before x ≈ 1880.
- Answer reveals (sol1-area L3, variant-answer L5): chime at the END of the line.
- Colors: O (circumcenter) violet `#7b61ff`, H (orthocenter) green `#0cc281`, triangle AOH fill amber `#f59e0b` at 30%
  opacity, traps `#ef4343`, correct `#21c45d`. Altitudes dashed grey; circle thin grey.

## Figure 1 (pre-pause, OFF-SCALE on purpose) — intro, question, asked, try1
A real circle/triangle (O is its center, H its true orthocenter) but with proportions that do NOT match 26/48/34:
verify.py checks that scaling the drawn AOH by any label (BC = 48, R = 26, AD = 34, or area ABC = 816) gives ≈ 187–202,
nearest choice D (200), never 100. Use exactly these px (circle center O (620, 470), r = 300):
O (620, 470), A (801, 230), B (354, 608), C (886, 608), H (801, 506), foot of altitude D (801, 608) (D unlabelled).
- Draw: circle, triangle ABC, altitude A→BC dashed with a small right-angle mark, dashed radius O→B labelled "26", "48"
  under BC, "34" beside the altitude. Points labelled A, B, C, O, H. Triangle AOH filled amber.
- Intro: the whole figure from frame 0, AOH amber fill pulsing gently, a "?" chip inside it. "Priya" name tag top-left.
- question: figure shrinks to the left half (scale ~0.75); prompt card + choice chips right. L3 highlights "48" and "34";
  L4 highlights H and the amber triangle.
- asked L1: draw the other two altitudes (dashed) meeting at H (they really do with these coordinates). L2: three faint
  violet radii O→A, O→B, O→C, each tagged "26". No other numbers.

## Figure 2 (post-pause, TO SCALE) — sol1, sol2, traps
Units: M = (0, 0), 9 px per unit, M at px (560, 700). Points (units → px):
B (−24, 0) → (344, 700); C (24, 0) → (776, 700); O (0, 10) → (560, 610); A (10, 34) → (650, 394);
H (10, 14) → (650, 574); D (10, 0) → (650, 700); P (−10, −14) → (470, 826). Circle center (560, 610), r = 234 px.
Light grid lines every 2 units behind it (sol1 only). Equations on the right half (x ≥ 1000).

### sol1-o (chapter "Solution 1: put it on a grid"), 5 lines
- L1: grid fades in, M dot at the origin with label "M (0, 0)". Numbers: 0.
- L2: B and C dots with tick labels "−24" and "24". Numbers: 24.
- L3: O rises straight up from M along a dashed vertical. No number yet.
- L4: triangle OMB outlined violet, right-angle mark at M, OB labelled 26, MB labelled 24. Numbers: 26, 24.
- L5: row `(10, 24, 26) = (5, 12, 13) × 2`, then `OM = 10`, label "10" on OM. Numbers: 10, 24, 26, 5, 12, 13, 2.
### sol1-a, 2 lines
- L1: horizontal dashed line through O; A's height split 10 (below O's line) + 24 (above); OA labelled 26. Numbers: 34, 24, 26.
- L2: the right triangle O–(0,34)–A, i.e. legs 24 up and 10 across; A lands at "A (10, 34)". A faint mirror ghost of A at
  (−10, 34) flashes on "to the side" and fades on "on the right". Numbers: 10.
### sol1-h, 6 lines
- L1: vertical altitude x = 10 from A to D, green dashed. Numbers: 10.
- L2: altitude from B, perpendicular to AC (right-angle mark on AC). No numbers.
- L3: step arrows on AC from C: "14 left", "34 up"; row `slope of AC = −17/7` (`-\dfrac{17}{7}`). Numbers: 14, 34, 17, 7.
- L4: row `perpendicular slope = 7/17`. Numbers: 7, 17.
- L5: brace "34" along the x-axis from B to D; row `34 × 7/17 = 14`; H dot appears at (10, 14). Numbers: 34, 7, 17, 14.
- L6: row `AH = 34 − 14 = 20` (single equation, fine); brace "20" on AH. Numbers: 34, 14, 20.
### sol1-area, 3 lines
- L1: triangle AOH fills amber; base AH (vertical) bold; dashed horizontal from O to the line AD labelled "10".
  Numbers: 10.
- L2: row `Area = 1/2 × 20 × 10` (`\dfrac{1}{2}`), no result. Numbers: 1, 2, 20, 10.
- L3: `= 100` appended in green, B chip ✓ (strong motion beat), chime at line end. Numbers: 100.
### sol2 (chapter "Solution 2: the doubling shortcut"), 6 lines
Same to-scale figure, grid off.
- L1: diameter A→O→P drawn violet, P labelled. No numbers.
- L2: segment PC; right-angle marks at C (angle ACP) and on AC where BH meets it. Numbers: 90.
- L3: BH and PC flash the same color (parallel ticks), then CH and PB (double ticks).
- L4: parallelogram BHCP shaded light; its diagonals BC and HP drawn, M marked as their midpoint.
- L5: triangle AHP outlined; O and M highlighted as midpoints (tick marks on AO = OP, HM = MP); row `OM = 1/2 · AH`.
- L6: row `AH = 2 × 10 = 20`; the "10 across" from sol1 reappears; small "same area" tag. Numbers: 2, 10, 20.
  (Rule as spoken in recap: holds in any triangle; don't write "always" elsewhere.)
### traps (chapter "Common traps"), 4 lines
One red card per line, the figure small on the left with the wrong base highlighted:
- L1 (A): `1/2 × 10 × 10 = 50`, base drawn = OM length. Numbers: 50, 10.
- L2 (C): `1/2 × 34 × 10 = 170`, base = whole altitude AD highlighted. Numbers: 170, 34.
- L3 (D): `20 × 10 = 200`, a red "½ missing" tag. Numbers: 200, 20, 10.
- L4 (E): `1/2 × 48 × 10 = 240`, base = BC highlighted. Numbers: 240, 48, 10.
### variant (chapter "Your turn: radius 17"), 2 lines; try2 pause
Text card only: "Acute triangle ABC in a circle with center O, radius 17. BC = 30, altitude from A = 23. H = orthocenter.
Area of triangle AOH?" Numbers: 17, 30, 23. No figure, no choices.
### variant-answer (chapter "Radius 17: the answer"), 5 lines
A small to-scale sketch (M origin, 9 px/unit: B (−15, 0), C (15, 0), O (0, 8), A (8, 23), H (8, 7)) on the left.
- L1: brace "15" on MB (half of 30), triangle OMB with `(8, 15, 17)`, then `OM = 8`. Numbers: 30, 15, 8, 17.
  (Don't write 17² − 15²: its value equals the answer and would leak it.)
- L2: row `AH = 2 × 8 = 16`. Numbers: 2, 8, 16.
- L3: rows `23 − 8 = 15`, `(8, 15, 17)` → "8 across". Numbers: 23, 8, 15, 17.
- L4: row `Area = 1/2 × 16 × 8`. Numbers: 1, 2, 16, 8.
- L5: `= 64` in green, chime at line end. Numbers: 64.
### recap (chapter "Recap"), 3 lines
- L1: rule card `AH = 2 · OM` with the two segments colored (H green, O violet) on a tiny figure.
- L2: three step chips: "Pythagoras → OM", "× 2 → AH", "½ · AH · across".
- L3: `SignOff` with exact text: "Sketch a triangle in a circle tonight, and track down its orthocenter. Keep sketching!"

## Thumb (SKILL §7)
Chip "AMC 10 Practice", hook **"Where Does H Land?"** (H in green), the off-scale Figure 1 big (circle, triangle, O violet,
H green, AOH amber with "?"). No answer, no choices.

## Titles considered (title + thumb hook)
1. Radius 26, Height 34: Area of AOH? | AMC 10 Geometry + "Where Does H Land?" ← picked (problem numbers first, 52 chars)
2. Circumcenter Meets Orthocenter: Area? | AMC 10 Geometry + "Two Centers, One Gap"
3. O and H in One Triangle: How Big Is AOH? | AMC 10 Geometry + "Shade the Gap?"
4. Orthocenter + Circumcenter Triangle Area | AMC 10 Geometry + "Find H First?"
5. Chord 48, Radius 26: Triangle AOH Area? | AMC 10 Geometry + "Where Does H Land?"
Picked 1 over 5: "height 34" names the given that makes the puzzle; "chord" is less kid-friendly.
