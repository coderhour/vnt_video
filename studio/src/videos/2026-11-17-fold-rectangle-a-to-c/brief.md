# Builder brief: 2026-11-17-fold-rectangle-a-to-c

Question `amc_practice_amc8_mock_test_template:c2-487` (difficulty 5). Answer **D = 30**. Variant answer **AE = 13**.
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 55 lines total. `caption_digits: true` plus a `captions` map
(letter names joined "AB", squares as ², "over" as /). On screen use KaTeX `\dfrac{3}{4}` for "three over four", `(32 - x)^2` etc.

Prompt (bank wording): "Rectangle ABCD has AB = 32 and BC = 24. It is folded along a straight line so that corner A lands exactly on corner C. How long is the fold line?"
Choices (letters fixed): A 15, B 20, C 24, D 30, E 40.

Hook pattern: **surprise** (intro L0: the crease is not a diagonal and misses every corner). traps L1 ("No diagonal works!") calls back to it.

## The figure (the bank has NO SVG; draw it with our helpers)
Maths coordinates, **y up**, 1 unit = 18 px (rectangle 576 × 432 px), left part of the stage. Leave ~130 px free ABOVE the
rectangle: the folded flap pokes out above the top edge (D' below).
- A (0,0) bottom-left, B (32,0) bottom-right, C (32,24) top-right, D (0,24) top-left. Corner labels outside, ≥ 48 px.
- Side labels "32" under AB, "24" right of BC (from the question scene on).
- Crease (fold line) E → F: **E = (25, 0)** on AB, **F = (7, 24)** on CD. It is the line 4x + 3y = 100. Draw it dashed, primary `#0cc281`, thick.
- Middle of AC: **M = (16, 12)** (also the center of the rectangle; the crease passes through it, at a right angle to AC).
- Fold-over animation (intro, and again at sol1 L0): the flap A-E-F-D rotates over the crease and lands as C-E-F-D'
  with **D' = (8.96, 30.72)** (above the top edge; A goes to C exactly). Animate it as a 3D-ish flip (scaleX across the crease) or a
  straight tween of each flap corner to its reflection; each corner's path is a straight segment perpendicular to the crease, so a tween
  from P to P' is honest. Unfold back after.
- G = (7, 0): foot of the drop from F to AB (sol1c).
- Don't draw any number on AE / EB / CF / DF / EF before the line that says it (see per line). E is visibly right of the middle (25 vs 16).
- Keep the stage above y ≈ 860 (captions). Equation rows on the right panel (x ≈ 1000–1880), one idea per row.

## intro — chapter "The question" (1 line, 14 words). Figure on screen from frame 0.
- L0: rectangle with A B C D labels (no side numbers yet). A curved arrow from A to C, the flap flips over so A lands on C, the
  dashed crease E–F appears. Then both diagonals flash in faint gray with a red ✗ ("isn't a diagonal"), and the four corners pulse
  showing the crease touches none. No numbers, no choices. Don't label E, F yet.

## question (6 lines). Full prompt card + A–E choice chips up together at L0 (full question on screen by ~8 s).
- L0: "AMC 8-style" chip + full prompt text + Choices row A–E (15, 20, 24, 30, 40, ≥ 48 px), all at once. Figure stays (left), unfolded,
  crease dashed.
- L1: side labels 32 / 24 appear with a Mark pulse. Shown: 32, 24.
- L2: replay the fold (A onto C), small.
- L3: crease pulses; tag "fold line = ?".
- L4: pulse choice chips left to right on each number (15, 20, 24, 30, 40).
- L5: "Hi, I'm Vantee." — no new visual.

## asked (2 lines)
- L0: 32 and 24 glow; A and C glow with a dotted "touch" arc. Shown: 32, 24.
- L1: crease glows end to end with a "? " length tag along it. Goal row: `fold = ?` (E and F aren't named until sol1).

## try1 — pause card, hold 5, `<Countdown seconds={5}>`, question + figure still visible.

## sol1 — chapter "Solution 1: equal distances"
- L0: fold animation again: A lands on C.
- L1: pick one point on the crease, (10, 20) (it's on 4x + 3y = 100), draw equal-length ticks to A and C
  (two segments in purple `#7b61ff`, matching tick marks). Shown: no numbers.
- L2: label E at (25,0). Brace A–E labelled `x`. Shown: x.
- L3: segment EC drawn with label `x` (matching tick with AE); brace E–B labelled `32 − x`. Shown: x, 32 − x.
- L4: tint triangle EBC light green @ 15%; right-angle mark at B; legs `32 − x` and `24` highlighted. Shown: 32 − x, 24.
- L5: row `(32 − x)² + 24² = x²`.

## sol1b (6 lines) — right panel algebra
- L0: row `(32 − x)²`, then `32² = 1024`. Shown: 32, 1024.
- L1: `2 × 32 = 64`, then row `(32 − x)² = 1024 − 64x + x²`. Shown: 64, 1024.
- L2: `24² = 576`; full row `1024 − 64x + x² + 576 = x²`, then strike the x² on BOTH sides in one beat and, in the same beat,
  write `0` where the right-hand x² was, so the row reads `1024 − 64x + 576 = 0` (never an empty right-hand side). Shown: 576.
- L3: row `1024 + 576 = 1600`, then `64x = 1600` (the 64x moved across). Shown: 1024, 576, 1600, 64.
- L4: row `x = 1600 / 64 = 25`; figure: AE labelled `25` (replaces x), EC `25`, EB `32 − 25 = 7` → `7`. Shown: 1600, 64, 25, 32, 7.
- L5: check row `7² + 24² = 49 + 576 = 625 = 25²` ✓ (green tick). Shown: 7, 24, 49, 576, 625, 25.

## sol1c (6 lines)
- L0: label F at (7, 24) on CD. Then the whole rectangle spins half a turn (180° about M = (16,12)); A and C labels swap places; the crease
  lands on itself (ghost of the crease stays fixed, the spun one overlaps it exactly). Spin back.
- L1: the spun picture is now "C folds onto A" (tiny arrow C → A over the crease): same fold. CF labelled `25` (brace along the top from F to C), DF labelled `7` (brace D–F), EB's `7` pulses alongside. Shown: 25, 7.
- L2: dashed vertical from F (7,24) down to G (7,0), G labelled; AG labelled `7` with a "= DF" tag. Shown: 7.
- L3: GE brace `25 − 7 = 18`; FG labelled `24`; tint right triangle F G E light purple; right-angle mark at G. Shown: 25, 7, 18, 24.
- L4: row `18² + 24² = 324 + 576 = 900`. Shown: 18, 24, 324, 576, 900.
- L5: row `30 × 30 = 900`; EF labelled `30`; Answer badge "D · 30" (strong motion beat; chime at END of the line).

## sol2 — chapter "Solution 2: similar triangles" (fresh figure: crease, E, F labelled; no 25/7/18/30 numbers)
- L0: diagonal AC draws (solid gray-blue).
- L1: row `AC² = 1024 + 576 = 1600` (small tag "from Solution 1": 32² and 24²), then `AC = 40` (40 × 40 = 1600); label AC `40`. Shown: 1024, 576, 1600, 40.
- L2: A and C flash as a mirror pair across the crease (short dotted arrow A→C through M); right-angle mark where crease crosses AC;
  equal ticks on the two halves of AC.
- L3: label M at (16,12); AM labelled `20` (= half of 40). Shown: 40, 20.
- L4: tint triangle AME (A(0,0), M(16,12), E(25,0)) purple @ 20% and triangle ABC green @ 15%; right-angle marks at M and B;
  arc at A shared by both. Optional: slide a copy of AME out to the right panel and turn it so it sits like ABC
  (AM along the bottom, ME up the right side), to show "same shape".
- L5: on ABC: BC `24` (short leg), AB `32` (long leg); row `24/32 = 3/4`. Shown: 24, 32, 3/4.
- L6: on AME: ME (short leg) and AM (long leg, 20); row `ME / AM = 3/4`, `ME = 3/4 × 20 = 15`; label ME `15`. Shown: 3/4, 20, 15.
- L7: half-turn spin again (quick); MF labelled `15`; row `15 + 15 = 30` → "Same answer!" badge on D · 30 (chime at end of line).
- L8: small card "Pick it to skip multiplying out the squares". No numbers.

## traps — chapter "Common traps" (red `#ef4343` cards, one per wrong choice)
- L0: card E `40 = diagonal`. Draw AC; show the fold along AC: A stays where it is (a "doesn't move" tag at A). Shown: 40.
- L1: draw BD; fold along it: A's image lands at **(23.04, 30.72)**, above the top edge, marked with a red ✗, C circled "not here".
  Card E gets ✗. No numbers needed on screen.
- L2: card C `24`: a vertical dashed line x = 16 (left edge folds onto right edge).
- L3: that vertical crease labelled `24`; fold it: A lands on B (B circled), a "not C" tag. Card C ✗. Shown: 24.
- L4: card B `20 = AM`: AM highlighted (half of AC), crease shown crossing it at M with the right-angle mark. Card ✗. Shown: 20.
- L5: card A `15 = ME`: ME highlighted, then MF flashes "other half". Card ✗. Shown: 15.

## variant — chapter "Your turn: a variant"
- New rectangle, same scale: A (0,0), B (18,0), C (18,12), D (0,12); labels "18" under AB, "12" beside BC.
- Crease: E = (13, 0), F = (5, 12) (line 3x + 2y = 39); folded flap's D' = (6.92, 16.62). **Never label 13 or 5 before variant-sol L4.**
- L0: rectangle draws, show 18 and 12. L1: fold A onto C (animation), dashed crease, label E on AB; row `AE = ?`.

## try2 — pause card, hold 5, `<Countdown seconds={5}>`, variant figure still visible.

## variant-sol (6 lines)
- L0: brace AE `x`, segment EC `x`, brace EB `18 − x`. Shown: x, 18 − x.
- L1: tint triangle EBC; row `(18 − x)² + 12² = x²`. Shown: 18 − x, 12.
- L2: rows `18² = 324`, `2 × 18 = 36`, `12² = 144`. Shown: 18, 324, 2, 36, 12, 144.
- L3: row `324 − 36x + x² + 144 = x²` (optional), then `36x = 324 + 144 = 468`. Shown: 36, 324, 144, 468.
- L4: row `x = 468 / 36 = 13`; AE labelled `13`; Answer badge `AE = 13` (chime at end of line). Shown: 468, 36, 13.
- L5: EB `18 − 13 = 5`; check row `5² + 12² = 169 = 13²` ✓. Shown: 18, 13, 5, 12, 169.

## recap — chapter "Recap"
- L0: the main figure: crease crossing AC at M with right-angle mark and equal ticks on AM, MC. Text "crease cuts AC in half, at a right angle".
- L1: a point on the crease with equal ticks to A and C; the two right triangles (EBC and AME) tint briefly.
- L2: `<SignOff start={at("recap", 2, 0.1)} text="Happy folding!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Fold A onto C"** (or "How long is the crease?" if it fits better). Figure big: the 32 × 24
  rectangle with labels 32 and 24, corners A–D, a curved arrow A → C, the flap mid-fold, and the dashed crease with a `? ` tag.
  Never 30, 25, 7, 15, 18 or 20. No captions, no choice row.

## meta.json text
- title (68 chars): `AMC 8 Practice: Folding a Rectangle — The Crease Misses Every Corner`
- description:
  ```
  AMC 8 practice problem on folding a rectangle so one corner lands on the opposite corner, solved with the Pythagorean theorem and similar triangles (Level 5 of 5)
  A 32 by 24 rectangle is folded so that corner A lands exactly on corner C. How long is the fold line?
  Solve it two ways: with equal distances and Pythagoras, then with similar triangles from the middle of the diagonal. See every trap, then try a variant on your own!

  <chapter lines from tts.py>
  ```
- pinned_comment: `Rectangle ABCD has AB = 32 and BC = 24. It is folded along a straight line so that corner A lands exactly on corner C. How long is the fold line? Comment your answer before you watch the solution!`
