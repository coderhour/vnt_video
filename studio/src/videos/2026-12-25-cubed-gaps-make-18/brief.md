# Builder brief: 2026-12-25-cubed-gaps-make-18

Question id: `amc_practice_amc10_algebra_template:c6-110` (AMC 10, level 4)

Prompt: Integers \(x\), \(y\) and \(z\) satisfy \[(x-y)^3+(y-z)^3+(z-x)^3=18\qquad\text{and}\qquad x+y+z=2026.\] What is the largest possible value of \(x\)?

Choices A 674, B 675, C 676, D 677, E 678. **Answer 677 (D)**: x = 677, y = 674, z = 675 (the other two solutions put the same three numbers in the order x = 675, y = 677, z = 674 or x = 674, y = 675, z = 677).
Core trick: the three differences add to 0, so the sum of their cubes is 3 times their product; product 6 with sum 0 forces {3, −1, −2}.
Variant: cubes add to 126, x + y + z = 100, largest x → **36** (x = 36, y = 29, z = 35).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts the numbers below. Hook pattern: **guess first** (as assigned): close together or far apart? The recap answers it.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Captions: `caption_digits` is on, with overrides in `narration.json` (`captions`); if you reword a line, reword its caption key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Three Cubes Add to Just 18: Find x | AMC 10 Algebra". **Thumb hook: "Close or Far?"**
Pairs considered: (1) the chosen one; (2) "x + y + z = 2026: Largest x? | AMC 10 Algebra" + "Only 18?"; (3) "Cubes of 3 Differences Make 18 | AMC 10 Algebra" + "Round Trip!"; (4) "Two Rules, Three Integers, One Max | AMC 10 Algebra" + "Who's on Top?"; (5) "Don't Expand These Three Cubes! | AMC 10 Algebra" + "Adds to 18?".
(1) beat (5): the 18 is a concrete puzzle number, and the thumb asks the very question the intro asks.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: x purple, y green, z blue. The long step orange; short step p teal, short step q pink (same colours for the p cube and the q cube). Red only for ✗ and traps.
- On number lines plus is RIGHT. Every step arrow has a head: a right arrow is a positive difference, a left arrow is negative.
- **Never show the steps 1, 2, 3 as the solution before `sol1-list[4]`; 674 / 675 / 677 as found numbers before `sol1-place[3]` (674) and `sol1-place[5]` (all three); D highlighted before `sol1-place[7]`.** The plain choice row is fine.
- **Never show 3abc, "3 × product" or the boxes before `sol2-boxes[2]`.** The cube with two corner cubes in it is fine from `sol1-list[0]`.
- **Never show 1, 6, 7 for the variant before `variant-a[1]`, 29 before `variant-a[3]`, 35 or 36 before `variant-a[4]`.**
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

## Figures
**Walk line** (sol1-walk): horizontal axis at Y = 480 from X = 260 to 1660. Example stops y at X = 500, z at X = 1040, x at X = 1420, tag "just an example, not to scale". These gaps are deliberately NOT 1 : 2; no tick marks, no numbers.
Arrows: x→z (left, z − x) and z→y (left, y − z) arch ABOVE the axis; y→x (right, x − y, orange) arches BELOW it.

**Answer line** (sol1-place, sol2-solve): ticks one unit apart, 260 px each: m at X = 520, m+1 at 780, m+2 at 1040, m+3 at 1300. To scale.

**Cube figure** (coordinates a, b, c with c up, seen from (+, +, +)): X = cx + 0.866·U·(a − b), Y = cy + U·((a + b)/2 − c).
Use p = 1, q = 2, side 3, U = 68, (cx, cy) = (400, 562). Pulled apart it stays inside X 188–695, Y 120–828 (checked). Text goes right of X ≈ 800.
Only the faces a = max, b = max, c = max of each piece are visible. Label sides with the letters p and q in sol2, not with 1 and 2.

| piece | a | b | c | final offset |
|---|---|---|---|---|
| p cube | 0–1 | 0–1 | 0–1 | none (centre) |
| q cube | 1–3 | 1–3 | 1–3 | (0, −3, +3) → up right |
| box A | 0–1 | 0–3 | 1–3 | (−0.6, 0, +0.6) → up left |
| box B | 1–3 | 0–1 | 0–3 | (+0.6, −0.6, 0) → right |
| box C | 0–3 | 1–3 | 0–1 | (0, +0.6, −0.6) → down left |

- The five pieces fill the cube exactly (checked block by block) and no two overlap on screen at the final offsets.
- Draw order: the boxes hide each other in a circle, so split A at b = 1 into A-low and A-high (no stroke on the seam). Paint: p cube, A-low, B, C, A-high, q cube.
- Move the q cube first, in two legs: up (c + 3), then across (b − 3). Then slide A, B, C out together.
- The p cube is hidden while the cube is whole: show its place with a dashed teal outline on top.
- `2026-12-25-two-cubes-six-sheets` uses the same dissection; if it is built already, borrow its drawing code.

## Scenes
**intro** (≤ 8 s). Frame 0: the first rule (x − y)³ + (y − z)³ + (z − x)³ = 18, big, above a bare axis with three dots x, y, z.
- line 0: the three brackets light up in turn, then 18. line 1: the three dots drift from bunched to spread out and back, with "close?" and "far?" pills. No numbers on the axis.

**question**: the FULL question card (both rules, the ask, the choice row) is up from line 0.
- line 0 highlights "integers"; line 1 the first rule term by term; line 2 the second rule; line 3 underlines "largest possible value of x"; line 4 sweeps the choice row A–E; line 5 nothing new.

**asked**
- line 0: rule 1 with tag "how far apart"; three dots slide left and right together, gaps unchanged.
- line 1: rule 2 with tag "where they sit"; goal pill "largest x = ?".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-walk** (chapter): the walk line.
- line 0: the three stops pop in. line 1: the arrows draw in order x→z, z→y, y→x, each with its label z − x, y − z, x − y.
- line 2: (z − x) + (y − z) + (x − y) = 0, cancelled letters struck in pairs (all six).
- line 3: small inset: z slides onto y, so that step is 0 and the others are d and −d: d³ + (−d)³ + 0³ = 0 ≠ 18 ✗. Then z slides back.
- line 4: the orange arrow is laid beside the two short arrows end to end: same length. Tag "long = short + short".

**sol1-list**
- line 0: whole cube (side = long step) with the q cube in the near top corner and the dashed p outline in the far bottom corner: "long³ > short³ + short³".
- line 1: walk line, orange arrow right with "+", short arrows left with "−"; long³ − short³ − short³ = 18.
- line 2: table, columns "short steps", "long step", "total". Row 1, 1 → 2. line 3: 2³ − 1³ − 1³ = 8 − 1 − 1 = 6 ✗ (too small).
- line 4: row 1, 2 → 3: 3³ − 1³ − 2³ = 27 − 1 − 8 = 18 ✓, aha beat.
- line 5: rows 1, 3 → 4: 64 − 1 − 27 = 36 ✗ ; 2, 2 → 4: 64 − 8 − 8 = 48 ✗.
- line 6: grey row "longer steps … bigger ✗", pill "why? Solution 2". Keep the 1, 2 row lit.

**sol1-place**: the answer line, x + y + z = 2026 on top.
- line 0: dots at m and m + 3, orange bracket "3". line 1: a "?" dot hops between m + 1 and m + 2.
- line 2: m + (m + 1) + (m + 3) = 3m + 4. line 3: 3m + 4 = 2026 → 3m = 2022 → m = 674.
- line 4: m + (m + 2) + (m + 3) = 3m + 5 = 2026 → 3m = 2021 ✗ (2021 ÷ 3 leaves 2).
- line 5: dots become 674, 675, 677 (no x, y, z letters yet).
- line 6: orange arrow 674 → 677 labelled x − y = 3; letters land: y = 674, z = 675, x = 677.
- line 7: (x − y)³ + (z − x)³ + (y − z)³ = 3³ + (−2)³ + (−1)³ = 27 − 8 − 1 = 18 ✓ and 674 + 675 + 677 = 2026 ✓ ; chip **677 · D**, light confetti, chime at the END.

**sol2-boxes** (chapter)
- line 0: walk line shrunk on top: steps −p, −q, +(p + q). line 1: the whole cube, edge split into p (teal) and q (pink); the p outline and q cube light up as named.
- line 2: the q cube slides out, then the boxes; the p cube shows and fades with the q cube. Label box B's edges p, q, p + q; flash all three boxes.
- line 3: (p + q)³ − p³ − q³ = 3 · p · q · (p + q). Tag "longer steps → bigger boxes" (this pays off the promise in sol1-list[6]).
- line 4: (p + q)·(−p)·(−q) = pq(p + q) ; small row below, all signs flipped: −(p + q)³ + p³ + q³ = −3pq(p + q).
- line 5: boxed rule: a + b + c = 0 → a³ + b³ + c³ = 3abc. Second strong beat. Tiny side note "a zero is fine too: 0 = 0".

**sol2-solve**
- line 0: a = x − y, b = y − z, c = z − x, a + b + c = 0 ; 3abc = 18 → abc = 6.
- line 1: "(+)(−)(−)" ; small notes "all plus: sum isn't 0 ✗". line 2: 1 · 1 · 6 and 1 · 2 · 3.
- line 3: 1 + 1 ≠ 6 ✗ ; 1 + 2 = 3 ✓ → 3, −1, −2.
- line 4: the answer line returns with 674, 675, 677, chip 677 · D, chime at the END.
- line 5: tip card "a³ + b³ + c³ → first check a + b + c = 0".

**traps** (chapter): choice row on top, D green. One card per line; order A, B, C, E, then the order trap.
- line 0, A 674: x = 674, y = 675, z = 677 works (27 − 1 − 8 = 18), but 677 > 674.
- line 1, B 675: x = 675, y = 677, z = 674 works too, but 677 > 675.
- line 2, C 676: 674 + 2 = 676 ✗ → 674 + 3 = 677.
- line 3, E 678: 675 + 3 = 678 ✗ → start at the lowest: 674 + 3.
- line 4: x = 677, y = 675, z = 674: 2³ + 1³ + (−3)³ = 8 + 1 − 27 = −18 ✗.

**variant-q** (chapter): new card. line 0: (x − y)³ + (y − z)³ + (z − x)³ = 126 and x + y + z = 100, pill "integers". line 1: "largest x = ?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**
- line 0: 3abc = 126 → abc = 42.
- line 1: 1·1·42 ✗, 1·2·21 ✗, 1·3·14 ✗, 2·3·7 ✗, 1·6·7 ✓ (1 + 6 = 7) → steps 7, −1, −6.
- line 2: m + (m + 1) + (m + 7) = 3m + 8 = 100 → 3m = 92 ✗.
- line 3: m + (m + 6) + (m + 7) = 3m + 13 = 100 → 3m = 87 → m = 29.
- line 4: y = 29, z = 35, x = 36 on a line ; check 343 − 1 − 216 = 126 ✓ ; chip 36, chime at the END. No choice letter.

**recap** (chapter)
- line 0: the boxed rule. line 1: answer line 674, 675, 677 with the bracket "3 apart", pill "close!". line 2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "Close or" / "**Far?**" (second line orange, 96 px).
Figure, big: an axis with three fat dots x, y, z in their colours, evenly spaced, a "?" over each gap; under it "( )³ + ( )³ + ( )³ = 18" with the 18 large.
No step sizes, no 674–678, no choice row.
