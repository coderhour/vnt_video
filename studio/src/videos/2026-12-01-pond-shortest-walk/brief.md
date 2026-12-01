# Build brief: 2026-12-01-pond-shortest-walk

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c5-092` (difficulty 5). Answer
**2 + 2√3 + π/3** (choice C, index 2, about 6.51). Variant (same pond, from (-4,0) to (4,0)) answer **4√3 + 2π/3**.
App-first: `meta.json` has `"mp4": "pending"` (description has a `CHAPTERS` placeholder line: replace it with the tts.py chapter list).
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860.

Bank prompt (verbatim on the question card): "A round pond is the disk \(x^2+y^2\le4\). A walker goes from \((-4,0)\) to \((2,2)\)
without stepping into the pond. What is the length of the shortest possible path?"
Choices A-E: \(2+2\sqrt3+\dfrac{\pi}{6}\), \(2\sqrt{10}\), \(2+2\sqrt3+\dfrac{\pi}{3}\), \(2+2\sqrt3+\dfrac{\pi}{2}\), \(2+2\sqrt3+\dfrac{4\pi}{3}\)
(use `\dfrac`, >= 48 px).

Hook pattern: **trap-first** (assigned; fits: 2√10 = the straight segment, the bank's noted trap).
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="Keep exploring!" />`.
Title: "Shortest Walk Around a Pond, No Swimming | AMC 10 Geometry". Thumb hook: **"Think It's 2√10?"** (no shared words with title).
Why it beat the runner-up ("Not 2√10! The Shortest Walk Around a Pond | AMC 10 Geometry" + thumb "Straight Through?"): the trap
reads louder as a big red number on the thumb, and the title then spends its words on searchable ones (shortest walk, pond).

## Main figure (maths plane, y up; unit = 110 px)
screen(x, y) = (560 + 110x, 520 - 110y). Figure lives in x 80..900; right panel x 980..1880 for KaTeX rows (>= 52 px).
- Axes: x-axis y=520 from x 70 to 900; y-axis x=560 from y 790 to 230. Thin grey `#999`, 2 px, unlabelled except O.
- Pond: centre O (0,0) -> (560,520), radius 2 -> 220 px (spans x 340..780, y 300..740). Fill light blue `#cfe8ff`, stroke `#5aa0d8` 3 px.
  Label "O" at (540,550). Radius label "2" on a radius drawn down-left at 225 deg (end (404,676)), label at (470,630).
- A (-4,0) -> (120,520), label "A(−4, 0)" above-left at (120,480). B (2,2) -> (780,300), label "B(2, 2)" above-right at (820,260).
- Straight segment AB (trap): from (120,520) to (780,300), red `#ef4343` dashed 4 px. It passes through the pond (closest
  approach 4/√10 ≈ 1.26 < 2, i.e. 139 px from O). The marked point (-1,1) -> (450,410) is on it and inside the pond.
- Top touch points: P (-1, √3) -> (450, 329.5) (at 120 deg), Q (0,2) -> (560,300) (at 90 deg).
- Correct path (primary `#0cc281`, 6 px): segment A->P, arc P->Q along the top of the pond (120 deg down to 90 deg, the SHORT arc,
  radius 220), segment Q->B (horizontal along y=300, exactly the line y = 2).
- Bottom touch points (sol2 line 5 + trap E only): P' (-1, -√3) -> (450, 710.5) (240 deg), Q' (2,0) -> (780,520) (0 deg).
  Bottom path: A->P', arc P'->Q' (240 deg to 360 deg, 120 deg), Q'->B (vertical x=780 from y 520 to 300). Colour `#7b61ff` (secondary), dashed.
- Coordinates checked: nothing accidental. AP is not parallel/perpendicular to anything misleading; QB lies exactly on y=2 (true, it is said);
  Q'B lies exactly on x=2 (true). OP ⟂ AP and OQ ⟂ QB are real right angles (draw small right-angle boxes at P and Q).

## Scenes
- **intro** (figure from frame 0: pond, A, B). L1: the red dashed straight line AB draws itself, label "2√10" in red near its middle
  above the line at ~(330,380). L2: a small "splash" ripple (2 rings) where the line enters the pond (x ≈ −1.87, y ≈ 0.71 -> (354,442); it leaves at (1.07, 1.69) -> (678,334)) and a red X on the
  segment inside the pond. Nothing green yet.
- **question**: question card on the right panel (prompt text) by ~8 s, figure stays left; choices A-E row/column appear on L4-L7
  (A,B on L4, C on L5, D on L6, E on L7). L8 name line, no extra visual.
- **asked**: L1 highlight the pond outline (pulse) + label "radius 2", "O" glows; Tex chip \(x^2+y^2\le 4\). L2 pulse A then B and
  their coordinates; chip "edge OK" next to the pond boundary.
- **try1**: pause card, `<Countdown seconds={5}>`, figure + question still visible.
- **sol1-blocked**: L1 red dashed AB again; small slope triangle on it: 3 across, 1 up (e.g. from A (120,520) to (450,520) to (450,410)),
  labels "3" and "1". L2 dot at (-1,1) -> (450,410), label "(−1, 1)", grey segment O->(−1,1) with label "√2", Tex row
  \(\sqrt2 < 2\) -> "inside!" (red). L3: a string (green) from A to B, animate it tightening: start bowed over the top (above the pond),
  shrink until it sits on the final A->P->arc->Q->B path. Only the top path; never animate through the pond. L4: highlight the three parts
  in turn (straight, arc, straight). L5: draw radii OP and OQ (grey) and right-angle boxes at P and Q; Tex "tangent ⟂ radius".
- **sol1-tangentA**: triangle O-P-A shaded light green. L1 labels "4" on OA (along x-axis, at (340,548)) and "2" on OP. L2 right-angle box at
  P, Tex rows: \(AP^2 = 4^2 - 2^2 = 16-4 = 12\). L3 \(AP=\sqrt{12}=2\sqrt3\), label "2√3" on AP. L4 mark "2 = half of 4", tag the
  triangle "30-60-90". L5 angle arc at O between OA and OP with "60°"; then a dial arc from the positive x-axis to OP with "120°".
  L6 label P "(−1, √3)".
- **sol1-tangentB**: triangle O-Q-B shaded light purple. L1 "OB = √(2²+2²) = √8" row, label √8 on OB. L2 \(BQ^2 = 8-4 = 4\), \(BQ=2\),
  label "2" on QB. L3 tag "45-45-90" (legs OQ = 2 and QB = 2 both marked). L4 draw the full line y = 2 faint across (x 300..880), label
  "y = 2", it just touches the pond at Q; label Q "(0, 2)". L5 angle mark "90°" at O from the positive x-axis to OQ.
- **sol1-arc**: L1 the short arc P->Q glows, angle at O between OP and OQ marked "30°" (rows: 120° − 90° = 30°). L2 a pie-slice wedge of
  30° in the pond + Tex \(\tfrac{30}{360}=\tfrac1{12}\) (use \dfrac). L3 rows \(2\pi\cdot2 = 4\pi\), \(\dfrac{4\pi}{12}=\dfrac{\pi}{3}\).
  L4 total row with the three pieces colour-matched to the path: \(2 + 2\sqrt3 + \dfrac{\pi}{3}\). L5 choice C chip turns green,
  `Answer` reveal with chime at end of line (the one strong motion beat).
- **sol2**: same figure, clear the side rows. L1 highlight O. L2 rays OA (to 180°) and OB (to 45°) with the big angle arc AOB labelled
  "135°" (180 − 45). L3 split the 135° arc into three coloured wedges: AOP 60° (green), POQ arc (yellow, "?"), QOB 45° (purple).
  L4 row \(135 - 60 - 45 = 30^\circ\). L5 draw the bottom touch points P', Q' and the purple dashed bottom path; its arc wedge labelled
  "120°" with row \(360 - 135 - 60 - 45 = 120^\circ\). L6 tip card "Pick it when: angles are friendly".
- **traps** (one trap card per choice, red, each with its sum):
  - L1-L2 Choice B card: red dashed AB, slope triangle 6 across, 2 up; \(\sqrt{6^2+2^2}=\sqrt{40}=2\sqrt{10}\); "crosses the pond" + X.
  - L3-L5 Choice A card: \(\dfrac{\pi}{6}\) = 30° in radians, a radius-1 circle drawn inside the pond (radius 110 px, dashed) with its
    30° arc highlighted, beside the radius-2 arc: "×2". L5 number line: A ≈ 5.99 < 6 < 2√10 ≈ 6.32 < C ≈ 6.51 (show decimals on screen
    only, voice says "just under six" / "over six"). Red "impossible" stamp on A.
  - L6 Choice D card: a 45° wedge, \(\dfrac{45}{360}\cdot 4\pi = \dfrac{\pi}{2}\); "45° is the wrong arc".
  - L7 Choice E card: bottom path (purple dashed), 120° wedge, \(\dfrac{120}{360}\cdot4\pi=\dfrac{4\pi}{3}\); "longer way round".
- **variant-q**: new figure, unit 90 px: screen(x,y) = (520 + 90x, 520 - 90y). Pond radius 180 at (520,520); A (-4,0) -> (160,520),
  B (4,0) -> (880,520). Question rows on the right. Nothing else drawn.
- **try2**: pause card, `<Countdown seconds={5}>`, variant figure visible.
- **variant-a**: L1 red dashed A->B through O, X. L2 both tangent triangles: top touch points (-1, √3) -> (430, 364.1) and (1, √3) ->
  (610, 364.1); labels "2√3" on both tangents, "60°" at O on each side. L3 straight angle AOB "180°". L4 row \(180-60-60=60^\circ\), the top arc
  between the two touch points glows. L5 \(\dfrac{60}{360}\cdot 4\pi = \dfrac{2\pi}{3}\). L6 green path complete, total row
  \(4\sqrt3 + \dfrac{2\pi}{3}\) (chime at end of line).
- **recap**: L1 rule card with a mini figure: green tangent - arc - tangent around a disk. L2 two icons: right triangle "Pythagoras",
  angle wedge "subtract at the centre". L3 `<SignOff start={at(recap, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook 96 px: "Think It's **2√10**?" with 2√10 in red `#ef4343`. Figure big on the right: blue pond, A and B
dots (labels (−4, 0), (2, 2)), the red dashed straight line through the pond with a splash/X where it crosses. No green path, no
lengths, no answer, no choices.
