# Builder brief: 2026-12-25-same-line-surprise

Question `amc_practice_amc10_algebra_template:c6-138` (AMC 10, level 4)
Prompt: For how many integers \(k\) does the system \[x+ky=3,\qquad kx+4y=6\] have at least one solution with \(x>1\) and \(y>0\)?
Choices: A 4, **B 5 (correct)**, C 6, D 7, E 9. Variant: x + ky = 4, kx + 9y = 12, x > 2, y > 0 → **6**.
Core trick: solve with a parameter, then check separately the k that make you divide by 0 (k = 2: same line, still works).

APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.
`verify.py` asserts every number below. Hook pattern: **trap-first** (as assigned; 4 is the bank's own trap).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

Title: "Two Equations, One Mystery k | AMC 10 System of Equations". **Thumb hook: "How Many Fit?"**
Pairs considered: (1) the chosen one; (2) "Two Equations, One Mystery k | AMC 10 Algebra" + "How Many Fit?"; (3) "Turn the Dial: Do the Lines Meet? | AMC 10 Algebra" + "Count the k's"; (4) "The Cancel That Costs You | AMC 10 Algebra" + "Safe to Divide?"; (5) "When Two Lines Become One | AMC 10 Algebra" + "How Many k?".
(1) beat (2) because it names the mistake itself and ends in the searched words "system of equations". (5) gives the key step away.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: line 1 (x + ky = 3) purple `#7b61ff`; line 2 (kx + 4y = 6) blue; good crossing dot green `#0cc281`; bad crossing dot red. The target region (x > 1, y > 0) = light green tint, its two borders DASHED (not included). When both equations are the same line, draw it once, thick, half purple / half blue dashes.
- **Never show 5 as the count, or highlight B, before `sol1-special[4]`.** The plain choice row is fine.
- Never say or show that k = 2 is special (or "same line") before `sol1-sub[6]`; never show that k = 2 works before `sol1-special[3]`.
- In `intro`, `question` and `asked` show NO value of k on the figure or the dial.
- **Variant: never show 6 as a count, −2 … 2, or k = 3 before the line that says it** (`variant-a[6]`, `[3]`, `[4]`). The figure in `variant-q` / `try2` has axes and target region only.
- k is an integer: rotate the lines quickly between integer settings, HIDE the crossing dot while they turn, and pop it only when they stop.
- Every fraction with `\dfrac`; maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.
- `(2 − k)` keeps one highlight colour (gold) wherever it appears, both solutions.

## Figure (y UP, equal scales)
110 px per unit, origin at screen (150, 700); window x from −1 to 7, y from −0.9 to 4.2 (screen x 40–920, y 238–799). Notes / equations go right of x ≈ 980. Axes thin; tick label only "1" on the x-axis.
Draw lines in the form ax + by = c clipped to the window, NOT by slope: at k = 0 line 1 is vertical (x = 3).
Fixed pins, whatever k is: line 1 always passes through (3, 0), line 2 always through (0, 3/2). Draw both as small grey pins, no labels.

| k | crossing | good? |
|---|---|---|
| −2 | none: parallel, both slope 1/2 (x − 2y = 3 and x − 2y = −3) | no |
| −1 | (6, 3) | yes |
| 0 | (3, 3/2) | yes |
| 1 | (2, 1) | yes |
| 2 | the whole line x + 2y = 3, through both pins | yes, e.g. (2, 1/2) |
| 3 | (6/5, 3/5) | yes |
| 4 | (1, 1/2), exactly ON the dashed border | no |
| 6 | (3/4, 3/8) | no |

Variant figure: 110 px per unit, same origin and window. Pins (4, 0) and (0, 4/3); region x > 2, y > 0. Crossings: k = −1 (6, 2), 0 (4, 4/3), 1 (3, 1), 2 (12/5, 4/5); k = −2 gives (12, 4), OFF the window, so don't step to it.

## Scenes
**intro** (≤ 8 s). Frame 0: figure with both lines (the k = 1 position, no label) and both equations big on the right. Line 0: a "4" pops, red strike on "wrong". Line 1: a "÷" symbol falls on the equations and a "?" card slides off the screen. Don't show what is divided or what is lost.

**question**: the FULL question card (prompt + choice row) from line 0, small figure beside it. Line 0 underlines each equation as read. Line 1 underlines "integers k", "at least one solution", then x > 1, then y > 0. Line 2 lights each choice as read. Line 3 (name line): nothing new.

**asked**
- line 0: strip … −3 −2 −1 0 1 2 3 … labelled "integers"; the two equations with every k glowing.
- line 1: a round dial labelled k (no numbers) turns; both lines swing about their pins (integer positions 1 → 0 → −1; never sweep through 2, where the lines would merge).
- line 2: region tints green, tags "x > 1" and "y > 0"; pill "count the k's".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-sub** (chapter; full-width equation rows, no figure). Keep both original equations small at the top.
- line 0: x + ky = 3 → x = 3 − ky.
- line 1: "3 − ky" travels into x's place: k(3 − ky) + 4y = 6.
- line 2: 3k − k²y + 4y = 6.
- line 3: 4y − k²y = 6 − 3k, then (4 − k²)y = 6 − 3k.
- line 4: (2 − k)(2 + k)y = 3(2 − k). Side note "4 − k² = 2² − k²: difference of squares".
- line 5: both (2 − k) glow gold; a pencil strike starts across them, dotted, and stops halfway.
- line 6: strike removed; red card "÷ (2 − k)", "k = 2 → 2 − 2 = 0", "÷ 0" with a ban sign.

**sol1-range** (rows left, k strip right / below)
- line 0: a parking box "k = 2: check later" appears top right and stays. Row (2 − k)(2 + k)y = 3(2 − k) with both factors cancelled, tag "k ≠ 2" ; (2 + k)y = 3.
- line 1: k = −2: 0 · y = 3 → 0 = 3 ✗ ; tag "no solution".
- line 2: y = 3/(k + 2).
- line 3: x = 3 − 3k/(k + 2) ; = (3(k + 2) − 3k)/(k + 2) ; = 6/(k + 2). Show all three.
- line 4: 3/(k + 2) > 0 → k + 2 > 0 (note "3 is positive, so the bottom must be too").
- line 5: 6/(k + 2) > 1 → k + 2 < 6. Small examples: 6/5 > 1 ✓, 6/6 = 1 ✗.
- line 6: row k + 2: 1 2 3 4 5, popping as read.
- line 7: row k under it, −1 0 1 2 3 ("subtract 2"); then the 2 turns grey and moves to the parking box; tag "4 so far".

**sol1-special** (figure left, rows right)
- line 0: the parking box opens: x + 2y = 3 and 2x + 4y = 6.
- line 1: "× 2" arrow from the first to the second, term by term; on the figure line 2 swings onto line 1 and they merge.
- line 2: green dot at (2, 1/2) on the line, label (2, 1/2); check row 2 + 2 · 1/2 = 3.
- line 3: ticks "2 > 1 ✓", "1/2 > 0 ✓"; the part of the line inside the region glows.
- line 4: 4 + 1 = 5, answer chip **5 · B**, light confetti, chime at the END of the line.

**sol2-product** (chapter; equation rows)
- line 0: x + ky = 3 with "× 2" → 2x + 2ky = 6.
- line 1: kx + 4y = 6 directly below it, both 6s glow; row 2x + 2ky = kx + 4y.
- line 2: 2x − kx + 2ky − 4y = 0 ; (2 − k)x − 2(2 − k)y = 0. Side note "2ky − 4y = −2(2 − k)y".
- line 3: (2 − k)(x − 2y) = 0.
- line 4: "A · B = 0 → A = 0 or B = 0".
- line 5: two branches: 2 − k = 0 → "k = 2 ✓ same line" ; x − 2y = 0 → "x = 2y". Keep both for the next scene.

**sol2-slide** (figure left, rows right)
- line 0: draw the grey dashed line x = 2y through (0, 0) and (6, 3), label x = 2y. Step k = −1, 0, 1, then 3, 4 with the crossing dot at each stop (label k beside the dot; skip 2). The dot at k = 4 is red on the border, no comment.
- line 1: x + ky = 3 → 2y + ky = 3 → (k + 2)y = 3.
- line 2: x > 1 → 2y > 1 → y > 1/2 ; k + 2 = 3/y ; so 0 < k + 2 < 6 (note "3 ÷ 1/2 = 6"). Point (1, 1/2) flashes on the border.
- line 3: k + 2: 1 … 5 → k: −1 0 1 2 3 ; the 2 has a "same line ✓" tag; chip "5 ✓".
- line 4: tip card "match the right sides (3 × 2 = 6) → both groups share (2 − k)".

**traps** (chapter): choice row on top from the first frame, B green. Figure follows the card. Order A, C, D, E.
- line 0, A: ✗ −1, 0, 1, 3 → 4 ; an empty slot between 1 and 3 marked "k = 2".
- line 1, C: ✗ −1, 0, 1, 2, 3, 4 → 6 ; figure k = 4, red dot at (1, 1/2) on the dashed border; row x = 6/(4 + 2) = 1.
- line 2, D: ✗ −2, −1, 0, 1, 2, 3, 4 → 7 ; figure k = −2, two parallel lines (both equations: x − 2y = 3, −2x + 4y = 6).
- line 3, E: ✗ strip k + 2 = −5 … 5 (11 numbers).
- line 4: below it k = −7 … 3; strike k = 2 and k = −2, "11 − 2 = 9". Then the five negative k + 2 (−5 … −1) turn red: y = 3/(k + 2) < 0.
- line 5: the plain range −1 0 1 2 3 with "?" over the 2 ; amber tag "lucky".

**variant-q** (chapter): new card with the full variant text: "For how many integers k does the system x + ky = 4, kx + 9y = 12 have at least one solution with x > 2 and y > 0?" Equations underline on line 0, conditions on line 1.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a** (rows right, variant figure left)
- line 0: x + ky = 4 "× 3" → 3x + 3ky = 12 ; kx + 9y = 12 ; both 12s glow.
- line 1: 3x + 3ky = kx + 9y ; (3 − k)x − 3(3 − k)y = 0 ; (3 − k)(x − 3y) = 0.
- line 2: x = 3y: 3y + ky = 4 → (k + 3)y = 4 → y = 4/(k + 3) ; x = 3y = 12/(k + 3).
- line 3: 12/(k + 3) > 2 → 0 < k + 3 < 6 ; k + 3: 1 … 5 ; k: −2 −1 0 1 2 ; "5 values". Small note "k = −3: 0 = 4 ✗".
- line 4: k = 3: x + 3y = 4 and 3x + 9y = 12 (÷ 3 → x + 3y = 4) ; the lines merge.
- line 5: green dot (5/2, 1/2) ; 5/2 + 3 · 1/2 = 4 ; 5/2 > 2 ✓, 1/2 > 0 ✓.
- line 6: 5 + 1 = 6 → **6** chip, chime at END of line. Then the note "formula alone at k = 3: x = 12/6 = 2, not > 2".

**recap** (chapter): line 0: the row (2 − k)(2 + k)y = 3(2 − k), gold factors, with "= 0?" bubble. Line 1: the main figure, both lines merge into x + 2y = 3 and the piece inside the region glows. Line 2: `SignOff`. Check that this chapter is ≥ 10 s after TTS (raise the hold if not).

## TTS notes
Words at risk: "k y" (may be heard as "KY" or "k why"), "k x", "x minus two y". If one mishears, reword ("k times y") without changing the maths, and change its key in `captions` too.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "How Many Fit?" at 96 px, "Fit?" in red. Figure: the two equations x + ky = 3 and kx + 4y = 6 stacked big with every k in gold, above two thick crossing lines (k = 1 position) with a green dot. No k values, no choices, no 5, no merged line.
