# Builder brief: 2026-12-28-three-sheets-197-extras

Question `amc_practice_amc10_number_theory_template:c3-006` (AMC 10, level 4). Badge "AMC 10-style · Level 4". The bank has no figure.
Prompt (verbatim): What is the sum of \(x + y\) over all ordered pairs of positive integers \((x, y)\) that satisfy \(x^3 - y^3 = 3xy + 197\)?
Choices A 7, B 16, C 23, D 30, E 69. **Answer 23 (C, index 2)**: the pairs are (6, 1) and (9, 7), so 7 + 16.
Core trick: with the gap d = x − y, x³ − y³ = d³ + 3d·xy, so (3d − 3)·xy = 197 − d³ and only d = 2, 3, 4, 5 are left to test.
Variant: x³ − y³ = 5xy + 43, same question → **17** (pairs (7, 5) and (4, 1), so 12 + 5).
Parent: `2026-12-25-two-cubes-six-sheets` (x³ − y³ = 6xy + 136, one pair, asks x² + y²). Copy its `Composition.tsx` and adapt.
APP ONLY: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
Captions are overridden in `narration.json` (`captions`); if you reword a line, reword its caption key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

## What differs from the parent (remove every leftover)
- **THREE** sheets, not six. 197 extras, not 136. The goal is the sum of x + y over ALL pairs, not x² + y² (no lit cube faces, no "one face of each cube").
- TWO pairs work. Never write "the only pair". Solution 1 goes on past x = 6 in a new scene, `sol1-more` (replaces `sol1-answer`).
- The answer is C 23, not D 40. The shortcut x² + y² = d² + 2xy is gone.
- Only d = 1 fails on the left side (0); d = 2 WORKS here. Four gaps to test, two of them good. The rule for d ≥ 6 is one line.
- Solution 3 takes away 1 (not 8): factor d − 1, product 196 (not 128).
- Traps and variant are all new. The variant has two pairs too.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: x and the big cube purple, y and the small cube green, the gap d and the d-cube orange, the xy pieces blue. Red only for ✗ and traps.
- The drawn cubes are **schematic** (y = 0.45x; the real ratios are 1/6 and 7/9), tag "not to scale". **No unit-block grid lines**: a viewer could count the sides.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860, clear of the chapter pill and the badge. In JS strings double the KaTeX backslashes.

## Not on screen too early
- 216 and x = 6 not before `sol1-start[2]`; y = 1 not before `sol1-start[5]`.
- Nothing may hint that there are two pairs before `sol1-more[0]`; x = 9, y = 7 not before `sol1-more[2]`.
- 23 as the answer (or C highlighted) not before `sol1-more[3]`. The plain choice row is fine.
- d, the gap and the cut-up cube not before `sol2-cut[0]`.
- xy = 63 not before `sol2-test[1]`, xy = 6 not before `sol2-test[4]`, 196 as the factoring product not before `sol3[2]`.
- Variant: d values not before `variant-a[1]`; 7 and 5 not before `variant-a[2]`; 4 and 1 not before `variant-a[3]`; 17 not before `variant-a[4]`.

## The cube figure (used in sol2-cut, small copy in the recap; same as the parent's)
Cube coordinates (a, b, c), c up, the viewer looks from (+, +, +). Screen: X = cx + 0.866·U·(a − b), Y = cy + U·((a + b)/2 − c).
Use x = 1, y = 0.45, d = 0.55, U = 225, (cx, cy) = (400, 490): the pulled-apart pieces stay inside X 140–720, Y 110–820. Equations go right of x ≈ 800.
Only the three faces a = max, b = max, c = max of each piece are visible.

| piece | a | b | c | final offset |
|---|---|---|---|---|
| small cube y³ | 0.55–1 | 0.55–1 | 0.55–1 | (0, −0.8, +0.8) → up right |
| d-cube d³ | 0–0.55 | 0–0.55 | 0–0.55 | none (centre) |
| box A | 0–0.55 | 0–1 | 0.55–1 | (−0.3, 0, +0.3) → up left |
| box B | 0.55–1 | 0–0.55 | 0–1 | (+0.3, −0.3, 0) → right |
| box C | 0–1 | 0.55–1 | 0–0.55 | (0, +0.3, −0.3) → down left |

- The pieces fill the cube exactly and don't overlap on screen at the final offsets (both asserted in `verify.py`).
- **Draw order**: the three boxes hide each other in a circle, so split A at b = 0.55 into A-low and A-high (no stroke on the seam). Paint: d-cube, A-low, B, C, A-high, small cube.
- Move the small cube FIRST and in two legs: up (c +0.8), then across (b −0.8). Then slide A, B, C out together.
- The d-cube is hidden while the cube is whole: show its place with a dashed orange outline on top.
- Every box has edges x, y and d; label those three edges on box B (long x, short y, middle d) and give all three boxes the same blue.

## Scenes
**intro** (≤ 8 s). Frame 0: one big purple cube on the left, the equation x³ − y³ = 3xy + 197 already faint at the bottom.
- line 0: the cube shakes and breaks up.
- line 1: right side fills in reading order: a small green cube, three thin blue sheets (flat slabs, one block thick, fanned out so all three are countable), a loose pile tagged "197". "=" and "+" signs between them. No side lengths.

**question**: the FULL question card (text, equation, choice row) is up from line 0.
- line 0 highlights "positive integers"; line 1 the equation, term by term; line 2 underlines "sum of x + y" and "all ordered pairs"; line 3 lights each choice as read; line 4 nothing new.

**asked**
- line 0: x³ = y³ + 3xy + 197 over the block picture: x³ ↔ big cube, y³ ↔ small cube, 3xy ↔ three sheets with edges x and y (tag "1 block thick"), 197 ↔ pile.
- line 1: goal pill "add up x + y for every pair that works". Don't draw a number of slots.

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-start** (chapter): x³ = y³ + 3xy + 197 stays on top.
- line 0: "smallest x?" next to the big cube.
- line 1: y³ + 3xy gets the tag "more than 0" → x³ > 197.
- line 2: 5³ = 125 ✗ ; 6³ = 216 ✓ ; x ≥ 6.
- line 3: x = 6: 216 − 197 = 19.
- line 4: y³ + 3·6·y = 19 → y³ + 18y = 19.
- line 5: y = 1: 1 + 18 = 19 ✓ ; green pair chip (6, 1).

**sol1-more**: table "x | blocks left x³ − 197 | y³ + 3xy". Row x = 6: 19 | y = 1: 19 ✓ from the start. Chip (6, 1) stays.
- line 0: "ALL pairs" glows on the goal pill.
- line 1: row x = 7: 343 − 197 = 146 | y = 3: 90, y = 4: 148 ✗ (tags "too small", "too big"). On "eight": row x = 8: 512 − 197 = 315 | y = 5: 245, y = 6: 360 ✗.
- line 2: row x = 9: 729 − 197 = 532 | y = 7: 343 + 189 = 532 ✓ ; second chip (9, 7).
- line 3: 6 + 1 = 7 ; 9 + 7 = 16 ; 7 + 16 = 23 ; answer chip **23 · C**, light confetti, chime at the END of the line.
- line 4: grey rows x = 10, 11, 12 … with "?" ; pill "Is that all of them?".

**sol2-cut** (chapter): the cube figure, whole. Same as the parent, line by line.
- line 0: edge x along the bottom, split into y (green) and d (orange); d = x − y, d ≥ 1.
- line 1: the small cube lights up in the near top corner; the dashed orange d-cube outline appears in the far bottom corner.
- line 2: small cube slides out, then the three boxes slide apart and the d-cube shows. Label one box x, y, d, then flash all three: "x · y · d" three times.
- line 3: the small cube fades (that is the "− y³"); x³ − y³ = d³ + 3d·xy, d³ lights with the d-cube and 3d·xy with the boxes. Boxed rule, aha beat.

**sol2-solve**
- line 0: d³ + 3d·xy = 3xy + 197.
- line 1: (3d − 3)·xy = 197 − d³ ; pill "xy is positive".
- line 2: table with columns d, 3d − 3, 197 − d³. Row d = 1: 0, 196 ✗.
- line 3: 6³ = 216 and 197 − 216 = −19, then row d ≥ 6: 15 or more, −19 or less ✗ (tags "positive", "negative").

**sol2-test**: same table, now rows 2 to 5.
- line 0: rows d = 2, 3, 4, 5 slide in, blank.
- line 1: 3·xy = 189 → xy = 63 = 9 · 7 ✓ with 9 − 7 = 2. Small note: 63·1 (gap 62), 21·3 (gap 18), 9·7 (gap 2 ✓).
- line 2: 6·xy = 170 ; 9·xy = 133. line 3: 170 ÷ 6 leaves 2 ✗ ; 133 ÷ 9 leaves 7 ✗.
- line 4: 12·xy = 72 → xy = 6 = 6 · 1 ✓ with 6 − 1 = 5. Small note: 3·2 (gap 1), 6·1 (gap 5 ✓).
- line 5: chips (9, 7) → 16 and (6, 1) → 7 ; 16 + 7 = 23, chime at the END.

**sol3** (chapter)
- line 0: d³ + 3d·xy = 3xy + 197 → d³ − 1 + 3d·xy − 3xy = 196 (tag 197 − 1). Show the 196 only with line 2 (blank box until then).
- line 1: 1 = 1³ ; d³ − 1 = (d − 1)(d² + d + 1) ; 3d·xy − 3xy = (d − 1)·3xy. The (d − 1) glows in both.
- line 2: (d − 1)·[d² + d + 1 + 3xy] = 196, the bracket lit as "these brackets".
- line 3: tag "brackets > 0, so d − 1 > 0" ; d − 1 = 1, 2, 4, 7, 14, …
- line 4: d − 1 = 1: d = 2, 7 + 3xy = 196 → xy = 63 ✓ ; d − 1 = 2: d = 3, 13 + 3xy = 98 → 3xy = 85 ✗ ; d − 1 = 4: d = 5, 31 + 3xy = 49 → xy = 6 ✓.
- line 5: d − 1 = 7: d = 8, the brackets must be 28, but 64 + 8 + 1 = 73 already ✗ ; "14, 28, … : brackets grow, target shrinks ✗". Then 16 + 7 = 23.
- line 6: tip card "x³ − y³ next to xy → take away the missing cube". Show 1³ as the missing cube here.

**traps** (chapter): choice row on top from the first frame, C green. One card per line, order A, B, D, E. Strike the idea, not the true sum.
- line 0, A 7: (6, 1) → 6 + 1 = 7 ; ✗ "stops after one pair", (9, 7) missing.
- line 1, B 16: (9, 7) → 9 + 7 = 16 ; ✗ "only one pair", (6, 1) missing.
- line 2, D 30: 23 + 2 + 5 = 30 ; ✗ "the gaps don't belong in the sum".
- line 3, E 69: 63 + 6 = 69 ; ✗ "x · y, not x + y".

**variant-q** (chapter): new card. line 0: x³ − y³ = 5xy + 43, pill "positive integers". line 1: "sum of x + y over all ordered pairs = ?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**
- line 0: d³ + 3d·xy = 5xy + 43 → (3d − 5)·xy = 43 − d³.
- line 1: table d = 1: −2, 42 ✗ ; d ≥ 4: 7 or more, −21 or less ✗. Tag "opposite signs".
- line 2: d = 2: 1·xy = 35 = 7 · 5 (gap 2 ✓). line 3: d = 3: 4·xy = 16 → xy = 4 = 4 · 1 (gap 3 ✓).
- line 4: 7 + 5 = 12 ; 4 + 1 = 5 ; 12 + 5 = 17. Chime at the END. No choice letter here.

**recap** (chapter)
- line 0: the boxed rule x³ − y³ = d³ + 3d·xy with the pulled-apart cube, "gap d = x − y".
- line 1: the d table shrunk: 1 ✗, 2 ✓, 3 ✗, 4 ✗, 5 ✓, 6+ ✗.
- line 2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "Break This" / "**Cube!**" (second line red, 96 px). It shares no word with the title.
Figure, big: the purple cube breaking up into a small green cube, three thin blue sheets and a loose pile tagged "197".
No gap bracket, no d, no values for x or y, no choice row.
