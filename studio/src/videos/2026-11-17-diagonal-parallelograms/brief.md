# Builder brief: 2026-11-17-diagonal-parallelograms

Question `amc_practice_amc8_geometry_template:c1-355` (difficulty 5). Answer **C = 49**. Variant answer **81** (A piece 16, B piece 20 → C piece 25).
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
TTS: if `--check` flags a line with a bare "B" / "D" ("Multiply B by D", "B times B"), the approved reword is "the B piece" / "the D piece" (re-key its `captions` override if it has one).
Line numbers are 0-indexed within each scene (L0 = first line). 52 lines total. `caption_digits: true` plus a `captions` map for the
lines with segment names (`AC`, `ABCD`) and `12½`.

Prompt (bank wording): "Point P is on diagonal AC of parallelogram ABCD. Two lines through P, parallel to the sides, cut ABCD into
four parallelograms. The ones at corners A and C have areas 9 and 16. What is the area of ABCD?"
Choices (letters fixed): A 25, B 37, C 49, D 50, E 64.

Hook pattern: **surprise** (intro L0: slide P along the diagonal, the pieces at B and D always have equal area; sol2 L3 proves it and calls back "our hook fact").

## Names used in the narration
- "the nine piece" / "the piece at A" = parallelogram A E P H (area 9). "the sixteen piece" / "the piece at C" = P F C G (area 16).
- "the piece at B" / "the B piece" / "B" = E B F P (area 12). "the piece at D" / "D" = H P G D (area 12). "side pieces" = these two.
- Label only A, B, C, D and P on the figure (E, F, G, H are construction names for you, never shown or said).

## Figure (bank SVG as the base; SVG coords, y down, viewBox "-29 -33 317 230"; scale it up big, ~3.2×)
- A (0, 164.2), B (191.6, 164.2), C (260, 0), D (68.4, 0). Diagonal AC thin.
- P = (111.4, 93.8) = A + 3/7 (C − A). The bank figure is exact (verify.py checks it: pieces are 9 : 12 : 16 : 12).
- Cut parallel to AD through P: E (82.1, 164.2) on AB → G (150.5, 0) on DC.
- Cut parallel to AB through P: H (29.3, 93.8) on AD → F (220.9, 93.8) on BC.
- Piece colors: nine piece primary `#0cc281` @ 25%, sixteen piece secondary `#7b61ff` @ 25%, side pieces amber/neutral @ 25% (same color for both).
  Area labels "9" at the nine piece's center, "16" at the sixteen piece's center, "?" in each side piece until sol1-tiles L6.
- Parametric version for animations: for t in (0,1), P(t) = A + t (C − A); E(t) = A + t (B − A); H(t) = A + t (D − A);
  F(t) = B + t (C − B); G(t) = D + t (C − D). Pieces as above. Side-piece area = t(1 − t) × whole; corner pieces t², (1 − t)².
- **Tile grid (sol1-tiles):** 7 × 7 grid of tiny parallelograms: lines parallel to AD through A + (k/7)(B − A), k = 1..6
  (bottom x = 27.37 k), and lines parallel to AB at y = 164.2 (1 − j/7), j = 1..6. Each tile = ABCD scaled by 1/7 (area 1).
  The cuts through P are grid line k = 3 and j = 3. Nine piece = tiles k, j ∈ {0,1,2} (3 × 3); sixteen piece = k, j ∈ {3..6} (4 × 4);
  B piece = k ∈ {3..6}, j ∈ {0,1,2} (4 wide, 3 tall); D piece = k ∈ {0,1,2}, j ∈ {3..6} (3 wide, 4 tall).
- Don't draw angle marks or right-angle marks: nothing here is a right angle.

## intro — chapter "The question" (1 line, 14 words). Figure on screen from frame 0 with both cuts, A B C D P labelled.
- L0: P slides along AC (t from 3/7 → 0.25 → 0.7 → back to 3/7; smooth is fine, every t is valid), cuts move with it.
  The two side pieces are shaded the same color, with a small "=" sign or two equal-height bars ("B piece", "D piece") that stay
  equal as P moves. **No numbers anywhere** (no 9, 16, no area readout). End with P at t = 3/7 (the question's position).

## question (5 lines). Full prompt card + choice chips A–E up at L0 (question fully on screen by ~8 s).
- L0: "AMC 8-style" chip, prompt text, choices row (25, 37, 49, 50, 64). Pulse diagonal AC and dot P.
- L1: draw-on pulse of the two cuts through P.
- L2: nine piece fills green with "9", sixteen piece fills purple with "16". Shown: 9, 16.
- L3: outline of ABCD pulses; "?" for the whole. 
- L4: pulse the choice chips left to right. Shown: 25, 37, 49, 50, 64.

## asked (3 lines)
- L0: "Hi, I'm Vantee." No new visual.
- L1: "9" at A and "16" at C pulse. Shown: 9, 16.
- L2: side pieces get "?" each; goal row `9 + 16 + ? + ? = whole`. Shown: 9, 16.

## try1 — pause card, hold 5, `<Countdown seconds={5}>`, question + figure visible.

## sol1 — chapter "Solution 1: tiny copies" (figure only, cuts faint)
- L0: a ghost outline of ABCD (dashed, green) starts on ABCD.
- L1: the ghost shrinks toward A (scale about A from 1 to 3/7); its corner C slides along the diagonal (highlight a dot on it)
  and lands on P; the ghost now exactly outlines the nine piece, which flashes. Shown: 9.
- L2: a second ghost (purple) shrinks toward C (scale about C from 1 to 4/7), its corner A slides along the diagonal to P, and it
  lands on the sixteen piece. Tag "copies of ABCD" next to both. Shown: 16.

## sol1-tiles (8 lines)
- L0: side demo in an empty corner (right side): a small parallelogram of ABCD's shape, then a copy with sides × 3 holding a 3 × 3 grid of
  it. Tag "sides × 3 → 3 × 3 = 9 copies". Shown: 3, 9.
- L1: the nine piece fills with its 3 × 3 tile grid (draw tile lines k, j = 1, 2 inside it). Tag "9 tiles = area 9 → 1 tile = 1". Shown: 9, 1.
- L2: the sixteen piece fills with its 4 × 4 grid (same tile size). Tags "4 × 4 = 16", "each = 1", "same tile". Shown: 4, 16, 1.
- L3: along AB: brace under the nine piece labelled "3", then a brace from E to B labelled "4" (appears at "four more"). Shown: 3, 4.
- L4: extend the sixteen piece's vertical tile lines (k = 4, 5, 6) down through the B piece to AB, so the B column is visibly 4 tiles wide;
  arrow from the "16" piece down to the B piece. Shown: 4.
- L5: along AD: brace "3" (A to H), brace "4" (H to D); extend the horizontal tile lines j = 4, 5, 6 across the D piece. The whole
  7 × 7 grid is now drawn. Tag "7 × 7" appears at "Seven each way". Shown: 3, 4, 7.
- L6: B piece and D piece each get "3 × 4 = 12" (replace the "?"). Shown: 3, 4, 12.
- L7: equation row `7 × 7 = 9 + 16 + 12 + 12 = 49`, the 49 revealed after the short pause, then the choice C chip lights green
  (`Answer`, chime at the END of the line). Shown: 7, 9, 16, 12, 49.

## sol2 — chapter "Solution 2: halves and products" (fresh figure: no tile grid, side pieces back to "?")
- L0: diagonal AC draws on bold.
- L1: the lower triangle ABC tints one color, the upper triangle ACD another, "=" between them; the 9 and 16 pieces show their
  diagonal halves (half-tint each half). Shown: 9, 16 (as the piece labels).
- L2: lower triangle: tags `½ · 9`, `½ · 16` on the lower halves and "B piece" on E B F P; then upper: `½ · 9`, `½ · 16` and "D piece".
  Side note row: `ABC = ½·9 + ½·16 + B`, `ACD = ½·9 + ½·16 + D`. Shown: 9, 16.
- L3: tag `ABC = ACD` (equal triangles), the matching `½·9 + ½·16` parts glow in both rows (don't strike them: the rows stay true),
  then a new bold row `B = D` and the "=" bars from the intro reappear between the two side pieces. Shown: 9, 16.

## sol2-products (7 lines) — figure with letters, equation rows on the right panel (x ≤ 1880)
- L0: width labels along AB: x under the nine piece (A to E), y under the B piece (E to B). Height labels on the left: perpendicular
  height h of the bottom strip (dashed vertical drop from H's level to AB, i.e. from y = 93.8 to 164.2), k of the top strip
  (y = 0 to 93.8). Tag "area = base × height". Use perpendicular dashed heights, not the slanted sides.
- L1: rows `9 = x · h`, `16 = y · k`. Shown: 9, 16.
- L2: rows `B = y · h`, `D = x · k`.
- L3: row `B · D = x · y · h · k = A · C = 9 · 16 = 144`. Shown: 9, 16, 144.
- L4: row `B = D → B · B = 144 → B = 12` (12 × 12 = 144). Both side pieces get "12". Shown: 144, 12.
- L5: row `9 + 16 + 12 + 12 = 49`, small green check. Shown: 9, 16, 12, 49.
- L6: rule card `B · D = A · C` (always, for any P) + tag "given a side piece? use B = D too". No numbers.

## traps — chapter "Common traps" (trap cards; red `#ef4343` ✗ on each wrong value, figure small at the side with 9, 16, 12, 12)
- L0: card A: `9 + 16 = 25` ✗, side pieces flash "forgotten". Shown: 25, 9, 16.
- L1: card B: `9 + 16 + 12 = 37` ✗, one 12 lit, the other flashes. Shown: 37, 9, 16, 12.
- L2: card D: `halfway between 9 and 16?` Shown: 50, 9, 16.
- L3: `12½ + 12½ = 25` then `9 + 16 + 25 = 50` ✗; beside it `real: 3 × 4 = 12` with a 3 × 4 tile block. Shown: 12½, 25, 3, 4, 12.
- L4: card E: 64; on the small figure, P jumps to the diagonal's middle (t = 1/2): four equal pieces. Shown: 64.
- L5: the whole as a 2 × 2 of sixteen pieces: `4 × 16 = 64` ✗. Shown: 16, 4, 64.
- L6: in that midpoint picture, the A piece also reads "16?", crossed out, with `9 ≠ 16`. Shown: 9, 16.
- L7: habit card: "Point on a diagonal → look for shrunken copies". No numbers.

## variant — chapter "Your turn: a side piece given"
- L0: new figure (same A B C D; P at t = 4/9, i.e. P = A + (4/9)(C − A)); piece at A labelled "16". Shown: 16.
  Coordinates: P (115.6, 91.2); cut parallel to AD from (85.2, 164.2) to (153.6, 0); cut parallel to AB from (30.4, 91.2) to (222.0, 91.2).
  (P is close to the original spot; that's fine, the line says "same picture".)
- L1: piece at B labelled "20"; C piece, D piece and the whole get "?". Shown: 20.
  **Never show 25 or 81 (or the 4 / 5 tile counts) before the pause.**

## try2 — pause card, hold 5, `<Countdown seconds={5}>`, the variant figure visible.

## variant-answer — chapter "Your turn: the answer"
- L0: D piece gets "20" with `B = D`. Shown: 20.
- L1: rows `20 · 20 = 400`, `B · D = A · C = 16 · C`. Shown: 20, 400, 16.
- L2: row `C = 400 ÷ 16 = 25`; C piece gets "25". Shown: 400, 16, 25.
- L3: row `16 + 25 + 20 + 20 = 81`, 81 revealed after the pause (chime at line end). Shown: 16, 25, 20, 81.
- L4: tile grid 9 × 9 (lines every 1/9 of the sides) appears: A piece 4 × 4 tiles, C piece 5 × 5 tiles. Tags `16 = 4 × 4`, `25 = 5 × 5`. Shown: 16, 4, 25, 5.
- L5: braces along AB: 4 + 5 = 9; tag `9 × 9 = 81`; B piece shows `4 × 5 = 20` with a check. Shown: 4, 5, 9, 81, 20.

## recap — chapter "Recap"
- L0: the original figure with the two ghost copies (as in sol1) over the 9 and 16 pieces only; tag "corner pieces on the diagonal = shrunken copies". No numbers.
- L1: braces 3 + 4 = 7 along AB; row `(3 + 4) × (3 + 4) = 49`. Shown: 3, 4, 7, 49.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep slicing shapes!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Find the whole area"** (or "9 and 16… total?").
- The figure big: nine piece green "9", sixteen piece purple "16", side pieces "?" each, P dot on the diagonal. Never 12 or 49.

## meta.json text
- title (69 chars): `AMC 8 Practice: Parallelogram Areas on a Diagonal — The Hidden Pieces`
- description:
  ```
  AMC 8 practice problem on the areas of four parallelograms cut by a point on a diagonal, solved two ways: shrunken copies and splitting along the diagonal. (Level 5 of 5)
  Point P sits on the diagonal of a parallelogram, and two lines through P cut it into four smaller parallelograms.
  We know the two corner pieces on the diagonal. Can you find the two side pieces, and the whole area?
  Then try the variant, where you're given a side piece instead!

  <chapter lines from tts.py>
  ```
- pinned_comment: `Point P is on diagonal AC of parallelogram ABCD. Two lines through P, parallel to the sides, cut it into four parallelograms. The ones at corners A and C have areas 9 and 16. What is the area of ABCD? Comment your answer before you watch the solution!`
