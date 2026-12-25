# Builder brief: 2026-12-25-two-cubes-six-sheets

Question `amc_practice_amc10_mock_test_template:c3-030` (AMC 10, level 4).
Prompt: Positive integers \(x\) and \(y\) satisfy \(x^3 - y^3 = 6xy + 136\). What is \(x^2 + y^2\)?
Choices A 16, B 20, C 32, D 40, E 64. **Answer 40 (D)**: only x = 6, y = 2 (216 − 8 = 208 = 72 + 136).
Core trick: with the gap d = x − y, x³ − y³ = d³ + 3d·xy, so (3d − 6)·xy = 136 − d³ and only a few gaps fit (same as the three-cube factoring with 128).
Variant: x³ − y³ = 9xy + 209, same question → **53** (x = 7, y = 2).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **real-world setup** (as assigned): a big cube of blocks taken apart.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
Captions are overridden in `narration.json` (`captions`); if you reword a line, reword its caption key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "One Equation, Two Mystery Cubes | AMC 10 Number Theory". **Thumb hook: "Mind the Gap!"**
Pairs considered: (1) the chosen one; (2) "x³ − y³ = 6xy + 136: Find x² + y² | AMC 10" + "Two Cubes?"; (3) "Big Cube, Small Cube, 136 Left Over | AMC 10 Algebra" + "How Big?"; (4) "Can You Find Both Cubes? | AMC 10 Number Theory" + "136 Left Over"; (5) "Six Sheets and 136 Blocks | AMC 10 Number Theory" + "Which Cubes?".
(1) beat (3): it reads as a puzzle without knowing the block story, and the thumb points at the figure's key length.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: x and the big cube purple, y and the small cube green, the gap d and the d-cube orange, the xy pieces blue. Red only for ✗ and traps.
- The drawn cubes are **schematic** (y = 0.45x, the real ratio is 1/3), tag "not to scale". **No unit-block grid lines** on them: a viewer could count the sides.
- **Never show x = 6, y = 2, or 216 before `sol1-start[2]`; y = 2 before `sol1-start[5]`; 40 as the answer (or D highlighted) before `sol1-answer[0]`.** The plain choice row is fine.
- **Never show d, the gap or the cut-up cube before `sol2-cut[0]`** (the thumb is the only exception).
- **Never show xy = 12 before `sol2-test[3]`; the number 128 or the factored form before `sol3[0]`.**
- **Never show the variant's d values before `variant-a[1]`, 7 and 2 before `variant-a[4]`, 53 before `variant-a[5]`.**
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

## The cube figure (used in sol2-cut, small copy in later scenes)
Cube coordinates (a, b, c), c up, the viewer looks from (+, +, +). Screen: X = cx + 0.866·U·(a − b), Y = cy + U·((a + b)/2 − c).
Use x = 1, y = 0.45, d = 0.55, U = 225, (cx, cy) = (400, 490): everything stays inside X 146–713, Y 119–816. Equations go right of x ≈ 800.
Only the three faces a = max, b = max, c = max of each piece are visible.

| piece | a | b | c | final offset |
|---|---|---|---|---|
| small cube y³ | 0.55–1 | 0.55–1 | 0.55–1 | (0, −0.8, +0.8) → up right |
| d-cube d³ | 0–0.55 | 0–0.55 | 0–0.55 | none (centre) |
| box A | 0–0.55 | 0–1 | 0.55–1 | (−0.3, 0, +0.3) → up left |
| box B | 0.55–1 | 0–0.55 | 0–1 | (+0.3, −0.3, 0) → right |
| box C | 0–1 | 0.55–1 | 0–0.55 | (0, +0.3, −0.3) → down left |

- The pieces fill the cube exactly and don't overlap on screen at the final offsets (both checked).
- **Draw order**: the three boxes hide each other in a circle, so split A at b = 0.55 into A-low and A-high (no stroke on the seam). Paint: d-cube, A-low, B, C, A-high, small cube.
- Move the small cube FIRST and in two legs: up (c +0.8), then across (b −0.8). Then slide A, B, C out together. Another order draws wrong overlaps.
- The d-cube is hidden while the cube is whole: show its place with a dashed orange outline on top.
- Every box has edges x, y and d; label those three edges on box B (long x, short y, middle d) and give all three boxes the same blue.

## Scenes
**intro** (≤ 8 s). Frame 0: one big purple cube on the left, the equation x³ − y³ = 6xy + 136 already faint at the bottom.
- line 0: the cube shakes and breaks up.
- line 1: right side fills in reading order: a small green cube, six thin blue sheets (flat slabs, one block thick, fanned out so all six are countable), a loose pile tagged "136" (no need to draw 136 blocks). Join them with "=" and "+" signs. No side lengths.

**question**: the FULL question card (text, equation, choice row) is up from line 0.
- line 0 highlights "positive integers"; line 1 the equation, term by term; line 2 underlines x² + y²; line 3 lights each choice as read; line 4 nothing new.

**asked**
- line 0: x³ = y³ + 6xy + 136 over the block picture: x³ ↔ big cube, y³ ↔ small cube, 6xy ↔ six sheets with edges x and y (tag "1 block thick"), 136 ↔ pile.
- line 1: one face of each cube lights up, labelled x² and y²; goal pill "x² + y² = ?".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-start** (chapter): x³ = y³ + 6xy + 136 stays on top.
- line 0: "smallest x?" next to the big cube.
- line 1: y³ + 6xy gets the tag "more than 0" → x³ > 136.
- line 2: 5³ = 125 ✗ ; 6³ = 216 ✓ ; x ≥ 6.
- line 3: x = 6: 216 − 136 = 80.
- line 4: y³ + 6·6·y = 80 → y³ + 36y = 80.
- line 5: y = 1: 1 + 36 = 37 ✗ ; y = 2: 8 + 72 = 80 ✓.

**sol1-answer**
- line 0: x = 6, y = 2 ; 6² + 2² = 36 + 4 = 40 ; answer chip **40 · D**, light confetti, chime at the END of the line.
- line 1: the answer chip stays. line 2: big cubes 7, 8, 9… in grey with "?" ; pill "Is it the only one?".

**sol2-cut** (chapter): the cube figure, whole.
- line 0: edge x along the bottom, split into y (green) and d (orange); d = x − y, d ≥ 1.
- line 1: the small cube lights up in the near top corner; the dashed orange d-cube outline appears in the far bottom corner.
- line 2: small cube slides out, then the three boxes slide apart and the d-cube shows. Label one box x, y, d, then flash all three: "x · y · d" three times.
- line 3: the small cube fades (that is the "− y³"); x³ − y³ = d³ + 3d·xy, d³ lights with the d-cube and 3d·xy with the boxes. Boxed rule, aha beat.

**sol2-solve**
- line 0: d³ + 3d·xy = 6xy + 136.
- line 1: (3d − 6)·xy = 136 − d³ ; pill "xy is positive".
- line 2: table with columns d, 3d − 6, 136 − d³. Rows d = 1: −3, 135 ✗ ; d = 2: 0, 128 ✗.
- line 3: row d ≥ 6 slides in: 6³ = 216, 136 − 216 = −80. line 4: the row reads 3d − 6 from 12 up, 136 − d³ −80 or less ✗.

**sol2-test**: same table, now rows 3, 4, 5.
- line 0: rows d = 3, 4, 5 slide in, blank.
- line 1: 3·xy = 109 ✗ (109 ÷ 3 leaves 1). line 2: 9·xy = 11 ✗ (11 ÷ 9 leaves 2).
- line 3: 6·xy = 72 → xy = 12 ✓.
- line 4: factor pairs of 12: 12·1 (gap 11), 6·2 (gap 4 ✓), 4·3 (gap 1).
- line 5: (x − y)² = x² + y² − 2xy → x² + y² = d² + 2xy = 16 + 24 = 40, chime at the END.

**sol3** (chapter)
- line 0: d³ + 3d·xy = 6xy + 136 → d³ − 8 + 3d·xy − 6xy = 128 (tag 136 − 8 = 128).
- line 1: 8 = 2³ ; d³ − 8 = (d − 2)(d² + 2d + 4) ; 3d·xy − 6xy = (d − 2)·3xy. The (d − 2) glows in both.
- line 2: (d − 2)·[d² + 2d + 4 + 3xy] = 128, the bracket lit as "these brackets".
- line 3: bracket > 0 and 128 > 0, so d − 2 > 0 ; then 128 = 2⁷ ; d − 2 = 1, 2, 4, 8, …
- line 4: d − 2 = 1: d = 3, 19 + 3xy = 128 → 3xy = 109 ✗ ; d − 2 = 2: d = 4, 28 + 3xy = 64 → xy = 12 ✓.
- line 5: d − 2 = 4: d = 6, the bracket must be 32, but 36 + 12 + 4 = 52 already ✗ ; "8, 16, … : bracket grows, target shrinks ✗". Then 40.
- line 6: tip card "x³ − y³ next to xy → subtract the missing cube". Show 2³ as the missing cube here.

**traps** (chapter): choice row on top from the first frame, D green. One card per line, order A, B, C, E.
- line 0, A 16: (6 − 2)² = 16 ; ✗ + 2xy = 24 forgotten → 40.
- line 1, B 20: 4² + 2² = 20 ; ✗ 4 is the gap, x is 6.
- line 2, C 32: 36 − 4 = 32 ; ✗ x² + y², not x² − y².
- line 3, E 64: (6 + 2)² = 64 ; ✗ (x + y)² has an extra 2xy = 24.

**variant-q** (chapter): new card. line 0: x³ − y³ = 9xy + 209, pill "positive integers". line 1: "x² + y² = ?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**
- line 0: d³ + 3d·xy = 9xy + 209 → (3d − 9)·xy = 209 − d³.
- line 1: table d = 1: −6, 208 ✗ ; d = 2: −3, 201 ✗ ; d = 3: 0, 182 ✗. line 2: d ≥ 6: from 9 up, −7 or less ✗.
- line 3: d = 4: 3·xy = 145 ✗. line 4: d = 5: 6·xy = 84 → xy = 14 = 7 · 2 (gap 5 ✓).
- line 5: 7² + 2² = 49 + 4 = 53 ; d² + 2xy = 25 + 28 = 53. Chime at the END. No choice letter here.

**recap** (chapter)
- line 0: the boxed rule x³ − y³ = d³ + 3d·xy with the pulled-apart cube, "gap d = x − y".
- line 1: the d table shrunk: 1, 2 ✗, 3 ✗, 4 ✓, 5 ✗, 6+ ✗.
- line 2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "Mind the" / "**Gap!**" (second line orange or red, 96 px).
Figure, big: the whole cube with the small green cube in its near top corner, the edge split into y and a bold orange bracket "d = ?".
Under it, one line x³ − y³ = 6xy + 136. No numbers for x, y or d, no choice row.
