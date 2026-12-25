# Builder brief: 2026-12-25-two-squares-make-27

Question id: `amc_practice_amc10_algebra_template:c6-125` (AMC 10, level 4)
Prompt: What is the sum of all real solutions of \(x^2+\dfrac{9x^2}{(x+3)^2}=27\)?
Choices: A −9, B −6, C −3, D 0, E 3. Answer **3 (choice E)**.
Variant: x² + x²/(x + 1)² = 15, answer **−2**. The twist: here BOTH values of t give real solutions, so copying "drop the second pair" fails.
Core trick: a² + b² = (a − b)² + 2ab with b = 3x/(x+3); both parts contain t = x²/(x+3).

`verify.py` asserts every number. Contract: `narration.json` (chapters: The question / Solution 1 / Solution 2 / Common traps / Your turn / Recap).
App-first: meta has `"mp4": "pending"`; do NOT render an mp4. Replace the `CHAPTERS` line in meta.json with tts.py's chapter lines.
Hook pattern: **real-world setup** (two square rugs), as assigned. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Captions: `caption_digits` is on, plus overrides in `captions`. If a line is reworded for TTS, change its caption key too.
Line numbers are 0-based (L0 = first line of the scene).

Title + thumb pairs:
1. CHOSEN "Two Squares Make 27: Find Every Real x | AMC 10 Algebra" / **"Ugly Fraction?"**
2. "Can You Tame This Fraction Equation? | AMC 10 Algebra" / "Every Real x"
3. "One Equation, Which x Are Real? | AMC 10 Algebra" / "Add Them Up"
4. "It Looks Awful: Solve for Every x | AMC 10 Algebra" / "Equals 27?"
5. "The Disappearing Fraction Trick | AMC 10 Algebra Problem" / "Scary Bottom?"
(1) beats (2): it leads with the problem's own number and object, and the thumb adds the scary part without sharing a word.

## Global rules
- Before s1-same L1 never show x²/(x+3) alone, and never color matching parts of the question. The letter t first appears at s1-same L3, y at s2-shift L0, u at s2-u L0.
- 3 as the answer first appears at s1-back L3 (as "sum of this pair"), the ✓ / choice E only on the last word of s1-check L3. Before that −9, −6, −3, 0, 3 appear as sums only in the neutral choice row.
- Variant: −2 only on the last word of variant-sol L6.
- "Real" matters: a pair is stamped "real ✓" or "not real ✗" only when its completed square has been shown.
- Colors: x = teal #0cc281, b = violet #7b61ff, the chunk t (and u) = amber highlight, traps red #ef4343, final answer green #21c45d with ✓. Always label too.
- One idea per row, KaTeX ≥ 48 px with \dfrac, stage above y ≈ 860, rows end before x ≈ 1880.
- The two-squares picture carries a small tag "not to scale" and is only the case x > b > 0. Never print numbers for its side lengths.

## Figure A: two squares side by side (px, y down)
Big square, side x: x 160–600, y 300–740. Small square, side b: x 600–780, y 560–740. They stand on the same base line y = 740.
Same region after cutting:
- tall strip: x 160–340, y 300–740 (b wide, x tall)
- flat strip: x 340–780, y 560–740 (x wide, b tall)
- leftover square: x 340–600, y 300–560 (side x − b)
`verify.py` checks that these three pieces tile exactly the two squares. The cuts are the lines x = 340 (y 300–740) and y = 560 (x 340–600).
The edge x = 600, y 560–740 between the two original squares fades out when the flat strip appears, since the strip crosses it.
Equation rows go on the right, x 880–1860.

## Scenes
**intro** Two flat rug squares (Figure A's sizes, light stripes and fringe) on a floor from frame 0. L0 chip "total 27 square feet". L1 "x" on the big rug's side; on "fraction" a chip `\dfrac{3x}{x+3}` on the small rug's side.

**question** Full question card at once, rugs small below. L0 the terms pulse as spoken. L1 "sum of all real solutions" underlined, then the neutral choices A–E. L2 no change.

**asked** L0 "solution = any x that makes it true"; a number line with a dot region on both sides of 0 labelled "negative OK", no solution positions marked. L1 goal chip "every real x → add".

**try1** PauseCard, `Countdown seconds={5}`, question and choices visible.

**s1-name** L0 `9x^2 = (3x)^2`, then `\dfrac{9x^2}{(x+3)^2} = \left(\dfrac{3x}{x+3}\right)^2`. L1 the inside gets a violet box, `b = \dfrac{3x}{x+3}` docks top right. L2 `x^2 + b^2 = 27`.

**s1-cut** Figure A. L0 the squares slide together, areas `x^2` and `b^2` inside, sides x and b labelled. L1 first sentence: the cut x = 340 draws, tall strip tinted, sides b and x; second sentence: the cut y = 560 draws, flat strip tinted, sides x and b, old edge fades. L2 leftover square outlined; its side shown as x take away b (top edge: whole x, minus the strip's b). L3 on the right `x^2 + b^2 = (x-b)^2 + 2xb`; the leftover square pulses with the first term, both strips with `2xb`. L4 `(x-b)^2 + 2xb = x^2 - 2xb + b^2 + 2xb`, the −2xb and +2xb both struck, `= x^2 + b^2`, tag "true for all numbers".

**s1-same** Algebra rows; `b = \dfrac{3x}{x+3}` stays docked. L0 `x - b = \dfrac{x(x+3)}{x+3} - \dfrac{3x}{x+3}`. L1 `= \dfrac{x^2 + 3x - 3x}{x+3}`, strike both 3x terms, `= \dfrac{x^2}{x+3}`. L2 `2xb = 2x \cdot \dfrac{3x}{x+3} = \dfrac{6x^2}{x+3}`. L3 `= 6 \cdot \dfrac{x^2}{x+3}`; the amber highlight lands on the same chunk in both rows; dock `t = \dfrac{x^2}{x+3}`. This is the "aha" beat.

**s1-t** L0 `(x-b)^2 + 2xb = 27` morphs to `t^2 + 6t = 27`. L1 `t^2 + 6t - 27 = 0`, working `9 \times (-3) = -27`, `9 + (-3) = 6`, then `(t+9)(t-3) = 0`. L2 two case cards: "t = 3" and "t = −9", both neutral.

**s1-back** Card "t = 3" active. L0 `\dfrac{x^2}{x+3} = 3`, `x^2 = 3(x+3) = 3x + 9`. L1 `x^2 - 3x = 9`, `x^2 - 3x + 2.25 = 9 + 2.25`, `(x - 1.5)^2 = 11.25`. L2 `x = 1.5 \pm \sqrt{11.25}`, and a number line with dots at about −1.85 and 4.85 (unlabelled) and equal arrows from 1.5; stamp "real ✓". L3 `2 \times 1.5 = 3`, tag "sum of this pair: 3".

**s1-check** Card "t = −9" active. L0 `x^2 = -9(x+3)`, `x^2 + 9x + 27 = 0`. L1 `x^2 + 9x + 20.25 = -27 + 20.25`, `(x + 4.5)^2 = -6.75`. L2 "square ≥ 0" beside −6.75 in red; stamp "not real ✗". L3 the card fades; "sum = 3 ✓" and choice E green on the last word, chime at line END.

**s2-shift** Question on top. L0 the bottom `x + 3` gets a box, `y = x + 3`. L1 `x = y - 3`; `x^2\left(1 + \dfrac{9}{(x+3)^2}\right) = 27`, then `(y-3)^2 \left(1 + \dfrac{9}{y^2}\right) = 27`. L2 `(y-3)^2 \cdot \dfrac{y^2+9}{y^2} = 27`, then `\dfrac{(y-3)^2}{y} \cdot \dfrac{y^2+9}{y} = 27` (y² splits into y and y, one travels to each bracket). L3 working `(y-3)^2 = y^2 - 6y + 9`, then `\left(y - 6 + \dfrac{9}{y}\right)\left(y + \dfrac{9}{y}\right) = 27`; the "y" and "9/y" in both brackets glow on "twins".

**s2-u** L0 `u = y + \dfrac{9}{y}`, `(u - 6) \times u = 27`. L1 `3 \times 9 = 27` with `9 - 6 = 3` under it, `u = 9`; then `(-9) \times (-3) = 27` with `-3 - 6 = -9`, `u = -3`. Small row: `u^2 - 6u - 27 = (u-9)(u+3)`, to show there are no others.

**s2-solve** L0 `y + \dfrac{9}{y} = 9`, `y^2 - 9y + 9 = 0`. L1 `y^2 - 9y + 20.25 = 11.25`, `(y - 4.5)^2 = 11.25`, `2 \times 4.5 = 9`, "real ✓". L2 `x = y - 3` twice, `9 - 3 - 3 = 3` ✓, soft chime at line END. L3 `y^2 + 3y + 9 = 0`, `(y + 1.5)^2 = -6.75`, "not real ✗". L4 tip card: "messy bottom → rename it" / "two squares → cut them up".

**traps** One card per line, red ✗ at the line's end. L0 B −6: `3 + (-9) = -6`, the −9 card stamped "not real". L1 A −9: `x^2 + 9x + 27 = 0` with "sum −9" and "not real". L2 C −3: `-3` beside `x^2 - 3x - 9 = 0`, the minus sign circled, "sum = +3". L3 D 0: dots at x and −x with "+ → 0" (letters only). L4 same card: `x + 3` against `-x + 3`, "different sizes", so the pair breaks.

**variant** Card: "What is the sum of all real solutions of `x^2 + \dfrac{x^2}{(x+1)^2} = 15`?" L1 chip "t = ? and t = ?".
**try2** PauseCard, `Countdown seconds={5}`, variant card visible.

**variant-sol** L0 `b = \dfrac{x}{x+1}`, `x - b = \dfrac{x^2 + x - x}{x+1} = \dfrac{x^2}{x+1} = t`. L1 `2xb = \dfrac{2x^2}{x+1} = 2t`, `t^2 + 2t = 15`. L2 `(t-3)(t+5) = 0`, two neutral cards. L3 `x^2 = 3x + 3`, `(x-1.5)^2 = 5.25`, "real ✓, sum 3". L4 `x^2 = -5x - 5`, `x^2 + 5x + 5 = 0`, `(x+2.5)^2 = 1.25`, "real ✓". L5 `2 \times (-2.5) = -5`, "sum −5". L6 `3 + (-5) = -2` ✓ on the last word, chime at line END.

**recap** L0 mini Figure A with its cuts and `a^2 + b^2 = (a-b)^2 + 2ab`. L1 the chunk t glowing in two places, then the stamps "real ✓ / not real ✗". L2 SignOff.

## Thumb (`ThumbFrame`)
Chip "AMC 10 Practice". Hook "Ugly" / "Fraction?" at 96 px, "Fraction?" in red. Figure, right side, big: the bare equation `x^2 + \dfrac{9x^2}{(x+3)^2} = 27` in dark ink on a white card, the fraction drawn largest.
No choices, no 3 as an answer, no b, t or y, no cut-up squares. Check at scale 0.25.
