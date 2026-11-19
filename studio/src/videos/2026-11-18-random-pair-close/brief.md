# Builder brief: 2026-11-18-random-pair-close

Question `amc_practice_amc8_mixed_template:c1-563` (no bank figure). Answer **D = 3/4** (2×2 square of pairs, area 4;
the band |x − y| < 1 leaves two corner triangles of area 1/2 each; 4 − 1 = 3; 3/4). Variant answer **5/9**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: **trap-first** (the trap = 1/2,
choice B, "1 is half of 2"; paid off in `traps` L1–L2).
`caption_digits: true` is set. Add `captions` overrides so fractions read as fractions: "one over two" → `1/2`,
"one over four" → `1/4`, "two over three" → `2/3`, "three over four" → `3/4`, "seven over eight" → `7/8`,
"five over nine" → `5/9`, "one and a half" → `1 1/2`, "three and a half" → `3 1/2` (never decimals).

Choices (letters fixed): A `1/4`, B `1/2`, C `2/3`, D `3/4`, E `7/8` (KaTeX `\dfrac`).
Prompt on screen: "Two numbers x and y are each chosen at random between 0 and 2. What is the probability that they
differ by less than 1?"

## Global rules
- **Never show 3/4 or "D" as a result before `sol1-area` L4.** Never show 5/9 before `variant-answer` L3. Never show 2/3
  (except in the choices row) before `traps` L3.
- **Before the pause (intro, question, asked, try1): no square / coordinate picture at all.** Only a number line 0 to 2
  with two dots "x" and "y" and a brace "less than 1 apart?". Nothing there can be measured for the answer. The square
  first appears in `sol1-square` L1.
- No readout that sweeps through choice values. In `sol2`, the window's "chance" readout JUMPS between the said values
  (1, 1/2, 3/4) — never tweens through 2/3 or 7/8. The graph in sol2 L5–L7 has no numeric readout except the labels listed.
- **The square (Solution 1, checks, traps, variant):** maths plane, y up. x axis across, y axis up, both 0 to 2, ticks
  and labels at 0, 1, 2 only (48 px). Square drawn about 560 px per side (280 px per unit) on the LEFT; equation rows on a
  right panel (one idea per row, `\dfrac`, ≥ 48 px, end before x ≈ 1880). Stage above y ≈ 860.
  Key points (maths coords): corners (0,0) (2,0) (2,2) (0,2); diagonal y = x from (0,0) to (2,2);
  upper band edge y = x + 1 from (0,1) to (1,2); lower band edge y = x − 1 from (1,0) to (2,1).
  Band = hexagon (0,0) (1,0) (2,1) (2,2) (1,2) (0,1), shaded primary `#0cc281` at ~35%.
  Corner triangles: top-left (0,1) (0,2) (1,2) and bottom-right (1,0) (2,0) (2,1), shaded trap red `#ef4343` at ~30%.
  Draw it to scale here (it's after the pause and is the method).
- Colors: band green `#0cc281`, corners red `#ef4343`, window/slider purple `#7b61ff`, text `#333`, success `#21c45d`.
  Strikes in red strike the whole row including its result.
- No jargon on screen: no "|x − y|" notation unless spoken as words — use "x and y less than 1 apart"; no "uniform",
  "geometric probability", "integral", "expected value". The axis labels "x" and "y" are fine.
- Shown == said: numbers listed per line must be on screen during that line, and nothing extra.

## intro (1 line, chapter "The question")
- L0 (frame 0): number line 0 —— 2 (ticks 0, 1, 2), two dots "x" and "y" a little less than 1 apart with a brace
  "less than 1 apart". A red trap tag "1/2 chance?" next to it, struck / shaken on "Nope." Shown: 1, 2, 1/2.

## question (2 lines), full prompt + choices on screen by ~8 s
- L0: prompt card appears in full at the START of L0 (top); number line shrinks aside. Mark-sweep "at random between 0
  and 2". Dots x and y hop to two new spots once (step, don't tween), to show "random". Shown: 0, 2.
- L1: mark "differ by less than 1". **At the END of L1 the choices row pops in** (A 1/4 … E 7/8), not read. Shown: 1.
  Poster fallback: ~0.5 s after the choices appear.

## asked (3 lines)
- L0: name line (shared clip). Question card shrinks to the top; number line stays.
- L1: dot y hops to 1 1/2 with a label "1 1/2"; a chip "any number, not just whole numbers". Shown: 1 1/2.
- L2: goal chip "chance x and y are less than 1 apart". Shown: 1.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-square, Solution 1: a square of pairs (4 lines)
- L0: chip "a pair → one point". No square yet.
- L1: the square + axes draw in; one sample point P at (1/2, 3/2)-ish drawn with dashed guides to the x axis ("x, across")
  and y axis ("y, up"). No coordinates printed (no numbers needed). Shown: 0, 1, 2 axis ticks only.
- L2: braces "2" under the bottom side and "2" beside the left side; row `2 \times 2 = 4` ("area"). Shown: 2, 2, 4.
- L3: the sample point hops to 3–4 random spots (steps), chip "chance = share of the area". Shown: nothing new.

## sol1-band (5 lines)
- L0: diagonal y = x draws corner to corner (purple), label "x = y". Two sample dots on it (0.5,0.5), (1.5,1.5) —
  unlabelled.
- L1: the diagonal copies and slides UP by 1 to y = x + 1 (from (0,1) to (1,2)), green edge; an up arrow with "1";
  label "y = x + 1". Shown: 1.
- L2: copy slides DOWN by 1 to y = x − 1 (from (1,0) to (2,1)); arrow "1", label "y = x − 1". Shown: 1.
- L3: band hexagon fills green; label "less than 1 apart". Shown: 1.
- L4: the two corner triangles fill red; label "1 or more apart" on each. Shown: 1.

## sol1-area (5 lines)
- L0: top-left triangle pulses; braces "1" along the left edge (y from 1 to 2) and "1" along the top edge (x from 0 to 1).
  Shown: 1, 1.
- L1: row `\dfrac{1 \times 1}{2} = \dfrac{1}{2}` and the triangle gets "1/2". Shown: 1, 1, 2, 1/2.
- L2: bottom-right triangle gets "1/2" (a ghost of the first one flips onto it to show "same"); row
  `\dfrac{1}{2} + \dfrac{1}{2} = 1`. Shown: 1/2, 1/2, 1.
- L3: row `4 - 1 = 3`; band labelled "3". Shown: 4, 1, 3.
- L4: row `\dfrac{3}{4}`; answer badge "3/4 — choice D" at the END of L4 + chime; choice D lights green. Shown: 3, 4, 3/4, D.

## sol1-check (2 lines)
- L0: the square splits into four 1×1 squares (thin gridlines at x = 1 and y = 1). Bottom-left and top-right squares glow
  green "full". Shown: a "4 small squares" chip (4).
- L1: top-left and bottom-right small squares: their diagonal (the band edge) halves each, green half labelled "1/2";
  row `2 + \dfrac{1}{2} + \dfrac{1}{2} = 3`, then `\dfrac{3}{4}` ✓ green. Shown: 2, 1/2, 1/2, 3, 3/4 ("3 of 4").

## sol2, Solution 2: slide a window (9 lines)
Layout: the square goes away. TOP: a number line 0 to 2 (wide, ~1200 px) for y, with a purple dot "x" ON it and a
purple translucent window bar from x − 1 to x + 1, clipped to [0, 2] (the clipped-off part drawn as a dashed outline
falling off the end). Readout under it: "y's room: __ out of 2 = __". BOTTOM (from L5): a small graph "chance" vs x.
- L0: number line + dot x appear; "y = ?" chip.
- L1 ("So y has to land…"): window bar appears around x with braces "1" on each side. Shown: 1, 1.
- L2: x jumps to 1; window covers 0–2 exactly. Readout "2 out of 2 = 1". Shown: 1, 0, 2, 1.
- L3: x jumps to 0; window covers 0–1 (left half dashed, off the line). Readout "1 out of 2 = 1/2". Shown: 0, 1, 2, 1/2.
- L4: x jumps to 1/2; window covers 0 to 1 1/2. Readout "1 1/2 out of 2 = 3/4". Shown: 1/2, 0, 1 1/2, 2, 3/4.
- L5: graph appears (x axis 0, 1, 2; height axis ticks 1/2 and 1 only). Plot the three dots said so far at x = 0
  (1/2), 1/2 (3/4), 1 (1); then a straight segment draws from (0, 1/2) to (1, 1) while dot x on the number line
  slides 0 → 1 (here the slide is fine: the readout is HIDDEN during the slide). Shown: 0, 1, 1/2, 1.
- L6: the mirror segment from (1, 1) down to (2, 1/2) draws (the dashed mirror line at x = 1). Shown: 1, 2.
- L7: on the left segment, a dashed horizontal at height 3/4: the small triangle above it (near x = 1) and the small
  triangle below it (near x = 0) highlighted as equal — "fill the dip with the bump". Label "halfway: 3/4". Row
  `\dfrac{1}{2} \;\text{—}\; \dfrac{3}{4} \;\text{—}\; 1` with "halfway" under the middle. Shown: 1/2, 1, 3/4.
- L8: two chips: "square: quickest", "window: a check (and a trap!)".

## traps, Common traps (8 lines). One red card per wrong choice; the card shows its sum.
- L0: card A "1/4": the square with ONLY the two red corners highlighted, label "1 or more apart"; note
  `1 \text{ out of } 4 = \dfrac{1}{4}`, "1 or more apart". Shown: 1/4, A, 1, 4.
- L1: card B "1/2": the intro's "1/2 chance?" tag returns with `1 \text{ out of } 2` ("1 is half of 2"). Shown: 1/2, B, 1, 2.
- L2: mini window line: x at 0 and at 2 (window half off the line) → "1/2"; x at 1 → "more room". Shown: 0, 2.
- L3: card C "2/3": the sol2 graph with only three dots, at x = 0, 1, 2. Shown: 2/3, C, 0, 1, 2.
- L4: rows `\dfrac{1}{2} + 1 + \dfrac{1}{2} = 2` and `\dfrac{2}{3}` ("2 over 3 spots"), both struck in red (whole rows);
  the straight segments between the dots glow "every x in between". Shown: 1/2, 1, 1/2, 2, 3, 2/3.
- L5: card E "7/8": square with only the top-left corner removed, the bottom-right corner left green with a red "?"
  ("forgot me"). Shown: 7/8, E.
- L6: row `4 - \dfrac{1}{2} = 3\dfrac{1}{2}` then `3\dfrac{1}{2} \text{ out of } 4 = \dfrac{7}{8}`, both struck together. Shown: 4, 1/2,
  3 1/2, 4, 7/8.
- L7: habit card "pair → point. Cut off BOTH corners." No numbers.

## variant, Your turn: zero to three (2 lines)
- L0: number line 0 to 3 (ticks 0, 1, 2, 3) with dots x and y; card "between 0 and 3". Shown: 0, 3.
- L1: brace "less than 1 apart?". Shown: 1. **No square here** (it would give the answer away).

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the variant card visible.

## variant-answer, Zero to three: the answer (4 lines)
Square 0..3 each way (ticks 0, 1, 2, 3), ~190 px per unit; band edges y = x + 1 from (0,1) to (2,3) and y = x − 1 from
(1,0) to (3,2). Corner triangles: (0,1) (0,3) (2,3) and (1,0) (3,0) (3,2), legs 2.
- L0: square + braces "3" and "3"; row `3 \times 3 = 9`. Shown: 3, 3, 9.
- L1: band edges draw, corners red; top-left triangle's legs braced "2" and "2"; row `3 - 1 = 2`. Shown: 3, 1, 2.
- L2: row `\dfrac{2 \times 2}{2} = 2`, both triangles get "2"; row `2 + 2 = 4`. Shown: 2, 2, 2, 2, 4.
- L3: row `9 - 4 = 5`, then badge `\dfrac{5}{9}` at the END of L3 + chime. Shown: 9, 4, 5, 5/9.

## recap (3 lines)
- L0: card "Two random numbers = one random point in a square" with a small square icon (band shaded, no numbers).
- L1: card "chance = good area ÷ whole area". No numbers.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Catch you at the next puzzle!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 8 Practice". Hook at 96 px: **"Less Than 1 Apart?"** with a red "1/2?" tag struck through beside the figure.
Figure: the number line 0 —— 2 big, two dots "x" and "y" with a brace between them. NO square, no band, no 3/4.

## meta.json (builder writes it; chapters from tts.py)
- title: `Less Than 1 Apart? The 1/2 Shortcut Fails | AMC 8 Probability`
- description:
```
Two numbers are each picked at random between 0 and 2. What is the chance they are less than 1 apart?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on geometric probability with random numbers, solved by turning the pair into a point in a square and comparing areas, then checked with a sliding window. (Level 5 of 5)
Why "1 is half of 2" is not the answer.
A picture that turns a probability into an area.

<chapter lines from tts.py>
```
- pinned_comment: `Two numbers x and y are each chosen at random between 0 and 2. What is the probability that they differ by less than 1? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_mixed_template:c1-563`, `created`: `2026-11-18`, `posts`: [].
