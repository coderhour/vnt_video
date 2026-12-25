# Brief: 2026-12-24-pulley-belt-3-and-9

Question amc_practice_amc10_geometry_template:c5-117. Answer E = 12√3 + 14π. Variant (radii 3 and 15, centers 24 apart) = 24√3 + 22π. Hook pattern: trap-first ("half of each pulley", choice C). Sign-off: "Now go try the variant again without me!".
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py.

## Figure (maths units, y up; true to scale, so keep the same px per unit on both axes)
- Small circle: center O1 (0,0), radius 3. Big circle: center O2 (12,0), radius 9. Dashed center line O1-O2, "12".
- The two pulleys TOUCH each other at (3,0), because 3 + 9 = 12 (same in the bank's figure). Draw them touching: no gap, no overlap. The variant's pulleys do not touch (3 + 15 < 24).
- Tangent points: small T1 (-1.5, 2.598), T1' (-1.5, -2.598); big T2 (7.5, 7.794), T2' (7.5, -7.794). Straight pieces T1-T2 and T1'-T2'.
- Belt curves: small pulley = the LEFT arc from T1 through (-3,0) to T1' (120°). Big pulley = the RIGHT arc from T2 through (21,0) to T2' (240°). Check the arc flags: the small arc is the minor arc, the big one is the major arc.
- After the slide: S (9, 5.196) on the big radius O2-T2, with O2-S = 6 and S-T2 = 3. O1-S is the slid piece, 6√3 long. Right triangle O1-S-O2, right angle at S.
- Flipped copy: the mirror image of O2 across line O1-S is F (6, 10.392). Triangle O1-O2-F has all sides 12; S is the midpoint of O2-F.
- Solution 2: P (-6, 0). P-T1 = 3√3, P-T2 = 9√3, P-O1 = 6, P-O2 = 18.
- Views: BASE x -3.5..21.5, y -9.5..9.5, about 36 px per unit (900 × 684). FLIP view needs y up to 11 (use about 33 px per unit). POINT-P view x -7..21.5, about 32 px per unit. Figure left, work rows in a right panel; nothing below y = 860 on the stage.
- Colors, fixed all video: straight pieces purple #7b61ff; big curved piece green #0cc281; small curved piece orange; right triangle light yellow fill. Pulleys are pale discs with a thin grey rim, belt stroke thick. Red only for traps.
- Labels "3" and "9" go on the vertical radii (small one down from O1, big one up from O2, as in the bank's figure) until sol1-slide, then on the radii to T1 and T2. The vertical radii disappear there.

## Never show X before line Y
- "wrap = 120° / 240°" as a belt angle: not before their own lines (240° at sol1-big line 3, 120° at sol1-small line 2). The 120° at sol1-big line 2 is the EMPTY part: label it "no belt".
- 60°: not before sol1-flip line 3. 6√3: not before sol1-flip line 5. S, the slid piece, the 6: not before sol1-slide lines 4-5.
- 14π, or choice E highlighted: not before sol1-small line 5. (In `question` all five choices show, unmarked.)
- P, 6, 18: not before their lines in sol2-point. During variant and try2 show only 3, 15, 24, never 12, 60° or the answer.
- Trap states (half-and-half belt) always carry a red ✗ or a dashed red stroke, never the solid belt colors.

## Scenes
- intro: frame 0 = full BASE figure with belt, 3, 9, 12. Line 1: a dashed RED vertical diameter on each pulley, with the far half arcs glowing red (left half of the small, right half of the big), "½ ?" on each. Line 2: true touch points pop; on the big pulley the touch point sits LEFT of the red diameter, on the small pulley also LEFT of it. So the belt covers more than half of the big one and less than half of the small one; the mismatch is the visual. "Belt = ?".
- question: card with the full question text; figure alongside; whole question on screen from line 1. Line 1 pulses 3 and 9; line 2 pulses 12, then the belt runs around once; lines 3-5 choices appear A,B / C,D / E: A 12√3 + 10π, B 6√3 + 14π, C 12√3 + 12π, D 24 + 12π, E 12√3 + 14π. Line 6 calm.
- asked: line 1 the four belt parts pull apart slightly / light up in order (purple, purple, green, orange) with count 1-4. Line 2 fold flash across the center line; list "one straight length?", "big angle?", "small angle?".
- try1: question, choices and figure visible, Countdown 5.
- sol1-slide: line 1 draw O1-T1 (3) and O2-T2 (9). Line 2 square marks at T1 and T2. Line 3 parallel arrows on both radii. Line 4 a copy of T1-T2 slides along the radius direction to O1-S (a pure translation by (1.5, -2.598), i.e. right and down; leave a ghost at the belt). Line 5 split O2-T2 into S-T2 "3" and O2-S "6", row "9 − 3 = 6"; fill triangle O1-S-O2, square mark at S.
- sol1-flip: line 1 labels 12 (hypotenuse O1-O2) and 6; "6 = ½ · 12". Line 2 the triangle flips across O1-S (scale through the line, or fade in the mirrored copy; never a distorted in-between shape with labels), F appears; labels: O1-O2 = 12, O1-F = 12, O2-F = 6 + 6 = 12. Line 3 "60°" arc at O2 between O2-O1 and O2-S. Line 4 fade the copy; row "12² − 6² = 144 − 36 = 108". Line 5 "√108 = √(36 · 3) = 6√3", label on O1-S and on T1-T2. Line 6 "2 × 6√3 = 12√3", bottom piece lights too; this row is pinned as "Straight: 12√3".
- sol1-big: line 1 at O2 draw radii to T2 and T2' and two 60° arcs, one above and one below the center line. Line 2 the 120° sector facing the small pulley turns grey "no belt"; row "360° − 120°". Line 3 "= 240°", "240/360 = 2/3", green arc sweeps from T2 round the right to T2'. Line 4 "2/3 × 18π = 12π" with small note "circle: 2 · π · 9 = 18π". Pin "Big: 12π".
- sol1-small: zoom a little on the small pulley, but keep O2's radius in view. Line 1 center line EXTENDED left (dashed) to (-3,0) and beyond; parallel arrows on O1-T1 and O2-T2; matching 60° marks: at O2 between O2-T2 and the center line going left, at O1 between O1-T1 and the extension going left. Line 2 the mirror 60° below, "60° + 60° = 120°", orange arc T1 to T1'. Line 3 "120/360 = 1/3", "circle: 2 · π · 3 = 6π", "1/3 × 6π = 2π". Pin "Small: 2π". Line 4 the three pinned rows stack: "12√3 + 12π + 2π". Line 5 "= 12√3 + 14π", Answer E, chime at line end.
- sol2-point: POINT-P view. Line 1 the straight pieces extend left past T1 and T1' to P. Line 2 triangles P-T1-O1 (small) and P-T2-O2 (large), square marks at T1 and T2, shared angle at P (do NOT write 30°). Line 3 "9 ÷ 3 = 3", "×3" badge. Line 4 number bar under the figure from P to O2 cut into 3 equal parts: P-O1 is part 1, O1-O2 is parts 2 and 3, labeled "2 parts = 12". Line 5 "1 part = 6", "P to O1 = 6", "P to O2 = 6 + 12 = 18".
- sol2-finish: line 1 rows "3 = ½ · 6", "9 = ½ · 18", mini recap of the flip picture, 60° at O1 and O2 (both open toward P, i.e. to the left). Line 2 orange 60° + 60° = 120° at O1, belt arc glows. Line 3 the grey 120° at O2, then "360° − 120° = 240°". Line 4 "√(18² − 9²) = √243 = 9√3" along P-T2 and "√(6² − 3²) = √27 = 3√3" along P-T1. Line 5 "9√3 − 3√3 = 6√3" on T1-T2 with a check, then "12√3 + 12π + 2π = 12√3 + 14π" ✓. Line 6 pill "radii 1 : 3".
- traps (one red card per line, choice value large): line 1 C "12√3 + 9π + 3π = 12√3 + 12π", half-and-half picture, and a tiny two-equal-pulleys picture with a green check "half works here". Line 2 D "2 × 12 + 9π + 3π = 24 + 12π". Line 3 the right triangle, "12 = longest side", "straight piece = 6√3 < 12". Line 4 A "12√3 + 1/3 · 18π + 2/3 · 6π = 12√3 + 6π + 4π = 12√3 + 10π", "big pulley → big angle: 240° > 120°". Line 5 B "6√3 + 14π", only the top piece purple, the bottom one flashing.
- variant / try2: O1 (0,0) r 3; O2 (24,0) r 15; T1 (-1.5, ±2.598), T2 (16.5, ±12.990); view x -4..40, about 21 px per unit. Labels 3, 15, 24. Countdown 5 in try2.
- variant-sol: S (18, 10.392). Line 1 triangle, "15 − 3 = 12 = ½ · 24", "60°". Line 2 "√(24² − 12²) = √432 = 12√3", "2 × 12√3 = 24√3". Line 3 "2/3 × 30π = 20π". Line 4 "1/3 × 6π = 2π". Line 5 "24√3 + 22π", chime at line end.
- recap: BASE figure with the yellow triangle; line 1 label the leg "difference of radii"; line 2 label the hypotenuse "distance between centers", then the other leg "straight piece" and the angle glow. Note under it: "Is one leg half of the hypotenuse? Then 60°." Line 3 `<SignOff text="Now go try the variant again without me!" />`.
- Fractions in rows use \dfrac at ≥ 48 px digits.

## Thumb
Chip "AMC 10 Practice". Hook "Half each?" with "Half" in red (#ef4343). Figure: BASE view, big, thick belt, pale discs, labels 3, 9, 12, and the red dashed vertical diameter on both pulleys. No angles, no 6, no 60°, no √3 or π, never the answer.

Title / thumb pairs considered:
1. "Pulleys of Radius 3 and 9: Belt Length? | AMC 10 Geometry" / "Half each?" (chosen)
2. "One Tight Belt, Two Pulleys: How Long? | AMC 10 Geometry" / "Half each?"
3. "This Belt Never Hugs Half | AMC 10 Geometry" / "Which hugs more?"
4. "Belt Around Two Circles: The Slide Trick | AMC 10 Geometry" / "Wrap it up!"
5. "Pulleys 12 Apart: How Much Belt? | AMC 10 Geometry" / "It's not 24"
Pair 1 beats pair 2: it carries the problem's own numbers and the search words "radius" and "belt length", and the thumb names the real trap in different words.
