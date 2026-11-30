# Build brief: 2026-11-29-square-wedged-triangle

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-541` (difficulty 5). Answer **12√3 − 18**
(choice E, index 4; ≈ 2.785). Variant (equilateral triangle of HEIGHT 6) answer **24 − 12√3** (≈ 3.215).
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and a `captions` map gives √ / − forms for math lines (keep it in sync if you
reword). Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame
(y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A square sits inside an equilateral triangle with side length \(6\). One side
of the square lies on a side of the triangle, and the other two corners of the square touch the other two sides, as shown.
What is the side length of the square?"
Choices (in this order, KaTeX): A \(4\sqrt{3}-6\), B \(6\sqrt{3}-9\), C \(3\sqrt{3}-3\), D \(6-2\sqrt{3}\), E \(12\sqrt{3}-18\).
(Narration line question L3 paraphrases the prompt's second sentence; the CARD shows the verbatim prompt.)

Hook pattern: **guess-first** ("One square, wedged into a triangle of side six. Guess first: how wide is it?"). No size
claim, no method named, rules out no choice. Figure (off-scale version, below) on screen from frame 0.

## Global rules
- Full question card (verbatim prompt) AND the answer-choice row on screen by ~8 s (by question L2 at the latest), figure
  beside it. The choice row stays through try1.
- Never show 12√3 − 18, a ✓ on choice E, "≈ 2.8" or the value of s before sol1-answer L2. Before the pause (intro,
  question, asked, try1) show NO height (3√3), no 30/60/90 marks, no √3/2, no gap lengths, no small-triangle highlight.
- Never show the variant's answer 24 − 12√3 or "(2+√3)s = 12" before variant-answer L2 / L4 respectively; the variant and
  try2 cards show only the variant question (no choices — it has none).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, one idea per row, `\dfrac` for fractions. Answer reveals (sol1-answer L2,
  variant-answer L4) are their own lines: chime at the END of the line, one strong motion beat.
- Traps in error red `#ef4343`, correct answer success `#21c45d`, the square in primary `#0cc281` (fill 25 % alpha),
  the small top triangle in secondary `#7b61ff`.

## Figures
Triangle base on y = 760, centered on x = 960, base width 600 px (x 660 → 1260). Dimension line under the base with end
ticks and the label "6" (as in the bank SVG). Do NOT draw equal-side tick marks.

**Pre-pause figure (intro → try1): OFF-SCALE.** The bank SVG is to scale (square/base = 0.464 → measures as 2.785 = E). Redraw
with apex height 460 px (true would be 519.6): apex (960, 300), base (660,760)–(1260,760). Square side 260.4 px:
x 829.8 → 1090.2, y 499.6 → 760 (its top corners then lie exactly on the sides). Measured against the labelled base the
square reads 2.60 → nearest D, not E (checked in verify.py). Base angles ≈ 57°, so it still reads as roughly equilateral.
(Residual: measured against an unlabelled slanted side it reads 2.85 → E; no isosceles drawing can miss E on both rulers. Keep
the sides unlabelled.)

**Post-pause figure (sol1 onward): TRUE SCALE**, so the 60° / 30-60-90 pictures are honest. Apex (960, 240.4), base
(660,760)–(1260,760), height 519.6. Square side 278.5: x 820.8 → 1099.2, y 481.5 → 760. Small top triangle: (820.8,481.5),
(1099.2,481.5), apex (960,240.4). Morph the off-scale figure into this one at sol1-height L1 (apex slides up, square grows).

## Scenes
- **intro** L1: off-scale figure, big, centered; a "?" on the square's top edge. Chapter "The question".
- **question** L1 "Hi, I'm Vantee." L2–L4: question card (verbatim) appears at L1, figure shrinks to the right; the choice
  row (5 KaTeX chips A–E) appears by L2. L5 highlights chips A, B; L6 chips C, D, E as they are read.
- **asked** L1: pulse the square's bottom edge on the base, then its two top corners on the slanted sides (small dots).
  L2: label the square's side "s" (italic, secondary color).
- **try1** pause card: `<Countdown seconds={5}>`, question + figure still visible.
- **sol1-height** (chapter "Solution 1: stack the heights"). L1 morph to true-scale figure. L2 draw the dashed altitude
  from the apex to (960,760); label halves "3" and "3". L3 shade the left right triangle (apex, (660,760), (960,760)):
  hypotenuse "6", leg "3"; row `h^2 = 6^2 - 3^2 = 27`. L4 row `h = \sqrt{27} = 3\sqrt3`; altitude labelled "3√3".
- **sol1-top** L1 highlight the small top triangle (purple). L2 arcs at its three corners labelled 60°; word "equilateral".
  L3 left: mini big triangle "side 6 → height 3√3 = (√3/2)·6"; right: small triangle "side s → height (√3/2)s"; label its
  height inside the purple triangle.
- **sol1-solve** L1 the altitude splits into two colored segments: green "s" (square) + purple "(√3/2)s" = brace "3√3";
  row `s + \tfrac{\sqrt3}{2}s = 3\sqrt3`. L2 row `(2+\sqrt3)\,s = 6\sqrt3`. L3 row `s = \dfrac{6\sqrt3}{2+\sqrt3}`.
  L4 multiply by `\dfrac{2-\sqrt3}{2-\sqrt3}`; denominator `(2+\sqrt3)(2-\sqrt3)=4-3=1`. L5 numerator
  `6\sqrt3\cdot2 = 12\sqrt3`, `6\sqrt3\cdot\sqrt3 = 18`.
- **sol1-answer** L1 "s = …" (blank box). L2 reveal `s = 12\sqrt3 - 18` (success green, chime at end, motion beat).
  L3 tick choice E; small note `12\sqrt3 \approx 20.8 < 21`, "s < 3" — show "a bit under 21" / "just under 3" as
  `12√3 < 21` and `s < 3` (no decimals on screen, since no decimals are spoken).
- **sol2** (chapter "Solution 2: measure the base"). L1 true-scale figure, highlight the base. L2 base split into gap |
  s | gap (brace under). L3 shade the left corner triangle (660,760),(820.8,760),(820.8,481.5): right-angle mark at
  (820.8,760), angle marks 60° at (660,760) and 30° at the top; vertical leg labelled "s" (long leg), horizontal "gap"
  (short leg). L4 row `\text{long} = \sqrt3\cdot\text{short}` → `\text{gap} = \dfrac{s}{\sqrt3}`, label both gaps.
  L5 row `6 = s + \dfrac{2s}{\sqrt3}` then `6\sqrt3 = \sqrt3\,s + 2s`. L6 show it equals `(2+\sqrt3)s = 6\sqrt3` from sol1
  (side-by-side, "same!"), and `12\sqrt3 - 18`. L7 a small "when?" card: "know 30-60-90 → skip the height".
- **traps** (chapter "Common traps"). One red card per choice, figure small on the left. L1 header. L2 chip B
  `6\sqrt3-9 = \tfrac12(12\sqrt3-18)`; mini triangle labelled "3" instead of 6. L3 chip C, row `s + \sqrt3\,s = 6`.
  L4 gap labelled `\tfrac{\sqrt3}{2}s` crossed out in red, replaced by `\tfrac{s}{\sqrt3}`. L5 chip D: square labelled "3"
  (guess), gaps `\tfrac{3}{\sqrt3} = \sqrt3`, row `6 - 2\sqrt3`. L6 `6 - 2\sqrt3 < 3` → red "✗ doesn't check".
  L7 chip A `4\sqrt3 - 6 = \tfrac13(12\sqrt3-18)`. L8 dot at the center (960, 586.8) with a red segment down to the base
  labelled "√3", over the full altitude (3√3) shown faint.
- **variant** (chapter "Your turn: a taller triangle"). L1 new equilateral triangle with a dashed altitude labelled "6",
  square inside (any true-scale drawing: apex height 6 units → side 4√3; DON'T label the side or the square). L2 "s = ?".
- **try2** pause card `<Countdown seconds={5}>`, the variant still visible.
- **variant-answer** (chapter "Taller triangle: the answer"). L1 row `s + \tfrac{\sqrt3}{2}s = 6`. L2 `(2+\sqrt3)s = 12`.
  L3 `s = \dfrac{12}{2+\sqrt3}\cdot\dfrac{2-\sqrt3}{2-\sqrt3}`, then "s = …". L4 reveal `24 - 12\sqrt3` (green, chime).
- **recap** (chapter "Recap"). L1 true-scale figure: altitude = green s + purple (√3/2)s; one-line card "big height =
  square + little triangle". L2 `<SignOff start={at(scene, 1, 0.1)} text="Stack the heights. Happy solving!" />`.

## Title and thumbnail (5 pairs)
1. "Square Wedged in a Side-6 Triangle | AMC 8 Geometry" (51) / thumb "How Wide Is It?" ← **picked**
2. "One Square, One Triangle, Side 6 | AMC 8 Geometry" (49) / "Find the Square"
3. "Wedge a Square in This Triangle. How Big? | AMC 8 Geometry" (58) / "Corners Just Touch"
4. "Square Stuck in an Equilateral Triangle | AMC 8 Geometry" (56) / "Side = ?"
5. "Fit a Square in a Side-6 Triangle | AMC 8 Geometry" (50) / "How Big Can It Be?"
Pick 1: the number 6 and "wedged" make a concrete hook in ~34 chars; #4 has the search word "equilateral" but no
number and a weaker hook (equilateral is in description line 1 instead). Query test: "square inside equilateral triangle
AMC 8", "square inscribed in triangle" → "square", "triangle", "AMC 8" in title; "equilateral", "inscribed" in description
lines 1 and 4.

**Thumb** (`ThumbFrame`, chip "AMC 8 Practice"): hook "How Wide Is It?" (96 px, no title words), the OFF-SCALE figure big
(triangle outline, green square, "6" under the base, an "s = ?" on the square's top edge). No choices, no answer, no √.
