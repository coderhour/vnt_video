# Build brief: 2026-11-17-coin-inside-triangle

Question `amc_practice_amc8_geometry_template:c1-824`. Answer **48** (choice B, correct_index 1). Variant answer 45.
`narration.json` (52 lines) and `verify.py` are the contract: do not change maths or meaning. Hook pattern: surprise.

## Figure (maths coordinates, y up, same scale on both axes)
Base it on the bank SVG (viewBox 250×205: C=(30,175), B=(222,175), A=(30,31), 8 px per unit, y down). In maths units:

- C = (0, 0) square corner (right-angle mark), B = (24, 0), A = (0, 18). Sides: CB = 24 (bottom), CA = 18 (left), AB = 30 (long side).
- Coin radius 2. Bank figure's coin center = (9, 2) touching the bottom, with the radius drawn and labelled "2".
- Big circle (inscribed circle): center I = (6, 6), radius 6. Touch points: bottom (6, 0), left (0, 6), long side (9.6, 10.8)
  (that point is 18 from B and 12 from A).
- Center path = triangle P = (2, 2), Q = (18, 2), R = (2, 14). Sides PQ = 16, PR = 12, QR = 20. It is parallel to the big triangle.
- Coin wedged at B: center Q = (18, 2); touches bottom at (18, 0) (6 from B) and long side at (19.2, 3.6) (6 from B).
- Coin wedged at A: center R = (2, 14); touches left side at (0, 14) (4 from A) and long side at (3.2, 15.6) (4 from A).
- Coin wedged at C: center P = (2, 2); touches (2, 0) and (0, 2).
- Line B→I passes through Q (Q is 1/3 of the way from B to I). Line A→I passes through R (1/3 of the way). Line C→I passes through P.
- Suggested scale ~28 px/unit (triangle ≈ 672×504 px) on the left/center; equation rows on a right panel (x > ~1100).
- Rolling animation: the coin's center moves along P→Q→R→P (straight lines, sharp corners), the coin disc always tangent
  to the side it rolls on. Leave a colored trail (primary #0cc281) for the center. Never show any length readout during the roll.
- Labels: corner letters A, B, C; side labels 18, 24, 30; coin radius "2". No path lengths (12/16/20, 48) before they are said.

## Scenes (line numbers are 1-based within the scene)
- **intro** (1 line): figure from frame 0; the coin rolls once around, trailing its center's path; the trail's three
  corners pulse as SHARP corners (small corner flash). No numbers except the figure's 18 / 24 / 30 / 2.
- **question**: L1 name line (figure stays). L2–L4 the prompt text (KaTeX for 2, 18, 24, 30) appears beside the figure; L4 choice chips
  A 36, B 48, C 54, D 60, E 72. Full question + chips visible by ~8 s.
- **asked**: L1 corner labels A (top), B (bottom right), C (square corner) pop in turn. L2 center dot of the coin highlighted, a small
  "2" gap bracket from the center to the touched side; pill "path of the CENTER, once around".
- **try1**: pause card (Countdown seconds 5), figure + chips visible.
- **roll** (Solution 1): L1 coin rolls along the bottom from P toward Q, center trail straight, a "2" bracket to the bottom side.
  L2 the coin wedged at B touching two sides (both touch points flash), then turns up the long side. L3 the full trail triangle PQR,
  with "2" brackets from each of its sides to the matching big side. L4 matching sides flash in pairs (same color per pair: PQ∥CB,
  PR∥CA, QR∥AB); angle marks at C/P, B/Q, A/R in matching colors; pill "same shape, smaller".
- **radius**: L1 draw the big circle center I (6,6), radius r labelled "r". L2 at C the little square C–(r,0)–I–(0,r), shaded, sides "r".
  L3 bottom piece from (6,0) to B labelled `24 - r`; left piece from (0,6) to A labelled `18 - r`. L4 at corner B show the two equal pieces
  (bottom and long side) with matching tick marks, and WHY: draw B–I and the radii to B's two touch points; the two right triangles mirror across B–I (flash the reflection). Same ticks at A. L5 long side split at (9.6,10.8): piece from B `24 - r`, piece from A `18 - r`;
  row `(24 - r) + (18 - r) = 30`. L6 rows `42 - 2r = 30` then `r = 6` (label the circle radius 6).
- **shrink**: L1 three radii from I to the big sides, each "6"; the path's sides glow, each "2" in from its big side. L2 from I three
  perpendiculars to the path's sides, each "4"; draw the path's own circle, center I radius 4. L3 row `\dfrac{4}{6} = \dfrac{2}{3}`.
  L4 row `18 + 24 + 30 = 72`. L5 row `\dfrac{2}{3} \times 72 = 48`; ANSWER REVEAL (strong beat): badge "48", chip B green, chime at END of line.
- **corners** (Solution 2), 5 lines: L1 P = (2,2) marked with "2" over, "2" up from C (coin drawn wedged at C). L2 coin wedged at B
  (center Q), drawn next to the big circle in the same corner. L3 line from B through Q to I; small "equal" marks from Q to B's two sides.
  L4 from I: "6" over and "6" up from C (dashed); then row `24 - 6 = 18` and from B to I: "18" left, "6" up (a right-triangle step, dashed). L5 from B to Q: "6" left,
  "2" up (the same step at 1/3 size), labels `\tfrac13 \times 6 = 2`, `\tfrac13 \times 18 = 6`.
- **trim**: L1 row `18 - 6 = 12`; from A to I: "12" down, "6" over (dashed); coin wedged at A (center R), "2" over. L2 "4" down from A to R's level;
  `\tfrac13 \times 12 = 4`. L3 on the bottom side mark the trims "2" (at C) and "6" (at B) in red; row `24 - 2 - 6 = 16`, path side PQ labelled 16.
  L4 left side trims "2" (at C) and "4" (at A); row `18 - 2 - 4 = 12`, PR labelled 12. L5 on the long side the coin's touch points 6 from B and 4 from A,
  with tick marks matching the bottom/left trims at B and A. L6 row `30 - 6 - 4 = 20`, QR labelled 20.
  L7 row `16 + 12 + 20 = 48`, answer badge again (chime at END of line). L8 two small pills: "shrink: fast" / "corners: every side".
- **traps**: choice chips; each wrong one goes red with its card on its line. L1 E 72: `18 + 24 + 30 = 72`, big perimeter highlighted, center path
  dashed inside it. L2 D 60: `72 - 6 \times 2 = 72 - 12 = 60` (six trims of 2, red, all corners trimmed 2). L3 A 36: `72 - 6 \times 6 = 72 - 36 = 36`.
  L4 the true trims: corner C "2", B "6", A "4" on the figure (each shown twice, once per side). L5 C 54: `\dfrac{18}{24} = \dfrac34`,
  `\dfrac34 \times 72 = 54`. L6 the 18 and 24 sides flash (one triangle), versus the big triangle and the path side by side with `\dfrac{4}{6}`.
- **variant**: new figure, same style: C (0,0), B (24,0), A (0,10); sides 10 (left), 24 (bottom), 26 (long); coin radius "1" touching the
  bottom. L1 figure + "radius 1"; L2 side labels 10, 24, 26 and the question "How long is the center's path?". Do NOT draw the path, big circle
  or any of 4, 3, 3/4, 60, 45.
- **try2**: pause card (Countdown seconds 5), variant figure visible.
- **variant-answer**: L1 rows `(10 - r) + (24 - r) = 26`, `r = 4`; big circle center (4,4) radius 4. L2 row `4 - 1 = 3`, row `\dfrac34`;
  path triangle (1,1), (19,1), (1,8.5) drawn, its circle radius 3. L3 row `10 + 24 + 26 = 60`. L4 row `\dfrac34 \times 60 = 45`, badge 45, chime at END, confetti.
- **recap**: L1 key-idea card: big triangle + path triangle + both circles, same center. L2 two mini pairs "6 → 4" (this one) and "4 → 3" (variant).
  L3 `<SignOff start={at(scene, 2, 0.1)} text="Go roll a coin!" />`.

## Numbers shown == said (per line)
- question L2: 2. L3: 18, 24, 30. L4: chips 36, 48, 54, 60, 72.
- asked L2: 2.
- roll L1: 2. L3: 2 (brackets).
- radius L1: r. L2: r. L3: 24 − r, 18 − r. L5: 24 − r, 18 − r, 30. L6: 42 − 2r = 30, r = 6.
- shrink L1: 6, 2. L2: 4. L3: 6, 4, 4/6, 2/3. L4: 18, 24, 30, 72. L5: 2/3, 72, 48.
- corners L1: 2, 2. L4: 6, 6, 24 − 6 = 18, 6. L5: 2, 6, 1/3, 18, 6.
- trim L1: 18 − 6 = 12, 6, 2. L2: 1/3, 6, 12, 4. L3: 24, 2, 6, 16. L4: 18, 2, 4, 12. L5: 6, 4. L6: 30, 6, 4, 20. L7: 16, 12, 20, 48.
- traps L1: 72. L2: 60, 6 × 2, 72, 12. L3: 36, 6 × 6, 72, 36. L4: 2, 6, 4. L5: 54, 18/24, 3/4 (and 72 on the row; 72 was said on L1). L6: none new.
- variant L1: 1. L2: 10, 24, 26.
- variant-answer L1: 10 − r, 24 − r, 26, r = 4. L2: 4 − 1 = 3, 3/4. L3: 10, 24, 26, 60. L4: 3/4, 60, 45.
- recap L2: 6, 4, 4, 3.
- Never show 48 (or 12/16/20) before shrink L5 / trim L3–L6; never show 45 before variant-answer L4.

## Spoken-form notes
- "r" is a single letter; if --check hears "are", reword as "the radius r" and list it.
- Strike-throughs: none needed. Keep each row a true equation.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice"; hook (96 px): **"Where does the center go?"** (or "Trace the center!"); the figure big: the 18-24-30 triangle with
labels 18, 24, 30, the coin (radius "2") wedged in corner B, and a dashed primary-color trail with ONE sharp corner and a "?" .
Never 48, never the full path triangle with lengths, no choice row.

## meta.json (step 7)
- title: `AMC 8 Practice: Coin Rolling Inside a Right Triangle — Sharp Corners?` (≤ 70 chars)
- description line 1: `AMC 8 practice problem on a coin rolling inside a right triangle, solved with the inscribed circle and similar triangles. (Level 5 of 5)`
- then: `A coin of radius 2 rolls around the inside of an 18-24-30 right triangle. How far does its center travel? Vantee shows why the center's path is a smaller triangle with the same shape, finds how much smaller with the biggest circle that fits inside, then checks it by finding the path's corners one by one. You'll see the traps behind the wrong choices, and get a new triangle to try yourself.`
  + blank line + chapter lines from tts.py + `\n\nSound effects: Freesound (CC0).`
- pinned_comment: `A coin of radius 2 rolls around the inside of a right triangle with sides 18, 24 and 30. How long is the path traced by its center in one trip around? Comment your answer before you watch the solution!`
- created 2026-11-17, question_id `amc_practice_amc8_geometry_template:c1-824`, posts [].
