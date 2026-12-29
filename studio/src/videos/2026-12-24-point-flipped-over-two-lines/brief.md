# Build brief: 2026-12-24-point-flipped-over-two-lines

Question `amc_practice_amc8_geometry_template:c1-988` (Level 4). Answer **70** (index 2, choice C). Variant (65 degrees) answer **130**.
Parent: 2026-11-18-isosceles-on-crossing-lines (NEAR: only stock lines and layout ideas; all figures are new).

Prompt (verbatim): Lines \(\ell\) and \(m\) cross at point \(O\) and form a \(35^\circ\) angle. Point \(P\) is reflected across \(\ell\), and that image is reflected across \(m\) to give point \(Q\). What is the measure of angle \(POQ\) in degrees?
Choices A-E: 35, 55, 70, 110, 145

## Global
- Badge "AMC 8-style · Level 4". Prompt card and all five choices visible from question L2 on. App-only; `caption_digits` on, plus the `captions` map.
- Numbers on screen as they are spoken, >= 48 px; one equation per row, never chained. Traps red #ef4343, correct green #21c45d, accent purple #7b61ff.
- Line numbers are 1-based inside each scene. try1 / try2: PauseCard with a 5 s countdown, question still visible, no hint.
- The answer tile turns green only on the reveal line; chime at the end of that line.

P must not be O (said in asked L2); any other P works, on either side and at any distance (checked in verify.py).
## Not before
- No image point and no Q on screen before sol1 L3 / L5. No "x 2" or "double" before sol2 L7. 70 only on sol1 L8.
- Variant: 130 only on variant-answer L5; no doubling hint before L6.
## Figure before the pause (OFF-scale, note "not to scale")
Lines l and m drawn at 50 degrees, labelled 35; a careful pencil doubling then measures 100, nearest choice 110 (asserted). O at (560, 560). P as a loose dot far from both lines, no segments.
## Scenes (screen labels: script l, m as in the prompt)
- intro: a dot, two unlabelled crossing lines, a "?".
- question: L2 l, m, O, 35 degrees; L3 P appears, then chips "1. across l", "2. across m" (words only); L4 "angle POQ = ?"; L5 choices.
- asked: L1 separate mini picture: one mirror line, a dot and its image at equal distance. L2 P drifts around the plane, skipping O.
- sol1: to scale from here, l horizontal, m at 35 degrees, angles counterclockwise from l, circle of radius 380 px about O = (620, 620). L2 P at 10. L3 image P' at -10, arcs 10 and 10. L4 `10 + 35 = 45`. L5 Q at 80, arc 45 past m. L6 `35 - 10 = 25`. L7 arcs 25 and 45, `25 + 45`. L8 `= 70`, tile C green.
- sol2: same circle, P at a general spot (draw x = 15). L1 arc x. L2 image at -x. L3 `x + 35`. L4 equal arc beyond m. L5 `35 + 35 + x = 70 + x`. L6 `(70 + x) - x = 70`; P then slides round the circle, Q follows, the 70 wedge keeps its size. L7 `2 x 35 = 70`, one turn arrow.
  For P outside the angle between the lines the arcs overlap: show only the POQ wedge while sliding.
- traps (cards):
  - A 35 (L1): the angle between the lines, not the turn. B 55 (L2): `90 - 35`; no right angle is split.
  - D 110 (L3-L4): `180 - 70`; 70 is already angle POQ.
  - E 145 (L5-L6): `180 - 35`; the wide angle between the same lines.
- variant: two lines labelled 65, drawn at 75 degrees (at 50 the wide angle is exactly 130, the answer) "not to scale"; P loose, no images.
- variant-answer: to scale. L1 P at 20, image at -20. L2 `20 + 65 = 85`, Q at 150. L3 `65 - 20 = 45`. L4 `45 + 85`. L5 `= 130`. L6 `2 x 65 = 130`.
- recap: L1 two flips morph into one turn arrow. L2 "easy spot -> any spot". L3 SignOff "Keep flipping!".
## Thumb
Hook "Where Does It Land?". Two crossing lines with 35 at O, the dot P, a "?" off to the side. No image, no Q, no turn arrow, no 70.

## As built (layout notes)
- question / asked / try1: full-width question card on top (y 132), choices row at (960, 392), small off-scale figure bottom-left (lines at 50 degrees, labelled 35, "not drawn to scale"), chips / mirror picture / 5 s countdown ring (scaled 0.75, "Pause & try it!" to its left) bottom-right. Asked L2: P drifts round an ellipse about O, red ring "not O".
- sol1 / sol2 / variant-answer: to-scale figure on the left (O = (470, 500), circle radius 320), equation rows on the right (x 990), neutral choice row in sol1 with C turning green on L8 (chime at line end).
- sol2: P slides a full turn with Q 70 degrees ahead (wedge keeps its size); labels for l / m: l left, m lower left.
- traps: four row cards (chip struck red on the "but" line, the equation stays plain). Recap: two flip arrows morph into one turn arrow; SignOff "Keep flipping!".
- Thumb: hook "Where Does It Land?", crossing lines with 35, dot P, green "?".
- Flips move straight across the mirror line (`mix`), not along the circle. Variant lines have no l / m names: "1st" / "2nd" in the answer.
