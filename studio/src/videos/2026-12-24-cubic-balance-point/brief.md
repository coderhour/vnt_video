# Builder brief: 2026-12-24-cubic-balance-point

Question `amc_practice_amc10_algebra_template:c2-013` (AMC 10, level 4).
Real a, b with a³ − 3a² + 5a = 1 and b³ − 3b² + 5b = 5. What is a + b? Choices A 0, B 1, C 2, D 4, E 6. **Answer 2 (C)**.
Variant: rule n³ − 6n² + 15n turns a into 9 and b into 19 → a + b = **4**.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **guess first** (as assigned): "a + b more than 3, or less?"; it pays off in `traps[6]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Two Cubic Equations, One Neat Sum | AMC 10 Algebra". **Thumb hook: "1 + 5 = 6? Nope!"**
Pairs considered: (1) the chosen one; (2) "Find a + b Without Finding a | AMC 10 Algebra" + "Not 6!"; (3) "Same Rule, Outputs 1 and 5 | AMC 10 Algebra" + "a + b = 6?"; (4) "This Cubic Has a Balance Point | AMC 10 Algebra" + "1 + 5 = 6?"; (5) "Don't Solve These Two Cubics! | AMC 10 Algebra" + "a + b = ?".
(1) beat (2) because it carries the search words "cubic equations"; (4) gives the method away; (5) is too close to the existing "dont-solve-the-cubic" video.

59 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: a and everything about it purple `#7b61ff`; b and everything about it green `#0cc281`; the balance point (input 1, output 3) gold/orange. Red only for traps.
- Letters: **n** = the input of the rule, **x** = the step from the balance point (y = b's step, Solution 2 only). Never label a graph axis "x" or "y"; axes are "input n" and "output".
- Outside the choice row, **never show a + b = 2 or highlight C before `sol1-flip[6]`**.
- **Never show 1 as a balance point, or any marker at (1, 3) singled out, before `sol1-table[3]`** (highlight the output 3 there; the "balance point" label comes on `[5]`).
- Never show "x³ + 2x" or the shifted form before `sol1-shift[5]`.
- Never show the values of a or b (≈ 0.23, ≈ 1.77) anywhere, and no live readouts on the graph. The dots a and b carry letters only.
- **Never show 4 as the variant's answer, or 14 / the input 2 as its balance point, before `variant-a[4]` / `[1]`.**
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

**Graph** (used in intro, sol1-flip, traps): f(n) = n³ − 3n² + 5n, drawn from the formula. Window n ∈ [−0.6, 2.6], output ∈ [−1.5, 7.5], y UP, clip the curve to the window. About 250 px per input unit and 85 px per output unit (NOT equal scales; add tick numbers 0, 1, 2 and 0, 1, 3, 5, 6 when needed so nobody reads slopes). The curve always climbs, through (0,0), (1,3), (2,6). a's dot is at height 1 (n ≈ 0.2291), b's at height 5 (n ≈ 1.7709): place by code, no number shown.

## Scenes
**intro** (≤ 8 s). Frame 0: rule box "n³ − 3n² + 5n" in the middle with a → box → 1 and b → box → 5. Line 0: the 1, then the 5 pop. Line 1: "a + b = ?" with two guess cards "more than 3" / "less than 3"; both wiggle on "Guess now!". Neither is marked right.

**question**: the FULL question card (both equations, "What is a + b?", choice row) is up from line 0. Lines 1, 2 highlight each equation; line 3 underlines "a + b"; line 4 lights each choice as read; line 5 (name line) nothing new.

**asked**
- line 0: the two equations stacked and aligned; "( )³ − 3( )² + 5( )" lifts out as one shared rule, a and b glow in their slots.
- line 1: a → 1, b → 5.
- line 2: pill "a + b = ?" ; small "a = ?" and "b = ?" fade out.

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-table** (chapter): number table, inputs on top, outputs below, columns −1, 0, 1, 2, 3 (the outer two empty until line 4). Working on the right.
- line 0: rule n³ − 3n² + 5n and the empty table with 0, 1, 2.
- line 1: 0 → 0 ; 1 → 1 − 3 + 5 = 3. line 2: 2 → 8 − 12 + 10 = 6 (show 2³ = 8, 3·2² = 12, 5·2 = 10 small).
- line 3: arcs from 3 to 0 and from 3 to 6 labelled "3 below" / "3 above".
- line 4: −1 → −1 − 3 − 5 = −9 ; 3 → 27 − 27 + 15 = 15.
- line 5: arcs "12 below" / "12 above" from 3; a see-saw/fulcrum triangle under the input 1, label "balance point?" (with the question mark).

**sol1-shift**: "input = 1 + x" with a tiny number line: 1 in the middle, arrow "step x" (screen note "x can be negative").
Column table, one column per power (1, x, x², x³), rows arrive with the lines:
```
(1 + x)³      =   1  + 3x + 3x² + x³     line 1
−3(1 + x)²    =  −3  − 6x − 3x²          line 2  (small: (1 + x)² = 1 + 2x + x²)
5(1 + x)      =   5  + 5x                line 3
output        =   3  + 2x +  0  + x³     lines 4–5
```
- line 1 inset, small: (1 + x)(1 + 2x + x²).
- line 4: strike 3x² AND −3x² together (the aha beat). Do not show the total row yet.
- line 5: total row 3 + 2x + x³, boxed; the "?" on "balance point?" turns into a check.

**sol1-flip**: rows on the left, graph on the right with the point (1, 3) in gold.
- line 0: 3 + 2x + x³ = 1 → 2x + x³ = −2 (purple). line 1: 3 + 2x + x³ = 5 → 2x + x³ = 2 (green). Horizontal guides on the graph at 1 and 5, marked "2 below" and "2 above" the height 3; dots a and b appear on the curve.
- line 2: x → −x: 2(−x) = −2x ; (−x)³ = −x³, so 2x + x³ → −(2x + x³).
- line 3: b's step arrow (from 1 rightwards) flips to the left and lands exactly on a's dot; row "−(2) = −2 ✓".
- line 4: small up arrows "x ↑ : 2x ↑, x³ ↑"; a dot climbs the curve, never level. Label "always climbs".
- line 5: a = 1 − step ; b = 1 + step, equal-length arrows on the input axis (label both "step", no number).
- line 6: (1 − step) + (1 + step) = 1 + 1 = 2, strike BOTH steps → answer chip **2 · C**, light confetti, chime at the END of the line.

**sol2-add** (chapter): equations only, no graph.
- line 0: the two shifted rows faded in. line 1: a = 1 + x ; b = 1 + y (note: now x is a's step, y is b's step).
- line 2: x³ + 2x = −2 ; y³ + 2y = 2. line 3: added: x³ + y³ + 2x + 2y = 0 (−2 + 2 = 0 shown).
- line 4: x³ + y³ = (x + y)(x² − xy + y²) ; 2x + 2y = 2(x + y); the factor (x + y) glows in both.
- line 5: (x + y)(x² − xy + y² + 2) = 0.

**sol2-positive**
- line 0: x² − xy + y² = ½[x² + y² + (x − y)²], with the check row x² + y² + x² − 2xy + y² = 2x² − 2xy + 2y².
- line 1: each of the three squares gets "≥ 0"; bracket "x² − xy + y² + 2 ≥ 2".
- line 2: "≥ 2, so not 0" on the bracket, so x + y = 0; a + b = (1 + x) + (1 + y) = 2 + (x + y) = 2.
- line 3: two small tip cards: "sum of cubes → add and factor" / "picture → balance point".

**traps** (chapter): choice row on top from the first frame, C green. One card per line, order E, D, A, B.
- line 0, E: ✗ 1 + 5 = 6, tagged "outputs"; ✓ a + b is "inputs".
- line 1, D: ✗ 5 − 1 = 4, tagged "outputs".
- line 2, A: ✗ a = −b → 0 ; ✓ (a − 1) = −(b − 1).
- line 3, B: ✗ 0 + 1 = 1 ; ✓ steps 0, plus 1 for a, plus 1 for b = 2.
- line 4: graph returns, points (0, 0), (1, 3), "always climbs"; guide at height 1.
- line 5: input band 0 to 1 shaded purple ("0 < a < 1": output 1 is between 0 and 3); band 1 to 2 green ("1 < b < 2": output 5 is between 3 and 6; show the point (2, 6)).
- line 6: 0 + 1 < a + b < 1 + 2 → 1 < a + b < 3; B, D, E and A struck, C stays (1 and 3 themselves are not allowed); the intro's "less than 3" card gets a check.

**variant-q** (chapter): new card. Line 0: rule n³ − 6n² + 15n. Line 1: a → 9, b → 19, "a + b = ?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: rows, small table.
- line 0: 1 → 1 − 6 + 15 = 10 ; 2 → 8 − 24 + 30 = 14 ; 3 → 27 − 54 + 45 = 18.
- line 1: arcs "4 below" / "4 above" 14; fulcrum under the input 2.
- line 2: compact column table for n = 2 + x:
  (2 + x)³ = 8 + 12x + 6x² + x³ ; −6(2 + x)² = −24 − 24x − 6x² ; 15(2 + x) = 30 + 15x ; total 14 + 3x + x³ (strike 6x² and −6x²).
- line 3: 3x + x³ = −5 (a) ; 3x + x³ = 5 (b); note "3x and x³ both climb".
- line 4: (2 − step) + (2 + step) = **4** chip, chime at END of line.

**recap** (chapter): line 0: fulcrum picture, equal step arrows left and right of the balance point, "2 below" / "2 above" outputs, tag "always climbs". Line 1: n³ − 3n² → 3 ÷ 3 = 1 and n³ − 6n² → 6 ÷ 3 = 2 (voice says only the second; the first may stay as a small earlier example). Line 2: `SignOff`.
Check that this chapter is ≥ 10 s after TTS (raise the hold if not).

## TTS notes
Words at risk: "a" as a letter, "x y". If one mishears, reword around it ("the number a", "x times y") without changing the maths. If a line changes, change its key in `captions` too.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "1 + 5 = 6? Nope!" at 96 px, "Nope!" in red. Figure: the climbing curve, big and thick, with a purple dot "a" at height 1 and a green dot "b" at height 5, dashed guides to "1" and "5" on the output axis. No input numbers, no gold balance point, no choices, no 2.
