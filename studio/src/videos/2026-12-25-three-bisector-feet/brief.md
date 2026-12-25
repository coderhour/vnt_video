# Builder brief: 2026-12-25-three-bisector-feet

Question `amc_practice_amc10_geometry_template:c5-136` (AMC 10, level 4)
Prompt: Triangle ABC has AB = 5, AC = 12 and BC = 13. The bisectors of ∠A, ∠B and ∠C meet the opposite sides at D, E and F. What is the area of triangle DEF?
Choices: **A 104/17 (correct)** · B 15/2 · C 172/17 · D 182/17 · E 364/17. Variant (3, 4, 5): **10/7**.
Core trick: the angle bisector theorem places D, E, F; then whole minus corner triangles.
Not a duplicate of `2026-12-01-cevian-feet-triangle` (that one is given areas around a point, no bisectors); it shares the "subtract the corners" idea, so Solution 2 here is different.
`verify.py` asserts every number below and prints the coordinates. Line refs = `scene[i]`, 0-based.
Hook pattern: **surprise** (bisectors that never bisect a side), paid off at `sol1-rule[4]` and `traps[1]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

Title + thumb pairs considered:
1. **"These Angle Bisectors All Miss the Middle | AMC 10 Geometry" + "Just a Quarter?"** (dropped in review: the title rules out the midpoint trap; now "How Big Is the Triangle Inside a 5-12-13? | AMC 10 Geometry")
2. "Three Bisectors, One Tilted Triangle | AMC 10 Geometry" + "Not Midpoints!"
3. "The Triangle Inside a 5-12-13 | AMC 10 Geometry" + "Just a Quarter?"
4. "Snip Off Three Corners: What's Left? | AMC 10 Geometry" + "How Big?"
5. "Think It's 15/2? Check the Bisectors | AMC 10 Geometry" + "Not Midpoints!"
The review title keeps the midpoint trap open; the thumb adds the area question (a quarter = the midpoint trap, choice B) without repeating a title word.

## Global rules
- Never show 104/17 as a result or highlight choice A before `sol1-answer[2]`. The plain choice row is fine earlier.
- No lengths for AF, FB, AE, EC, BD, DC and no ratios before their line in `sol1-rule` / `sol1-split`. Never show 172/17, 182/17 or 364/17 as a computed value before `sol2-finish[1]` / `traps[3]` / `traps[4]`.
- "h" gets no value before `sol2-h[1]`.
- The figure is to scale. DE is NOT perpendicular to AC (it leans slightly), and DF is not perpendicular to anything: never draw a right-angle mark at E or F. Right-angle marks only at A, at the feet of the two h segments, and at the foot of the height from A.
- F is only 0.1 unit from the midpoint of AB (2.4 vs 2.5). Whenever a midpoint is shown on AB, use a zoom inset.
- Colours: triangle outline text `#333`; DEF fill primary `#0cc281` at about 25%; bisectors dashed secondary `#7b61ff`; corner A orange, corner B blue, corner C pink (same colours for their terms in equations); traps `#ef4343`; answer `#21c45d`.
- Maths in KaTeX, `\dfrac`, digits ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figure (maths plane, y up; equal scale on both axes)
A(0, 0), B(0, 5), C(12, 0), D(60/17, 60/17), E(10/3, 0), F(0, 12/5). Bisectors AD, BE, CF cross at I(2, 2). Foot of the height from A on BC: G(300/169, 720/169) ≈ (1.775, 4.260). Midpoints: BC (6, 2.5), AC (6, 0), AB (0, 2.5).
Three views, one helper each:
- `W` (intro, wide): (180 + 130x, 800 − 130y): A(180,800) B(180,150) C(1740,800) D(639,341) E(613,800) F(180,488); midpoints (960,475) (960,800) (180,475).
- `P` (default, left): (110 + 70x, 640 − 70y): A(110,640) B(110,290) C(950,640) D(357,393) E(343,640) F(110,472) I(250,500) G(234,342). Right panel x 1010–1880. Side labels "5" left of AB, "12" below AC (keep clear of E), "13" above BC.
- `Z` (sol2 only, zoomed left part): (160 + 140x, 800 − 140y): A(160,800) B(160,100) D(654,306) E(627,800) F(160,464). Clip at x = 6 (screen 1000) with a fading edge and an arrow "to C". Panel x 1060–1880. The foot of h on AC is (654, 800), 27 px right of E, just OUTSIDE base AE: put label E to the lower left, draw a thin dotted extension from E to the foot.
Point labels: D upper right, E below, F left. Arc pairs at A, B, C mark equal half-angles (one arc style per corner).

## Scenes
- **intro** (view W, no card): frame 0 has the triangle, all three dashed bisectors, equal-angle arcs, side labels 5, 12, 13, points D, E, F. [0] arcs pulse corner by corner. [1] grey hollow midpoint dots pop on the three sides, D, E, F pulse next to them; a ×4 inset around (0, 2.45) shows F just below the midpoint. No distances printed.
- **question** (view P): full prompt card + choices row A–E on the right from the scene's first frame, DEF shaded. [0] sides highlight as named. [1] bisectors draw A→D, B→E, C→F. [2] DEF pulses, sweep "area of triangle DEF". [3] name line, no wordmark.
- **asked**: [0] "5² + 12² = 25 + 144 = 169 = 13²", right-angle mark at A. [1] "½ · 5 · 12 = 30", whole triangle tints, then only DEF stays, "= ?".
- **try1**: pause card, question and figure still visible.
- **sol1-plan**: [0] DEF wobbles, "base? height?". [1] row "DEF = 30 − corner A − corner B − corner C"; triangles AFE, BDF, CDE tint in their colours as named and slide out a little, then back. [2] D, E, F pulse with "?" on the six side pieces.
- **sol1-rule** (only bisector AD stays; hide E, F, DEF): [0] perpendiculars from D to AB (to (0, 60/17)) and to AC (to (60/17, 0)), equal ticks, right-angle marks. [1] label both "h"; tint ABD and ACD in two colours. [2] "ABD = ½·5·h", "ACD = ½·12·h", "ABD : ACD = 5 : 12". [3] fade the h's; draw the height A→G with right-angle mark on BC, "same height from A", "ABD : ACD = BD : DC". [4] "BD : DC = 5 : 12", 5 and 12 fly from sides AB, AC onto BD, DC. [5] titled card "Angle bisector theorem: the two pieces match the two sides next to the angle".
- **sol1-split**: [0] bisector BE only, sides 5 and 13 glow, "AE : EC = 5 : 13". [1] AC as an 18-part bar, "AE = 5/18 · 12 = 60/18 = 10/3". [2] bisector CF only, sides 12 and 13 glow, "AF : FB = 12 : 13". [3] AB as a 25-part bar, "AF = 12/25 · 5 = 60/25 = 12/5". Afterwards a small key stays: "BD : DC = 5 : 12, AE : EC = 5 : 13, AF : FB = 12 : 13".
- **sol1-cornerA**: AFE filled. [0] legs labelled 12/5 and 10/3. [1] "½ · 12/5 · 10/3 = ½ · 8 = 4".
- **sol1-cornerB**: [0] fill ABD, "BD = 5 of 5 + 12 = 17 parts". [1] "ABD = 5/17 · 30 = 150/17" (note "same height from A"). [2] draw DF, AFD part fades, BDF stays; "BF = 13 of 12 + 13 = 25 parts" (note "same height from D"). [3] "13/25 · 150/17 = 78/17" (150/25 = 6, 6 · 13 = 78).
- **sol1-cornerC**: [0] fill ACD, "ACD = 12/17 · 30". [1] "= 360/17"; draw DE. [2] ADE part fades, CDE stays; "13/18 · 360/17 = 260/17" (360/18 = 20, 20 · 13 = 260); note "CE = 13 of 18 parts, same height from D".
- **sol1-answer**: [0] "30 = 510/17", "4 = 68/17". [1] "510/17 − 68/17 − 78/17 − 260/17", corners leave the figure as each term is said. [2] "= 104/17", badge A, chime at the end of the line.
- **sol2-shape** (view Z; no corner B / C colours): [0] outline A→F→D→E→A. [1] split along FE: green DEF + orange corner A; "DEF = AFDE − 4". [2] fade FE, draw AD; tint AFD and ADE, bases AF and AE thick. [3] h from D to AB and to AC, equal ticks; note "D is on the bisector of ∠A".
- **sol2-h**: view P thumbnail of the whole triangle split by AD. [0] "½ · 5h + ½ · 12h = 30". [1] "5h + 12h = 60" → "17h = 60" → "h = 60/17".
- **sol2-finish** (view Z): [0] "12/5 + 10/3 = 36/15 + 50/15 = 86/15". [1] "½ · 86/15 · 60/17 = 172/17" (in-between: "86 · 2 / 17", from 60/30 = 2). [2] corner A removed, "172/17 − 68/17 = 104/17 ✓". [3] pill "right angle? use one height + one corner".
- **traps** (view P left, one card at a time right, red): [0] B: the midpoint triangle in red over the figure, "¼ · 30 = 15/2". [1] "5 ≠ 12, 5 ≠ 13, 12 ≠ 13", midpoints vs D, E, F with the F inset. [2] C: green + corner A lit, "104/17 + 68/17 = 172/17" (note "that's the shape AFDE"). [3] D: green + corner B, "104/17 + 78/17 = 182/17". [4] E: green + corner C, "104/17 + 260/17 = 364/17".
- **variant**: card "AB = 3, AC = 4, BC = 5. The bisectors of ∠A, ∠B, ∠C meet the opposite sides at D, E, F. Area of DEF?" Figure (130 + 190x, 740 − 190y): A(130,740) B(130,170) C(890,740) D(456,414) E(415,740) F(130,487). True points: D(12/7, 12/7), E(3/2, 0), F(0, 4/3). No lengths on the pieces, no right-angle mark yet.
- **try2**: pause card, card + figure visible.
- **variant-sol**: [0] right-angle mark, "½ · 3 · 4 = 6", "AF = 4/9 · 3 = 4/3" (AF : FB = 4 : 5). [1] "AE = 3/8 · 4 = 3/2" (AE : EC = 3 : 5), "corner A = ½ · 4/3 · 3/2 = 1". [2] "½ · 3h + ½ · 4h = 6", "7h = 12", "h = 12/7". [3] "4/3 + 3/2 = 17/6", "½ · 17/6 · 12/7 = 17/7". [4] AFDE outlined, "17/7 − 1 = 10/7", answer badge, chime at the end.
- **recap**: [0] original figure, bisector AD, "BD : DC = AB : AC". [1] corners slide away, DEF stays, "whole − corners". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Just a **Quarter?**" (96 px, "Quarter?" in red). Figure on the right, big: triangle ABC with side labels 5, 12, 13, three dashed purple bisectors, DEF filled green with a white "?". No point labels, no choices, no 104/17.
