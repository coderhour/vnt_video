# Builder brief: 2026-11-17-parallelogram-inner-quad

Question `amc_practice_amc8_geometry_template:c1-362` (difficulty 5). Answer **C = 36**. Variant answer **27**.
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 58 lines total. `caption_digits: true` plus a `captions` map for
every line with segment names, fractions or "s" (captions write `AB`, `1/3`, `3s`, `13½`, `4 × 13½`). Show fractions on screen as KaTeX
`\tfrac{1}{3}` etc. (≥ 48 px).

Prompt (bank wording): "Parallelogram ABCD has area 90. Points E, F, G, H are on AB, BC, CD, DA with AE = ⅓AB, BF = ⅓BC, CG = ⅓CD
and DH = ⅓DA. Segments AF, BG, CH and DE enclose the shaded shape. What is its area?"
Choices (letters fixed): A 18, B 30, C 36, D 40, E 45.

Hook pattern: **trap-first** (intro L0: "a third of 90 = 30?" → "Nope!"; trap B in the traps scene closes it).

## Point names used in the narration (label only the ones a line names)
- P = AF ∩ BG, Q = AF ∩ DE, R = DE ∩ CH, S = CH ∩ BG. Shaded square/quad = Q P S R.
- "Corner triangles" (sol1c, sol2b, traps L8) = the four pinwheel triangles **ABP, BCS, CDR, DAQ** (each sits on one side, apex at an inner corner).
  Together with the shaded shape they tile the whole figure exactly (the tiny triangle AEQ is part of ABP, BPF part of BCS, etc.).
  Note AF ∥ CH and BG ∥ DE.

## Figure 1: the parallelogram (bank SVG as the base; SVG coords, y down, viewBox "-29 -33 317 230")
- A (0, 164.2), B (205.3, 164.2), C (260, 0), D (54.7, 0).
- E (68.4, 164.2), F (223.5, 109.5), G (191.6, 0), H (36.5, 54.7).
- P (201.2, 114.9), Q (67.1, 147.8), R (58.8, 49.3), S (192.9, 16.4) — shaded polygon Q P S R (the bank's grey polygon; recolor primary `#0cc281` @ 30%).
- X (sol2) = AF extended meets line DC extended at (670.6, 0) — that is C + 2·AB, far right. Sol2 needs the figure scaled down / panned
  left so A…X fits (≈ 700 SVG units wide); draw DC extended dashed from C to X.
- Third-marks: small tick at each of E, F, G, H; label "⅓" bits only where a line says it.
- Area label "Area 90" inside or beside the parallelogram from frame 0.

## Figure 2: the 3 × 3 square (sol1; math coords y up, 1 unit ≈ 200 px)
- A (0,0), B (3,0), C (3,3), D (0,3); E (1,0), F (3,1), G (2,3), H (0,2).
- P (2.7, 0.9), Q (0.9, 0.3), S (2.1, 2.7), R (0.3, 2.1). Shaded square Q P S R (side 2s ≈ 1.90, so it's a bit smaller than a 2-unit square — don't snap it to grid lines).
- s = BP = AQ ≈ 0.949 (s² = 9/10). AP = 3s ≈ 2.846. Right-angle marks at P (between PA and PB), and at Q, R, S.
- Faint grid at the thirds (x, y = 1, 2) is fine for sol1 L4, but fade it before sol1b so nobody reads the shaded side as 2.

## intro — chapter "The question" (1 line, 13 words). Figure 1 on screen from frame 0, shaded quad visible, "Area 90".
- L0: big tag `⅓ × 90 = 30 ?` beside the figure, then a red ✗ / "Nope!" stamp on it at "Nope". Shown: ⅓, 90, 30.

## question (6 lines). Full prompt card + choice chips A–E together at L0 (question fully on screen by ~8 s).
- L0: "AMC 8-style" chip + prompt text + choices row (18, 30, 36, 40, 45) at once. Pulse "Area 90". Shown: 90.
- L1: highlight AE (A→E) and BF (B→F) with a "⅓" tag each. Shown: ⅓.
- L2: highlight CG and DH, "⅓" tags. Shown: ⅓.
- L3: draw-on pulse of AF, BG, CH, DE in turn; then the shaded shape pulses; "? " in it.
- L4: pulse the choice chips left to right (18, 30, 36, 40, 45).
- L5: "Hi, I'm Vantee." — no new visual.

## asked (2 lines)
- L0: one arrow animation: A→F (corner to the ⅓ point of the next side), then the other three quickly.
- L1: tiny "no right angles" tag at a corner of the parallelogram; goal row `shaded = ? (out of 90)`. Shown: 90.

## try1 — pause card, hold 5, `<Countdown seconds={5}>`, question + figure visible.

## sol1 — chapter "Solution 1: squish it into a square"
- L0: Figure 1 alone (with all four segments and shading).
- L1: shear: the top side DC slides left until D is straight above A (a rectangle). Show a few horizontal "card" strips sliding
  (thin lines) so the deck-of-cards idea reads. Segments and shading ride along (apply the same shear to every point). Tag "same area".
- L2: stretch the rectangle into a square (scale x or y). Tag "every area × same number". No numbers.
- L3: the ⅓ ticks pulse on the square's sides; tag "shaded fraction stays the same". Shown: ⅓.
- L4: square is now Figure 2 (3 × 3): side labels 3, and AE, BF, CG, DH each labelled 1. Shown: 3, 1.

## sol1b (7 lines) — Figure 2
- L0: a ghost copy of AF rotates a quarter turn about the square's center (counter-clockwise: A→B, F→G) and lands on BG. (A ghost
  of the whole square rotating is fine; it maps onto itself.)
- L1: right-angle mark at P; label P. Then the shaded shape gets right-angle marks at all four corners + "square" tag.
- L2: tint triangle ABF (light purple) and triangle ABP (outline green); highlight the shared angle at A (arc) and the right angles at B and P.
- L3: row `BF = ⅓ AB  →  BP = ⅓ AP`. Shown: ⅓.
- L4: label BP `s`, AP `3s` on the figure. Shown: s, 3s.
- L5: copies of triangle ABP appear on each side (BCS, CDR, DAQ) by quarter turns, four colors; label Q; label AQ `s` on DAQ's short leg.
- L6: row `QP = 3s − s = 2s`; label the shaded side `2s`. Shown: 3s, s, 2s.

## sol1c (4 lines)
- L0: the four corner triangles (ABP, BCS, CDR, DAQ) + the shaded square pulse together: "fill the square". A small s × s tile appears as a unit.
- L1: beside one corner triangle draw its s × 3s box (dashed rectangle), the triangle = half; row `½ × s × 3s = 1½` little squares. Shown: s, 3s, 1½.
- L2: row `4 × 1½ = 6`, shaded `2s × 2s = 4`, total `6 + 4 = 10`. (Optional: shaded square shown as a 2 × 2 grid of little tiles.) Shown: 6, 2s, 4, 10.
- L3: row `4/10 = 2/5`, then `2/5 × 90 = 36` → Answer badge "C · 36" (strong motion beat; chime at END of line). Shown: 4/10, 2/5, 90, 36.

## sol2 — chapter "Solution 2: extend a line" (back to Figure 1, the real parallelogram)
- L0: tint triangle ABF amber; BF highlighted with "⅓ BC". Shown: ⅓.
- L1: ghost triangle ABC (whole BC as base) flashes with `½ × 90 = 45`, then shrinks to ABF: row `⅓ × 45 = 15`; put "15" in ABF. Shown: 90, 45, 15.
- L2: pulse P = BG ∩ AF with "?"; then AF extends dashed past F to X on line DC extended (dashed DC extension). Label X.
- L3: tint triangles FBA and FCX (same color, two shades); mark FB `1` and FC `2` parts (or "FC = 2 FB"). Shown: twice → "×2".
- L4: rows `CX = 2 AB`, `FX = 2 AF`. Shown: 2.
- L5: number line along D…C…X in thirds of AB: `AB = 3` (on AB), `GC = 1`, `CX = 6`, then `GX = 1 + 6 = 7`. Shown: 3, 1, 6, 7.

## sol2b (6 lines)
- L0: tint triangles PBA and PGX (they meet at P, like a bow tie); row `AP : PX = 3 : 7`. Shown: 3, 7.
- L1: rows `AP = 3/10 AX`, `AX = 3 AF`, so `AP = 9/10 AF` (mark AP and PF on AF: 9 parts and 1 part). Shown: 3/10, 3, 9/10.
- L2: triangle ABP tinted inside ABF; row `9/10 × 15 = 13½`. Shown: 9/10, 15, 13½.
- L3: the four corner triangles ABP, BCS, CDR, DAQ appear in four colors, each labelled 13½, plus the shaded shape: they fill the parallelogram.
- L4: rows `4 × 13½ = 54`, `90 − 54 = 36` → "Same answer!" badge on C · 36 (chime at end of line). Shown: 13½, 54, 90, 36.
- L5: small card "Every step on the real picture · the squish is faster". No numbers.

## traps — chapter "Common traps" (red `#ef4343` cards, one per wrong choice; Figure 1 unless noted)
- L0: card B: `⅓ × 90 = 30` (callback to the intro). Shown: 30, 90.
- L1: four ABF-type triangles (ABF, BCG, CDH, DAE) slide in, each "15"; row `90 − 4 × 15 = 30`. Shown: 30, 15, 90.
- L2: overlap of ABF and BCG flashes: tiny triangle BPF (B, P, F) in red (also AEQ, and the ones at G and H). Tag "taken away twice".
- L3: row `BPF = 1/10 of 15 = 1½` (PF is the last tenth of AF), `4 × 1½ = 6`, `30 + 6 = 36` ✓ (green check, not a new reveal). Shown: 1½, 6, 30, 36.
- L4: card D on Figure 2: the big square's side wrongly labelled `3s?` (along AB, in red), AP = 3s highlighted. Shown: 40, 3s.
- L5: row `(2s × 2s) / (3s × 3s) = 4/9`, `4/9 × 90 = 40`. Shown: 4, 9, 4/9, 90, 40.
- L6: triangle ABP highlighted: AB is its long slanted side, AP is shorter; row `big square = 10 little squares, not 9` → card D ✗. Shown: 10, 9.
- L7: card A: `⅕ × 90 = 18`; small inset of the midpoint version (points at halves, smaller shaded square) beside the thirds figure → ✗. Shown: ⅕, 90, 18.
  (The midpoint fact, ⅕, is checked in verify.py.)
- L8: card E: `½ × 90 = 45`; the four corner triangles labelled `54` (sum) and "more than half" → ✗. Shown: 45, 90, 54.

## variant — chapter "Your turn: a variant"
- Figure: same parallelogram A B C D as Figure 1, points at quarters, SVG coords:
  E (51.3, 164.2), F (219.0, 123.2), G (208.7, 0), H (41.0, 41.1); P (206.1, 125.6), Q (51.5, 154.5), R (53.9, 38.6), S (208.5, 9.7).
  Shade Q P S R. Label "Area 51" (replaces 90).
- L0: points slide from the thirds to the quarters; "¼" tags on AE, BF, CG, DH. Shown: ¼.
- L1: "Area 51" + goal row `shaded = ?`. Shown: 51.
- **Never show 27, 9/17, 17, 3s or 8 before try2 ends.**

## try2 — pause card, hold 5, `<Countdown seconds={5}>`, variant figure visible.

## variant-sol (5 lines) — square version, side 4 (math coords y up): A (0,0), B (4,0), C (4,4), D (0,4); E (1,0), F (4,1), G (3,4), H (0,3);
P (3.765, 0.941), Q (0.941, 0.235), S (3.059, 3.765), R (0.235, 3.059).
- L0: quick squish animation (parallelogram → square, reuse sol1's); row `BF = ¼ AB → BP = ¼ AP`. Shown: ¼.
- L1: labels BP `s`, AP `4s`, AQ `s`; row `side = 4s − s = 3s`. Shown: s, 4s, 3s.
- L2: one corner triangle with its s × 4s box; row `½ × s × 4s = 2`, `4 × 2 = 8`. Shown: 2, 4s, 8.
- L3: row `3s × 3s = 9`, `9 + 8 = 17`. Shown: 3s, 9, 8, 17.
- L4: rows `9/17 × 51`, `51 ÷ 17 = 3`, `3 × 9 = 27` → Answer badge `27` (chime at end of line). Shown: 9/17, 51, 17, 3, 9, 27.

## recap — chapter "Recap"
- L0: mini animation parallelogram → rectangle → square with tag "area fractions stay the same".
- L1: the square with one right triangle copied around by quarter turns, then the little s × s tile counting `6 + 4 = 10` (thirds case).
- L2: `<SignOff start={at("recap", 2, 0.1)} text="Until next time!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Is it 30?"** with "30" in red. Figure big: Figure 1 parallelogram with the four segments and the
  shaded quad (green), the ⅓ tick marks, and "Area 90". Never 36, 2/5, 4/10, 13½ or 54. No captions, no choice row.

## meta.json text
- title (67 chars): `AMC 8 Practice: Area Inside a Parallelogram — Is It Really a Third?`
- description:
  ```
  AMC 8 practice problem on the area of a shape inside a parallelogram, solved by squishing it into a square and with similar triangles (Level 5 of 5)
  Four segments run from the corners of a parallelogram of area 90 to points one third along the sides, and they box in a shaded shape. How big is it?
  Squish the parallelogram into a square and count little squares, then stay in the real picture and extend a line. Then try a variant on your own!

  <chapter lines from tts.py>
  ```
- pinned_comment: `Parallelogram ABCD has area 90. AE = 1/3 AB, BF = 1/3 BC, CG = 1/3 CD and DH = 1/3 DA. Segments AF, BG, CH and DE enclose a shaded shape. What is its area? Comment your answer before you watch the solution!`
