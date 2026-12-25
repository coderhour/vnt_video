# Builder brief: 2026-12-24-one-real-root-product

Question `amc_practice_amc10_mixed_template:c3-001` (AMC 10, level 4).
r, s, t are the roots of P(x) = x³ − 5x² + 10x − 17. Find (r² − 2r + 5)(s² − 2s + 5)(t² − 2t + 5). Choices A 9, B 11, C 13, D 15, E 17. **Answer 13 (C)**.
Variant: roots of x³ − 3x² + 5x − 9, bracket x² − x + 4 → **6**.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **surprise** (as assigned): only one root is real, yet the product is whole.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Only 1 of These 3 Roots Is Real | AMC 10 Polynomials". **Thumb hook: "Think It's 17?"**
Pairs considered: (1) the chosen one; (2) "3 Messy Roots, One Whole Number | AMC 10 Polynomials" + "Think It's 17?"; (3) "Find This Product, Skip the Roots | AMC 10 Polynomials" + "Don't Solve It!"; (4) "This Bracket Is Secretly a Fraction | AMC 10 Algebra" + "Where's It Hiding?"; (5) "r, s, t: Can You Skip Finding Them? | AMC 10 Algebra" + "17? Nope!".
(1) beat (2) because it is a concrete, checkable surprise, and (2) is too close to the existing "Four Ugly Roots, One Clean Product"; (3) is too close to "Don't Solve This Cubic!"; (4) gives the method away.
Closest existing videos (not duplicates): `2026-12-15-dont-solve-the-cubic` (divides too, but the remainder is a constant and it ends with a sum), `2026-12-01-roots-squared-minus-three` (difference of squares).

59 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- "The bracket" always means x² − 2x + 5 (with r, s or t inside): purple `#7b61ff` box everywhere. x + 2 and the tops: green `#0cc281`. x − 3 and the bottoms: orange. Red only for traps.
- Outside the choice row, **never show 13 or highlight C before `sol1-finish[3]`**. Never show 65 before `sol1-finish[1]`, or 5 as the bottom product before `sol1-finish[2]` (−65 lands on `[0]`; P(3) = −5 is allowed from `sol1-root[2]`).
- Never show (x + 2)/(x − 3) as a fraction before `sol1-root[3]`; x + 2 itself appears at `sol1-divide[6]`.
- Never show 6 as the variant's answer before `variant-answer[4]` (6x and −3x² are fine).
- Never print a value for a root (≈ 3.53) and never put s or t on the graph or on the number line: they are complex. Nobody knows which letter is the real root, so the dot on the graph is labelled "the real root", not r.
- Use proper minus signs and brackets around negative inputs: (−2)³, never −2³. On screen write −(x + 2) with the brackets; the minus covers both terms.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

**Graph** (intro, asked, thumb): y = x³ − 5x² + 10x − 17, drawn from the formula, x ∈ [0, 5], y ∈ [−18, 34], y UP. Horizontal about 130 px per unit, vertical about 11 px per unit (unequal scales, so number the axis ticks 1–5; no slope reading). Points: (0, −17), (1, −11), (2, −9), (3, −5), (4, 7), (5, 33). It climbs all the way and crosses the x-axis once, between 3 and 4 (place the dot by solving in code, x ≈ 3.5314). It must not look flat or touch the axis anywhere else.

## Scenes
**intro** (≤ 8 s). Frame 0: graph on the left with the x-axis visible, cubic above it. On the right three cards: "root", "root", "root".
- line 0: the crossing dot pops with "the only real root"; one card turns solid, the other two go dashed with "not real".
- line 1: under the cards, three purple brackets "( )( )( )" → "= whole number". Do not show which.

**question**: the FULL question card is up from line 0: "r, s, t are the roots of x³ − 5x² + 10x − 17", the full product, and the choice row.
- line 1 highlights the cubic. line 2 lights the three brackets one after another, r, s, t. line 3 lights each choice as read. line 4 (name line) nothing new.

**asked**
- line 0: "root: r³ − 5r² + 10r − 17 = 0"; the same row with s and t, small.
- line 1: graph: dot "the real root" (small "messy decimal"); a separate cloud off the axis holding "2 complex roots".
- line 2: pill "same algebra for all three"; "r = ?  s = ?  t = ?" gets crossed out as "not needed".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-divide** (chapter): column layout, one column per power (x³, x², x, number), target row on top: x³ − 5x² + 10x − 17.
```
x · (x² − 2x + 5)        =  x³ − 2x² +  5x          line 2
−3 · (x² − 2x + 5)       =     − 3x² +  6x − 15     line 3
(x − 3)(x² − 2x + 5)     =  x³ − 5x² + 11x − 15     line 4
−(x + 2)                 =             −  x −  2    line 6
P(x)                     =  x³ − 5x² + 10x − 17     line 6
```
- line 0: r³ − 5r² + 10r − 17 = 0. line 1: target row on top, purple bracket box beside it, "fits how many times?".
- line 3: first circle −5x² against −2x² ("need 3 more −x²"), then the −3 row.
- line 5: circle 11x vs 10x and −15 vs −17.
- line 6: final row boxed: **P(x) = (x − 3)(x² − 2x + 5) − (x + 2)**.

**sol1-root**
- line 0: put r in the boxed row: 0 = (r − 3)(r² − 2r + 5) − (r + 2).
- line 1: move −(r + 2) across: (r − 3)(r² − 2r + 5) = r + 2.
- line 2: small check P(3) = 27 − 45 + 30 − 17 = −5 ≠ 0, so "r ≠ 3 ✓".
- line 3 (aha beat): r² − 2r + 5 = (r + 2)/(r − 3); the purple box flips into the fraction.
- line 4: three fractions side by side, then one big fraction: top (r + 2)(s + 2)(t + 2) green, bottom (r − 3)(s − 3)(t − 3) orange.

**sol1-factor**: the big fraction stays small in the top right corner.
- line 0: P(x) = (x − r)(x − s)(x − t), tag "roots r, s, t, starts with x³".
- line 1: P(−2) = (−2 − r)(−2 − s)(−2 − t); under the first factor: −2 − r = −(r + 2).
- line 2: all three factors flip; (−1)(−1)(−1) = −1.
- line 3: (r + 2)(s + 2)(t + 2) = −P(−2), green.
- line 4: P(3) = (3 − r)(3 − s)(3 − t), 3 − r = −(r − 3), then (r − 3)(s − 3)(t − 3) = −P(3), orange.

**sol1-finish**
- line 0: P(−2) = (−2)³ − 5(−2)² + 10(−2) − 17 = −8 − 20 − 20 − 17 = −65, each term lands as spoken (small: 5 × 4 = 20, 10 × 2 = 20).
- line 1: top = −(−65) = 65. line 2: P(3) = −5, bottom = −(−5) = 5.
- line 3: 65/5 = 13 → answer chip **13 · C**, light confetti, chime at the END of the line.

**sol2-build** (chapter)
- line 0: "u³ + … = 0, roots: the three brackets" (dots, no coefficients yet).
- line 1: x² − 2x + 5 = (x² − 2x + 1) + 4 = (x − 1)² + 4.
- line 2: y = x − 1, so x = y + 1; bracket = y² + 4.
- line 3: column table, then the total:
```
(y + 1)³      =  y³ + 3y² +  3y +  1
−5(y + 1)²    =     − 5y² − 10y −  5
10(y + 1)     =             10y + 10
−17           =                 − 17
total         =  y³ − 2y² +  3y − 11
```
  Bring the four rows in quickly during the first half of the line and the total with its words. If it feels rushed, give the scene more hold.
- line 4: y³ − 2y² + 3y − 11 = 0 → y³ + 3y = 2y² + 11 (moved terms travel). Then the left side as y(y² + 3).
- line 5: y²(y² + 3)² = (2y² + 11)²; every y² glows.

**sol2-finish**
- line 0: u = y² + 4 → y² = u − 4 ; y² + 3 = u − 1 ; 2y² + 11 = 2(u − 4) + 11 = 2u + 3.
- line 1: (u − 4)(u − 1)² = (2u + 3)² → (u − 4)(u − 1)² − (2u + 3)² = 0, tag "starts with u³" (u · u² = u³; the other part only has u²).
- line 2: = (u − u₁)(u − u₂)(u − u₃), u₁, u₂, u₃ in purple boxes labelled "bracket for r / s / t". Small note "three different brackets, so these are all the roots" (checked: the discriminant is not 0). Then u = 0.
- line 3: (−4)(−1)² − 3² = −4 − 9 = −13.
- line 4: (−u₁)(−u₂)(−u₃) = −(u₁u₂u₃) = −13, so u₁u₂u₃ = 13. Chip **13 · C**, chime at the END of the line.
- line 5: tip card: "(x − 1)² + 4: a square plus a number → build the new cubic".

**traps** (chapter): choice row on top from the first frame, C green. One card per line, order E, D, B, A.
- line 0, E: ✗ r · s · t = −P(0) = 17. ✓ we need the brackets multiplied, not the roots.
- line 1, D: ✗ (x − 3)(x² − 2x + 5) ends in −15, "3 × 5 = 15"; the leftover −(x + 2) is circled "skipped".
- line 2, B: ✗ y³ − 2y² + 3y − 11: y₁ · y₂ · y₃ = 11. ✓ the bracket is y² + 4, not y.
- line 3, A: ✗ 8 + 20 + 17 = 45, 45/5 = 9. ✓ 8 + 20 + 20 + 17 = 65: label the two 20s "5 × 4" and "10 × 2".

**variant** (chapter): new card. line 0: x³ − 3x² + 5x − 9. line 1: (r² − r + 4)(s² − s + 4)(t² − t + 4) = ?

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-answer**: rows.
- line 0: (x − 2)(x² − x + 4) = x³ − 3x² + 6x − 8.
- line 1: x³ − 3x² + 5x − 9 = (x − 2)(x² − x + 4) − (x + 1).
- line 2: r² − r + 4 = (r + 1)/(r − 2); "plug in −1 and 2".
- line 3: at −1: −1 − 3 − 5 − 9 = −18 ; at 2: 8 − 12 + 10 − 9 = −3. Small note "flip both signs: 18 and 3" (−3 is not 0, so 2 isn't a root).
- line 4: 18/3 = **6** chip, chime at the END of the line.

**recap** (chapter): line 0: P(x) = (x − 3)(bracket) − (x + 2) → bracket = (r + 2)/(r − 3). Line 1: two arrows "plug in −2" and "plug in 3" into P, giving 65/5 = 13, with "r, s, t = ?" crossed out. Line 2: `SignOff`.
Check that this chapter is ≥ 10 s after TTS (raise the hold if not).

## TTS notes
Words at risk: "r, s and t", "y cubic", "u". If one mishears, reword around it without changing the maths, and change its key in `captions` too.
Copy the sfx files and `FREESOUND-CREDITS.md` into `public/<slug>/sfx/`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think / It's 17?" at 96 px, "17?" in red. Figure: the climbing cubic, thick purple, crossing a bold x-axis once at a big green dot labelled "1 root"; beside it, off the axis, two dashed circles with "?". No axis numbers, no equation, no choices, no 13.
