# Builder brief: 2026-11-30-tangent-at-midpoint

Question `amc_practice_amc10_mock_test_template:c3-014`. Answer C = 289/30 (verified, `verify.py`). Variant answer 37/6.
58 narration lines. Hook pattern: trap-first (17/2). Sign-off: "You've got this! See you at the next one." -> `SignOff text="You've got this!"`.
Note for the orchestrator: related core idea (center above the tangent point + Pythagoras) appears in
2026-11-19-circle-touches-axes and 2026-11-15-circle-through-rectangle, but this problem is different (needs the altitude
via two Pythagorean triples, the median foot, and the 2R = AM^2/h similar-triangles shortcut). Not a duplicate.

## Figure (math coords, y up; same for every scene)
B=(0,0), C=(56,0), A=(20,15), D=(20,0) foot of the height, M=(28,0), O=(28, 289/30 ~ 9.633),
P=(28, 289/15 ~ 19.267) top of the vertical diameter, Q=(28,15) level with A. R ~ 9.633.
Suggested screen map (figure on the left, equation panel x >= 1300): sx = 290 + 18x, sy = 760 - 18y ->
B(290,760) C(1298,760) A(650,490) D(650,760) M(794,760) O(794,586.6) P(794,413.2) Q(794,490), R = 173.4 px.
Honest-figure notes: the circle really crosses side AC (second point ~ (37.4, 7.7)) and touches AB only at A; draw it true.
Angle A is obtuse (25^2+39^2 < 56^2): do not mark it. Only right angles: at D (height), at M (radius vs BC), angle MAP (sol2), at Q.
Never show 289/30 (or a slider passing it) before sol1-center line 7.

## Scenes
- **intro** (0:00, figure from frame 0: triangle + circle tangent at M, "R = ?"): line 0 a red trap card "17/2 ?" with a red X
  after "It's wrong". Line 1: circle pulses.
- **question**: full question card (KaTeX) + figure by ~8 s. Line 0 label sides 25 (AB), 39 (AC), 56 (BC). Line 1 dot at A,
  tick/label M at midpoint, small "tangent" touch mark. Lines 3-5 choices row A-E (\dfrac): 225/34, 17/2, 289/30, 289/16, 289/15,
  highlight each as read. Line 6 name line.
- **asked**: line 0 highlight A (dot glows) and M (touch point); line 1 pill "tangent at M", goal "R = ?".
- **try1**: pause card, Countdown seconds=5, question + figure visible.
- **sol1-height** (chapter "Solution 1: find the center"): line 0 draw dashed height A->D, right-angle mark at D, label h.
  Line 1 shade triangles ABD (green) and ADC (purple) lightly. Line 3 left triangle labels 15, 20, 25 with "3-4-5 x 5".
  Line 4 right labels 15, 36, 39 with "5-12-13 x 3". Line 5 brace under BC: 20 + 36 = 56 (check). Line 6 row "h = 15, BD = 20".
- **sol1-m**: line 0 brace B->M "28" (56/2). Line 1 segment D->M highlighted, "28 - 20 = 8".
- **sol1-center**: line 0 radius from O down to M with right-angle mark at M. Line 1 O appears on the vertical through M,
  label "R" on OM. Line 2 draw OA (also R), both radii same colour. Line 3 right triangle O-(20,9.633)-A, i.e. horizontal leg
  from O left to x=20 labelled 8, vertical leg up to A labelled "15 - R". Lines 4-7 equation rows on the right panel:
  R^2 = 8^2 + (15-R)^2 ; R^2 = 64 + 225 - 30R + R^2 ; (cancel both R^2 with \cancel) 289 = 30R ; R = 289/30 (answer badge, chime
  at end of line 7, choice C glows).
- **sol2** (chapter "Solution 2: similar triangles"): line 0 draw diameter M->P (vertical), label P; line 1 "MP = 2R".
  Line 2 draw AM and AP, right-angle mark at A (angle MAP). Line 3 dashed level line A->Q, right-angle mark at Q.
  Line 4 label MQ = 15 (show it equals AD = 15, both highlighted). Line 5 shade triangle MQA and triangle MAP, arc on shared
  angle M. Line 6 row MQ/MA = MA/MP. Line 7 highlight triangle ADM (legs 15 and 8). Line 8 "AM = 17" (8-15-17).
  Line 9 row 15/17 = 17/(2R). Line 10 row 2R = 289/15. Line 11 R = 289/30 (green). Line 12 shortcut card:
  "diameter 2R = AM^2 / h".
- **sol2-when**: shortcut card stays; small pill "circle touches a line + known height".
- **traps** (chapter "Common traps"): red trap cards, one per line. Line 0-1: card B 17/2 "AM as diameter": draw the circle on
  diameter AM in red (center (24,7.5), r = 8.5; screen center (722,625), r 153 px): it dips BELOW BC (crosses it), not tangent.
  Line 2: card E 289/15 = 2R (show the diameter MP, "halve it!"). Line 3: card D 289/16 = 17^2/(2*8) vs 17^2/(2*15) = 289/30.
  Line 4: card A 225/34 = (15^2/17)/2: show 15 and 17 swapped vs 17^2/15.
- **variant** (chapter "Your turn: a variant"): new triangle B=(0,0), C=(14,0), A=(5,12), D=(5,0), M=(7,0), center (7, 37/6),
  sides labelled 13, 15, 14, "R = ?". Don't show 37/6.
- **try2**: pause card, Countdown seconds=5.
- **variant-solve**: line 0 height 12, labels 5-12-13 and 9-12-15. Line 1 BD = 5, 5 + 9 = 14, BM = 7. Line 2 DM = 2,
  AM^2 = 4 + 144 = 148. Line 3 2R = 148/12, R = 37/6 (green, chime at end).
- **recap** (chapter "Recap"): line 0 figure with O straight above M + right angle; line 1 card "2R = AM^2 / h";
  line 2 `<SignOff start={at(scene, 2, 0.1)} text="You've got this!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook (red, 96 px): "Think It's 17/2?" (shares no key word with the title "25-39-56 Triangle: Circle's Radius? | AMC 10 Geometry").
Figure big on the right: the triangle with sides 25, 39, 56 labelled, circle through A tangent at M (right-angle mark at M),
radius OM labelled "R = ?". No answer, no choices.
Title pairs considered: (1) "Circle Tangent at the Midpoint: Radius? | AMC 10 Geometry" / "Not 17/2!"; (2) "Through A, Tangent at M:
How Big? | AMC 10 Geometry" / "Find R"; (3) "Think It's 17/2? Find This Radius | AMC 10 Geometry" / "Touch Here"; (4) chosen;
(5) "One Touch Point, One Radius | AMC 10 Geometry Circle" / "Think It's 17/2?". Chosen (4): the problem's own numbers lead the
title and "circle radius" carries the search, while the trap lives on the thumb; beat (3) which spends the trap in both places.
