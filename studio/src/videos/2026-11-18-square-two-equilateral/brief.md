# Builder brief: 2026-11-18-square-two-equilateral

Question `amc_practice_amc8_geometry_template:c1-537` (difficulty 5). Answer **A = 3√6 − 3√2** (≈ 3.11). Variant answer **6√2**.
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines total. `caption_digits: true` plus a `captions` map for every
line with segment names or radicals (captions write `EF`, `3√3`, `(6 − 3√3)²`). All on-screen maths as KaTeX ≥ 48 px
(`3\sqrt{6}-3\sqrt{2}` etc.; segment names upright `EF`, not italics run together).

Prompt (bank wording): "Square ABCD has side length 6. Equilateral triangles ABE and BCF are drawn inside the square. What is EF?"
Choices (letters fixed): A `3√6 − 3√2`, B `3√2`, C `6√3 − 6`, D `3√3`, E `3√6`.

Hook pattern: **which is bigger / guess first** — intro asks "is EF longer or shorter than half the side (3)?"; it is paid off once, at
sol1b L6 ("just over three… by a hair"). Don't re-ask it anywhere else.

## Coordinates (two conventions — keep them straight)
- **Narration / grid labels are maths coords, y UP**, 1 unit = side/6: A (0,0), B (6,0), C (6,6), D (0,6),
  E (3, 3√3) ≈ (3, 5.196), F (6 − 3√3, 3) ≈ (0.804, 3), H (1.5, 2.598) (foot of the perpendicular from E onto BF).
- **Bank SVG is y DOWN, 40 px per unit**, A at (0,240): A (0,240), B (240,240), C (240,0), D (0,0), E (120, 32.2), F (32.2, 120),
  H (60, 136.1). Use the bank SVG as the base figure (scale it up big, ~600–700 px square), and translate maths → SVG as
  `x_svg = 40x`, `y_svg = 240 − 40y`. Grid labels / axis ticks must read y-up (D is "zero, six", top-left).
- Useful extra points (SVG): M = foot of E on AB (120, 240); N = foot of F on BC = midpoint of BC (240, 120);
  little-square corners F (32.2,120), K (120,120), E (120,32.2), (32.2,32.2) — K is the right-angle corner of the gap triangle F-K-E.
  Trap B ghost points: midpoint of DC (120, 0), midpoint of DA (0, 120). Variant F′ (BCF outside) = (447.8, 120).
- Colors: triangle ABE purple-ish `#7b61ff` tint, triangle BCF primary `#0cc281` tint (both light, ~20%), EF dashed dark; traps red `#ef4343`.
  Note: EF is perpendicular to diagonal BD (the figure is mirror-symmetric about BD) — fine to leave BD undrawn until the variant answer.

## intro — chapter "The question" (1 line, 15 words). Figure on screen from frame 0: square, both triangles, EF dashed, side label 6.
- L0: dashed EF pulses; a small ruler / bracket labelled "half the side" along the bottom half of AB (A to M), and a "?" with
  `EF ⋛ 3`-style "longer or shorter?" tag (two little arrows). Shown: 6 (side label only). No choice values.

## question (5 lines). Full prompt card + figure by L0 (question fully on screen by ~8 s).
- L0: "AMC 8-style" chip + prompt text + choices row (all five, KaTeX) at once; pulse side label 6. Shown: 6.
- L1: outline triangle ABE, then BCF (draw-on), then EF pulses with "?". No numbers.
- L2: highlight chips A (`3√6 − 3√2`) and B (`3√2`). Shown: 3√6 − 3√2, 3√2.
- L3: highlight chips C (`6√3 − 6`), D (`3√3`), E (`3√6`). Shown: those three.
- L4: "Hi, I'm Vantee." — no new visual.

## asked (2 lines)
- L0: tick marks: AE, BE, AB each "6" (triangle ABE), then BF, CF, BC each "6" (triangle BCF). Shown: 3 (as "3 equal sides" tag ok), 6.
- L1: EF highlighted; goal row `EF = ?`; dots on the two tips E and F pulse. No numbers.

## try1 — pause card, hold 5, `<Countdown seconds={5}>`, question + figure visible.

## sol1 — chapter "Solution 1: use a grid"
- L0: faint 6 × 6 unit grid fades in over the square; axis ticks 0–6 (y up). Labels `A (0, 0)`, `B (6, 0)`, `D (0, 6)` (C at (6, 6) may
  show faintly). Shown: 0, 6 (as coordinates).
- L1: drop a thin dotted line from E down to M on AB; mark M as AB's midpoint (tick marks AM = MB); label "3" along AM. Shown: 3.
- L2: tint the right triangle AME (half of ABE): label AE "6" (long side), AM "3" (bottom), EM "?" (height); right-angle mark at M. Shown: 6, 3.
- L3: row `6² − 3² = 36 − 9 = 27`. Shown: 6², 3², 36, 9, 27.
- L4: rows `height = √27`, `√27 = √9 × √3 = 3√3`; label EM `3√3`; then label `E (3, 3√3)`. Shown: √27, √9, √3, 3√3.
- L5: mirror the same idea onto BCF: dotted line from F across to N (midpoint of BC), tick marks BN = NC, label BN "3";
  "3 high" tag. Shown: 3.
- L6: label FN `3√3` (pointing left from BC); row `F's x = 6 − 3√3` → label `F (6 − 3√3, 3)`. Shown: 3√3, 6 − 3√3.

## sol1b (7 lines) — same grid figure, zoom a bit toward the E–F corner if it helps (keep both tips and labels readable).
- L0: horizontal gap: thin bracket from F's x to E's x along y = 3 (F to K). Row `3 − (6 − 3√3) = 3√3 − 3`, label FK `3√3 − 3`. Shown: 3, 6 − 3√3, 3√3 − 3.
- L1: vertical gap: bracket from K up to E (K at height 3, E at 3√3). Row `3√3 − 3`, label KE `3√3 − 3`. Shown: 3√3, 3, 3√3 − 3.
- L2: complete the little square F–K–E–(32.2,32.2) (light fill), both side labels `3√3 − 3`; EF is its diagonal (highlight). Shown: 3√3 − 3.
- L3: small side diagram: a square of side `s` with diagonal; row `d² = s² + s²` → `d = √2 × s`. Shown: √2, s², (letters only).
- L4: rows `EF = √2 × (3√3 − 3)`, `√2 × 3√3 = 3√6` (side note `√2 × √3 = √6`), `√2 × 3 = 3√2`. Shown: √2, 3√3, 3√6, 3, 3√2.
- L5: row `EF = 3√6 − 3√2` → Answer badge "A · 3√6 − 3√2" (strong motion beat; chime at END of line). Shown: 3√6 − 3√2.
- L6: size check on screen (decimals shown, not spoken): `3√6 ≈ 7.35`, `3√2 ≈ 4.24`, `EF ≈ 3.11`; then the hook ruler from the intro
  (a "3" bar = half the side) laid next to / onto EF so EF visibly overshoots it a little; tag "longer, by a hair!". Shown: 3, (7.35, 4.24, 3.11).
  Make sure the ruler and EF are drawn to the same scale (EF = 3.106 units, the bar = 3 units).

## sol2 — chapter "Solution 2: triangle B E F" (fresh figure, no grid; same square)
- L0: tint triangle BEF; label BE "6" and BF "6". Shown: 6.
- L1: angle arcs at B: ∠ABC = 90 (right-angle mark), ∠CBF = 60 (arc between BC and BF), ∠ABF = 30 (arc between BA and BF),
  row `∠ABF = 90 − 60 = 30`; then ∠ABE = 60 (arc between BA and BE) and row `∠FBE = 60 − 30 = 30` (arc between BF and BE).
  Ray order around B, from BA (pointing left) turning toward BC (pointing up): BA, BF, BE, BC. Shown: 90, 60, 30.
- L2: draw EH perpendicular to BF, H on BF at SVG (60, 136.1); right-angle mark at H; tint triangle BHE; angle labels 30 at B, 90 at H,
  and at E `60` with a small row `180 − 90 − 30 = 60`. Shown: 30, 60, 90.
- L3: ghost: reflect triangle BHE across BH to show it's half of an equilateral triangle with side 6 (ghost fades after); label EH "3",
  row `EH = 6 ÷ 2 = 3`. Shown: 6, 3.
- L4: label BH `3√3`; with BF = 6 visible, label HF `6 − 3√3`; row `HF = 6 − 3√3`. Shown: 3√3, 6, 6 − 3√3.

## sol2b (8 lines) — equation rows on a right panel, triangle EHF tinted (right angle at H) on the left.
- L0: row `EF² = 3² + (6 − 3√3)²`. Shown: 3², 6 − 3√3.
- L1: row `(6 − 3√3)² = 36 − 2 × 6 × 3√3 + 27`, then a second row `= 36 − 36√3 + 27` (so the 36√3 coefficient is on screen before L2
  uses it; side notes `2 × 6 × 3 = 36` and `(3√3)² = 9 × 3 = 27`). Shown: 6 − 3√3, 36, 2, 6, 3√3, 27.
- L2: row `EF² = 9 + 36 − 36√3 + 27 = 72 − 36√3` (highlight). Shown: 9, 72, 36√3.
- L3: new block "Square choice A": rows `(3√6)² = 9 × 6 = 54`, `(3√2)² = 9 × 2 = 18`. Shown: 3√6, 9, 6, 54, 3√2, 2, 18.
- L4: row `(3√6 − 3√2)² = 54 + 18 − 2 × 3√6 × 3√2`, and `2 × 3√6 × 3√2 = 18√12` (side notes `2 × 3 × 3 = 18`, `√6 × √2 = √12`). Shown: 2, 3√6, 3√2, 18√12.
- L5: row `√12 = √4 × √3 = 2√3`, so `18√12 = 36√3`. Shown: √12, √4, √3, 2√3, 36√3.
- L6: row `(3√6 − 3√2)² = 54 + 18 − 36√3 = 72 − 36√3` lined up under the EF² row; green check between them; "Same answer!" on chip A
  (chime at end of line). Shown: 54, 18, 36√3, (72 − 36√3).
- L7: card "When? Friendly angles: 30°, 90°". Shown: 30, 90.

## traps — chapter "Common traps" (red cards, one per wrong choice; main figure on the left)
- L0: card B `3√2`. Ghost red points at the midpoints of DC (SVG (120, 0)) and DA (SVG (0, 120)), labelled E? and F?, with a red dashed
  segment between them. Shown: 3√2.
- L1: gap brackets on the ghost segment: 3 across, 3 up; row `√2 × 3 = 3√2`. Shown: 3, √2, 3√2.
- L2: real E and F shown below / right of the ghosts with height bracket `√27` for E (from AB) vs the side `6 = √36`; row `√27 < √36 = 6`;
  card B ✗. Shown: √27, 6, √36.
- L3: card C `6√3 − 6`: the L-path F→K→E in red (across then up), each leg `3√3 − 3`, row `(3√3 − 3) + (3√3 − 3) = 6√3 − 6`; then EF
  (the diagonal, green) cuts the corner; card C ✗. Shown: 6√3 − 6, (3√3 − 3 on legs).
- L4: card D `3√3`: highlight the height EM of triangle ABE with `3√3`; tag "a step, not EF"; card D ✗. Shown: 3√3.
- L5: card E `3√6`: the correct gap `3√3 − 3` with its "− 3" pulsing, then a separate red row `gap = 3√3 (forgot − 3)` →
  `√2 × 3√3 = 3√6`; card E ✗. (Don't strike a term inside a true equation; the red row is true as written.) Shown: 3√6, 3, √2, 3√3.

## variant — chapter "Your turn: a variant"
- Figure: same square and triangle ABE inside; triangle BCF flips OUTSIDE (animate F swinging across BC to F′ = SVG (447.8, 120) /
  maths (6 + 3√3, 3)). The figure must shrink / pan left so A…F′ fits (~450 SVG units wide). Dashed EF′, "?".
- L0: the flip animation + row `EF = ?`. No numbers beyond the side 6 label.
- **Never show 30 + 60, 90 at B, 36 + 36, 72, √72, 6√2 or the diagonal BD before try2 ends.**

## try2 — pause card, hold 5, `<Countdown seconds={5}>`, variant figure visible.

## variant-sol (3 lines)
- L0: angle arcs at B: ∠ABE = 60 shown, row `∠EBC = 90 − 60 = 30`; arc ∠CBF′ = 60 (outside); row `∠EBF′ = 30 + 60 = 90`, right-angle mark. Shown: 90, 60, 30.
- L1: tint triangle EBF′ (right angle at B), legs BE "6", BF′ "6"; row `EF² = 36 + 36 = 72`. Shown: 6, 36, 72.
- L2: rows `EF = √72 = √36 × √2 = 6√2` → Answer badge `6√2` (chime at end of line); then draw diagonal BD (dashed green) with
  label `6√2` to show "as long as the square's diagonal". Shown: √72, √36, √2, 6√2.

## recap — chapter "Recap"
- L0: mini figure on the grid with E (3, 3√3) and F (6 − 3√3, 3) labelled; tag "grid → coordinates of each tip". Shown: those coordinates.
- L1: the gap triangle F–K–E with "across" and "up" brackets; row `equal gaps → distance = gap × √2`. Shown: √2.
- L2: `<SignOff start={at("recap", 2, 0.1)} text="See you at the next one!" />` (the "6 centimeter" is spoken only; the SignOff card covers
  the screen — fine, or show a tiny "6 cm" square before the card).

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Longer than 3?"** ("3" in the primary or red color). Figure big: the square (side label 6),
  both equilateral triangles tinted, EF dashed and thick, a small "3" bar (half the side) along AB for comparison.
  Never 3√6 − 3√2, 3.11, "yes" / "longer", 72 − 36√3 or 6√2. No captions, no choice row.

## meta.json text
- title (66 chars): `AMC 8 Practice: Equilateral Triangles in a Square — Longer Than 3?`
- description:
  ```
  AMC 8 practice problem on two equilateral triangles inside a square, solved with coordinates, the Pythagorean theorem and a 30-60-90 triangle (Level 5 of 5)
  Two equilateral triangles share a corner of a 6 by 6 square. How far apart are their tips? Guess first: more or less than half the side?
  Put the square on a grid and find the gaps, then use the angles at the shared corner instead. Then try a variant on your own!

  <chapter lines from tts.py>
  ```
- pinned_comment: `Square ABCD has side length 6. Equilateral triangles ABE and BCF are drawn inside the square. What is EF? Comment your answer before you watch the solution!`
