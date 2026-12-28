# Build brief: 2026-12-28-sides-8-8-4-9-other-diagonal

Question `amc_practice_amc10_geometry_template:c1-620` (AMC 10, level 4). Answer **C = 52/5** (index 2). Variant: AB = BC = 6, CD = 5, DA = 9 → AC = **28/3** (BD = 9).
Parent: `2026-12-25-fold-the-circle-quad` (sides 6, 6, 4, 7, asks BD). Reuse its `mk`, `Base`, `FoldLayer`, `Wedge`, `Pull`, `Eq` and card helpers: `mk(8, 4, 9, 192, 590, 55)` and `mk(6, 5, 9, 178, 532, 58)`.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "In the figure, quadrilateral \(ABCD\) is inscribed in a circle with \(AB = BC = 8\), \(CD = 4\) and \(DA = 9\). What is \(AC\)?"
Choices: A \(\frac{26}{5}\), B \(\frac{48}{5}\), **C \(\frac{52}{5}\)**, D \(\frac{56}{5}\), E \(\frac{104}{5}\). Show them with `\dfrac`.

## What differs from the parent
- The goal is **AC**, not BD. BD = 10 is only the first half, so it lights no choice and gets no chime.
- New: `sol1-match` (half of AC from similar right triangles), Ptolemy (`sol2-rule`), all traps, the variant's second half, the recap rule.
- The parent's right-angle traps are gone (no √85, √52, 6√2 cards), and so is its intro (no red square at A) and its recap line about right angles. No "Hi, I'm Vantee" line.
- Different similar pairs in solution 2: here DAE ~ DBC and DCE ~ DBA give the two pieces of **AC**. The parent's BAE ~ BDA is not used.

## Figure (y up, to scale; compute it with `mk`)
A (0, 0), D (9, 0), B (2.5, √57.75), C (9.62, 3.952). P = folded C = (5, 0). F (2.5, 0) under B. E = diagonals' crossing (6.66, 2.736).
M = middle of AC (4.81, 1.976), NOT the same point as E. Bank figure turned and mirrored, same shape; keep this orientation in every scene.
*Main view*, 55 px/unit, x = 192 + 55X, y = 590 − 55Y: A (192,590), B (330,172), C (721,373), D (687,590), P (467,590), F (330,590), E (558,440), M (457,481). Circle center (440,440), radius 289.
*Variant view*, 58 px/unit, x = 178 + 58X, y = 532 − 58Y: A (178,532), B (294,204), C (639,248), D (700,532), P (410,532), F (294,532), E (474,350). Circle center (439,440), radius 277.
Equation panel x ≈ 860–1880.

Colours: AB, BC green #0cc281; CD amber; DA purple #7b61ff; BD dark ink, thick; AC pink #db2777, thick; matching angles orange, second pair teal, third pair blue; traps #ef4343; correct #21c45d.
Side labels 8, 8, 4, 9 outside their sides. From sol1-fold on, segment labels go in a row under AD and the 9 moves to a brace lower down (above y ≈ 780).

## Not on screen too early
- Corner angles are 71.8°, 81.1°, 108.2°, 98.9° (variant 70.5°, 102.1°, 109.5°, 77.8°): none is a right angle, so no square mark at A, B, C or D, and don't print these degrees.
  Square marks belong only at F and M. The diagonals do not cross at a right angle: no square mark at E.
- Never draw or mark the circle's center or a radius. The line BM runs through the center: say nothing about it, end it at M.
- BD is "?" until sol1-solve L6. 36 and 100 not before sol1-solve L5. P not before sol1-fold L2, F and h not before sol1-height L0 / sol1-solve L0.
- AC is "?" until sol1-match L6. 52 not before sol1-match L5. Write AM as 52/10 there, not 26/5 (26/5 appears in the traps). No M before sol1-match L2, no E before sol2-why L0.
- AC is drawn faintly dashed with "?" in intro to try1, hidden from sol1-angles to sol1-solve L5, back on sol1-solve L6.
- In sol2-rule AC goes back to "?" until L3. The word Ptolemy not before sol2-rule L0.
- Variant: none of 4 (left over), 2, 7, 32, 81, 84, BD = 9, 28/3 before its line. BD = 9 equals DA by chance: keep the colours apart.
- No decimals anywhere: 2½ and 6½ as display-size mixed fractions >= 48 px.
- The fold is a rigid flip of triangle BCD over line BD, never a corner-by-corner tween.

## Scenes
- **intro**: frame 0 has the full figure with four side labels. L0: 8, 8, 4, 9 pulse as said, the circle traces, then AC dashes across with "?".
- **question**: full prompt card and choice chips from L0. L0 four corners pulse. L1 AB, BC, CD, DA glow with their numbers. L2 AC glows with "?".
- **asked**: L0 AC glows, then BD draws in ink with its own "?". L1 AB and BC glow with equal ticks, B pulses.
- **try1**: countdown, figure, prompt, choices.
- **sol1-angles** (as parent): L0 wedges ADB and BDC at D, grey. L1 wedge ADB beams to AB, then BDC to BC. L2 arcs AB and BC thicken green, "equal arcs". L3 both wedges turn orange; `angle on the circle = ½ × its arc`, `∠ADB = ∠BDC`.
- **sol1-fold** (as parent, the strong motion beat): L0 BD becomes a crease and BCD flips. L1 DC lies on DA. L2 P, segment DP = 4. L3 `9 - 4 = 5`, PA = 5. L4 BP = 8, BA = 8, triangle ABP fills; BCD fades to a dashed ghost.
- **sol1-height**: L0 BF drops, square mark at F. L1 equal ticks on AF and FP, `5 ÷ 2 = 2½`, then `DF = 4 + 2½ = 6½` with a brace.
- **sol1-solve**: L0 BF labelled h, right triangles BFP and BFD outlined in turn. L1 `h² = 8² - (2½)²`. L2 `BD² = h² + (6½)²`. L3 `BD² = 8² + (6½)² - (2½)²`. L4 `(6½ + 2½)(6½ - 2½) = 9 × 4`. L5 `BD² = 64 + 36 = 100`.
  L6 `BD = 10`, label on the figure; fold unfolds, then AC draws in pink with "?".
- **sol1-match**: L0 triangle ABC outlined, equal ticks, angles BAC and BCA orange. L1 angles BCA and BDA both beam to AB; BDA turns orange. L2 BM drops to AC, square mark at M, equal ticks on AM and MC.
  L3 triangles BAM and BDF pulled out side by side in the panel, both with the orange angle bottom left and the right angle bottom right (A↔D, M↔F, B↔B); F and BF return faintly on the figure. BAM: slanted 8, bottom "AM = ?". BDF: slanted 10, bottom 6½.
  L4 `AM/AB = DF/DB`, then `AM/8 = 6½/10`. L5 `AM = (8 × 6½)/10 = 52/10`. L6 `AC = 2 × 52/10 = 104/10`, then after the pause `= 52/5`, label on AC, chip C green, chime.
- **sol2-rule**: clean figure, BD = 10 kept (known from the fold), AC "?". L0 title "Ptolemy's theorem", corners pulse. L1 AB with CD glow, then BC with DA, then both diagonals: `AC · BD = AB · CD + BC · DA`.
  L2 `AC × 10 = 8 × 4 + 8 × 9`. L3 `= 32 + 72 = 104`, `AC = 104/10 = 52/5` ✓, chime.
- **sol2-why**: small note all scene: "The rule is true for ANY four points in order on a circle. Here we check our shape." L0 E dot and label, AE and EC in two shades of pink.
  L1 triangle DAE filled, DBC outlined, orange angles at D. L2 angles DAC and DBC beam to CD, both teal; pulled-out pair D-A-E ↔ D-B-C. L3 `AE/BC = DA/DB`, `AE × BD = 8 × 9 = 72`.
  L4 triangle DCE filled, DBA outlined: orange angles at D; angles DCA and DBA beam to side DA, both blue ("both look at DA"); `CE/AB = CD/DB`, `CE × BD = 8 × 4 = 32`.
  L5 AE and CE slide together along AC: `AC × BD = 72 + 32`, lined up under Ptolemy's row, equal products matched by colour. L6 pill "4 points on a circle + sides + one diagonal → Ptolemy".
- **traps**: L0 card A: AM lit on AC, `AM = 52/10 = 26/5`, "only half". L1 card B: `DF = 4 + 2 = 6`, `2 × (8 × 6)/10 = 96/10 = 48/5`, the 2 in red. L2 card D: `DF = 4 + 3 = 7`, `2 × (8 × 7)/10 = 112/10 = 56/5`, the 3 in red; then `2½` stays in green.
  L3 card E: `104 ÷ 5` in red beside `104 ÷ 10`; small line "A → B → C is only 8 + 8 = 16, and 104/5 is more than 20".
- **variant**: variant view, card "ABCD is inscribed in a circle. AB = BC = 6, CD = 5, DA = 9. AC = ?". Labels on their words. **try2**: countdown, card, figure.
- **variant-sol**: L0 fold, P 5 from D, `9 - 5 = 4`. L1 F, `4 ÷ 2 = 2`, `DF = 5 + 2 = 7`. L2 `h² = 6² - 2² = 36 - 4 = 32`, then `BD² = 32 + 7² = 32 + 49 = 81`, `BD = 9`.
  L3 unfold, AC draws; `AC × 9 = 6 × 5 + 6 × 9 = 30 + 54 = 84`. L4 `AC = 84/9`, after the pause `= 28/3`, chime.
- **recap**: main figure. L0 equal sides glow, orange angles at D, one small fold loop. L1 BD lights, then AC, with `AC · BD = AB · CD + BC · DA`. L2 `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 26/5: AM, half of AC · B 48/5: 2½ rounded down to 2 (BD still 10) · D 56/5: 2½ rounded up to 3 (BD still 10) · E 104/5: divides 104 by 5, half of BD (the bank's note).

## Thumb
Chip "AMC 10 Practice", hook **"How Far Across?"** ("Across?" red). Figure big: circle, quadrilateral, sides 8, 8, 4, 9, thick pink AC with "?". No BD, no fold, no 10.

## As built
- Reveals keyed to `words.json` (`wf` / `EqS`); `Match` (sol1-match), `Rule`, `Why`, `Traps` are new, the rest adapted from the parent. BD's label sits on C's side of BD from sol1-match on (`bdSide={-1}`); AC's label sits below AC at 60 %.
- Solve L1-L2 rows fade when the one-row equation appears (mixed fractions are tall). Traps: one trap card at a time, the card strikes the wrong choice, the working below it is not struck.
- Figure is drawn to scale in every scene (not distorted before the pause).
- After review: B's letter sits left of B (clear of the chapter pill); 6½ stands beside its brace; AC's result on the figure is one row (52/5, 28/3); the prompt and choices enter at the end of the intro.
- sol2-why: DAE and its product 72 = BC · DA are teal, DCE and its product 32 = AB · CD are blue, and Ptolemy's row is written in that order there. sol1-match L0-L2 list the matching angles and AM = MC in the panel.
- sol2-why: the "ANY four points" note leaves when the pulled-out triangles come; each product row sits under its ratio.
