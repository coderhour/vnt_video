# Builder brief: 2026-12-24-one-risky-division
Answer: 5 (choice D). Hook pattern: trap-first (choice A, 2, and the division that causes it). Sign-off: `<SignOff text="Keep exploring!">`.
Question: how many ordered triples (x, y, z) of real numbers satisfy x + yz = y + zx = z + xy = 3? Choices A 2, B 3, C 4, D 5, E 6.

## Look
- No bank figure. Colours used everywhere: x purple #7b61ff, y green #0cc281, z orange (theme's warm accent), neutral text for 3. Red #ef4343 only for traps, #21c45d only for correct.
- Left panel (x 90-900): the three equations stacked, aligned on "=", KaTeX 64 px or more: E1 `x + yz = 3`, E2 `y + zx = 3`, E3 `z + xy = 3`. Right panel (x 980-1830): the working rows. Everything above y = 860.
- "Tray" from sol1-equal on: a slim row of 5 empty slots (bottom of the stage, y about 760-840) that fills as triples are found: two "all equal" slots, three "1, 1, 2" slots. The slots appear only as they are filled (an empty 5-slot row would give the answer away).
- Write the two roots as r1 = (−1 + √13)/2 ≈ 1.30 and r2 = (−1 − √13)/2 ≈ −2.30. Use \dfrac.

## Never show X before line Y (lines are 1-based inside each scene)
- No solution triple, no 1.30 / −2.30 before sol1-equal line 4; (1,2,1) and (2,1,1) only from sol1-one line 5; (1,1,2) only from line 6.
- The total 5 and any highlight on choice D only from sol1-one line 8. Until then the choices are one neutral style.
- Never write "÷ (1 − z)" as an allowed step: it is always struck out in red.
- The variant answer 2, its triples and t = 1, −2 only in variant-sol, on their lines. No choice row for the variant.

## Scenes
- intro: E1, E2, E3 big on screen at frame 0, with the red stamp card "x = y = z only → 2" next to them. L1: red cross over the 2. L2: a red "÷ 0 ?" warning tag shakes once by the stamp. Do not show (1 − z) yet.
- question: the full question card is up at once (all three equations, "How many ordered triples (x, y, z) of real numbers?"). L2: highlight "ordered triples" and "real numbers". L3-L5: light up E1, E2, E3 as each is read (first letter solid, product pair tinted). L6: choice row, each choice as it is read.
- asked: L1: cards (1, 2, 3) ≠ (3, 2, 1), captioned "order counts" (example only: small note "not solutions, just an example"). L2: a number line from −3 to 3 with ticks at integers and a few unlabelled sample points such as −1/2 and √2, labelled "negatives, roots: all allowed". Do NOT mark 1.30 or −2.30.
- try1: Countdown 5; question, equations and choices stay visible.
- sol1-subtract: L1: x and y swap places in E1 and it turns into E2; swap back; then E1 minus E2 stacked. L2: strike both 3s, row `x − y + yz − zx = 0`. L3: underline yz − zx, show `yz − zx = −z(x − y)` with the check line `−z·x + z·y`. L4: `(x − y) − z(x − y) = 0`, both (x − y) highlighted, then `(x − y)(1 − z) = 0` boxed. L5: the box splits into two cards `x − y = 0 → x = y` | `1 − z = 0 → z = 1`. L6: `÷ (1 − z)` slides toward the box and is struck out in red, note "1 − z could be 0".
- sol1-pairs: 3-row table "either / or" keeping row 1 `x = y or z = 1`. L1: E2 − E3: `(y − z)(1 − x) = 0`, row `y = z or x = 1`. L2: E3 − E1: `(z − x)(1 − y) = 0`, row `z = x or y = 1`. Put the factored form on screen beside each row. L3: dim the whole "= 1" column; the remaining column lights up and chains into `x = y = z`. L4: two big case cards: "Case 1: all equal", "Case 2: at least one is 1".
- sol1-equal: L1: x, y, z in E1 all turn into t. L2: `t + t·t = 3` then `t + t² = 3`. L3: `t² + t − 3 = 0`. L4: `t = (−1 ± √(1 + 12))/2 = (−1 ± √13)/2`; then ≈ 1.30 and ≈ −2.30. L5: triples (r1, r1, r1), (r2, r2, r2) enter the tray, chip "Case 1: 2".
- sol1-one: L1: z → 1 in all three equations. L2: `x + 1·y = 3` and `y + 1·x = 3`, both → `x + y = 3`. L3: `1 + xy = 3` → `xy = 2`. L4: `1 + 2 = 3`, `1 · 2 = 2`, small note `t² − 3t + 2 = (t − 1)(t − 2)`. L5: (1, 2, 1) and (2, 1, 1) with the z slot marked = 1; check row `1 + 2·1 = 3, 2 + 1·1 = 3, 1 + 1·2 = 3`. L6: (1, 1, 2) arrives, with the note "x = 1: (1,1,2), (1,2,1); y = 1: (1,1,2), (2,1,1)". L7: the 2 slides through the three spots, one at a time, chip "Case 2: 3". L8: `2 + 3 = 5`, tick choice D, chime at the END of the line.
- sol2-freeze: a graph on the right. Equal scale on both axes, x and y from −4 to 4, y up, about 80 px per unit (640 px square). Line L1: x + z·y = 3; line L2: z·x + y = 3; faint dashed mirror line y = x. A slider label shows z. All line positions come from these formulas.
  - L1: equations with z in a frozen (icy) box; graph at z = 0 (x = 3 and y = 3, meeting at (3, 3)); label it "z = 0, just an example: here the third equation fails (0 + 9 ≠ 3)".
  - L2: z slides 0 → 1; the lines swing together and become the one line x + y = 3. Only then mark dots (1, 2) and (2, 1) with `xy = 2`. Tray: 2 triples.
  - L3: z slides 1 → 2; the lines cross at one point on y = x, namely (1, 1) = 3/(1 + z). Show `(x − y)(1 − z) = 0`, with 1 − z ≠ 0, so x = y. Do not slide z to −1 or below (at −1 the lines are parallel); do not print the (1, 1) coordinates yet.
- sol2-cubic: graph dims or leaves; rows on the right. L1: E3 with y → x: `z + x·x = 3` → `z = 3 − x²`. L2: E1 with y → x: `x + x(3 − x²) = 3`. L3: `x + 3x − x³ = 3` then `x³ − 4x + 3 = 0`. L4: `1 − 4 + 3 = 0`, tag "x − 1 is a factor". L5: `(x − 1)(x² + x − 3) = 0`; chip "same as t² + t − 3 = 0". L6: 3-row table x | z = 3 − x²: 1 | 2; r1 | r1; r2 | r2, note "never 1"; triples (1,1,2), (r1,r1,r1), (r2,r2,r2); `3 + 2 = 5`; chime at the END. L7: small "one split: z = 1 or not" pill.
- traps (one card per wrong choice, the finished tray of 5 triples stays visible and the triples each mistake keeps or loses light up):
  - L1 card A, 2: `(x − y)(1 − z) = 0`, struck `÷ (1 − z)`, leaves x = y only; the three 1, 1, 2 triples fade.
  - L2 card B, 3: the two all-equal triples fade.
  - L3 card C, 4: `1 + 3 = 4`; only (r2, r2, r2), ≈ −2.30, fades; then it returns with a green check `−2.30 + (−2.30)² ≈ 3`.
  - L4 card E, 6: three columns x = 1: (1,1,2), (1,2,1); y = 1: (1,1,2), (2,1,1); z = 1: (1,2,1), (2,1,1); `2 + 2 + 2 = 6`.
  - L5: join the two copies of (1,1,2) by a line, then the other two pairs; `6 ÷ 2 = 3`.
- variant: L1: the three equations; every 3 flips to a 2. L2: question "How many ordered triples now?".
- try2: Countdown 5; variant equations visible.
- variant-sol: L1: `t² + t − 2 = 0` → `(t − 1)(t + 2) = 0` → t = 1 or −2; triples (1,1,1), (−2,−2,−2). L2: z = 1: `x + y = 2`, `1 + xy = 2 → xy = 1`. L3: `t² − 2t + 1 = (t − 1)² = 0`, so x = y = 1; an arrow sends (1,1,1) onto the copy already in the tray (they merge, not stack). L4: final tray of 2 triples, "2 triples", chime at the END; small check `−2 + (−2)(−2) = 2`.
- recap: L1: the swap arrows, then "subtract → factor". L2: struck `÷ (maybe 0)` → two case cards → two overlapping circles "count overlaps once". L3: SignOff.

## Thumb
- Chip "AMC 10 Practice". Hook: "x = y = z?" at 96 px or more, in red. Below or right: the three equations E1-E3, big, letters in their three colours, with one red question mark. No choices, no 5, no triples, no (1 − z).
- Title + thumb pairs considered:
  1. "This Division Loses Answers" + "x = y = z?" (chosen)
  2. "3 Twin Equations, How Many Triples?" + "Just 2?"
  3. "Swap x and y: Nothing Changes?" + "All the same?"
  4. "x + yz = 3: Don't Divide Yet!" + "Lost a triple?"
  5. "Two Answers? You Dropped Some!" + "Divide by 0?"
  Pair 1 beats pair 2 because it names the real mistake, and pair 2 reads too much like the existing "3 Equations in a Loop: How Many Triples?".

## Before the full build
- Durations are not measured yet: check that the intro is ≤ 8 s and the whole video ≤ 7 min after `tts.py`.
- `videos/<slug>/meta.json` has a "CHAPTERS" placeholder line: replace it with the chapter lines from `tts.py` (and add the sound-effects credit as in sibling videos).
