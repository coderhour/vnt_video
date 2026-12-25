# amc_practice_amc10_mixed_template:c2-014

Point P lies inside square ABCD with PA=√5, PB=2√5, and PC=5. What is the area of the square?
(A) 5 (B) 20 **(C) 25** (D) 30 (E) 35

Core trick: three distances from an inside point to a square's corners; coordinates + subtract the distance equations.
Answer C, 25 (verify.py). Variant: PA=√5, PB=PC=√13 → 16. Hook pattern: real-world setup.
Left out: the quarter-turn about B. Here it needs an extra 45° argument with √10 lengths, too long for this video.

## Figure (maths coordinates, y up; A bottom-left, B bottom-right, C top-right, D top-left)
- MAIN: side 5. A(0,0) B(5,0) C(5,5) D(0,5), P(1,2). To scale: PA=√5, PB=√20, PC=5.
  Feet of P: left side (0,2), bottom (1,0), right side (5,2), top (1,5).
  Right triangles: PA → A, (1,0), P. PB → B, (1,0), P. PC → P, (5,2), C.
- OUTSIDE (area 5): side √5 ≈ 2.236, A(0,0) B(2.236,0) C(2.236,2.236) D(0,2.236), P(−2.236, 0). P lies on line AB extended LEFT
  of A (y = 0), so P, A, B are in one line: draw rope PB slightly offset or as a bracket below PA so both can be read. PC = 5.
- VARIANT: side 4. A(0,0) B(4,0) C(4,4) D(0,4), P(1,2). PA=√5, PB=PC=√13.
- Rope colours, kept all video: PA green (primary), PB violet (secondary), PC amber. Equation rows use the same colour.
- P = a small treasure chest in the intro, then a labelled dot "P". Labels ≥ 48 px, each in its own slot, never on a rope.
- Figure on the left (about 700 px), equations on the right panel, stage above y ≈ 860.

## Global rules
- Never show the side length 5, x = 1, y = 2, a unit grid or ticks on the main figure before sol1-solve line 7 (last line, "Let's check").
  Until then the sides are t, x, y, t − x, t − y. PC = 5 is a given, so it is fine.
- Don't mark choice C or highlight 25 as the area before sol1-solve line 6. The 25 in P C's equation is PC²: label it "PC² = 5²".
- Don't mark the right angle at P (APB) before traps line 5.
- Never slide P or the square through a continuous range of valid-looking answers. Cut to the OUTSIDE figure as its own picture.
- Variant: no 4, 1, 2, 3 on its figure before variant-answer line 5; no 16 marked as the answer before line 4 (line 3 shows K = 2 or 16 in a neutral colour).

## Scenes (lines count from 0)
- **intro**: figure from frame 0: square yard with a fence, chest at P, three ropes. 0: ropes pulse one by one. 1: the area fills softly with "?".
- **question**: full prompt card up from the scene's first frame, figure beside it. 0: P and the square's letters. 1: label each rope as its
  length is spoken. 2: "area = ?". 3: nothing new. 4: the five choices A–E.
- **asked**: 0: chest ↔ dot P, ropes ↔ PA, PB, PC. 1: "goal: t × t = area" written as "side × side"; "inside" highlighted in the prompt.
- **try1**: Countdown 5, question and choices visible.
- **sol1-setup**: 0: dashed lines from P to the left side (label x) and bottom (label y). 1: side t on the bottom, then dashed lines to the
  right (t − x) and top (t − y). 2: the three right triangles flash in turn, right-angle marks on. 3: PA triangle shaded, row
  x² + y² = 5. 4: PB triangle, side note (2√5)² = 4·5 = 20, row (t − x)² + y² = 20. 5: PC triangle, row (t − x)² + (t − y)² = 5² = 25.
- **sol1-subtract**: 0: rows 1 and 2, both y² highlighted, plus the shared upright leg on the figure. 1: strike y² in both rows; result
  (t − x)² − x² = 20 − 5 = 15. 2: t² − 2tx + x² − x² = 15, strike +x² − x², leaves t² − 2tx = 15.
  3: rows 2 and 3, highlight and strike (t − x)²; show (t − y)² − y² = 25 − 20 = 5, then t² − 2ty = 5.
  4: K = t² (= area) pill. 5: 2tx = K − 15, 2ty = K − 5; keep both boxed for the next scene.
- **sol1-solve**: 0: x² + y² = 5, then × 4t²: 4t²x² + 4t²y² = 20t². 1: (2tx)² + (2ty)² = 20K. 2: (K − 15)² + (K − 5)² = 20K, boxed pieces travel in.
  3: K² − 30K + 225 + K² − 10K + 25 = 20K → 2K² − 60K + 250 = 0 → K² − 30K + 125 = 0 (all three rows on screen).
  4: (K − 5)(K − 25) = 0; K = 5 or 25, neutral colour. 5: K = 5 → 2tx = 5 − 15 = −10 → x < 0.
  6: OUTSIDE figure, red cross on K = 5; then 25 with chime, choice C ticked. 7: back to MAIN with t = 5, 2·5·x = 10 → x = 1,
  2·5·y = 20 → y = 2.
- **sol2**: clean MAIN figure (reset to no numbers besides the ropes). 0: "whole-number legs?". 1: 5 = 1² + 2². 2: 20 = 2² + 4².
  3: highlight the shared upright leg and the 2 in both sums; y = 2. 4: 1 and 4 on the bottom, 1 + 4 = 5 = side. 5: PC triangle: 4 across,
  5 − 2 = 3 up. 6: 4² + 3² = 16 + 9 = 25 = PC² ✓. 7: three green ticks on PA, PB, PC; "a square that fits all the clues → area 25".
  8: "Splits nicely → whole legs" / "Doesn't → equations".
- **traps**: 0: A) 5: OUTSIDE figure, ropes labelled √5, 2√5, 5. 1: B) 20 = PB² (MAIN, rope PB red vs side AB).
  2–3: D) 5 + 25 = 30 (PA² + PC²); on 3 draw diagonal AC dashed: "opposite corners". 4: E) K = 35:
  (35 − 15)² + (35 − 5)² = 400 + 900 = 1300, but 20 · 35 = 700 ✗. 5: PA² + PB² = 5 + 20 = 25 with "reason?".
  6: right-angle mark at P in triangle APB, "true here, but not given".
- **variant**: VARIANT figure with ropes √5, √13, √13, question card. **try2**: Countdown 5, card stays.
- **variant-answer**: 0: 13 − 5 = 8, t² − 2tx = 8 → 2tx = K − 8. 1: 13 − 13 = 0, t² − 2ty = 0 → 2ty = K. 2: (K − 8)² + K² = 20K (PA² is still 5, so 4 · 5 · K).
  3: 2K² − 36K + 64 = 0 → K² − 18K + 32 = 0 → (K − 2)(K − 16) = 0. 4: K = 2 → 2tx = −6 ✗; 16 with chime.
  5: legs on the figure: 5 = 1² + 2², 13 = 3² + 2² twice; 1 + 3 = 4 across, 2 + 2 = 4 up.
- **recap**: 0: the y² strike from sol1 again. 1: MAIN with a tick next to OUTSIDE with a cross. 2: `<SignOff text="Keep that pencil moving!" />`.

## Title + thumb pairs
1. **Three Ropes, One Square: What's the Area? | AMC 10 Geometry** + "How Big?" (chosen: concrete picture, the full puzzle in 41 characters;
   it beats #2, which sounds like a rule about squares more than a puzzle)
2. Know 3 Corner Distances? Find the Square | AMC 10 Geometry + "Only 3 Ropes?"
3. Two Squares Fit, One Is Wrong | AMC 10 Geometry + "Inside or Out?"
4. Treasure in a Square Yard: How Big? | AMC 10 Geometry + "3 Clues Enough?"
5. √5, 2√5, 5: How Big Is the Square? | AMC 10 Geometry + "Too Little Info?"

## Thumb
Chip "AMC 10 Practice", hook "How Big?" ("Big?" in red). Figure: MAIN square, fence style, chest at P, three thick coloured ropes labelled √5, 2√5, 5,
a big "?" in the empty top-left area near D. No side length, no 25.
