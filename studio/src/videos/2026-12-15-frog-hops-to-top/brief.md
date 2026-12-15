# Build brief: 2026-12-15-frog-hops-to-top

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c3-021` (difficulty 5). Answer **2/15** (second
choice, index 1). Variant (triangular prism, start A, stop on top, chance it stops at E) answer **1/4**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: keep visuals different** from `2026-11-01-ant-on-prism` (+ `-zh`): same method family (first-step chances on a
solid) and its figure is a triangular prism ABC/DEF, like our variant. Don't reuse its finish/trap flags, its spin/skewer
animation or its layout. Same batch, same method family: `2026-12-15-five-spot-circle-hop`, `2026-12-15-tesseract-bug-chase`.
Here the look is a **frog token on a cube with a "lily-pad" top face** (top face tinted pale green `#0cc281` at 15 %).

Bank prompt (verbatim on the question card): "A cube has bottom face \(ABCD\) and top face \(EFGH\), with vertical edges
\(\overline{AE}\), \(\overline{BF}\), \(\overline{CG}\), and \(\overline{DH}\). A frog starts at vertex \(A\) and each second
jumps to one of its \(3\) neighboring vertices chosen uniformly at random. The frog stops as soon as it lands on any vertex of
the top face \(EFGH\). What is the probability that it stops at vertex \(G\)?"
Choices (in this order): \(\dfrac{2}{27}\), \(\dfrac{2}{15}\), \(\dfrac{1}{5}\), \(\dfrac{1}{4}\), \(\dfrac{7}{15}\).

Hook pattern: **number prompt** ("Your odds for G?"): invites a number, no "guess", no comparison, no size claim, no method.
The bank names no person; "Ingrid's frog" is ours (the question card stays verbatim).

## LETTER COLLISION (most important rule)
The cube's corners are A–H and choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- Choice chips carry **no letters** anywhere (no "B) 2/15"): just the five fractions.
- The reveal (sol1-eqs L7) highlights the **2/15 chip by value**.
- Corner labels: dark `#333333`, bold, 48 px, in small white circles next to each vertex. The chance variables x, y, z are
  italic, brand secondary `#7b61ff`, so they never read as corners.

## Global rules
- Full question card AND the choice row on screen by ~8 s (question L2–L5; choices in by L5 at the latest, ideally already
  visible faded from L2).
- **Before the pause (intro, question, asked, try1):** no x / y / z, no mirror plane, no B/D pairing, no "1/3" chips, no
  paths drawn. Only the C→G edge may light up, on asked L2.
- Never highlight 2/15, a ✓ or "2/15" anywhere before sol1-eqs L7. Never show 1/5 as y before sol1-eqs L5.
- The variant card and try2 show only the variant question (no choices). Never show 1/4, 1/2 or "y = 2x" before
  variant-answer; 1/4 first appears in variant-answer L6.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s. Fractions with `\dfrac`, never `\tfrac`. KaTeX rows ≥ 56 px, numbers ≥ 48 px,
  longest row ends before x ≈ 1880. One true equation per row: never chain (`2/27 × 9/5 = 2/15` is one row; never
  `… = 5/9 … = 2/15` on one row with a different left side).
- Answer reveals (sol1-eqs L7, sol2 L9, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`.
- No lengths anywhere in this problem: nothing is to scale, so there is no off-scale concern. Just keep the cube a clean
  oblique drawing (below) with no accidental coincidences (no vertex on another edge, no edges overlapping).

## Shared figure: the cube (oblique, front face square)
Default placement (left half of the stage, scale 1). Front face 360 × 360, depth offset (+160, −120):
- Bottom: **A (520, 760)**, **B (880, 760)**, **C (1040, 640)**, **D (680, 640)**.
- Top: **E (520, 400)**, **F (880, 400)**, **G (1040, 280)**, **H (680, 280)**.
- E over A, F over B, G over C, H over D (vertical edges). C is diagonal from A on the bottom; G is diagonal from E on top.
- Hidden vertex D: edges DA, DC, DH dashed grey. All other edges solid `#333333`, 5 px.
- Top face EFGH filled pale green (lily pad). Bottom face ABCD very pale grey.
- Frog token: a small green circle with two eye dots (`#0cc281`, ~44 px), sitting on A at frame 0.
- For solution scenes, scale the cube to 0.75 and park it top-left (translate so A ≈ (320, 700)); equations on the right
  (x ≥ 1000).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the cube, big, frog on A. During the line the frog hops A→B→C (one edge per beat, ~0.4 s each, a small arc), then
pauses on C; a pulsing "?" ring around G. Pill "Your odds for G?" on "Your odds". Numbers: none.

### question, 5 lines
Cube moves to the left half (scale 0.85); prompt card on the right by L2 (≤ 5 s in).
- L1 ("Hi, I'm Vantee."): card fades in.
- L2: highlight "bottom face ABCD" / "top face EFGH" in the card; on the cube, bottom face outline glows grey, then the top
  face glows green.
- L3: frog back on A; its three edges (AB, AD, AE) flash (no "1/3" chips before the pause). Highlight "jumps to one of its
  3 neighboring vertices" in the card. Numbers: 3.
- L4: highlight "stops as soon as it lands on any vertex of the top face" and "stops at vertex G"; G gets a soft ring.
- L5: the five choice chips (no letters), each as it is said: 2/27, 2/15, 1/5, 1/4, 7/15.

### asked, 2 lines
- L1: four short arrows: A→E, B→F, C→G, D→H, one per pair as spoken (labels "E over A" etc. near the vertical edges).
- L2: dim everything except edge C–G, which glows green with an up arrow; caption chip "only way into G: up from C".
  Numbers: none.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` (seconds = hold), question card + choice chips still visible, calm.

### sol1-setup (chapter "Solution 1: one jump at a time"), 3 lines
Cube at 0.75, top-left. Right panel.
- L1: at A, three arrows: two along the bottom (to B, D) in grey, one up (to E) in green with tag "ends it". Numbers: 3, 2.
- L2: purple tags appear on the vertices: **x** at A, **z** at C. G gets a green "win" tag, E, F, H grey "lose" tags
  (words only; the numbers 1 / 0 appear only in recap L2). No numbers.
- L3: a translucent violet diagonal plane through A, C, G, E (the quad A–C–G–E). B and D swap with a mirror flick
  (B's tag slides to D and back), then both get the tag **y**. G stays in place (small "stays" check). No numbers.

### sol1-eqs, 7 lines
Right panel, one row per line:
- L1: from A, arrow up to E struck grey ("loses"), arrows to B and D, chip "2/3". Row `x = \dfrac{2}{3}y`. Numbers: 2, 3.
- L2: from C, arrow up to G green ("wins", chip "1/3"), arrows to B and D ("2/3"). Row `z = \dfrac{1}{3} + \dfrac{2}{3}y`.
  Numbers: 1, 3, 2.
- L3: from B: arrows to F (grey, loses), A, C, each "1/3". Row `y = \dfrac{x}{3} + \dfrac{z}{3}`. Numbers: 3.
- L4: substitute: under the L3 row, `y = \dfrac{2}{9}y + \dfrac{1}{9} + \dfrac{2}{9}y` (the x-term and z-term fly in from the
  L1/L2 rows). Numbers: 2, 9, 1.
- L5: rows `9y = 4y + 1`, then `5y = 1`, then `y = \dfrac{1}{5}` (y tags on B and D now read 1/5). Numbers: 9, 4, 1, 5.
- L6: row `x = \dfrac{2}{3} \times \dfrac{1}{5}` (no result yet). Numbers: 2, 3, 1, 5.
- L7: `= \dfrac{2}{15}` completes the row as `x = \dfrac{2}{15}`; the 2/15 choice chip (bottom strip) turns green ✓.
  Strong motion beat + chime at line end. Numbers: 2, 15.

### sol2 (chapter "Solution 2: count the bottom hops"), 10 lines
Visual: the bottom face as a flat square (A bottom-left (300, 700), B bottom-right (620, 700), C top-right (620, 380),
D top-left (300, 380)), corners labelled, with a hop counter "hops: k". Right side: rows.
- L1: the cube's bottom face lifts and flattens into the square (one motion), frog on A. No numbers.
- L2: frog hops once → lands on B (ghost on D, same weight); tag "odd → B or D" (no hop counter). No numbers.
- L3: second hop → A or C, both ghosts at 50 % opacity; tag "even → A or C, equally likely", then "from 2 hops on".
  Numbers: 2.
- L4: highlight C, with an up arrow to "G"; row "even number of hops ≥ 2, then up from C". Numbers: 2.
- L5: rows `\left(\dfrac{2}{3}\right)^2 \times \dfrac{1}{3} \times \dfrac{1}{2} = \dfrac{2}{27}` (one row; the chips
  "2 hops", "up", "at C" label each factor). Numbers: 2, 3, 1, 27.
- L6: a column of terms: `\dfrac{2}{27}`, `\dfrac{2}{27} \times \dfrac{4}{9}`, `\dfrac{2}{27} \times \left(\dfrac{4}{9}\right)^2`,
  `+ \cdots` with "×4/9" arrows between them, joined by "+". Numbers: 4, 9.
- L7: rows `\text{sum} = \dfrac{2/27}{1 - 4/9}` (use `\dfrac{\frac{2}{27}}{1-\frac{4}{9}}` only if ≥ 48 px; else write
  `\dfrac{2}{27} \div \left(1 - \dfrac{4}{9}\right)`), then a separate row `1 - \dfrac{4}{9} = \dfrac{5}{9}`. Numbers: 2, 27,
  1, 4, 9, 5.
- L8: row `\dfrac{2}{27} \times \dfrac{9}{5}` (no result). Numbers: 2, 27, 9, 5.
- L9: `= \dfrac{2}{15}` completes it; green badge "same answer". Chime at line end. Numbers: 2, 15.
- L10: "When to use it" pill: "the walk swings back and forth (odd / even), with one steady exit chance each step".
  No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its fraction (no letters). Cube (0.6) at left for corner highlights.
- L1: title card "Wrong answers". No numbers.
- L2 (2/27): draw the paths A→B→C→G and A→D→C→G on the cube; row `2 \times \left(\dfrac{1}{3}\right)^3 = \dfrac{2}{27}`;
  then a ghost longer path (A→B→A→D→C→G, dashed) with tag "longer trips count too". Numbers: 2, 27 (the row's 1/3 and
  cube are its derivation; if a reviewer flags them as unsaid, show the row as "2 shortest trips → 2/27").
- L3 (1/5): y tag on B glows; F glows; tag "chance from B = chance to stop at F". Numbers: 1, 5.
- L4 (7/15): z tag on C glows; E glows; tag "chance from C = chance to stop at E". Numbers: 7, 15.
- L5 (1/4): four top corners each tagged 1/4, then struck red ("not equally likely"). Numbers: 1, 4.
- L6: top corners get their real chances: E 7/15, F 1/5, H 1/5, G 2/15 (G green); row
  `\dfrac{7}{15} + \dfrac{1}{5} + \dfrac{1}{5} + \dfrac{2}{15} = 1`. Numbers: 7, 15, 1, 5, 2.
(verify.py checks all of these: DP over every walk gives E 7/15, F = H = 1/5, G 2/15.)

### variant (chapter "Your turn: a triangular prism"), 3 lines
Triangular prism, oblique, frog token on A, lily-pad top:
- Bottom **A (560, 760)**, **B (960, 780)**, **C (820, 640)**; top **D (560, 400)**, **E (960, 420)**, **F (820, 280)**.
  C is the hidden back vertex: edges AC, BC, CF dashed. Top DEF pale green.
- L1: prism draws in; labels A B C, then D E F. No numbers.
- L2: arrows "D over A", "E over B", "F over C"; frog on A. No numbers.
- L3: ring on E + "chance?" chip. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Triangular prism: the answer"), 6 lines
Prism at 0.75 left, rows right.
- L1: violet plane B–E–(midpoint of DF)–(midpoint of AC); A and C swap; both
  tagged **x**; B tagged **y**. No numbers.
- L2: from A: arrows to B, C ("1/3" each) and up to D (grey, loses). Row `x = \dfrac{y}{3} + \dfrac{x}{3}`. Numbers: 1, 3.
- L3: rows `\dfrac{2}{3}x = \dfrac{y}{3}`, then `y = 2x`. Numbers: 3, 2.
- L4: from B: up to E green "1/3"; arrows to A and C. Row `y = \dfrac{1}{3} + \dfrac{2}{3}x`, and under it
  `\dfrac{2}{3}x = \dfrac{y}{3}` highlighted (the L3 row glows). Numbers: 1, 3, 2.
- L5: rows `y = \dfrac{1}{3} + \dfrac{y}{3}`, then `y = \dfrac{1}{2}`; tag "x = half of y" (no result). Numbers: 1, 3, 2.
- L6: `x = \dfrac{1}{4}` green badge. Chime at line end. Numbers: 1, 4.

### recap (chapter "Recap"), 3 lines
- L1: card "Spot the twin corners: a mirror gives them one shared chance" with the cube's violet plane icon. No numbers.
- L2: card "One rule per corner: its chance = the average of its 3 neighbors' chances" + a tiny cube with G tagged "win = 1"
  and E, F, H tagged "lose = 0" (this makes the rule exact). Numbers: 3 (and the 1 / 0 tags).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Catch you on the next jump!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Hop, Hop, Up?"**. Figure: the cube big (lily-pad top), frog token on A, dashed
hop arcs A→B→C, a green "?" ring on G. Never 2/15, no choice row, no x/y/z.

## Title options (title | thumb hook)
1. `Frog on a Cube: Odds It Stops at G? | AMC 10 Probability` (56) | "Hop, Hop, Up?" ← **picked**
2. `A Frog Hops Until It Hits the Top | AMC 10 Probability` (54) | "Which Corner Wins?"
3. `Random Frog on a Cube: Which Top Corner? | AMC 10 Probability` (60) | "Land on G?"
4. `Cube Frog Jumps: Chance of the Far Corner? | AMC 10 Probability` (63, too long) | "Up From C?"
5. `Frog Jumps Around a Cube, Stops on Top | AMC 10 Probability` (58) | "Where Does It Land?"
Pick 1 over 3: names the frog, the cube and the exact ask (G) in the first 35 chars, and its thumb hook (the motion of the
puzzle) shares no words with it; 3's thumb "Land on G?" repeats the title's idea word for word.
