# Build brief: 2026-12-15-dodecagon-hidden-ring

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c3-012` (difficulty 5). Answer **64** (choice E,
index 4). Variant (radius 6, diagonals A_iA_{i+3}, Q_i = A_iA_{i+3} ∩ A_{i+2}A_{i+5}) answer **72**.
**APP-FIRST: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4** (user: no mp4 yet, only for the vnt repo).
`narration.json` (59 lines) and `verify.py` (runs, asserts, prints coordinates) are the contract: don't change maths or
meaning (reword only for TTS, list every reworded line). `caption_digits` is on and `captions` overrides cover every line
with subscripts (A₁A₅, P₁, OP₁), roots, fractions and degrees: if you reword one of those lines, move its override key too.
Line numbers below are 1-based within each scene (`at()` is 0-indexed).

Bank prompt (verbatim on the question card): "Regular dodecagon \(A_1 A_2 \dots A_{12}\) is inscribed in a circle of radius
\(8\). For each \(i\) from \(1\) to \(12\) (with indices read modulo \(12\)), let \(P_i\) be the intersection of diagonals
\(\overline{A_i A_{i+4}}\) and \(\overline{A_{i+2} A_{i+6}}\). What is the area of the twelve-sided polygon
\(P_1 P_2 \dots P_{12}\)?" Choices A–E: 32, 36, 48, 60, 64 (KaTeX ≥ 48 px). The bank has no figure: draw it.

Hook pattern: **trap-first** (as assigned). Sign-off: "Keep exploring!" (`SignOff` text), last recap line.
Title: "12 Diagonals Hide a Dodecagon | AMC 10 Geometry". **Thumb hook: "Think It's 48?"**

## Global rules
- Never show or say **64** (or 64/3, 8/√3, 192/3) before sol1-cross line 7 (64/3) / sol1-area line 6 (64). The trap value
  48 and the choice row are fine earlier. No readout may tween through 64.
- Never show **72** before variant-answer line 5; never show 24 (= OQ²) before variant-answer line 4.
- 8/√3 first appears on sol1-cross line 7 (4/√3 on line 6).
- Stage above y ≈ 860. Math labels ≥ 48 px. Captions ≤ 2 lines (already checked).
- The full 12-diagonal star is busy: draw the 12 diagonals thin and light grey (`#c9ccd3`, 2 px) once they are all in,
  and put the teaching lines (the two active diagonals, OM, ON, OP₁) on top in colour (4–5 px). Never stack many
  semi-transparent fills.
- The 12 points P₁…P₁₂ are the **second ring** of crossings, not the innermost ring (the innermost ring, where
  neighbouring diagonals cross, sits at radius 4/cos15° ≈ 4.14; the P ring is at 8/√3 ≈ 4.62). Mark the P points with
  solid purple `#7b61ff` dots (r ≈ 9 px) and draw the P dodecagon in purple with a light purple fill (`#7b61ff` 15 %).
  Never highlight the inner ring.

## Figure coordinates (screen px, y down; from `python3 verify.py`)
Centre O = (560, 450), circle radius 8 → 330 px (41.25 px per unit). A₁ at the top, then **clockwise**.
- A₁ (560, 120), A₂ (725, 164.2), A₃ (845.8, 285), A₄ (890, 450), A₅ (845.8, 615), A₆ (725, 735.8), A₇ (560, 780),
  A₈ (395, 735.8), A₉ (274.2, 615), A₁₀ (230, 450), A₁₁ (274.2, 285), A₁₂ (395, 164.2).
- P₁ (750.5, 450) [on OA₄], P₂ (725, 545.3), P₃ (655.3, 615), P₄ (560, 640.5), P₅ (464.7, 615), P₆ (395, 545.3),
  P₇ (369.5, 450), P₈ (395, 354.7), P₉ (464.7, 285), P₁₀ (560, 259.5), P₁₁ (655.3, 285), P₁₂ (725, 354.7).
  P_i lies on the radius OA_{i+3}.
- M = midpoint of A₁A₅ = (702.9, 367.5); N = midpoint of A₃A₇ = (702.9, 532.5). The picture is mirror-symmetric
  across the horizontal line y = 450 (the line OA₄), which is why P₁ is on it. Nothing misleading: all angles are exact
  (OM ⟂ A₁A₅, ∠MON = 60°, ∠MOP₁ = 30°, ∠A₁OA₄ = 90°).
- Labels: put A labels just outside the circle along the radius (≈ 365 px from O); P₁ label to the right of P₁ but inside
  the circle, below the A₁A₅ line (e.g. (785, 480)); M label up-right of M, N down-right of N; O label left of O.
- Right panel x ≈ 1000–1880 for equation rows (one idea per row, ≤ 1880).

Variant figure (radius 6 → 330 px, same centre, same A positions on screen): Q₁ (820.3, 380.3), Q₂ (820.3, 519.7),
Q₃ (750.5, 640.5), Q₄ (629.7, 710.3), Q₅ (490.3, 710.3), Q₆ (369.5, 640.5), Q₇ (299.7, 519.7), Q₈ (299.7, 380.3),
Q₉ (369.5, 259.5), Q₁₀ (490.3, 189.7), Q₁₁ (629.7, 189.7), Q₁₂ (750.5, 259.5). M = mid A₁A₄ = (725, 285),
N = mid A₃A₆ = (785.4, 510.4). Q₁ is NOT on a radius to a corner (it is between A₃ and A₄): don't draw OA₄ here.

## Scenes
**intro** (chapter "The question", 2 lines, ≤ 8 s): figure on screen from frame 0: circle, dodecagon, all 12 diagonals
(light grey), the purple P dodecagon with light fill. L1: big red "48" with a red ✗ stamp at the right panel (it is a
choice value, fine). L2: the purple dodecagon pulses once (the "hidden dodecagon").

**question** (5 lines): question card on the right by L2 at the latest (full prompt + choice row by ~8 s). L3: highlight
diagonal A₁A₅ (green `#0cc281`) and A₃A₇ (purple) and drop the P₁ dot where they cross. L4: step around: for i = 2…12
light up the pair A_iA_{i+4}, A_{i+2}A_{i+6} one pair at a time (step, don't tween), dropping P_i each time; leave the
dots. L5: the choice row pops (32, 36, 48, 60, 64).

**asked** (3 lines): L1: "jumps 4 corners": count A₁→A₂→A₃→A₄→A₅ with small arc ticks 1-2-3-4. L2: show the pair
A₁A₅ / A₃A₇ again with "starts 2 corners later" (A₁ → A₃ arrow). L3: key-facts chips "radius = 8" and goal chip
"Area of P₁P₂…P₁₂ = ?".

**try1** (pause, hold 5): `PauseCard` with `<Countdown seconds={5}>`, the figure and question still visible.

**sol1-chord** (chapter "Solution 1: midpoints and 30-60-90"): fade the other diagonals to very faint. L1: A₁A₅ in
green, O dot. L2: the 12 corners' 30° steps: arc from OA₁ to OA₅ with "120°" (draw OA₁, OA₅ radii). L3: OM drawn
(orange) with right-angle mark at M, the 120° splits into "60°" + "60°". L4: triangle OMA₁ shaded light green, angle
labels 60° at O, 30° at A₁, 90° at M; OA₁ labelled "8". L5: OM labelled "4" (row "OM = 8/2 = 4"). L6: all 12
diagonals flash briefly with their 12 perpendiculars of length 4 (or rotate the OM segment around: step 30° at a time).

**sol1-cross**: L1: A₃A₇ in purple, with a 60° rotation arc showing A₁A₅ turning onto it. L2: ON (orange), "4", angle
MON "60°". L3: dashed mirror line through O and A₄ (y = 450); a quick flip (scaleY −1 about y = 450) shows the two
diagonals swap. L4: P₁ dot on the mirror line; ∠MOP₁ "30°" arc. L5: triangle OMP₁ shaded, right-angle mark at M, 30° at
O, OM "4" marked "long leg". L6: row "long leg = √3 × short leg" → "short leg MP₁ = 4/√3". L7: OP₁ highlighted
(purple), rows "OP₁ = 8/√3", "OP₁² = 64/3" (boxed).

**sol1-area** (hold 1.0): L1: show all 12 P dots and the P dodecagon; draw the 12 radii OP_i, slices alternate two light
shades. L2: zoom/highlight slice OP₁P₂ with the 30° tip. L3: height from P₂ to line OP₁ (dashed, right-angle mark),
label "OP/2". L4: row "½ × OP × OP/2 = OP²/4". L5: rows "12 × OP²/4 = 3 × OP²" and "= 3 × 64/3". L6: the 3s cancel
(`\cancel` both 3s) → "= 64" big green, choice E chip highlighted, chime at the END of the line.

**sol2** (chapter "Solution 2: a right angle at the center"): L1: radius OA₄ drawn, P₁ sits on it (pulse P₁). L2: OA₁
and OA₄ with a right-angle mark at O and "90°" (A₁ to A₄ = 3 steps). L3: triangle OA₁A₅ outlined, "120°" at O, "30°"
at A₁ and A₅. L4: triangle OA₁P₁ shaded: right angle at O, 30° at A₁, OA₁ "8" (long leg), OP₁ "8/√3", "Same!" tick.
L5: big dodecagon highlighted green, row "Big: 3 × 8² = 192". L6: the small dodecagon shown as a shrunk copy (ghost of
the big one scaling down onto it, scale 1/√3 ≈ 0.577 about O: it lands exactly on the P dodecagon, because P_i is on
OA_{i+3}; rotate nothing). Row "radius ÷ √3". L7: rows "area ÷ (√3)² = ÷ 3", "192 ÷ 3 = 64". L8: tip card "Crossing on a
radius? Look for a right angle at O."

**traps** (chapter "Common traps"): one red card per choice, each with its sum:
- L1–L3, Choice C 48: on the figure, the circle of radius 4 (OM) drawn dashed red: it touches the diagonals' midpoints,
  and the P points sit outside it. Card "3 × 4² = 48 ✗ (4 = OM, not OP)".
- L4–L5, Choice B 36: card "OP = 4 × √3/2 = 2√3", "(2√3)² = 12", "3 × 12 = 36 ✗"; on the triangle OMP₁, show the
  hypotenuse OP₁ longer than OM (2√3 ≈ 3.46 < 4 can't be a hypotenuse).
- L6, Choice A 32: only 6 of the 12 slices shaded; card "6 × 64/12 = 32 ✗ (half)". (Each slice is 64/12 = 16/3.)
- L7, Choice D 60: card "64/3 ≈ 20 → 3 × 20 = 60 ✗"; then "keep 64/3: 3 × 64/3 = 64".

**variant** (chapter "Your turn: a variant"): new figure (same screen centre and size), label "radius 6". L2: A₁A₄ in
green with the 3-step count. L3: A₃A₆ in purple, Q₁ dot; then step around dropping Q₂…Q₁₂ (one pair at a time), purple
dodecagon. L4: goal chip "Area of Q₁Q₂…Q₁₂ = ?".

**try2** (pause, hold 5): countdown 5, variant figure visible.

**variant-answer** (chapter "Variant: the answer"): L1: OA₁, OA₄, "90°", OM with right-angle mark, triangle OMA₁
"45°, 45°, 90°". L2: row "OM = 6/√2 = 3√2". L3: ON, ∠MON "60°", ∠MOQ₁ "30°" (Q₁ is the crossing of A₁A₄ and A₃A₆,
on the bisector of ∠MON). L4: rows "OQ₁ = 3√2 × 2/√3", "OQ₁² = 18 × 4/3 = 24". L5: "3 × 24 = 72" big green, chime at
the end of the line.

**recap** (chapter "Recap", hold 1.5): L1: card "1. Distance from O to each diagonal" (main figure, OM = 4). L2: card
"2. Symmetry → 30-60-90 triangle" (triangle OMP₁). L3: card "3. Dodecagon area = 3 × R²" (R = center-to-corner
distance). L4: `<SignOff start={at('recap', 3, 0.1)} text="Keep exploring!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook **"Think It's 48?"** at 96 px, "48" in red `#ef4343`. Figure big on the right: circle,
dodecagon, all 12 diagonals (darker grey so they read at phone size, 3 px), the purple P dodecagon with light fill
and the 12 purple dots, and a "?" inside it. No answer (no 64, no 64/3, no 8/√3), no captions, no choice row.
Check at scale 0.25.

## Title choice (5 title + thumb-hook pairs)
1. "12 Diagonals Hide a Dodecagon | AMC 10 Geometry" + "Think It's 48?" (chosen)
2. "Think It's 48? Inner Dodecagon Area | AMC 10 Geometry" + "Find the Middle"
3. "A Dodecagon Inside a Dodecagon Star | AMC 10 Geometry" + "Not 48!"
4. "Radius 8, Twelve Diagonals: Find the Area | AMC 10 Geometry" + "Think It's 48?"
5. "The Hidden Dodecagon in a 12-Point Star | AMC 10 Geometry" + "Spot the Trap?"
#1 beat #2: the title promises the puzzle (a hidden shape, a number from the problem) while the thumb carries the trap, so
the two don't repeat each other; #2 spends the title's hook on the same trap the thumb already shows.
Query test: "AMC 10 dodecagon area problem", "regular dodecagon diagonals area", "30-60-90 triangle dodecagon": key words
(AMC 10, dodecagon, diagonals, area, 30-60-90) are in the title or the first 3 description lines.
