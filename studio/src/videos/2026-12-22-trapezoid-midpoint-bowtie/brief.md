# Builder brief: 2026-12-22-trapezoid-midpoint-bowtie

Question `amc_practice_amc10_geometry_template:c1-249` (AMC 10, level 4): trapezoid ABCD, AB ∥ DC, AB = 12, DC = 8,
area 120; E = midpoint of BC; AE ∩ BD = P. Area of triangle ABP? Answer **27 (choice B)**.
Height 12, [ABD] = 72; extend AE to G on line DC: △EBA ≅ △ECG so CG = 12, DG = 20; bow tie ABP ~ GDP gives
BP : PD = 12 : 20 = 3 : 5, so [ABP] = 3/8 · 72 = 27. Sol 2: right trapezoid D(0,12), C(8,12), E(10,6), x + y = 12 on BD,
x = (5/3)y on AE → y = 9/2 → ½·12·9/2 = 27. Variant: AB = 8, DC = 4, area 60 → h = 10, [ABD] = 40, CG = 8, DG = 12,
BP : PD = 2 : 3 → **16**. `verify.py` asserts all of it (exact fractions, every top-side offset, bank-figure pixels).
60 narration lines, `caption_digits` + a `captions` map (fractions, ratios, coordinates): keep both. App-first (`"mp4": "pending"`): no full render.

Hook pattern: **trap-first** ("The tempting answer is 36. It's wrong" — 36 = P taken as the midpoint of BD, bank choice E).
Title: "Trapezoid Bases 12 and 8: Shaded Area? | AMC 10 Geometry" (56 chars). **Thumb hook: "Think It's 36?"**
Pairs considered: (1) chosen; (2) "Is P Halfway? Trapezoid Triangle Area | AMC 10 Geometry" / "Think It's 36?" (hook gives the trap's
reason away); (3) "One Midpoint, One Hidden Bow Tie | AMC 10 Geometry" / "Shaded Area?" (no "trapezoid" for search);
(4) "Trapezoid 12 and 8, Area 120: Shaded Part? | AMC 10 Geometry" / "Not Halfway!" (60, crowded); (5) "Think It's 36? Trapezoid
Triangle Area | AMC 10 Geometry" / "Halfway? Nope" (trap in title wastes the thumb). Chosen: the problem's own numbers + "trapezoid"
lead the title (query test: "AMC 10 trapezoid area problem", "trapezoid midpoint diagonal triangle area"), the trap rides on the
thumb, no shared word.
Sign-off: `<SignOff text="Now go try the variant again without me!" />` on the last recap line.

## Global look
- Colours: figure outline `#333`; shaded ABP primary green `#0cc281` at ~35 % fill; the "copy" triangles EBA / ECG secondary
  purple `#7b61ff`; bow-tie triangles ABP (green) and GDP (purple); traps red `#ef4343`; answer success `#21c45d`.
- **Main figure (math coords, y up)** = the bank figure, which is to scale: A(0,0), B(12,0), C(10,12), D(2,12),
  E(11,6), P(8.25, 4.5), G(22,12). Screen map suggestion: x_px = 200 + 36x, y_px = 800 − 36y
  (A(200,800), B(632,800), D(272,368), C(560,368), E(596,584), P(497,638), G(992,368)). Keep G's extension inside the left
  ~1000 px; the right panel (x ≥ 1080) holds equation rows (KaTeX ≥ 48 px, `\dfrac`, end before x ≈ 1880). Stage above y ≈ 860.
  Not misleading: AE and BD are not perpendicular; P (height 4.5) sits visibly below the midpoint of BD (height 6).
- Labels: "12" under AB, "8" over DC, "Area 120" tag inside the trapezoid (fades when ABP is shaded), equal tick marks on EB and EC.
- **Never show** 27 before sol1-ratio L5 ("Three eighths of seventy-two…"), except as choice B in the choices row.
  Never show "3 : 5" / "3/8" before sol1-ratio L2–L4, "CG = 12" before sol1-extend L5, and P's height "9/2" before sol2 L7.
  No point G or extension line before sol1-extend L0.

## Scenes
- **intro** (L0–1): figure from frame 0 (trapezoid, AE, BD, ABP shaded green, labels 12, 8). L0: red chip "36?" pops next to the
  triangle, gets a red ✗. L1: a ghost red dot at the midpoint of BD (math (7,6)) with a dashed "½" bracket along BD, then a red ✗
  on it while the real P dot pulses (lower).
- **question** (L0–6): full question card on the right by ~8 s: "AB ∥ DC, AB = 12, DC = 8, Area = 120", "E = midpoint of BC",
  "AE ∩ BD = P", "Area of △ABP = ?", choices row A 24 · B 27 · C 30 · D 32 · E 36. L0 highlight AB and DC (parallel arrows),
  L1 their lengths + area tag, L2 E ticks then AE and BD pulse, P dot, L3 ABP shading pulses, L4/L5 choices light up, L6 name line.
- **asked** (L0–1): L0 chips "AB = 12, DC = 8, Area 120" and the EB = EC ticks glow. L1 ABP glows, base AB underlined.
- **try1**: pause card, `<Countdown seconds={5}>`, figure + question card visible.
- **sol1-height** (chapter "Solution 1: extend A E"): L0 row "Area = average base × height". L1 rows "(12 + 8) ÷ 2 = 10",
  "10 × h = 120 → h = 12"; a dashed height from D down to AB (foot at (2,0)) labelled 12. L2 triangle ABD outlined (light green
  fill), base 12, height 12 (same dashed drop from D). L3 row "[ABD] = ½ × 12 × 12 = 72". L4 P dot pulses on BD, a "?" bracket on BD.
- **sol1-extend**: L0 AE extends (dashed, drawn as the line is spoken) past E to G on the extended line DC (DC extended dashed
  to the right), label G. L1 triangles EBA and ECG filled purple. L2 tick marks EB = EC. L3 the vertical angles at E get matching
  arcs. L4 parallel arrows on AB and CG, matching arcs at B and C (alternate angles). L5 ghost copy of △EBA rotates 180° about E onto
  △ECG; "CG = AB = 12" label on CG. L6 brace under DG: "DG = 8 + 12 = 20".
- **sol1-ratio**: L0 fade EBA/ECG; bow tie △ABP (green) and △GDP (purple). L1 parallel arrows AB ∥ DG, row "△ABP ~ △GDP".
  L2 "12 : 20 = 3 : 5" (AB and DG labels glow). L3 BD split by P: "BP : PD = 3 : 5", red ✗ on the ghost midpoint.
  L4 BD marked into 8 equal ticks, BP covers 3 (green); △ABP inside △ABD; row "[ABP] = 3/8 × [ABD]". L5 row
  "3/8 × 72: 72 ÷ 8 = 9, 9 × 3 = 27". L6 answer reveal `Answer` B 27, chime at the END of the line; the one strong motion beat.
- **sol2** (chapter "Solution 2: pick an easy shape"): L0 grid axes appear. L1 the top side DC slides left (a valid trapezoid every
  frame, bases and height fixed) from D(2,12) to D(0,12); ABP stays shaded; no numbers on the shading; then an "easiest spot" chip.
  L2 points A(0,0), B(12,0), D(0,12) labelled with coordinates. L3 C(8,12), E(10,6). L4 BD: step arrows "1 left, 1 up", row
  "x + y = 12". L5 dashed horizontal at P's height labelled "y"; row "x = (5/3)y" (E at (10, 6): 10 = 5/3 × 6). L6 row
  "(5/3)y + y = 12 → (8/3)y = 12". L7 "y = 9/2 = 4½", height bar from P down to AB. L8 "½ × 12 × 9/2 = 27" ✓ "Same answer!".
  L9 two chips "no clever line → coordinates" / "want speed → extend".
  Right-trapezoid coords: A(0,0), B(12,0), C(8,12), D(0,12), E(10,6), P(7.5, 4.5).
- **traps** (chapter "Common traps"): main figure back with a vertical height ruler next to it (0 to 12) and row
  "[ABP] = ½ × 12 × height = 6 × height". One red card per wrong choice, each with its sum:
  E (L1–3): "36 = 6 × 6 → height 6 = halfway" with a ghost P at the midpoint of BD ✗; L2 "P is 3/8 of the way, not ½";
  L3 △ABE outlined (36) vs smaller △ABP. A (L4): "72 ÷ 3 = 24 → BP = ⅓ BD?" ✗. C (L5): "120 ÷ 4 = 30" ✗ "no step gives ¼".
  D (L6): "32 = 6 × 16/3" vs "ours: 9/2" ✗. Ruler marks: 4 (24), 9/2 (27, green), 5 (30), 16/3 (32), 6 (36).
- **variant** (chapter "Your turn"): new figure, same shape family: A(0,0), B(8,0), D(2,10), C(6,10) (screen scale as main).
  L1 labels "8", "4", "Area 60", E midpoint ticks, AE, BD, ABP shaded, "?".
- **try2**: pause card, `<Countdown seconds={5}>`, the variant figure visible.
- **variant-sol**: L0 "(8 + 4) ÷ 2 = 6, h = 60 ÷ 6 = 10". L1 "[ABD] = ½ × 8 × 10 = 40". L2 extend AE to G(14,10): "CG = 8, DG = 12".
  L3 "BP : PD = 8 : 12 = 2 : 3 → BP = 2/5 BD". L4 "2/5 × 40 = 16" (green). L5 height bar at P (height 4), "½ × 8 × 4 = 16" ✓.
  Variant points: E(7,5), P(28/5, 4), G(14,10). Don't show 16 before L4.
- **recap** (chapter "Recap"): L0 card "midpoint on a slanted side → extend the line to the other parallel side" with a mini figure
  (dashed extension to G). L1 three icons in a row: "copy of the base (CG = AB)" → "bow tie" → "ratio". L2 `SignOff`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook "Think It's 36?" at 96 px with "36" in red. Figure: the main trapezoid big (A, B, C, D, E, P labelled, ≥ 48 px), AE and BD,
△ABP shaded green, "12" and "8" on the bases, E ticks, "Area 120" tag. No 27, no G, no choices, no ratio.
