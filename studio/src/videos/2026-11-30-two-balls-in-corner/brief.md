# Builder brief: 2026-11-30-two-balls-in-corner

Question `amc_practice_amc10_geometry_template:c5-071` (AMC 10, level 5). Answer **6 (choice C)**. Variant answer **12**.
`verify.py` checks everything below (sympy exact; brute-force enumeration of every ball tangent to all four planes shows the
inside ball and the outside ball touching the FACE ABC are both unique). `narration.json` = 60 lines. Hook: trap-first (2√3 = choice A).
Choices on screen: A `2\sqrt3`, B `3\sqrt2`, C `6`, D `4\sqrt3`, E `6\sqrt3` (KaTeX, >= 48 px).
Key numbers: little r = 3 − √3 ≈ 1.27, big R = 3 + √3 ≈ 4.73, height h = 2√3, both balls touch face ABC at the SAME point G = (2,2,2), its centre.
Say/show "little r" and "big R" consistently (use `r` and `R` on screen, R visibly bigger/bolder, two colours: small ball primary green #0cc281, big ball secondary purple #7b61ff).

## Figures

**3D view (question, asked, sol1-diag, sol2)**: oblique projection matching the bank SVG, screen px, y down:
`P(x,y,z) = (430 − 31.2x + 62.4y, 640 + 24x − 62.4z)` (1 unit = 62.4 px along y and z).
O(430,640), A(242.8,784), B(804.4,640), C(430,265.6). Hidden edges OA, OB, OC dashed (as in the bank SVG); face ABC solid outline, lightly tinted.
Edge labels "6" on OA, OB, OC; right-angle marks at O (three small squares).
Small ball: centre (r,r,r) -> (469.6,591.3), draw as a shaded circle radius ~70 px. Big ball: centre (R,R,R) -> (577.6,458.3), shaded translucent circle radius ~260 px (it really is big: R ≈ 4.7 vs edge 6; it sits on the viewer's side of face ABC, so draw it OVER the face, ~35% opacity, outline solid). G (centroid of ABC) -> (492.4,563.2).
Little cube of side r at O (sol1-diag): corners (r,0,0)(390.4,670.4), (0,r,0)(509.1,640), (r,r,0)(469.6,670.4), (0,0,r)(430,560.9), (r,0,r)(390.4,591.3), (0,r,r)(509.1,560.9), far corner (r,r,r)(469.6,591.3) = small centre. For this scene hide the big ball and zoom (scale ~2.5 about O) so the cube is readable.
Diagonal line: from O through G and both centres, extended to (7,7,7) -> (648.4,371.2); dashed amber line.
Right panel for rows: x >= 960.

**Slice view (sol1-height, sol1-radii, sol1-answer, traps)**: the vertical cut through edge OC and the diagonal (the plane x = y). It contains both centres, and both balls appear as true circles. Coordinates (u along the floor toward the middle of AB, z up), 1 unit = 60 px, origin O at screen (140,800): `S(u,z) = (140 + 60u, 800 − 60z)`.
O(140,800); M = middle of AB, u = 3√2 -> (394.6,800); C(140,440). Right triangle O-M-C, slanted side CM = face ABC seen edge-on. Floor line extended right to x ≈ 880.
Diagonal from O at slope 1/√2 (direction (√2,1)): G = (2√2, 2) -> (309.7,680), with a right-angle mark at G (the diagonal IS perpendicular to CM: verified, not a drawing accident).
Small circle centre (r√2, r) -> (247.6,723.9), radius 76 px; big circle centre (R√2, R) -> (541.5,516.1), radius 284 px (spans y 232..800, x 257..825). Both touch line CM at G (309.7,680) and the floor (big one at (541.5,800)).
Label caption on the view: "slice through O, C and the middle of AB". Note: the walls touch the balls outside this slice, so don't draw them touching the left edge OC.
Right panel for rows: x >= 960 (big circle ends at x ≈ 825).

**Flat variant figure** (y up in maths, 1 unit = 32 px, O at screen (160,820)): A(352,820), B(160,628), inside (216.3,763.7) r 56, outside (487.7,492.3) r 327.7 (spans x 160..815, y 165..820: touches both leg lines). Diagonal y = x through both centres, dashed.

## Scenes

- **intro** (figure from frame 0: 3D view, both balls drawn): line 0 a red chip "2√3?" pops near the gap between the centres; line 1 red X over it. Show the dashed segment between the two centres with "?" (no value).
- **question**: full question card (prompt text) + 3D figure by ~8 s, choices row. Line 0 "6" labels + right-angle marks; line 1 small ball fades in and glows green; line 2 big ball fades in (translucent purple) and face ABC flashes; line 3 dashed segment centre-to-centre with "?"; line 4 name line (no visual change needed).
- **asked**: line 0 tint the three right-angle faces as floor (OAB) and walls (OBC, OCA), labels "floor", "wall", "wall"; line 1 highlight small ball + face ABC; line 2 highlight big ball and show the wall/floor planes extended (faint tinted parallelograms beyond the edges). Goal chip "distance between centres = ?".
- **try1**: pause card, `<Countdown seconds={5}>`, question + figure visible.
- **sol1-diag**: zoom on corner, big ball hidden. Line 0 three short perpendicular ticks from the small centre to floor and two walls, each labelled `r`. Line 1 draw the little cube of side r (corners above), centre at its far corner. Line 2 floor diagonal from O to (r,r,0) with row `\sqrt{r^2+r^2} = r\sqrt2`. Line 3 vertical edge r up to the centre, then long diagonal, row `\sqrt{(r\sqrt2)^2 + r^2} = r\sqrt3`. Line 4 zoom out, both balls back, dashed diagonal line through O, small centre, G, big centre; tags `\sqrt3\,r` (green) and `\sqrt3\,R` (purple) from O.
- **sol1-height**: line 0 switch (cross-fade) to the slice view; mark G, label `h` on segment OG. Line 1 show A, B, C equal-distance idea: in the 3D inset (small, top-right of left area or a quick flash before switching) three equal tick marks on OA, OB, OC; right-angle mark at G in the slice. Line 2 rows `V = \tfrac13 \cdot 18 \cdot 6 = 36` (with `[OAB] = \tfrac12\cdot6\cdot6 = 18`). Line 3 `AB = BC = CA = 6\sqrt2` (a 6-by-6 square's diagonal: flash square OA-AB corner). Line 4 `\tfrac{\sqrt3}{4}\cdot 72 = 18\sqrt3` (show `(6\sqrt2)^2 = 72`). Line 5 `\tfrac13 \cdot 18\sqrt3 \cdot h = 36`. Line 6 `h = 2\sqrt3` boxed.
- **sol1-radii**: slice view. Line 0 along the diagonal colour OG as two pieces: O->small centre `\sqrt3\,r` (green), small centre->G `r` (green, radius to tangent point). Line 1 row `\sqrt3\,r + r = 2\sqrt3`. Line 2 rows `r = \dfrac{2\sqrt3}{\sqrt3+1}`, `= \dfrac{2\sqrt3(\sqrt3-1)}{(\sqrt3+1)(\sqrt3-1)} = \dfrac{6-2\sqrt3}{2}`, `r = 3-\sqrt3`. Line 3 O->big centre `\sqrt3\,R` (purple), big centre->G `R` going back. Line 4 rows `\sqrt3\,R - R = 2\sqrt3`, `R = \dfrac{2\sqrt3}{\sqrt3-1} = 3+\sqrt3`. Mention visually: both radii end at the same point G (small pulse at G).
- **sol1-answer**: line 0 bracket the segment between the two centres on the diagonal; line 1 row `\sqrt3\,R - \sqrt3\,r = \sqrt3\,(R-r) = \sqrt3\cdot 2\sqrt3` (show `R - r = 2\sqrt3` just above); line 2 `= 6`, Answer chip "C: 6" + chime at END of line 2.
- **sol2-split**: 3D view, big ball hidden. Line 0 four segments from the small centre to O, A, B, C; line 1 the four pyramids tinted one by one (each face a different tint, its height r drawn as a tick to the face); line 2 row `36 = \tfrac13\, r\,(\text{surface})`; line 3 `\text{surface} = 3\cdot 18 + 18\sqrt3 = 54 + 18\sqrt3`; line 4 `r = \dfrac{108}{54+18\sqrt3} = \dfrac{6}{3+\sqrt3}`. Line 5: big ball, segments from its centre to O, A, B, C; tint the three wall pyramids, then show pyramid on ABC poking out (red outline) with row `\tfrac13 R\cdot(3\cdot18) = 36 + \tfrac13 R\cdot 18\sqrt3`. Line 6 `R = \dfrac{108}{54-18\sqrt3} = \dfrac{6}{3-\sqrt3}`. Line 7 `R - r = \dfrac{6(3+\sqrt3) - 6(3-\sqrt3)}{(3-\sqrt3)(3+\sqrt3)}`, bottom `9-3 = 6`. Line 8 top `6\cdot2\sqrt3`, so `R-r = 2\sqrt3`, then `\sqrt3 \cdot 2\sqrt3 = 6` (soft chime at end). Line 9 small card "touches every face -> split the volume".
- **traps** (red trap cards, slice view behind, dimmed): line 0 card "A: 2√3" with `R - r = (3+\sqrt3)-(3-\sqrt3) = 2\sqrt3`; line 1 on the slice, show R − r as two radius bars side by side (difference 2√3) vs the longer slanted centre-to-centre segment on the diagonal, `\times\sqrt3`. Line 2 card "E: 6√3" with `\sqrt3\,r + \sqrt3\,R = (3\sqrt3-3)+(3\sqrt3+3) = 6\sqrt3` (the two distances from O added); line 3 show both centres on the SAME side of O on the diagonal (arrows from O both pointing the same way). Line 4 card "B: 3√2": in a small 3D inset, segment O to middle of AB = `\sqrt{3^2+3^2} = 3\sqrt2`. Line 5 card "D: 4√3" with `2h = 2\cdot 2\sqrt3 = 4\sqrt3`.
  (`R + r = 6` is NOT a coincidence: both balls touch face ABC at G from opposite sides, so they touch each other; sol1-answer line 3 shows it. E = adding the distances from O.)
- **variant**: flat figure (32 px/unit). Line 0 right triangle OAB with legs "6", right-angle mark at O; line 1 inside circle; line 2 outside circle + legs extended (dashed beyond A and B); line 3 "?" between centres.
- **try2**: pause card, seconds=5, figure visible.
- **variant-answer**: line 0 small square of side r at O, its diagonal `r\sqrt2`; line 1 `AB = 6\sqrt2`, height `h = \tfrac12 \cdot 6\sqrt2 = 3\sqrt2` (perpendicular from O to AB); line 2 `\sqrt2\,r + r = 3\sqrt2 \Rightarrow r = 6 - 3\sqrt2`; line 3 `\sqrt2\,R - R = 3\sqrt2 \Rightarrow R = 6 + 3\sqrt2`; line 4 `\sqrt2\,(R - r) = \sqrt2 \cdot 6\sqrt2 = 12`, chime at end.
- **recap**: key-idea card: small 3D corner with cube and diagonal + text "corner ball -> centre on the diagonal, √3·r from the corner" and a number line O — r-centre — G — R-centre. Line 1 morph the diagonal into a horizontal number line with marks `\sqrt3 r`, `2\sqrt3`, `\sqrt3 R`. Line 2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Think It's 2√3?"** with "2√3" in red (render √ via KaTeX or the glyph). Figure: the 3D view, big: tetrahedron with right-angle marks and "6" labels, small green ball inside, big translucent purple ball outside on face ABC, dashed line between the two centres with a "?" . No answer, no choices.
Title: "Two Spheres, One Corner: How Far Apart? | AMC 10 Geometry" (no shared words with the hook).

## Notes
- Every number said is on screen at that moment (rows above). Captions to 2 lines.
- "root three" consistently; never speak decimals.
- Description in meta.json has a placeholder line "CHAPTERS": replace with the tts.py chapter lines.
