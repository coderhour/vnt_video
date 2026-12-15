# Builder brief: 2026-12-15-bisector-tangent-circle

Question `amc_practice_amc10_geometry_template:c3-006` (AMC 10, level 5). Answer **24** (choice C, index 2).
`verify.py` asserts every number below. `narration.json` (60 lines) is the contract: no maths or meaning changes.
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: "Do not create mp4 yet and only for vnt repo").

Hook pattern: **real-world setup** (triangle garden, round pond). Sign-off text: "Happy solving!".
Title: "Bisector Meets a Tangent Circle: Find PQ | AMC 10 Geometry". **Thumb hook: "Think It's 18?"** (18 in red).

## The figure (maths coords, y up; the triangle IS right-angled at B: 27-36-45 = 9 x 3-4-5)
- B (0,0), C (27,0), A (0,36). D (12,0) (bisector foot). Circle centre O (12,20), r = 20.
- P (0,4) on AB, Q (24,4) on AC. PQ is horizontal (parallel to BC), length 24.
- Circle spans x in [-8, 32], y in [0, 40]: it pokes above A (top y = 40) and left of B (x = -8). Leave room.
- Suggested screen mapping: 17 px per unit, origin B at screen (396, 820) (y down = 820 - 17y):
  A (396, 208), C (855, 820), D (600, 820), O (600, 480), r = 340 px, P (396, 752), Q (804, 752), circle top y = 140.
  Left half for the figure, equation rows on the right panel from x ~ 980 to <= 1880. Stage stays above y ~ 860.
- Bisector AD: dashed purple (#7b61ff) with two equal small angle arcs at A. Circle: primary green (#0cc281) stroke.
- Tangent at D: a small tick / "touches" dot at D; the circle sits above BC and never crosses it.
- The figure is honest (all true): the right angle at B and PQ parallel to BC are real. But:

## Never-show-before rules
- No "24" anywhere (label, readout, highlighted choice) before `sol1-similar` line 5.
- No right-angle mark at B, no coordinates, no "3-4-5" before `sol2-setup` line 0.
- No BP = 4 / CQ = 5 / AP / AQ labels before `sol1-power` (BP at line 3, CQ at line 4, AP/AQ at line 5).
- No BD = 12 / CD = 15 labels before `sol1-split` line 3.
- No "parallel" arrows on PQ / BC before `sol2-points` line 6 (and recap line 1 says it in general).
- Thumb: never 24.

## Scenes (line numbers 0-based within the scene)
**intro** (chapter "The question", figure on screen from frame 0)
- 0: the triangle drawn as a garden-ish outline (plain triangle is fine; a faint green fill), the circle as the "pond" touching BC at D and through A. Small "fence" labels optional, no extra text.
- 1: pulse P and Q (orange dots), a dashed "?" segment P to Q.

**question**
- 0 "Hi, I'm Vantee." (shared name clip, no other visual change).
- 1-2: side labels appear as spoken: AB = 36 (left side), AC = 45 (hypotenuse), BC = 27 (bottom). Full question card on the right by ~8 s.
- 3: draw bisector AD (dashed purple), equal angle arcs at A, label D.
- 4: circle self-draws through A, touching BC at D.
- 5: P and Q pop on AB and AC.
- 6: choice row (A 18, B 21, C 24, D 32, E 36) as `Choices` with Tex, no highlight.

**asked**
- 0: highlight BC in green with a tiny "tangent at D" tag; the circle stays above it.
- 1: PQ highlighted orange with "?" ; goal chip "PQ = ?".

**try1** pause, `<Countdown seconds={5}>`, figure + choices visible.

**sol1-split** (chapter "Solution 1: bisector, then power of a point")
- 0: bisector glows; theorem card "BD : DC = AB : AC".
- 1: row "36 : 45 = 4 : 5" (AB and AC side labels pulse).
- 2: BC split into 9 equal tick segments of 3 (tick marks along BC, count 1..9 quickly or a "9 parts x 3" label).
- 3: colour 4 parts (BD) and 5 parts (DC) differently; labels BD = 12, CD = 15.

**sol1-power**
- 0: from B: tangent BD (green) and secant B -> P -> A (purple) highlighted.
- 1: rule card: "tangent^2 = near piece x whole".
- 2: row `BD^2 = BP \cdot BA`.
- 3: row `12^2 = 144 = BP \cdot 36 \Rightarrow BP = 4`; label BP = 4 on the figure.
- 4: from C: tangent CD and secant C -> Q -> A highlighted; row `15^2 = 225 = CQ \cdot 45 \Rightarrow CQ = 5`; label CQ = 5.
- 5: rows `AP = 36 - 4 = 32`, `AQ = 45 - 5 = 40`; labels on the figure.

**sol1-similar**
- 0: shade small triangle APQ (light orange) inside ABC (outline).
- 1: row `\dfrac{AP}{AB} = \dfrac{32}{36} = \dfrac{8}{9}`.
- 2: row `\dfrac{AQ}{AC} = \dfrac{40}{45} = \dfrac{8}{9}` with a check.
- 3: angle A arc highlighted (shared angle); "SAS similar" chip.
- 4: row `PQ = \dfrac{8}{9}\cdot BC`; PQ and BC both highlighted.
- 5: row `\dfrac{8}{9}\cdot 27 = 24`, answer badge "PQ = 24" (choice C) with chime at END of the line.

**sol2-setup** (chapter "Solution 2: the hidden right angle")
- 0: rows `27, 36, 45 \;\div 9 \to 3, 4, 5`; then right-angle mark at B pops.
- 1: highlight sides BC (27) and AB (36) meeting at B.
- 2: axes fade in through B (x along BC, y along BA); B (0,0), C (27,0) labels.
- 3: A (0,36), D (12,0) labels.

**sol2-center**
- 0: vertical dashed line up from D; centre O moves up it (O is at (12,20), but don't label 20 yet: label "(12, r)").
- 1: label O = (12, r); radii OD (down) and OA drawn, both labelled r.
- 2: right triangle from O to A: horizontal leg 12, vertical leg 36 - r (from O up to A's height), hypotenuse OA = r.
- 3: row `12^2 + (36 - r)^2 = r^2`.
- 4: rows `144 + 1296 - 72r + r^2 = r^2` (r^2 struck on both sides with `\cancel`), `1440 = 72r`, `r = 20`. O label becomes (12, 20).

**sol2-points**
- 0: highlight AB (the y-axis); horizontal segment from O to the y-axis labelled 12.
- 1: right triangle 12, 16, 20 drawn twice: up to A and down to P (vertical legs 16 each, hypotenuse = radius 20). Row `12^2 + 16^2 = 20^2`.
- 2: "20 + 16 = 36 -> A", "20 - 16 = 4 -> P (0, 4)". Label P (0,4).
- 3: mirror line x = 12 (dashed, through O and D); P reflects to (24, 4) (ghost dot travels across horizontally).
- 4: row `y = 36 - \tfrac{4}{3}x`, at x = 24: `36 - 32 = 4` with a check; the point sits on AC.
- 5: note "a line meets a circle at most twice: A and Q", label Q (24, 4).
- 6: PQ drawn horizontally at height 4, row `PQ = 24 - 0 = 24`; parallel arrows on PQ and BC may appear here. Answer badge again (chime at end).
- 7: two-column card: "Right angle? -> coordinates" / "No right angle? -> power of a point".

**traps** (chapter "Common traps"): one red trap card per line, figure small on the left.
- 0-1: Choice A: `27 - 4 - 5 = 18` (red X). Line 1: highlight BP on AB and CQ on AC (not on BC) to show they are on the other sides.
- 2: Choice D: `\dfrac{8}{9}\cdot 36 = 32` X; highlight that PQ pairs with BC (same colour), AB crossed.
- 3: Choice E: `\dfrac{32 + 40}{2} = 36` X.
- 4: Choice B: `\dfrac{7}{9}\cdot 27 = 21` X, small side note `BP = 8 \Rightarrow AP = 28,\ \tfrac{28}{36} = \tfrac{7}{9}` with the real "BP = 4" in green.

**variant** (chapter "Your turn: a variant")
- 0: new figure (not right-angled; B is obtuse). Coords: B (0,0), C (12,0), A (-2, 7.746) (= (-2, sqrt 60)), D (4,0), O (4, 6.197), r = 6.197, P (-0.5, 1.936), Q (8.5, 1.936). Suggested 55 px/unit. Labels AB = 8, AC = 16, BC = 12, PQ = ? Do NOT draw a right-angle mark. No 9 on screen.

**try2** pause, `<Countdown seconds={5}>`, the variant figure visible.

**variant-answer**
- 0: `8 : 16 = 1 : 2`, BC split 4 | 8 (BD = 4, CD = 8).
- 1: `4^2 = 16 = BP \cdot 8 \Rightarrow BP = 2`.
- 2: `8^2 = 64 = CQ \cdot 16 \Rightarrow CQ = 4`.
- 3: `AP = 6,\ AQ = 12`, `\dfrac{6}{8} = \dfrac{12}{16} = \dfrac{3}{4}`.
- 4: `\dfrac{3}{4}\cdot 12 = 9`, badge "PQ = 9" (chime at end).

**recap** (chapter "Recap")
- 0: three-step strip: "Bisector splits BC" -> "Power of a point from B and C" -> "Scale BC".
- 1: original figure with parallel arrows on PQ and BC; note `\dfrac{BP}{BA} = \dfrac{CQ}{CA}` (same ratio both sides).
- 2: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`, 1280x720)
- Chip "AMC 10 Practice". Hook 96 px: "Think It's **18**?" (18 in red #ef4343). No other words.
- Figure big on the right: the triangle with side labels 36, 45, 27, the dashed purple bisector AD, the green circle through A tangent at D, P and Q dots, PQ in orange with a "?". No right-angle mark, no 24, no choice row, no captions.
