# Build brief: 2026-11-30-sum-six-squares-fourteen

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c4-099` (difficulty 5, algebraic_equations).
Answer **6 + 2√3/9** (choice D, index 3). Variant (sum 6, squares 18): answer **4**, at (1, 1, 4).
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS and
list every reworded line). `caption_digits` is on; `captions` overrides every line with a root/fraction so captions
show `2√3/9`, `abc`, `c³ − c` etc. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on 1920×1080 (y down). Stage above y ≈ 860. App-first: `meta.json` has `"mp4": "pending"` (no full render).

Bank prompt (verbatim on the question card): "Real numbers \(x\), \(y\) and \(z\) satisfy \(x + y + z = 6\) and
\(x^2 + y^2 + z^2 = 14\). What is the largest possible value of \(xyz\)?"
Choices (this order): (A) 6 − 2√3/9 (B) 6 (C) 6 + √3/9 (D) 6 + 2√3/9 (E) 6 + √3/3. Render with `\dfrac{2\sqrt{3}}{9}` etc.,
digits ≥ 48 px; the choice row is wide, so use two rows (A–C, D–E) or a 5-chip column on the right.

Hook pattern: **real-world setup** (a box whose length, width, height add to 6 and whose squares add to 14; "How big can
the box get?"). It is exact, not a stretch: verify.py shows every real solution has all three numbers between
2 − 2√3/3 ≈ 0.85 and 2 + 2√3/3 ≈ 3.15, so all are positive and xyz is a real box volume.

## TTS notes
- "a b c", "a b", "x y z" are letters: if `--check` hears "abc"/"ABC" that is fine (normalised); if it hears "a bee see"
  or drops a letter, reword minimally ("the product a b c"). Watch "a plus b" (could blur to "a + be").
- "root three over three" / "two root three over nine": must be heard exactly; if "nine" blurs, try "two root three, over nine".
- "c cubed minus c": watch "see cubed"; fine if normalised.
- "Choice A/B/C/D/E" letters must stay audible.

## Global rules
- Full question card + choice row on screen by ~8 s (put both up at the start of `question`; the intro is ~7 s).
- Never show 2√3/9 as an answer, a ✓ on D, `6 + abc`, the graph, or the two-equal triple before its line. First reveal of
  the value is sol1-equal L6; the ✓ on choice D comes only at sol2-graph L6 ("That's choice D!") with the chime at the END.
- Pre-pause scenes show only the box, the prompt card and the choices. No shifted letters, no graph.
- Never show the variant's answer 4 or (1, 1, 4) before variant-answer L3/L5.
- Shown == said. KaTeX rows end before x ≈ 1880; one idea per row; never skip an algebra step the voice states.
- Colors: a = primary `#0cc281`, b = secondary `#7b61ff`, c = orange-ish accent (or text colour) consistently;
  traps `#ef4343`; correct `#21c45d`.

## Figure 1: the box (intro, question, asked, try1, thumb)
Isometric box with edges labelled x (length), y (depth), z (height), labels ≥ 56 px. NO numbers on the edges.
Proportions from a valid, unremarkable solution (verify.py "box figure edges"): length 2.8 : depth 0.9 : height 2.3
(product 5.73, not the max, not 1·2·3). Do NOT draw a cube or a 1:2:3 box. E.g. scale 110 px/unit: front face
308 × 253 px with top-left at (360, 380), depth offset (+70, −50) for 0.9 units at 30°. Place it on the left (x 300–800);
the prompt card + choices on the right (x 900–1860). Under the box two small tags: "x + y + z = 6", "x² + y² + z² = 14".
`asked` L1: highlight both tags (Mark sweep, green); L2: a "xyz = ?" tag with "max" pops in red-ish outline.

## sol1-shift (chapter "Solution 1: shift to the average")
- L1: a small check card "1 + 2 + 3 = 6 ✓   1 + 4 + 9 = 14 ✓   1·2·3 = 6", then a "?" bubble "biggest?".
- L2: a number line 0..4 with a marker at 2 labelled "average 2" (= 6 ÷ 3; show "6 ÷ 3 = 2").
- L3: three rows: x = 2 + a, y = 2 + b, z = 2 + c (a green, b purple, c accent). On the number line, three arrows from 2.
- L4: row "6 + a + b + c = 6" → morphs to "a + b + c = 0" (the 6s cancel, strike both).
## sol1-squares
- L1: "(2 + a)² = 4 + 4a + a²".
- L2: "sum of squares = 12 + 4·0 + (a² + b² + c²) = 14" (12 from 3 × 4, the 4(a + b + c) term with the 0 under it).
- L3: boxed "a² + b² + c² = 2".
## sol1-product
- L1: "(2+a)(2+b)(2+c) = 8 + 4(a+b+c) …" (build left to right as said).
- L2: "… + 2(ab + bc + ca) + abc".
- L3: strike "4(a+b+c)" → 0. Side row: "(a+b+c)² = (a²+b²+c²) + 2(ab+bc+ca)" → "0 = 2 + 2(ab+bc+ca)".
- L4: "ab + bc + ca = −1" and "xyz = 8 − 2 + abc".
- L5: big "xyz = 6 + abc" (the aha beat of Solution 1; strong but no chime), then "how big can abc get?" pill.
## sol1-equal
- L1: "a = b = t,  c = −2t" (from a + b + c = 0).
- L2: "t² + t² + 4t² = 6t² = 2".
- L3: "t² = 1/3,  t = ±√3/3".
- L4: "t = −√3/3 → c = 2√3/3". Number-line markers: a, b at 2 − √3/3 ≈ 1.42 (stacked), c at 2 + 2√3/3 ≈ 3.15.
- L5: "abc = t²·c = 1/3 · 2√3/3".
- L6: "= 2√3/9" and "xyz = 6 + 2√3/9" (no ✓ yet; a "max?" question tag beside it).
## sol2-fix (chapter "Solution 2: prove it's the top")
Right-panel rows (x 1060–1880):
- L1: "fix c" (c highlighted), a and b free.
- L2: "a + b = −c", "a² + b² = 2 − c²".
- L3: "2ab = (a+b)² − (a²+b²) = c² − (2 − c²)" → "ab = c² − 1".
- L4: "abc = c³ − c".
- L5: "(a − b)² ≥ 0".
- L6: "(a − b)² = (a+b)² − 4ab = c² − 4(c² − 1) = 4 − 3c² ≥ 0" (two rows) → "c² ≤ 4/3".
- L7: "−2√3/3 ≤ c ≤ 2√3/3".
## sol2-graph: Figure 2, the graph of f(c) = c³ − c (left panel)
Mapping (verify.py prints it): X = 580 + 300c, Y = 500 − 700f (vertical stretch 7:3, so put tick labels on both axes;
no square grid). Draw only on the window c ∈ [−2√3/3, 2√3/3]:
left end (233.6, 769.4), hump (406.8, 230.6), valley (753.2, 769.4), right end (926.4, 230.6). Window ends as two
dashed vertical lines labelled −2√3/3 and 2√3/3.
- L1: draw the curve left to right, then a dashed horizontal line at Y = 230.6 touching the hump AND the right end, both
  dots pulsing ("same height!"). No height value yet.
- L2: label the dashed line "2√3/9"; right panel "c³ − c − 2√3/9".
- L3: "= (c + √3/3)² (c − 2√3/3)". Mark c = −√3/3 (hump) and c = 2√3/3 (right end) on the c-axis.
- L4: under the square "≥ 0" (green), under the second factor "≤ 0 when c ≤ 2√3/3" (red/orange).
- L5: "so c³ − c ≤ 2√3/9" → "abc ≤ 2√3/9". Shade the area above the dashed line light red "never".
- L6: "max xyz = 6 + 2√3/9" + ✓ on choice D; one strong motion beat; chime at the END of the line.
- L7: a small pill "guess → proof".
Optional small note at the hump: "c = −√3/3: two equal again" (no narration; OK to omit).
## traps (chapter "Common traps"): red trap cards, each with its value and the reason, keep the graph faint at left
- L1–2: card A "6 − 2√3/9": "t = +√3/3 → c = −2√3/3 → abc = −2√3/9". On the graph highlight the bottom (valley and left
  end, both at Y = 769.4) "smallest".
- L3: card B "6": "(1, 2, 3) → (a, b, c) = (−1, 0, 1) → abc = 0".
- L4: card C "6 + √3/9": "(√3/3)³ = √3/9", then "c = 2 × size of t → abc = 2 × √3/9 = 2√3/9".
- L5–6: card E "6 + √3/3": "√3/3 = size of t, not abc"; on the graph, a red point above the dashed max line (√3/3 ≈ 0.577
  > 0.385 would be at Y ≈ 96, keep it inside the panel, mark it with an up-arrow "too high" rather than plotting to scale).
## variant (chapter "Your turn: squares add to 18") + try2
Card: "x + y + z = 6,  x² + y² + z² = 18.  Largest xyz?" (no choices). The box figure may reappear without numbers.
## variant-answer (chapter "Squares add to 18: the answer")
- L1: "a² + b² + c² = 18 − 12 = 6".
- L2: "0 = 6 + 2(ab + bc + ca) → pairs = −3", "xyz = 8 − 6 + abc".
- L3: "xyz = 2 + abc", "a = b = −1, c = 2: 1 + 1 + 4 = 6 ✓", "abc = 2".
- L4: "c³ − 3c − 2 = (c + 1)²(c − 2)" (and small "c ≤ 2" from (a − b)² = 12 − 3c²).
- L5: big "max xyz = 4" with "(1, 1, 4)"; chime at END.
## recap (chapter "Recap")
- L1: "shift by the average → shifts add to 0".  L2: "largest product: two numbers equal" (show 2 − √3/3, 2 − √3/3, 2 + 2√3/3).
- L3: "(…)² × (…) proves the top" + `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Beat 1×2×3?"** (red "1×2×3"). Shares no word with the title "x+y+z=6, Squares Add to 14: Max xyz? | AMC 10
Algebra". Figure: the box from Figure 1, big, edges labelled x, y, z, with small tags "sum 6" / "squares 14" beside it.
Never the answer, no choices, no graph.
