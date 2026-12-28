# Brief: 2026-12-24-half-to-ninety-nine-product

Question `amc_practice_amc8_arithmetic_template:c1-738`. Answer **0.08, choice C (index 2)**; true product 0.0796. Variant answer **1/6** (true 0.161).
Parent `2026-11-19-sum-inverse-squares` (a SUM of 1/k², squeezed by domino chains): reuse its look (floor / ceiling brackets, number line,
canceling chain), not its numbers. Also similar: strategy video `2026-11-24-estimate`, Example 3 (fraction train, P / Q / R colors, log line).
Lines are 1-based within each scene.

Prompt (verbatim): "Which is closest to \(\frac{1}{2} \times \frac{3}{4} \times \frac{5}{6} \times \cdots \times \frac{99}{100}\)?"
Choices A–E: 0.0001, 0.01, 0.08, 0.5, 1. No bank figure.

**Speech:** no decimal is spoken ("eight hundredths"); the SCREEN shows the bank's decimals (0.08, 0.07, 0.1).

## Shared visuals
- Fraction tiles in one row ("train"), `\dfrac`, digits ≥ 48 px: `1/2 · 3/4 · 5/6 · ⋯ · 99/100`.
- P violet `#7b61ff`, bigger partners Q amber `#f59e0b`, smaller partners R blue `#3b82f6`. Ceiling bracket amber, floor bracket blue.
- Number line 0 to 0.12 (only from sol1-ceiling L8): 0, 0.1, then 0.07, 0.01 and 0.08 as they are spoken; floor / ceiling pins above.

## Not on screen too early
- Before try1 ends: no running product, no bars, no number line, no size hint. Tiles are all the same size, so nothing acts as a ruler.
- P² notation not before sol1-ceiling L7. 0.08 tick and ✓ on chip C not before sol1-answer L3 (leave the tick unlabeled until then).
- Variant: 1/25 and 1/48 as bounds, 1/7, 1/5 and ✓ on 1/6 only in variant-answer.

## Scenes
- **intro** L1: train rolls in, counter chip "50 fractions", "?" chip.
- **question** L1 card with the product. L2 Mark "closest". L3–L4 choice chips light as read. L5 name.
- **asked** L1: denominators 2, 4, 6, …, 100 light up, "50 fractions", tag "each < 1". L2: goal pill "nearest choice, not the exact product".
- **try1**: pause card, 5 s, question and chips visible.
- **sol1-start** L1: empty "floor" and "ceiling" brackets round "P = ?".
- **sol1-ceiling** L1: amber tile under each violet tile, tags +1 / +1. L2: 1/2→2/3, 3/4→4/5, 99/100→100/101. L3: two unit bars, gap 1/4 beside gap 1/5.
  L4: `P < Q`. L5: interleave the tiles: 1/2 · 2/3 · 3/4 · 4/5 ⋯ 99/100 · 100/101. L6: strikes run along the row (2 with 2, 3 with 3, …), left `1/101`.
  L7: `1/101 < 1/100`, then `P² < P × Q < 1/100`. L8: `(1/10)² = 1/100`, so `P < 1/10 = 0.1`; ceiling lands on 0.1.
- **sol1-floor** L1: blue tiles, tags −1 / −1. L2: 3/4→2/3, 5/6→4/5; 1/2→0/1 struck, replaced by 1/2. L3: `R < P`, `P² > P × R`.
  L4: `P × R = 1/2 × (1/2 · 2/3 · 3/4 ⋯ 98/99 · 99/100) = 1/2 × 1/100 = 1/200` (the extra 1/2 in blue, outside the brackets).
  L5: `1/200 = 50/10000`, `0.07² = 49/10000`. L6: `P > 0.07`; floor lands on 0.07.
- **sol1-answer** L1: window 0.07–0.1 shaded. L2: gaps 0.06 (from 0.01 to 0.07) and 0.4 (from 0.1 to 0.5, off the line, arrow).
  L3: 0.08 dot, ✓ on chip C, chime at line end. L4: from 0.08 to 0.07: 0.01; to 0.1: 0.02.
- **sol2** L1: P² as `(1·1·3·3·5·5⋯99·99) / (2·2·4·4⋯100·100)`. L2: 3 × 5 = 15, 4² = 16. L3: rule card, also 1 × 3 = 3, 2² = 4.
  L4: `(1×3)/2² · (3×5)/4² ⋯ (97×99)/98²`. L5: each "< 1", leftover `99/(100 × 100)`; `P² < 99/10000 < 1/100`.
  L6: regroup: `3²/(2×4) = 9/8`. L7: `3²/(2×4) · 5²/(4×6) ⋯ 99²/(98×100)`, each "> 1", leftover `1/(2 × 100) = 1/200`. L8: small ✓ on chip C, then the "when to use" note.
- **traps**: one red card per line, A, B, D, E (below).
- **variant** L1: train `1/2 · 3/4 ⋯ 23/24`. L2: chips 1/100, 1/25, 1/6, 3/8, 1/2. **try2**: pause card, 5 s.
- **variant-answer** L1: P × Q chain cancels to 1/25, `P² < 1/25 = (1/5)²`, `P < 1/5`. L2: `P × R = 1/2 × 1/24 = 1/48`, chip "the chain leaves 1/24", `P² > 1/48`. L3: `(1/7)² = 1/49 < 1/48`. L4: `1/7 < P < 1/5`, window 1/7–1/5 on a line from 0 to 1/2 with
  the choices as ticks. L5: ✓ on 1/6, chime.
- **recap** L1: tile pairs cancel. L2: chip "P², so undo the square!", then SignOff "Happy trapping!".

## Traps
- A 0.0001: what you'd get if you squared 1/100 instead of undoing a square.
- B 0.01: the ceiling for P², not for P.
- D 0.5: only the first fraction; after four fractions the product is 35/128, about 0.27.
- E 1: what you'd get by rounding every fraction to 1.

## Thumb
Hook "Where Does It Land?". Fraction train `1/2 × 3/4 × ⋯ × 99/100` big, "≈ ?" chip. No 0.08, no choices, no partner tiles.
