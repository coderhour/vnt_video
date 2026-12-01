# Build brief: 2026-12-01-roots-squared-minus-three

AMC 10-style explainer, question `amc_practice_amc10_algebra_template:c6-084` (difficulty 5, polynomials).
Answer **49** (choice B, index 1). P(√3) = −14 − 7√3, P(−√3) = −14 + 7√3, product 196 − 147 = 49.
Variant: x⁴ − 2x³ − 6x² + x + 1 = 0, product of (r² − 2) = P(√2)·P(−√2) = (−7 − 3√2)(−7 + 3√2) = 49 − 18 = **31**.
`narration.json` (60 lines) and `verify.py` are the contract. Don't change the maths or the meaning. Reword a line only for TTS,
and list every reworded line. `caption_digits` is on, and `captions` overrides every line with a power, root or subscript.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080, screen y down.
Keep the stage above y ≈ 860. App-first: `meta.json` has `"mp4": "pending"` (no full render). meta.json description has a
placeholder line `CHAPTERS`: replace it with the chapter lines from `tts.py`.

Bank prompt (verbatim on the question card): "Let r₁, r₂, r₃ and r₄ be the four real roots of x⁴ − 3x³ − 8x² + 2x + 1 = 0.
What is (r₁² − 3)(r₂² − 3)(r₃² − 3)(r₄² − 3)?" Choices in order: (A) −49 (B) 49 (C) 147 (D) 196 (E) 343.

Hook pattern: **real-world setup**, as assigned ("Your calculator just died. This equation's four roots are ugly decimals.").
Sign-off: "See you at the next one!" (`<SignOff text="See you at the next one!" />` on recap L3).
Title: "Four Ugly Roots, One Clean Product | AMC 10 Polynomials" (55 chars). Thumb hook: **"Think It's 196?"** (no shared words).

## TTS notes
- "r one", "r two"…: if heard as "are one", reword to "r sub one" (never "root one": root means √ here).
- "root three" must never become "route three" or "three". "x to the fourth", "x cubed" must stay intact.
- "minus fourteen PLUS seven root three": the capitalised PLUS is the emphasis; keep it.
- "a minus b, times a plus b": comma pauses matter; if blurred, reword to "the bracket a minus b, times the bracket a plus b".
- "Choice A/B/C/D/E": every letter must stay audible.

## Global rules
- Full question card + choice row by ~8 s: both go up at the start of `question`.
- Never show 49 as a result (no "= 49", no ✓ on B) before **sol1-finish L3** ("That's choice B!"); chime at the END of that line.
  Before that, 49 appears only in the choice row. Don't show 196 or 147 as results before sol1-finish L2.
- Never show the variant's 31 before variant-answer L4.
- Never show the roots' decimal values (they are never spoken). Root cards show "?" only.
- Shown == said. One idea per KaTeX row; rows end before x ≈ 1880. `\sqrt3` in KaTeX strings needs `\\sqrt3` in JS.
- Colours: the "minus" brackets (r − √3) = primary `#0cc281`; the "plus" brackets (r + √3) = secondary `#7b61ff`.
  Even-power terms (plain numbers) = text `#333`; root-three terms = orange `#f59e0b`. Traps `#ef4343`, correct `#21c45d`.

## Figure 0: number line with four hidden roots (intro, question, asked, try1, reused in sol1-key)
- Horizontal number line from x = −3 to x = 5, mapped to px 260 → 1660 (175 px per unit), at y = 420 in intro (later scaled
  down to the top-left, y ≈ 230). Ticks at integers with labels −3 … 5 (48 px).
- Four dots at the TRUE root positions (checked, verify.py prints them): r₁ ≈ −1.824 → px 466, r₂ ≈ −0.259 → px 740,
  r₃ ≈ 0.457 → px 865, r₄ ≈ 4.626 → px 1595. Each dot carries a card above it: "r₁ = ?.???…" style but with only "?" characters
  (e.g. "r₁ = ?"), so no decimal is ever readable.
- Intro L1: equation `x⁴ − 3x³ − 8x² + 2x + 1 = 0` at top (≥ 64 px); a small crossed-out calculator icon top-right (drawn
  with simple shapes, a red slash); the four dots pop in left to right with their "?" cards.
- Intro L2: four empty bracket slots appear under the line: `( ? )( ? )( ? )( ? )`.
- question: prompt card on the right half (x 960–1880), choice row under it; number line scaled into the left half.
- asked L1: build one bracket: "r" → "r²" → "r² − 3"; then the full product row `(r₁²−3)(r₂²−3)(r₃²−3)(r₄²−3)` with the 4 subscripts
  matching the 4 dots (draw thin connectors dot → bracket). L2: the "?" cards wobble (messy decimals). L3: a goal pill
  "product, no roots needed".

## Solution 1: split the squares
**sol1-split**
- L1: `3 = (\sqrt3)^2` row. L2: `r^2 - 3 = r^2 - (\sqrt3)^2` with label "difference of squares".
- L3: morph into `(r - \sqrt3)(r + \sqrt3)`; green minus bracket, purple plus bracket.
- L4: the product row becomes 8 brackets in two rows: top row 4 green `(r_i - \sqrt3)`, bottom row 4 purple `(r_i + \sqrt3)`.
  Each row is its own group box (green box "minus brackets", purple box "plus brackets"). Keep both rows on screen through sol1-key.

**sol1-key**
- L1: the left side of the equation gets a label "P(x)". L2: row `P(x) = (x - r_1)(x - r_2)(x - r_3)(x - r_4)`.
- L2 visual hook: on the small number line, each root dot connects to its bracket.
- L3: substitute: every x in that row turns into √3 (orange): `P(\sqrt3) = (\sqrt3 - r_1)(\sqrt3 - r_2)(\sqrt3 - r_3)(\sqrt3 - r_4)`.
  On the number line add a tick marker at √3 ≈ 1.732 → px 260 + 4.732 × 175 = 1088. Label "√3"
  UNDER the line (the root "?" cards own the space above). Not a root: a short orange tick, no dot.
- L4: highlight the first bracket `(\sqrt3 - r_1)`.
- L5: under it, `= -(r_1 - \sqrt3)`. Then four little "−" signs drop out of the four brackets and gather: `(−)(−)(−)(−) = +`.
- L6: arrow from the green "minus brackets" box to `P(\sqrt3)`; the box gets the label "= P(√3)".
- L7: the purple box gets "= P(−√3)". Add a marker −√3 ≈ −1.732 → px 482 (label UNDER the line; it sits 16 px right of r₁'s
  dot at 466, so keep the marker a short tick + under-label, not a dot, so it can't be mistaken for a root).
- End state: `product = P(\sqrt3) \times P(-\sqrt3)` (no values yet).

**sol1-plug** (a term-by-term table, left column = term, right column = value at √3)
- L1: row `x^4 \to 9`. L2: row `-3x^3 \to -9\sqrt3` (orange). L3: rows `-8x^2 \to -24` and `+2x \to +2\sqrt3` (orange) and `+1 \to +1`.
- L4: the three plain numbers 9, −24, +1 glide together: `9 - 24 + 1 = -14`.
- L5: the two orange terms glide together: `-9\sqrt3 + 2\sqrt3 = -7\sqrt3`.
- L6: result `P(\sqrt3) = -14 - 7\sqrt3` in a green-outlined box.
- L7: second column for −√3: the odd-power rows (−3x³ and +2x) flip sign (orange values blink to +9√3, −2√3); even rows stay.
  Result `P(-\sqrt3) = -14 + 7\sqrt3` in a purple-outlined box, with "+" highlighted (Mark sweep).

**sol1-finish**
- L1: `(-14 - 7\sqrt3)(-14 + 7\sqrt3)`, with "a" = −14 and "b" = 7√3 labelled under the brackets; then `= a^2 - b^2`.
- L2: two rows, `(-14)^2 = 196` and `(7\sqrt3)^2 = 147` (no 49 × 3 working on screen: it isn't said).
- L3: `196 - 147 = 49`. Choice B chip turns green with ✓; chime at end of line. This is the one strong motion beat.

## Solution 2: square the roots
**sol2**
- L1: header "new equation, roots r₁², r₂², r₃², r₄²".
- L2: the equation's terms sort by colour: even powers (x⁴, −8x², +1) slide left, odd powers (−3x³, +2x) slide right of "=" (signs flip as they move).
- L3: row `x^4 - 8x^2 + 1 = x(3x^2 - 2)`.
- L4: both sides get a big "( )²"; every x² glows and becomes y.
- L5: row `(y^2 - 8y + 1)^2 = y(3y - 2)^2`.
- L6: four tags r₁², r₂², r₃², r₄² drop into a box labelled "roots of the new equation", with "degree 4" chip.
- L7: chip "starts with y⁴" and then "plug in y = 3" (reusing the key fact: product of (y − 3) = Q(3)).
- L8: left part: `9 - 24 + 1 = -14`, `(-14)^2 = 196`.
- L9: right part: `3 \times 7^2 = 3 \times 49 = 147`. The 7 is 3y − 2 at y = 3: show it by substituting in the L5 row
  (the y's in `y(3y - 2)^2` light up orange as 3s, the bracket collapses to 7), so the 7 visibly comes from the formula.
- L10: `196 - 147 = 49` again, green tick (no chime, the answer is already out).
- L11: two-column card "Solution 1: plug in ±√3" vs "Solution 2: plug in 3, no roots until the end".
- Note: the numbers −14 and 7 are the same as in solution 1 (P(√3) = −14 − 7√3): you may flash a faint link back to the
  sol1 boxes on L8/L9 so the repeat doesn't look like a coincidence.

## Common traps (4 cards, red; sum on each card)
- Card A: `-(196 - 147) = -49`, caption "one wrong minus sign". L2: the four "(−)" signs from sol1-key reappear and pair off to "+".
- Card D: `14^2 = 196` with the `- (7\sqrt3)^2` part greyed and struck out.
- Card C: `(7\sqrt3)^2 = 147` with the `14^2` part greyed and struck out.
- Card E: `196 + 147 = 343`, with the "+" circled red. L6: correct identity `(a - b)(a + b) = a^2 - b^2`, MINUS highlighted green.

## Variant
**variant**: card with `x^4 - 2x^3 - 6x^2 + x + 1 = 0` and the goal `(r_1^2 - 2)(r_2^2 - 2)(r_3^2 - 2)(r_4^2 - 2) = ?`.
**try2**: `<Countdown seconds={5}>`, variant card stays.
**variant-answer**
- L1: `P(\sqrt2) \times P(-\sqrt2)`.
- L2: even rows `x^4 \to 4`, `-6x^2 \to -12`, `+1`; sum `4 - 12 + 1 = -7`.
- L3: odd rows `-2x^3 \to -4\sqrt2`, `+x \to +\sqrt2`; sum `-3\sqrt2` (show `-2 \times 2\sqrt2 = -4\sqrt2` as said).
- L4: `(-7)^2 - (3\sqrt2)^2 = 49 - 18 = 31`, green box, chime at end of line.

## Recap
- L1: `r^2 - a^2 = (r - a)(r + a)`. L2: `x^4 + \dots \Rightarrow (r_1 - a)(r_2 - a)(r_3 - a)(r_4 - a) = P(a)`.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 10 Practice". Hook "Think It's 196?" at 96 px, with "196?" in red `#ef4343`.
- Figure: the product `(r_1^2-3)(r_2^2-3)(r_3^2-3)(r_4^2-3)` big (KaTeX ≥ 72 px) above the small number line with the four
  "?" root dots, plus the crossed-out calculator icon. No 49, no choice row, no captions.

## Title pairs considered
1. "Four Ugly Roots, One Clean Product | AMC 10 Polynomials" + "Think It's 196?"  ← chosen
2. "x⁴−3x³−8x²+2x+1: Product of r²−3? | AMC 10 Algebra" + "No Roots Needed"
3. "Can't Find the Roots? Multiply Them Anyway | AMC 10 Algebra" + "Think It's 196?"
4. "(r²−3) Over 4 Roots, No Calculator | AMC 10 Polynomials" + "Product = ?"
5. "Think It's 343? Roots Squared Minus 3 | AMC 10 Polynomials" + "Ugly Roots?"
Pair 1 beat pair 3: it promises the payoff (ugly roots, clean product) in 34 chars, and "Polynomials" + "Roots" + "Product"
cover the query test ("AMC 10 polynomial roots product", "product of roots squared minus 3"); the trap goes on the thumb.
