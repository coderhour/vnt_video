# Builder brief: 2026-12-25-three-ties-at-once

Question `amc_practice_amc10_algebra_template:c6-112` (AMC 10, level 4).
Prompt: How many ordered triples \((x,y,z)\) of real numbers satisfy \[(x^2+1)(y^2+9)(z^2+4)=48xyz?\] Choices A 1, B 4, C 6, D 8, E 12. **Answer 4 (B).**
Core trick: AM-GM on each factor (2|x|, 6|y|, 4|z|) multiplies to exactly 48|xyz|, so all three must be equalities (|x| = 1, |y| = 3, |z| = 2); then count signs with xyz > 0.
Variant: (x² + 1)(y² + 4)(z² + 9)(w² + 16) = 384xyzw → **8** (sizes 1, 2, 3, 4; an even number of minus signs).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **trap-first** (as assigned). The answer choice 8 is the trap here and is also the correct answer of the variant: that is on purpose.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Three Unknowns, One Equation: How? | AMC 10 Algebra". **Thumb hook: "Think it's 8?"**
Pairs considered: (1) the chosen one; (2) "Why 48 Is the Magic Number Here | AMC 10 Algebra" + "Count the triples"; (3) "Not 8 Answers! Watch the Signs | AMC 10 Algebra" + "Which ones fail?"; (4) "This Equation Is Almost Never True | AMC 10 Algebra" + "Find them all"; (5) "Three Ties at Once | AMC 10 AM-GM Inequality" + "Is it 1? 8?".
(1) beat (4) because it asks the question a student has on first look, and the 8 on the thumb adds a separate trap.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours everywhere: x purple `#7b61ff`, y blue `#3c83f6`, z amber `#f59f0a`, w (variant only) green `#0cc281`. Red only for traps and failing sign patterns.
- **Never show 4 as the answer, highlight choice B, or show "4 triples" before `sol1-signs[4]`.** (4 as the number inside z² + 4 and 4|z| is fine.)
- **Never show the triple (1, 3, 2) before `sol1-test[0]`**, nor |y| = 3 / |z| = 2 as a conclusion before `sol1-yz[1]` / `[2]`.
- **Never show "2 × 6 × 4 = 48" before `sol1-multiply[0]`.** The negative triples appear only from `sol1-signs[3]`.
- **Never show a rectangle before `sol2-rect[0]`**.
- **Variant: never show 2, 4, 6, 8 before `variant-a[0]`, 384 as a product before `[1]`, the sizes before `[2]`, the count 8 before `[3]`.**
- "≥" is read "is at least"; use a scale / bar picture only as described, never a picture where the left side is lower.
- Maths ≥ 48 px, `\dfrac` for fractions, stage above y ≈ 860, rows end before x ≈ 1880, doubled backslashes in JS strings.
- The equation (x² + 1)(y² + 9)(z² + 4) = 48xyz stays in a strip at the top (y ≈ 90) of every Solution 1 / 2 scene.

## Scenes
**intro** (≤ 8 s). Frame 0: the equation, big, with x, y, z coloured. Line 0: a red-tinted "8?" card gets a red strike at "trap". Line 1: "1 equation" and "3 unknowns" pills, with x, y, z each showing "?".

**question**: the full card is up from the scene's first frame: "How many ordered triples (x, y, z) of real numbers satisfy (x² + 1)(y² + 9)(z² + 4) = 48xyz?" Line 0 underlines the words; line 1 sweeps the three factors in turn; line 2 sweeps 48xyz; line 3 lights chips A–E (1, 4, 6, 8, 12), all neutral. Line 4 (name line): nothing new.

**asked**: line 0: three slots "(x, y, z)" labelled first, second, third, with "?" inside. Line 1: a number line from −4 to 4 with sample dots at −2.5 and 0.5 only (neither is a solution value), labels "negative" and "fraction".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-test** (chapter): a two-column table, "left side" | "right side", one row per test.
- 0: "x = 1, y = 3, z = 2".
- 1: "(1 + 1)(9 + 9)(4 + 4) = 2 × 18 × 8 = 288".
- 2: "48 × 1 × 3 × 2 = 48 × 6 = 288", "=" between the columns, check mark, "(1, 3, 2) works".
- 3: new row "x = 2, y = 3, z = 2": "5 × 18 × 8 = 720" and "48 × 12 = 576", ">" between the columns.
- 4: the ">" pulses; "left side < right side, ever?" as an open question.

**sol1-x**: rows on the right, a small number line on the left.
- 0: number line −3 to 3 with dots at 2 and −2, the same distance from 0: "|x| = size of x", "|2| = 2, |−2| = 2".
- 1: "(|x| − 1)² ≥ 0".
- 2: "x² − 2|x| + 1 ≥ 0" with the small note "|x|² = x²".
- 3: 2|x| travels across: "x² + 1 ≥ 2|x|" (boxed, purple).
- 4: "tie: (|x| − 1)² = 0 → |x| = 1".

**sol1-yz**: the x fact stays as the first of three stacked cards.
- 0: "9 = 3²" and "(|y| − 3)² ≥ 0"; then the in-between row "y² − 6|y| + 9 ≥ 0" (−6|y| = −2 · 3 · |y|).
- 1: card "y² + 9 ≥ 6|y|, tie: |y| = 3".
- 2: "4 = 2²", "(|z| − 2)² ≥ 0", "z² − 4|z| + 4 ≥ 0", then card "z² + 4 ≥ 4|z|, tie: |z| = 2".

**sol1-multiply**: the three cards line up as factors.
- 0: the left sides slide together to (x² + 1)(y² + 9)(z² + 4), the right sides to 2|x| · 6|y| · 4|z|; "2 × 6 × 4 = 48" beats and links to the 48 in the strip (aha beat). Small note "nothing here is negative, so multiplying keeps ≥".
- 1: chain "(x² + 1)(y² + 9)(z² + 4) ≥ 48|x||y||z| ≥ 48xyz"; the second ≥ appears on "The right side is never more".
- 2: strip equation glows; "left = right" squeezes the chain: both ≥ turn into =.
- 3: all three "tie" tags light together: "|x| = 1, |y| = 3, |z| = 2".
(Why one non-tie breaks it, if a tooltip is wanted: every left factor is positive, so one strictly bigger factor makes the whole product strictly bigger, also when some letter is 0.)

**sol1-signs**: a sign table with columns x, y, z.
- 0: "each factor on the left > 0 → xyz > 0".
- 1: "(−)(−) = +"; two headings: "0 minus signs", "2 minus signs".
- 2: (1, 3, 2) under the first heading, counter 1.
- 3: (1, −3, −2), (−1, 3, −2), (−1, −3, 2) one at a time, the positive number circled in each, counter "+ 3".
- 4: "1 + 3 = 4" → chip **4 · B**, light confetti, chime at the END of the line.

**sol2-divide** (chapter):
- 0: the strip equation, "xyz > 0".
- 1: "x² = |x|², and xyz = |x||y||z|"; then the note "from here x, y, z are the sizes (all > 0)" which stays on screen until `sol2-tie[2]`.
- 2: "\\dfrac{x²+1}{x} · \\dfrac{y²+9}{y} · \\dfrac{z²+4}{z} = 48", then "(x + 1/x)(y + 9/y)(z + 4/z) = 48" (`\\dfrac`). Show both rows.

**sol2-rect**: figure on the left (centre x ≈ 520, y ≈ 470), rows on the right (x ≥ 1020). Scale 80 px per unit.
- 0: one y by 9/y rectangle at y = 2 (2 × 4.5 → 160 × 360 px), sides labelled "y" and "9/y", inside "area 9".
- 1: four copies placed pinwheel-style around a square hole: outer square side y + 9/y = 6.5 (520 px), hole side 9/y − y = 2.5 (200 px). With the outer square's corner at (0,0), units, y down: rectangles (x, y, width, height) = (0, 0, 4.5, 2), (4.5, 0, 2, 4.5), (2, 4.5, 4.5, 2), (0, 2, 2, 4.5); hole (2, 2, 2.5, 2.5). Outer side bracket: "y + 9/y".
- 2: "4 × 9 = 36" and "big square = 36 + hole"; y slides from 2 to 3, so the hole closes. General positions, a = y, b = 9/y: (0,0,b,a), (b,0,a,b), (a,b,b,a), (0,a,a,b), hole (a,a,b−a,b−a). Every frame must keep a·b = 9 (use b = 9/a, never tween b separately). No running numeric readout of the sum.
- 3: 2 × 2 tiling of 3 × 3 squares, outer side 6: "y = 3, 3 + 3 = 6"; row "y + 9/y ≥ 6".

**sol2-tie**: three small cards (their rectangles at their own scales, labelled).
- 0: "x · 1/x = 1", 1 × 1 square, "x + 1/x ≥ 2".
- 1: "z · 4/z = 4", 2 × 2 square, "z + 4/z ≥ 4".
- 2: "2 × 6 × 4 = 48" links to the 48; squares pulse; "sizes: 1, 3, 2". The "sizes" note leaves; x, y, z are signed again.
- 3: sign chips "x: + or −", "y: + or −": "2 × 2 = 4 ways".
- 4: per way, the z sign drops in: (+, +, +), (+, −, −), (−, +, −), (−, −, +); "4 triples", check mark.
- 5: two tip cards: "pictures → rectangles", "algebra → squares, (|x| − 1)² ≥ 0".

**traps** (chapter): one card per choice, struck red after its line.
- 0, A: "(1, 3, 2) only" ; "also (1, −3, −2), (−1, 3, −2), (−1, −3, 2)".
- 1, D: "2 × 2 × 2 = 8 sign patterns"; the failing four in red: (−1, 3, 2), (1, −3, 2), (1, 3, −2), (−1, −3, −2); "left = +288, right = −288".
- 2, C: "3 × 2 × 1 = 6 orders"; example (3, 1, 2): "10 × 10 × 8 = 800" vs "48 × 6 = 288", ✗.
- 3, E: "6 × 2 = 12".

**variant-q** (chapter): new card; line 0 "(x² + 1)(y² + 4)", line 1 "(z² + 9)(w² + 16)", line 2 "= 384xyzw" and "How many real solutions (x, y, z, w)?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**:
- 0: four cards: "x² + 1 ≥ 2|x|", "y² + 4 ≥ 4|y|", "z² + 9 ≥ 6|z|", "w² + 16 ≥ 8|w|".
- 1: "2 × 4 × 6 × 8 = 384" links to 384 in the card; four "tie" tags light.
- 2: "|x| = 1, |y| = 2, |z| = 3, |w| = 4".
- 3: sign chips on x, y, z ("+ or −"), a lock on w's sign with "xyzw > 0"; "2 × 2 × 2 = 8" chip, chime at END of line.

**recap** (chapter): line 0: "left ≥ right, and left = right → every step ties". Line 1: "ties → sizes: |x| = 1, |y| = 3, |z| = 2" then "check: xyz > 0". Line 2: `SignOff`. Check that the chapter is ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think it's 8?" at 96 px, "8?" in red. Figure: the equation in two rows, as large as fits, with coloured letters: "(x² + 1)(y² + 9)(z² + 4)" over "= 48xyz", and under it three big round tiles x, y, z, each with a "±?" badge. No sizes 1, 3, 2, no 4 as an answer, no choices. Check at scale 0.25.
