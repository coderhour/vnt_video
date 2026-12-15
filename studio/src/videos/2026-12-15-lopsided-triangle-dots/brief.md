# Build brief: 2026-12-15-lopsided-triangle-dots

AMC 10-style explainer (app-first: `"mp4": "pending"` in meta.json, do NOT render video.mp4), question
`amc_practice_amc10_geometry_template:c1-961` (difficulty 5). Answer **10** (choice B, index 1). Variant: triangle
(0,0), (24,0), (x,10), 0 ≤ x ≤ 24 → answer **8** (x = 1, 3, 7, 11, 13, 17, 21, 23; max inside 108, not spoken).
`narration.json` (60 lines, `caption_digits` on) and `verify.py` are the contract: don't change maths or meaning (reword only
for TTS, and list every reworded line). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860. Reference code shapes:
`2026-12-01-slanted-parallelogram-dots` (dot grid + Pick, same palette), `2026-11-01-lattice-triangle-10`.

Hook pattern: **which is bigger / guess first** (as assigned): lopsided (x = 1) vs balanced (x = 15) triangle.
Thumb hook (chosen with the title): **"Lopsided or Balanced?"**. Title: "Same Area, More Dots Inside? | AMC 10 Pick's Theorem".

Bank prompt (verbatim on the question card): "For each integer x with 0 ≤ x ≤ 30, consider the triangle with vertices (0,0),
(30,0), and (x,12). For how many values of x does this triangle have the largest possible number of points with integer
coordinates strictly inside it?" Choices A 8, B 10, C 11, D 15, E 16.

## Key facts (all in verify.py)
- Area = ½·30·12 = 180 for every x. Pick: A = I + B/2 − 1 → I = 181 − B/2.
- B = 3 corners + 29 bottom dots between corners = 32, plus the extra dots strictly between the ends of the two slanted edges
  (left: gcd(x,12) − 1, right: gcd(30−x,12) − 1). Best: 32 → I = 181 − 16 = 165.
- Slanted edge from (0,0) to (x,12) has a dot at height y (1..11) iff x·y/12 is whole. x = 9: dots (3,4), (6,8).
- x shares no factor with 12 ⇔ x odd and not a multiple of 3 ⇔ 30 − x also (30 is a multiple of 2 and 3).
- x = 1: B = 32, I = 165. x = 15: each slanted edge hits 2 dots → B = 36, I = 181 − 18 = 163.
- Winners 1, 5, 7, 11, 13, 17, 19, 23, 25, 29 (2 per block of six: 0–5, 6–11, 12–17, 18–23, 24–29; 30 is not one).
- Parallelogram (0,0), (30,0), (x+30,12), (x,12): each row y = 1..11 holds 30 dots, or 29 when its ends sit on dots
  (both ends together, since the width is exactly 30). 11·30 = 330 minus the rows that lose a dot. Cutting along the diagonal
  (30,0)–(x,12): the halves are congruent (180° spin about the diagonal's midpoint), diagonal dots go to neither half.
  Best: 330 / 2 = 165.
- Values distribution (not spoken; for sanity only): I = 165 for 10 x, 163 for 15 x, 157 for 6 x (x = 0, 6, 12, 18, 24, 30).

## Figure (shared)
Math coordinate plane, y up. Main single-triangle figure: unit **u = 40 px**, origin at px **(120, 640)**: (x, y) →
(120 + 40x, 640 − 40y). So the base runs px 120 → 1320 at y = 640, the top line y = 12 is at px y = 160. Right panel for
equations / cards: x ≈ 1380–1880 (keep each KaTeX row ≤ 500 px wide or move rows below the figure, y 680–840).
- Dot grid: lattice points 0 ≤ x ≤ 30, 0 ≤ y ≤ 12, light grey r ≈ 5. Axis ticks 0, 6, 12, 18, 24, 30 under the base and
  0, 12 on the left (≥ 40 px labels). The dashed guide line y = 12 ("y = 12" label at its right end) on asked L1 and sol1-pick L3.
- Triangle: stroke `#7b61ff` 6 px, pale purple fill. Corner labels "(0, 0)", "(30, 0)", "(x, 12)" outside the shape.
- Colours: inside dots `#0cc281`, edge dots amber `#f59e0b`, corners purple, trap cards red `#ef4343`, correct `#21c45d`.
- Moving the apex: ALWAYS step dot to dot along y = 12 (x is a whole number), each step ~6 frames; never a smooth tween.
- The figure is drawn exactly from coordinates (a coordinate figure, so to scale is correct). Neither x = 1 nor x = 15 has a
  right angle; x = 0 and x = 30 do (right triangles) — never shown as special.
- Intro / Thumb pair figure: two triangles at **u = 28 px**: left (x = 1) origin (90, 640), right (x = 15) origin (1000, 640)
  (each 840 × 336 px; base ends at px 930 and 1840). Labels above the apexes: "x = 1" / "x = 15" (48 px).
  Under each, a tag "lopsided" / "balanced" (purple). Faint dot grid inside each frame, no coloured dots.

## Global rules
- Never show 10, a ✓ on choice B, the winners list or the "2 × 5" count before sol1-count. "10" first appears on
  sol1-count L7 ("Ten values!", chime at END of line). On L6 show "2 per block × 5 blocks" WITHOUT "= 10".
- Never show 165 / 163 / which triangle wins before the pause; 165 first appears on sol1-edges L3; 163 and "Lopsided wins!"
  on sol1-count L3–L4.
- Never show the variant answer 8 (or the surviving list) before variant-answer L5. The variant and try2 cards show only the
  variant question and its figure (no choices: the variant has none).
- Shown == said: every number the voice says is on screen in that line and vice versa.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` for fractions. One idea per row; Pick's rearrangement shown in two rows
  (`180 = I + \dfrac{B}{2} - 1` then `I = 181 - \dfrac{B}{2}`), never a skipped step.
- Write "gcd" nowhere on screen in narration-synced rows (the voice says "share a factor"); the description mentions gcd, the
  video doesn't need it. Use "shares 3 with 12" style labels.

## Scenes

### intro (chapter "The question" at 0:00), 2 lines, ≤ 8 s
Frame 0: the two-triangle pair (x = 1 left, x = 15 right) with faint dot grids, already drawn.
- L1 "Same base, same height…": a bracket "30" under each base and a dashed height "12" on each (from apex down); both pulse.
  Numbers: none spoken; the "30"/"12" labels are fine as figure labels.
- L2 "Lopsided or balanced? Guess now!": tags "lopsided" / "balanced" pop; a big "?" between them pulses. NO dot counts.

### question, 5 lines (full question card by ~8 s)
Pair fades; the single main figure (apex at x = 20, so neither hook triangle is favoured) at left; prompt card on the right from L1, choice row A 8 · B 10 · C 11 · D 15 · E 16 visible (dim)
by ~8 s. With the right panel narrow, place the prompt card below/over the figure's right half if needed; keep ≥ 40 px text.
- L2: highlight "(0,0)", "(30,0)", "(x,12)" in the prompt as said; matching corners pulse.
- L3: highlight "0 ≤ x ≤ 30"; ticks 0 and 30 pulse.
- L4: highlight "largest possible number" and "strictly inside".
- L5: chips light one by one: 8, 10, 11, 15, 16.

### asked, 2 lines
- L1: the apex steps dot to dot along the dashed y = 12 line: x = 20 → 21 → 22 → … a few steps, then back; a "x" readout
  follows it (values change only on dots). Numbers: 12 ("y = 12" label).
- L2: show ONE inside dot (grey with a small ✓ "inside") and ONE dot on the bottom edge (amber with red ✗ "on an edge").
  Then a goal pill: "How many x tie for the most?".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row + figure still visible.

### sol1-pick (chapter "Solution 1: Pick's theorem"), 6 lines
- L1: title card "Pick's theorem" (purple pill).
- L2: formula row: `\text{Area} = I + \dfrac{B}{2} - 1` with "I = inside dots" (green swatch) and "B = edge dots" (amber
  swatch) legends.
- L3: apex steps dot to dot from x = 20 to x = 5 and back to 20; the base bracket "30" and the dashed height "12" stay fixed
  and glow. Numbers: 30, 12.
- L4: row `\dfrac{1}{2} \times 30 \times 12 = 180`, plus a small tag "for every x". Numbers: 1/2, 30, 12, 180.
- L5: substitution rows: `180 = I + \dfrac{B}{2} - 1` then `I = 181 - \dfrac{B}{2}` (the −1 travels across to make 181).
  Numbers: 181.
- L6: two arrows: "B ↓  ⇒  I ↑" (B amber, I green). Text "fewer edge dots → more inside".

### sol1-edges, 3 lines
Figure with apex at x = 7 (a winner, but no hint: just shown as "an example").
- L1: the 3 corners glow purple ("3"), then the 29 bottom dots between them light amber left to right with a running counter;
  row `3 + 29 = 32` and tag "for every x". Numbers: 3, 29, 32.
- L2: both slanted edges glow; a label "no other dots?" on each. No new numbers.
- L3: row `I = 181 - \dfrac{32}{2} = 181 - 16 = 165` (as two rows if wide: `\dfrac{32}{2} = 16`, then `181 - 16 = 165`).
  Numbers: 181, 16, 165 (32 already shown).

### sol1-hit, 8 lines
- L1: apex steps to x = 9. Numbers: 9.
- L2: left edge highlighted; arrows "9 across", "12 up"; tag "9 and 12 share 3". Numbers: 9, 12, 3.
- L3: the left edge splits into three hop arrows of (3 across, 4 up): (0,0)→(3,4)→(6,8)→(9,12). Dots (3,4) and (6,8) turn
  amber with a "2 dots" tag. Labels "3" across / "4" up on the first hop only. Numbers: 3, 3, 4, 2.
  (The right edge for x = 9 also hits (16,8) and (23,4): keep it dim here; it lights on L7–L8.)
- L4: KaTeX `\text{across at height } y = \dfrac{x \cdot y}{12}` on the right panel. Numbers: 12.
- L5: tag "x shares no factor with 12 → never whole below the top". Numbers: 12.
- L6: "12 = 2 × 2 × 3" with 2 and 3 circled; then two rules: "x odd" and "x not a multiple of 3". Numbers: 12, 2, 3.
- L7: the right edge (from (30,0) to apex) highlighted with arrows "30 − x across", "12 up". For x = 9 its two amber dots
  (16,8) and (23,4) light. Row: "30 is a multiple of 2 and 3". Numbers: 30, 2, 3.
- L8: rule row "30 − x passes ⇔ x passes" with ✓. Numbers: 30.

### sol1-count, 7 lines
- L1: the hook pair returns (small, top): x = 1 triangle: both slanted edges glow clean (no extra dots); badge "165 inside".
  Numbers: 1, 12, 165.
- L2: x = 15 triangle: left edge dots (5,4), (10,8) and right edge dots (25,4), (20,8) turn amber; tags "shares 3" on both
  edges and "2 dots" each. Numbers: 15, 3, 2.
- L3: rows `B = 36` (the 4 amber dots pulse) and `181 - 18 = 163` under the x = 15 triangle. Numbers: 36, 181, 18, 163.
- L4: "Lopsided wins!" banner over the x = 1 triangle (green), small confetti. No new numbers.
- L5: a number strip 0…30 (31 chips in one row, ~56 px each; must fit 120–1880). Winners light green one at a time as said:
  1, 5, 7, 11, 13, 17, 19, 23, 25, 29. Non-winners stay grey.
- L6: brackets group the strip in blocks of six (0–5, 6–11, 12–17, 18–23, 24–29), "2" over each bracket; row
  "2 per block × 5 blocks". NO "= 10" yet. Numbers: 2, 6, 5.
- L7: big "10" answer reveal + choice B ✓ (chime at END of line). Numbers: 10.

### sol2 (chapter "Solution 2: double it into a parallelogram"), 9 lines
Figure: **u = 34 px, origin (100, 620)** so the parallelogram (0,0), (30,0), (39,12), (9,12) spans px 100 → 1426 and
y 212 → 620. Right panel 1480–1880. Start with apex x = 9 (rows that lose a dot exist).
- L1: copy of the triangle spins 180° about the midpoint (19.5, 6) of the right edge and lands as the triangle (30,0),
  (39,12), (9,12) (copy in pale green). Continuous rotation is fine here (no counting during it).
- L2: the parallelogram outline; top and bottom brackets "30" each. Numbers: 30.
- L3: horizontal row lines at heights 1…11 faintly drawn; "y = 1 … 11" label. Numbers: 1, 11.
- L4: highlight row y = 1: its ends fall between dots → its 30 dots green, counter "30". Then row y = 4: both ends sit on
  dots (3,4) and (33,4) (amber), 29 green, counter "29". No coordinate labels. Numbers: 30, 29.
- L5: row `11 \times 30 = 330`, then `-1` per losing row (rows 4 and 8 flash for x = 9; no total shown for x = 9).
  Numbers: 11, 30, 330, 1.
- L6: the diagonal (30,0)–(9,12) draws; the two halves tint purple/green; a "spin" arrow shows they match. No numbers.
- L7: diagonal dots (16,8), (23,4) amber with "neither half" tag. Then the apex steps dot to dot 9 → 8 → 7 and the
  parallelogram re-forms for x = 7: (0,0), (30,0), (37,12), (7,12); sides and diagonal shown clean.
- L8: row `\dfrac{330}{2} = 165` and tag "same rule: x shares nothing with 12". Numbers: 330, 2, 165.
- L9: tip card: "Pick it when you forget Pick's theorem, or to double-check".

### traps (chapter "Common traps"), 6 lines
Number strip 0…30 again at the top; one red trap card at a time (card ≥ 48 px numbers).
- L1–L2: card "D · 15: every odd x". Odd chips 1…29 light (15). On L2, 3, 9, 15, 21, 27 get a red ✗ and tag
  "shares 3 with 12". Numbers L1: 15; L2: 3, 9, 15, 21, 27, 12.
- L3–L4: card "A · 8: crossed out 5 and 25 too". Chips 5 and 25 crossed in red on L3; on L4 the crosses lift and the chips
  turn green with mini figures "5 across, 12 up" and "25 across, 12 up" ✓ and tag "no shared factor".
  Numbers L3: 8, 5, 25; L4: 30, 5, 12, 25.
- L5: card "C · 11: one step too far". A ghost chip "31" appears after 29 with a red ✗ and tag "x ≤ 30". Numbers: 11, 31.
- L6: card "E · 16: every even x". Even chips 0…30 light, each with a small amber dot icon; tag "even x shares 2 with 12 →
  extra edge dots". Numbers: 16.

### variant (chapter "Your turn: a variant"), 2 lines
Figure: u = 40, origin (180, 640): triangle (0,0), (24,0), apex shown at x = 12 with label "(x, 10)" (no hint: just a
placeholder). Grid 0…24 × 0…10. Card on the right: "Corners (0, 0), (24, 0), (x, 10); 0 ≤ x ≤ 24. How many x give the most
inside dots?"
- L1: corners pulse as said. Numbers: 0, 0, 24, 0, 10.
- L2: "0 ≤ x ≤ 24" highlighted. Numbers: 0, 24.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the variant card + figure.

### variant-answer, 5 lines
Number strip 0…24 (25 chips).
- L1: "10 = 2 × 5"; odd chips light (12); 5 and 15 get a purple ✗ "multiple of 5". Numbers: 10, 2, 5.
- L2: right edge highlighted: "24 − x across, 10 up"; "24 is not a multiple of 5" tag. Numbers: 24, 5.
- L3: chips 9 and 19 get a red ✗ with tag "24 − x is a multiple of 5" (4, 14, 24 are already out as even; leave them
  grey, no ✗). Numbers: 24, 5, 9, 19.
- L4: recap of the crossing: "12 odd − {5, 15} − {9, 19}". Numbers: 12, 5, 15, 9, 19.
- L5: survivors 1, 3, 7, 11, 13, 17, 21, 23 glow green; big "8" (chime at END). Numbers: 8.

### recap (chapter "Recap"), 3 lines
- L1: card "Same area → fewest edge dots = most inside" with the x = 1 triangle small.
- L2: card "Edge across and up share no factor → it skips every dot between its ends" with a clean (7, 12) edge.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Lopsided or Balanced?"** (3 words; "Lopsided" in purple, "Balanced" in teal or
both dark; no red needed). Figure: the intro pair big: x = 1 triangle (left) and x = 15 triangle (right) on faint dot grids,
same base, a "?" between them, and a small caption-free "dots inside?" dot cluster icon optional. Never 10, 165, 163,
choices or a winner mark. Shares no key word with the title ("Same Area, More Dots Inside?").
