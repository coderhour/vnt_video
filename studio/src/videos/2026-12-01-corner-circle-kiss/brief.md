# Build brief: 2026-12-01-corner-circle-kiss

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c2-022` (difficulty 5). Answer **20/9** (choice B,
index 1). Variant (legs AC = 12, BC = 5, circle in corner A) answer **52/25**. App-first: `meta.json` has `"mp4": "pending"`
(description has a `CHAPTERS` placeholder line: replace it with the tts.py chapter list).
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860.

Bank prompt (verbatim on the question card): "In right triangle \(ABC\), \(\angle C=90^\circ\), \(AC=8\) and \(BC=6\). A circle lies
inside angle \(BAC\) and touches lines \(AB\) and \(AC\). It also touches the circle through \(A\), \(B\) and \(C\) from the inside.
What is its radius?" Choices A-E: \(\dfrac95\), \(\dfrac{20}{9}\), \(\dfrac73\), \(\dfrac{12}{5}\), \(\dfrac52\) (use `\dfrac`, >= 48 px).

Hook pattern: **trap-first** (assigned; fits: 5/2 is the bank's noted trap, the matching circle in corner B).
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="Keep exploring!" />`.
Title: "6-8-10 Triangle: The Circle in Corner A | AMC 10 Geometry". Thumb hook: **"Think It's 5/2?"** (no shared words).
Why it beat the runner-up ("Not 5/2! The Circle Tucked in Corner A | AMC 10 Geometry" + thumb "Wrong Corner?"): the trap
reads louder as a big red thumb number, and the title then spends its words on searchable facts (6-8-10 triangle, circle, corner).

## Main figure (maths plane, y up; unit = 72 px)
screen(x, y) = (212 + 72x, 686 - 72y). Figure lives in x 140..860; right panel x 960..1880 for KaTeX rows (>= 52 px).
- C (0,0) -> (212,686); A (8,0) -> (788,686); B (0,6) -> (212,254). Right-angle box at C. Labels A, B, C 52 px outside the corners.
  Side labels "8" under AC (500,740), "6" left of BC (160,470).
- Big circle (circumcircle): centre O (4,3) -> (500,470), radius 5 -> 360 px (spans x 140..860, y 110..830). Dark grey `#333`, 3 px.
- Small circle (answer): centre P (4/3, 20/9) -> (308,526), radius 20/9 -> 160 px. Primary `#0cc281`, 4 px.
  Touch points: K on AC (4/3,0) -> (308,686); L on AB (8/3,4) -> (404,398); T on big circle (-4/5, 8/5) -> (154,571)
  (left of BC, on arc BC away from A; the small circle bulges out past side BC, which is correct).
- Bisector of angle A: A -> D (0, 8/3) -> (212,494). Secondary `#7b61ff` dashed 3 px.
- Incircle (sol2 only): centre I (2,2) -> (356,542), radius 2 -> 144 px, secondary dashed. It nearly overlaps the small circle
  (radii 2 vs 2.22, centres 0.7 units apart): draw it dashed and thinner so the two never read as one shape.
- Altitude from C (traps only): foot H (72/25, 96/25) -> (419,410), length 24/5.
Coordinates checked: nothing in the figure looks perpendicular, equal or tangent that isn't (P, I, A all on the bisector by design).

## Scenes
- **intro** (chapter "The question", from frame 0): full figure (triangle + big circle + small circle as in the bank figure),
  no answer. L1: big red chip "5/2 ?" near top right, then a red cross on it (`#ef4343`). L2: flash a faint ghost circle
  in corner B (centre (2.5,1) -> (392,614), r 180 px, red dashed) then fade it; pulse corner A (green glow) on "the right one".
- **question**: question card (prompt KaTeX, right panel) with the figure left by ~8 s. L1 highlight right-angle box at C;
  L2 highlight AC "8" and BC "6"; L3 highlight sides AB and AC (green) + angle arc at A; L4 highlight big circle outline, then
  "r = ?" next to the small circle; L5-L6 choice row (A-E, `\dfrac`); L7 name line, no visual change.
- **asked**: L1 sides AB, AC thicken green, small circle glows; L2 a spark at T where the circles kiss; label "r" radius segment
  P -> K (vertical, from (308,526) down to (308,686)).
- **try1** (pause, hold 5): figure + choices stay, `<Countdown seconds={5}>`.
- **sol1-setup** (chapter "Solution 1: coordinates"): axes appear through C (x right, y up). L1 coordinate labels
  C(0,0), A(8,0), B(0,6) one by one. L2 right angle at C + segment AB marked "diameter" (secondary). L3 row
  "AB = 10 (3-4-5 × 2)" and "R = 5". L4 dot O at (500,470) labelled "O (4, 3)", radius OA drawn, label 5.
- **sol1-bisector**: L1 two equal perpendiculars "r" from a moving centre to AB and AC (show 2 tick marks: equal). L2 draw the
  bisector A -> D. L3 D appears on BC, label D; row "CD : DB = AC : AB = 8 : 10". L4 row "CD = 8/18 × 6 = 8/3"; label
  "8/3" on CD. L5 step arrows from A: "left 8" along AC then "up 8/3" to D; then row "left 3 : up 1" (a small 3-by-1 step
  staircase on the bisector near A).
- **sol1-center**: L1 from A, arrow "left 3r" along AC to K, then "up r" to P. L2 label "P (8 − 3r, r)" (KaTeX).
- **sol1-equation**: L1 segment P-O (red dashed) labelled "5 − r"; show R = 5 as O -> T through P (O to T is 5, P to T is r).
  L2 right triangle with legs from P: horizontal "4 − 3r", vertical "3 − r" (right-angle mark at (500,526)), hypotenuse P-O.
  L3 row \((4-3r)^2 + (3-r)^2 = (5-r)^2\). L4 row "25 − 30r + 10r² = " (left side). L5 "= 25 − 10r + r²". L6 rows
  "9r² = 20r" then "r = 20/9" (one row each). L7 answer reveal: choice B chip goes green, `Answer` with chime at END of L7.
- **sol1-check**: L1 legs labelled 8/3, 7/9, hyp 25/9 on the P-O triangle. L2 row "(24, 7, 25) ÷ 9" with a green check.
- **sol2** (chapter "Solution 2: the incenter shortcut"): L1 draw incircle (dashed secondary) touching all 3 sides.
  L2 row "r_in = (6 + 8 − 10)/2". L3 "= 2", dot I (356,542) labelled "I (2, 2)". L4 mark K (308,686) and L (404,398), draw
  chord K-L (secondary); its midpoint lands exactly on I (pulse I). L5 label "t" on A-K and on A-L (equal tick marks);
  label "height 0" at K. L6 small slope triangle on AB near A: "1 along, 3/5 up"; label "height 3/5 t" at L.
  L7 rows "midpoint height = 3/10 t = 2" then "t = 20/3". L8 P above K, staircase "left 3, up 1"; row "r = t/3".
  L9 row "r = 20/9" green. L10 small card "Pick it: you know the incenter fact, want speed".
- **traps** (chapter "Common traps"): number line 1.8 .. 2.6 at the bottom of the right panel (above y 860) with ticks
  9/5, 20/9 (green), 7/3, 12/5, 5/2; left side tag "floats inside", right side tag "pokes out". On the figure, swap in
  each trap circle (red, 3 px) along the bisector, centre (8 − 3r, r):
  L1 rule card "centres apart = 5 − r" (keep up all scene).
  L2 (E, 5/2): corner-B circle centre (2.5,1) -> (392,614), r 180 px, with B's bisector dashed; red card "E: 5/2 = corner B".
  L3 (5/2 in corner A): centre (0.5,2.5) -> (248,506), r 180 px; it crosses the big circle near T: shade the overlap red;
  P-O segment labelled "too far".
  L4 (A, 9/5): centre (2.6,1.8) -> (399,556), r 130 px, next to the dashed incircle (r 144); gap to the big circle shown
  with a little "no touch" arrow; card "9/5 < 2".
  L5 (D, 12/5): altitude C-H drawn (to (419,410)), "24/5" label, half of it bracketed "12/5"; then circle centre (0.8,2.4) ->
  (270,513), r 173 px, pokes out (red overlap).
  L6 (C, 7/3): centre (1, 7/3) -> (284,518), r 168 px, ghosted next to the green answer circle (r 160); card "7/3 − 20/9 = 1/9";
  red overlap sliver. Never show circles stacked: one trap circle at a time, previous one fades.
- **variant-q** (chapter "Your turn: a variant"): new figure, unit 56: screen(x,y) = (168 + 56x, 614 − 56y). C (168,614),
  A (12,0) -> (840,614), B (0,5) -> (168,334); big circle O (6,2.5) -> (504,474), r 6.5 -> 364 px (x 140..868, y 110..838);
  small circle drawn as a grey outline with "r = ?", centre (1.6, 2.08) -> (258,498), r 116 px (position only, no number).
  L1 labels "12" on AC, "5" on BC, right angle box at C. L2 "r = ?" pulses.
- **try2** (pause, hold 5): `<Countdown seconds={5}>`.
- **variant-a** (chapter "Variant: the answer"): L1 "AB = 13" on the hypotenuse. L2 row "r_in = (12 + 5 − 13)/2 = 2",
  incircle dashed at I (2,2) -> (280,502), r 112 px. L3 slope note on AB "1 along, 5/13 up"; row "half: 5/26".
  L4 touch points K (1.6,0) -> (258,614) and L (2.4,4) -> (302,390), chord through I; rows "5/26 t = 2", "t = 52/5".
  L5 staircase "left 5, up 1" (D at (0, 12/5) -> (168,480)); rows "r = t/5", "r = 52/25" green with chime at END of line.
- **recap** (chapter "Recap"): two rule cards with mini icons. L1 "centre on the angle bisector, r above each side"
  (corner + bisector + circle icon). L2 "touching inside: centres R − r apart" (two circles, segment labelled R − r).
  L3 SignOff.

## Thumb (`Thumb`, 1280x720, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 5/2?" at 96 px, "5/2" in red `#ef4343`. Figure big on the right: triangle ABC,
big circle (dark), small circle in corner A (green, filled 15%), labels 8 and 6, "r = ?" by the small circle. No answer,
no choices, no captions.
