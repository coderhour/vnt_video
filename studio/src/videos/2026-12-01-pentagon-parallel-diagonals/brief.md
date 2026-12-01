# Builder brief: 2026-12-01-pentagon-parallel-diagonals

Question `amc_practice_amc10_geometry_template:c2-068`. Answer **C = (3+3√5)/2 ≈ 4.854** (AD = 3k, k = golden ratio φ).
Hook pattern: trap-first (the trap is choice D, (9+3√5)/2). Sign-off: `<SignOff text="You have got this!" />` on recap line 2.
58 lines. `verify.py` asserts everything below (incl. the morph in sol2 keeping AD/BC = φ in every frame).

## Main figure (math coords, y UP; flip y for screen, ~110 px per unit)
Built from AB = 2, BC = 3, angle at B = 110° (the figure is to scale: AD really is 3φ, CE really is 2φ).
- A (0, 0), B (2, 0), C (3.026, 2.819), D (1.660, 4.561), E (−0.210, 2.819)
- P = AD ∩ CE = (1.026, 2.819) (CE is horizontal, through E, P, C)
- the other four crossings (inner pentagon, for the "ring" line):
  BE∩DA (0.634, 1.742), CA∩EB (1.156, 1.077), DB∩AC (1.870, 1.742), EC∩BD (1.790, 2.819) [= C E ∩ B D]
- Not misleading: no right angles at the crossings (AD vs CE meet at 110°/70°); sides are visibly unequal
  (AB 2, BC 3, CD 2.21, DE 2.56, EA 2.83), so it does not look regular. Do NOT draw it as a regular pentagon.
- Labels A–E ≥ 48 px outside the vertices; side labels "2" under AB, "3" right of BC.
- Partner colours (use the same colour for a diagonal and its parallel side all video):
  AC/DE, BD/EA, CE/AB, DA/BC, EB/CD. AD/BC = primary #0cc281, CE/AB = secondary #7b61ff, AC/DE = amber, others grey.

## Scenes
- **intro** (figure on screen from frame 0, all five diagonals drawn faint, AD bold with "?"):
  L1 red trap card `(9+3√5)/2 ✗` (Tex, \dfrac). L2: AD pulses; a small piece of AD (A→P) flashes twice (teases "counted twice").
- **question**: L1 name line. L2–L4 full question card on the right; on L4 the five parallel pairs appear one per clause,
  each pair flashing in its partner colour with matching arrow ticks (>, >>, …) on the two parallel segments.
  L5: "AB = 2", "BC = 3", "AD = ?" rows. L6–L8: choice chips A–E (\dfrac, ≥ 48 px) in reading order.
- **asked**: L1 the five partner pairs flash in turn (colour pairs). L2 highlight BC (3) and AD (?) in green, AB (2) in purple; goal chip "AD = ?".
- **try1**: PauseCard 5 s, figure + choices visible.
- **sol1-para**: L1 mark P at the AD∩CE crossing (dot + label). L2 shade quadrilateral ABCP light; CP and AB glow purple with ">" ticks.
  L3 AP and BC glow green with ">>" ticks. L4 "parallelogram!" pill. L5 labels slide: "3" copies from BC onto AP, "2" from AB onto CP.
  L6 equation row `AD = 3 + PD`; PD drawn in a darker green.
- **sol1-bowtie**: L1 shade triangles PDE (small) and PAC (big) — the bowtie at P (P between A and D, and between C and E).
  L2 DE and AC glow amber with matching tick marks; equal-angle arcs at P (vertical angles) and at D/A (alternate angles).
  L3 the small triangle scales/rotates onto the big one (180° turn about P, then shrink) to show same shape.
  L4 rows `PD/PA = DE/AC` and `PE/PC = DE/AC` (Tex \dfrac).
- **sol1-k**: L1 row `k = AD/BC`. L2 rows `k = (AP+PD)/AP` → `= 1 + PD/PA`. L3 row `k = 1 + DE/AC`.
  L4 `CE/AB = 1 + DE/AC` too (CE = CP + PE = 2 + PE). L5 draw the inner pentagon of 5 crossings; at each crossing the two
  diagonals light up, going round the ring AD → CE → BD → AC → BE → AD (the actual chain: each crossing links its two diagonals).
  L6 row `every diagonal = k × partner side`, AC/DE pair flash amber, `AC = k·DE`. L7 big row `k = 1 + 1/k` (boxed).
- **sol1-solve**: L1 `k² = k + 1`. L2 `k² − k − 1 = 0`. L3 `k = (1 ± √5)/2`. L4 cross out the minus root (negative), keep
  `k = (1+√5)/2 ≈ 1.618`, pill "golden ratio φ". L5 `AD = 3k = (3+3√5)/2`, Answer badge C with chime at line END.
- **sol2**: L1 a regular pentagon replaces the figure (same centroid, side 2.5):
  A (0.045, 0.319), B (2.545, 0.319), C (3.318, 2.697), D (1.295, 4.167), E (−0.727, 2.697); its five diagonals with parallel ticks.
  L2 row `diagonal = φ × side`. L3 morph: linearly interpolate each vertex from these regular coords to the main-figure coords
  (verified: every in-between frame is an affine image, so all parallels hold and AD/BC = φ throughout; a live readout
  "AD ÷ BC = 1.618" may stay on screen, it never shows the answer). L4 ticks on AD and BC stay parallel through the morph.
  L5 readout highlighted. L6 pill "stretched regular pentagon". L7 row `AD = 3φ` (answer already revealed, so fine). L8 tip card.
- **traps**: number line 0…9 with a mark at 3 ("AP = 3"); L1 AD = AP + PD shown on the figure. L2 shade < 3 red.
  Trap cards (red, each with its sum):
  - A: `(3√5−3)/2 = 3/k ≈ 1.85` — "÷ instead of ×", and it equals PD (highlight PD on the figure).
  - B: `(3+√5)/2 = k + 1 = k² ≈ 2.62` — "no × 3".
  - D: `(9+3√5)/2 = 3 + 3k ≈ 7.85` — show AD = AP + PD with PD wrongly drawn as the whole AD again: AP counted twice.
  - E: `(5+5√5)/2 = 5k = (2+3)k ≈ 8.09` — "AD's partner is only BC".
  Dots for A, B left of 3 on the number line (red), C at 4.85 green, D 7.85 and E 8.09 red.
- **variant**: small figure (same shape relabelled), L2 BD = 6 highlighted, EA = ?. try2 PauseCard 5 s.
- **variant-answer**: L1 BD and EA glow (partners), row `BD = k·EA`. L2 `EA = 6/k`, `1/k = k − 1`.
  L3 `k − 1 = (√5−1)/2`, `EA = 6·(√5−1)/2 = 3√5 − 3 ≈ 3.71` green, chime at line end.
- **recap**: L1 two icons: parallelogram + bowtie, row `k = 1 + 1/k`. L2 SignOff "You have got this!".

## Thumb
Chip "AMC 10 Practice"; hook **"How Long Is AD?"** (96 px; AD in green). Figure: the main pentagon big on the right, all five
diagonals drawn with partner colours/ticks, AB "2", BC "3", AD thick green dashed with a "?". No answer, no choices, no φ.
(Title "Every Diagonal Parallel to a Side? | AMC 10 Geometry"; the hook shares no key word with it.)
