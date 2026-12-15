# Builder brief: 2026-12-15-incircle-excircle-gap

Question `amc_practice_amc10_geometry_template:c2-076` (AMC 10, level 5). Answer **C, 21√3** (bank correct_index 2 is right;
`verify.py` brute-forces it from the real circles: AB = 2 + 2√22 ≈ 11.38, AC = −2 + 2√22 ≈ 7.38, area 36.373 = 21√3).
60 narration lines. App-first: `meta.json` has `"mp4": "pending"` (NO mp4 render); its description has a literal `CHAPTERS` line
to replace with the tts.py chapter list.
Hook pattern: **surprise** (as assigned): "These two circles touch the bottom side at mirror-image spots, in EVERY triangle."
(true for every triangle: verify.py checks DE = |AB − AC| on 2000 random triangles).
Sign-off: "Keep that pencil moving!" → `<SignOff start={at('recap', 3, 0.1)} text="Keep that pencil moving!" />` (recap L4, 0-based index 3).
Title: "Incircle, Excircle, DE = 4: The Area? | AMC 10 Geometry". **Thumb hook: "Two Sides Missing?"** (shares no word with the title).
Colors: primary #0cc281, secondary #7b61ff, text #333, error #ef4343 (traps), success #21c45d. Stage above y ≈ 860. Math ≥ 48 px, `\dfrac`.
Names: inside circle = incircle, green #0cc281; outside circle = excircle, purple #7b61ff. Narration never says "incircle"/"excircle"
(says "inside circle" / "outside circle"); on screen small tags "inside circle" / "outside circle" are fine.
We take **AB as the longer side** (said in sol1-tangents L2), so BD = 7, DC = 3, BE = 3, EC = 7.

## Never show before
- 21√3 (as the answer) before sol1-area L3; the "C" choice highlight at sol1-area L3.
- AB − AC = 4 before sol1-mirror L2; BD = 7 / BE = 3 before sol1-mirror L3 (D and E are drawn at their true spots from frame 0, unlabelled with numbers).
- AB · AC = 84 before sol1-square L3. 28 (trap) before traps L3. Variant: 40 before variant-sol L2, 10√3 before variant-sol L3.
- Never show the decimal side lengths 11.38 / 7.38, or 2 ± 2√22 (never spoken). Never label AB or AC with numbers.
- Variant figure: do NOT label its sides 8 and 5 (never spoken).

## Figure geometry (math units, B at origin, y up; true shape, all from verify.py's printout)
A = (8.7523, 7.2746), B = (0, 0), C = (10, 0). Angles A = 60°, B ≈ 39.7°, C ≈ 80.3° (no accidental right angle; the 60° arc at A is true).
Incircle centre I = (7, 2.5293), r = 2.5293; touches BC at D = (7, 0), AB at F = (5.3833, 4.4744), AC at G = (9.4929, 2.9568).
Excircle (opposite A) centre J = (3, −8.3028), r_a = 8.3028; touches BC at E = (3, 0), line AB beyond B at T = (−2.3071, −1.9176),
line AC beyond C at U = (11.1833, −6.8993). Midpoint of BC M = (5, 0): D and E are mirror images about M.
Altitude from C onto AB: foot H = (5.9142, 4.9157) (between A and B), CH = 6.392, AH = AC/2.
Extensions: draw AB past B to T and a bit beyond (dashed #999 past B), AC past C to U and a bit beyond.

Screen layouts (screen y = Y0 − k·y):
- **P (full figure, left half)**, k = 33, B at (300, 310): A (589, 70), B (300, 310), C (630, 310), D (531, 310), E (399, 310), M (465, 310),
  I (531, 227) r 83.5, J (399, 584) r 274 (bottom y 858, left x 125), F (478, 162), G (613, 212), T (224, 373), U (669, 538), H (495, 148).
  Right panel x ≥ 780 for text / KaTeX rows.
- **Z (zoomed triangle, no excircle)** for sol1-sixty, sol1-square, sol1-area, sol2: k = 62, B at (160, 720): A (703, 269), C (780, 720),
  D (594, 720), I (594, 563) r 157, F (494, 443), G (749, 537), H (527, 415). Right panel x ≥ 880 for rows (end before x ≈ 1880).
  Transition P → Z: scale the figure about B while the excircle fades out (sol1-sixty L1).

Labels ≥ 48 px, outside the triangle, own slots: "10" under BC (below the line, left of E is crowded by the excircle top: put "10" on a
bracket under BC between B and C at y ≈ 340 in P, it lies inside the pale excircle fill, which is fine); 60° arc at A (radius ~45 px) with "60°".

## Scenes (lines 1-based inside each scene)
- **intro** (chapter "The question"): layout P from frame 0: triangle (stroke #333, fill #0cc281 at 10%), both circles, extensions,
  points D and E marked as dots on BC, no letters needed yet except D, E. L1: D and E pulse; a faint dashed tick at M with two equal
  arrows M→D and M→E ("mirror" double-arrow), small chip "every triangle!". L2: the triangle fill brightens, a "?" chip inside the
  triangle's upper part (above the incircle, near (560, 130)). No numbers in the intro (BC = 10 from question L2, DE = 4 from question L5).
- **question**: L1 name clip; full question card on the right (KaTeX, all the prompt text) appears at L1 (by ~8 s). Letters A, B, C, D, E
  on the figure. L2 "BC = 10" bracket + 60° arc. L3 incircle highlights, D labelled. L4 excircle highlights, E labelled, extensions
  dash in. L5 "DE = 4" bracket between E and D (draw it just below BC, inside the excircle's pale fill). L6 choice row
  A 7√3 · B 14√3 · C 21√3 · D 25√3 · E 42√3 (light each as spoken).
- **asked**: L1 chips "BC = 10" and "∠A = 60°" (green). L2 AB and AC glow with "?" labels; chip "DE = 4"; goal chip "Area = ?".
- **try1** pause: `<Countdown seconds={5}>`, figure P + question card + choices visible.
- **sol1-tangents** (chapter "Solution 1: equal tangents"): L1 a small side diagram (right panel): a circle, a point outside, two tangent
  lines, the two segments in matching colour with equal tick marks. L2 back on figure P (incircle only emphasised, excircle at 25%
  opacity): F and G labelled; caption chip "AB longer". L3 colour-pair the equal tangents on the triangle: AF = AG (orange #f5a524),
  BF = BD (purple), CG = CD (blue #3b82f6), each pair with matching tick marks, row: AF = AG, BF = BD, CG = CD. L4 rows:
  AB − AC = (AF + BF) − (AG + CG) → AF and AG struck (cancel both!) → **AB − AC = BD − DC**.
- **sol1-excircle**: L1 incircle dims, excircle emphasised; T and U labelled; AT and AU drawn as long orange segments from A (along AB
  extended to T, along AC extended to U), "AT = AU". L2 BT = BE (purple ticks), CU = CE (blue ticks); rows AT = AB + BE, AU = AC + EC.
  L3 row AB + BE = AC + EC → **BE − EC = AC − AB**; chip "same gap, flipped!".
- **sol1-mirror**: L1 number line copy of BC below/beside (B 0 … C 10, M at 5); rows BD = 5 + gap/2, BE = 5 − gap/2 (write gap = AB − AC;
  show BD + DC = 10 first). L2 the mirror double-arrow at M from the intro returns: E and D equal distance from M; DE brace = whole gap;
  big row **AB − AC = 4** (the aha beat: soft chime at end of line). L3 labels BD = 7, BE = 3 on BC (above/below BC, own slots).
- **sol1-sixty**: L1 switch to layout Z; dashed purple height from C to H on AB, right-angle mark at H, H labelled. L2 triangle AHC
  shaded, its angles 60° at A, 90° at H, 30° at C; AH labelled "AC/2" (\dfrac{AC}{2}). L3 CH labelled \dfrac{\sqrt3}{2}AC. L4 HB
  highlighted: HB = AB − \dfrac{AC}{2}. L5 triangle CHB outlined; row CH² + HB² = BC² = 100. L6 rows:
  \dfrac34 AC² + (AB² − AB·AC + \dfrac14 AC²) = 100, the two AC² parts glow and merge. L7 boxed: **AB² + AC² − AB·AC = 100**
  (tag "60° rule").
- **sol1-square**: L1 row (AB − AC)² = AB² + AC² − 2·AB·AC. L2 row AB² + AC² − AB·AC = (AB − AC)² + AB·AC (show it: −2 plus 1 more
  = −1). L3 100 = 4² + AB·AC = 16 + AB·AC → **AB·AC = 84** (chime at line end).
- **sol1-area**: L1 base AB and height CH glow on figure Z; row Area = \dfrac12·AB·CH. L2 = \dfrac12·AB·\dfrac{\sqrt3}{2}AC =
  \dfrac{\sqrt3}{4}·AB·AC = \dfrac{\sqrt3}{4}·84. L3 answer reveal: **21√3**, `Answer` with chime at line end, choice C lit green;
  small note "AB, AC alone: never needed".
- **sol2** (chapter "Solution 2: the 7 and 3 shortcut"): figure Z with incircle. L1 tangent pieces coloured: x on AF and AG
  (orange), y on BF and BD (purple), z on CG and CD (blue), letters x, y, z on them. L2 "y = 7", "z = 3" on BD, DC; row s = x + y + z.
  L3 row (y + z)² = (x + y)² + (x + z)² − (x + y)(x + z) (the 60° rule with sides a = y + z, AB = x + y, AC = x + z), then the
  expanded row with cancelling terms struck in pairs (y², z², and the 2yz partly). L4 row 3yz = x² + xy + xz = x(x + y + z) = x·s.
  L5 draw AI (dashed) splitting the 60° into 30° + 30°, radius IF ⟂ AB (right-angle mark at F); small triangle AFI shaded:
  r = \dfrac{x}{\sqrt3}. L6 three slices AIB, BIC, CIA in three light colours, each with its radius as height; row Area = r·s
  (½·r·(AB + BC + CA) = r·s). L7 rows Area = \dfrac{x s}{\sqrt3} = \dfrac{3yz}{\sqrt3} = \sqrt3\,yz. L8 √3 · 7 · 3 = **21√3** (chime at end).
  L9 boxed rule card: "60° at A: Area = √3 · BD · DC".
- **traps** (chapter "Common traps"): one trap card per choice, red #ef4343 border. L1-L3 card A 7√3: "120° rule" row
  100 = AB² + AC² + AB·AC = (AB − AC)² + 3·AB·AC = 16 + 3·AB·AC (L2); L3 AB·AC = 28 → \dfrac{\sqrt3}{4}·28 = 7√3, red ✗.
  L4 card B 14√3: \dfrac{\sqrt3}{2}·28 = 14√3 (the ½ dropped), red ✗. L5 card D 25√3: equilateral side 10, \dfrac{\sqrt3}{4}·100 = 25√3;
  mini equilateral figure where D and E sit on the same point (both at the midpoint), "DE = 0 ≠ 4", red ✗. L6 card E 42√3:
  \dfrac{\sqrt3}{2}·84 = 42√3 ("½ missing"), red ✗.
- **variant** (chapter "Your turn: a variant"): new figure, true shape, k = 60, B at (180, 640): B (180, 640), C (600, 640),
  A (557, 343) [math A = (6.2857, 4.9487)], incircle centre (480, 536) r 104 [math (5, 1.7321), r √3], D (480, 640),
  excircle centre (300, 986) r 346 — too big: draw only its top arc (clip at y 860) touching BC at E (300, 640) [math E = (2, 0),
  r_a = 5.7735]. Labels BC = 7, 60° at A, DE = 3 bracket. Card: "BC = 7, ∠A = 60°, DE = 3. Area?". L2 the "Area?" chip pulses.
- **try2** pause: `<Countdown seconds={5}>`, variant card visible.
- **variant-sol**: L1 rows AB − AC = 3, BC² = 49. L2 49 = 9 + AB·AC → AB·AC = 40. L3 \dfrac{\sqrt3}{4}·40 = **10√3** (chime at end).
  L4 BD = 5, DC = 2 on the figure; √3·5·2 = 10√3 ✓ (green).
- **recap** (chapter "Recap"): three rule cards appearing one per line: L1 "Equal tangents → touch points become side differences",
  L2 "D, E are mirror spots: DE = |AB − AC|" with the mini mirror picture, L3 "60° rule + the gap → AB·AC → Area = \dfrac{\sqrt3}{4}·AB·AC".
  L4 SignOff card.

## Thumb (`<slug>-thumb`, 1280×720, `ThumbFrame`)
Chip "AMC 10 Practice". Hook at 96 px on the left half, two lines: "Two Sides" (#333) / "Missing?" (red #ef4343).
Figure on the right, layout k = 26, B at (720, 255): A (948, 66), C (980, 255), D (902, 255), E (798, 255), I (902, 189) r 66,
J (798, 471) r 216, T (660, 305), U (1011, 434). Triangle fill green 15%, incircle green, excircle purple (pale fill), extensions dashed.
Labels ≥ 48 px: "60°" at A (left of the arc), "10" under BC (inside the excircle's fill, left of E), "DE = 4" small bracket below BC
between E and D, sides AB and AC each with a red "?". No answer, no choice row, no captions.
