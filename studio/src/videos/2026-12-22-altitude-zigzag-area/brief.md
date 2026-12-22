# Builder brief: 2026-12-22-altitude-zigzag-area

Question `amc_practice_amc10_geometry_template:c2-046` (AMC 10, level 4). Answer **D, 100** (verify.py passes; brute-force leg search finds only AC=10, BC=20).
Right triangle ABC, right angle at C. D = foot of altitude from C to AB. E, F = feet of perpendiculars from D to AC, BC. AE = 2, BF = 16.
Truth: AC = 10, BC = 20, AB = √500 = 10√5. EC = 8, ED = CF = 4, DF = EC = 8. CEDF is a 4-by-8 rectangle.
Hook: **trap-first** (as assigned): "200 is tempting, it's wrong" + "16 is 8 × 2, but the legs are NOT 8 to 1".
Choices: A 40, B 50, C 64, D 100, E 200. 60 narration lines.
Not a duplicate: no existing video uses the altitude-then-perpendiculars-to-legs figure (checked 2026-11-30-altitude-twin-incircles,
2026-12-01-altitude-sixty-triangles, 2026-12-15-feet-of-the-heights, 2026-12-21-feet-triangle-quarter, sibling briefs).

## Packaging
- Title: "Zigzag to 2 and 16: Right Triangle Area | AMC 10 Geometry" (57 chars).
  Pairs considered: (1) that title / "Legs 8 to 1?"; (2) "AE = 2, BF = 16: Find the Area" / "Two Drops Deep"; (3) "Two Perpendiculars Deep: 2 and 16" /
  "Think It's 200?"; (4) "Altitude, Then Drop Twice: Area?" / "Legs 8 to 1?"; (5) "Pieces 2 and 16 Under the Altitude" / "Spot the Cube".
  (1) won: the problem's own numbers + the search words "Right Triangle Area"; (4) had neither.
- **Thumb hook: "Legs 8 to 1?"** (red, 96 px; shares no word with the title).

## Thumb (`<slug>-thumb`, `ThumbFrame`, chip "AMC 10 Practice")
Hook "Legs 8 to 1?" with "8 to 1" in error red `#ef4343`. Figure big on the right half: triangle ABC (dark outline), altitude CD (purple `#7b61ff`),
the two perpendiculars DE, DF (dashed), right-angle marks at C, D, E, F, the short piece AE thick orange with label "2", BF thick blue
with label "16". Optional small zigzag arrow B→C→D→E faint. NO 10, 20, 100, no t, no ratio 1:2, no choices, no captions.

## Figure (to scale; maths coords y up, verified in verify.py)
C = (0,0), A = (0,10), B = (20,0), D = (4,8), E = (0,8), F = (4,0).
Screen (1 unit = 34 px): (140 + 34x, 780 − 34y) →
- C (140, 780), A (140, 440), B (820, 780), D (276, 508), E (140, 508), F (276, 780).
The figure owns x 140–820; the math panel is x ≥ 900 (end rows before x ≈ 1880). Stage above y ≈ 860 (lowest point y = 780 + labels).
Labels: A above-left of A, B below-right, C below-left, D above-right of D (outside the triangle, near AB), E left of E, F below F.
Checked not to mislead: CEDF is 4 by 8 (not a square); CD is not a symmetry line; the figure is the true shape (legs 1:2), which is fine.
Right-angle marks: C (ACB), D (CDA on AB), E (DEA), F (DFB). Segment AE thick and labelled "2"; segment BF thick and labelled "16" — from
question line 4 onward, on every scene with the figure.

## Global rules
- Never show 10, 20, 100, t = 2, "1 : 2", or the lengths EC = 8, ED = 4, CF = 4, DF = 8 before they are spoken in sol1-chain / sol1-solve.
  (Exception: the intro trap chips "200" (crossed out, red) and "8 : 1" (crossed out, red).) Before solving only "2" and "16" sit on the figure.
- Never highlight choice D or "100" before sol1-solve line 6.
- In sol1, the unknown lengths appear as expressions in t only (2t, 16/t, 2t²); numbers replace them in sol1-solve lines 4–5.
- Angle colours fixed for the whole video: orange `#ff9f1c`-ish dot = angle A (≈ 63°), blue `#3b82f6`-ish dot = angle B (≈ 27°).
  (Don't use green/red for them: those mean right/wrong.)
- Every spoken number/expression on screen at that moment (KaTeX, `\dfrac`, ≥ 48 px). Speak/show "t³", "k³", "m³" as written.

## Scenes
**intro** (≤ 8 s, chapter "The question"). Figure from frame 0 with AE "2" and BF "16" labelled. L1: a red chip "200" appears in the panel,
then gets a red strike / ✗. L2: a row `16 = 8 × 2` then a chip "legs 8 : 1 ?" struck in red (both AC and BC pulse briefly). No area value other than 200.

**question**. Question card in the panel + the 5 choices row neutral (A 40, B 50, C 64, D 100, E 200; leave room).
L1: draw triangle ABC, right-angle mark at C. L2: draw altitude CD (purple), right-angle mark at D, label D. L3: draw DE and DF (dashed),
marks at E and F, labels E, F. L4: AE thick + "2", BF thick + "16", then "Area = ?" pulse inside the triangle. L5 name line.

**asked**. L1: pulse the four right-angle marks one by one; faint fills on the small triangles AED, CED, CFD, DFB (light, not stacked —
one at a time or very light). L2: chips "know: AE = 2, BF = 16" and "goal: area of △ABC" (big triangle outline glows).

**try1** pause, `<Countdown seconds={5}>`, figure + question visible.

**sol1-angles** (chapter "Solution 1: one ratio, t").
- L1: orange dot (arc) at A, blue dot at B.
- L2: row `\text{orange} + \text{blue} = 90^\circ` (show with triangle ABC: 90 + orange + blue = 180).
- L3: same row stays; small text "one corner orange → the other blue".
- L4: highlight triangle ACD (fill); its A gets orange; then blue arc at C, inside angle ACD (between CA and CD).
- L5: fill in, one per beat: AED (orange at A, blue at D = angle ADE), DFB (blue at B, orange at D = angle BDF),
  CED (blue at C = angle ECD, orange at D = angle CDE). Arcs small enough not to overlap at D (three arcs at D: ADE blue, EDC orange,
  BDF orange — give them different radii or show them only while their triangle is highlighted).
- L6: badge "all the same shape as △ABC" (green).
**sol1-rule**. L1: on ABC, BC pulses with orange tag "across from orange", AC with blue tag "across from blue". L2: row
`t = \dfrac{BC}{AC}`, then rule card `\text{across orange} = t \times \text{across blue}` (keep this card visible through sol1-chain).
**sol1-chain** (each triangle highlighted on its own, others dim).
- L1: triangle AED lit; ED gets orange tag, AE blue tag "2". L2: ED label becomes `2t`; row `ED = t \cdot 2 = 2t`.
- L3: triangle DFB lit; DF blue tag, BF orange tag "16". L4: row `16 = t \cdot DF`, `DF = \dfrac{16}{t}`; DF label `\tfrac{16}{t}` (use dfrac, ≥ 48 px).
- L5: triangle CED lit; ED blue tag (already `2t`), EC orange tag. L6: row `EC = t \cdot 2t = 2t^2`; EC label `2t²`.
**sol1-solve**.
- L1: rectangle CEDF filled (light purple); EC and DF flash together; row `EC = DF`.
- L2: row `2t^2 = \dfrac{16}{t}` → `2t^3 = 16` (show "× t" between).
- L3: `t^3 = 8`, `t = 2`; chip "long leg = 2 × short leg".
- L4: EC label → 8 (`2 \cdot 4 = 8`), row `AC = 2 + 8 = 10`; AC brace "10".
- L5: CF = ED → 4 (both labels), row `BC = 4 + 16 = 20`; BC brace "20".
- L6: row `\tfrac12 \cdot 10 \cdot 20 = 100`; answer reveal (strong beat), choice D green; chime at END of the line.

**sol2-hops** (chapter "Solution 2: count the hops"). Clean figure again (labels 2, 16 only + the found 10 / 20 may stay off).
- L1: zigzag polyline B→C→D→E animated as three arrows (orange), each landing with a right-angle mark: B→C on line AC, C→D on AB, D→E on AC.
- L2: triangles ABC, ACD, ADE outlined in turn, all sharing the orange angle at A.
- L3: row `k = \dfrac{AC}{AB}`.
- L4: chain row `AB \xrightarrow{\times k} AC \xrightarrow{\times k} AD \xrightarrow{\times k} AE` (build one arrow per phrase).
- L5: row `AE = AB \cdot k^3`; "3 hops" badge.
- L6: blue zigzag A→C→D→F; row `m = \dfrac{BC}{AB}`. L7: row `BF = AB \cdot m^3`.
**sol2-divide**.
- L1: `\dfrac{BF}{AE} = \dfrac{m^3}{k^3}` with AB struck through (cancel both).
- L2: `\dfrac{m}{k} = \dfrac{BC}{AC}`, then `\left(\dfrac{BC}{AC}\right)^3 = \dfrac{16}{2} = 8`.
- L3: `BC = 2\,AC`; `AB^2 = AC^2 + (2AC)^2 = 5\,AC^2` (show the middle step).
- L4: `k^2 = \dfrac{1}{5}`; highlight the two hops AC→AD→AE; `AE = AC \cdot \dfrac15`.
- L5: `AC = 10,\ BC = 20,\ \text{area} = 100` (green check, soft chime at line end).
- L6: tip card "zigzag from one corner → count the hops".

**traps** (chapter "Common traps"). Trap cards in red, one per choice, with the sum on the card:
- L1–2 E: card `10 \times 20 = 200` ✗; then show the 10×20 rectangle (dashed) around the triangle, triangle = half → `\tfrac12 \cdot 10 \cdot 20 = 100`.
- L3 ratio trap: card `\dfrac{BF}{AE} = 8 = \left(\dfrac{BC}{AC}\right)^3`, with "8 : 1" struck and "2 : 1" ✓.
- L4–5 C: highlight EC (8) and BF (16) on the figure; card `\tfrac12 \cdot 8 \cdot 16 = 64` ✗; then flash the missing pieces AE (2) and CF (4).
- L6 A: card `\tfrac12 \cdot 10 \cdot 8 = 40` ✗ with EC highlighted where BC should be.
- L7–8 B: card `\tfrac12 \cdot 10 \cdot 10 = 50` ✗; small inset isosceles right triangle (legs 10, 10) whose AE and BF come out equal
  (both 5 — show "AE = BF" only, no need to say 5); then "2 ≠ 16".

**variant** (chapter "Your turn: a variant"). Same figure, labels changed to AE "1", BF "27" (figure may stay the 1:2 drawing but
prefer redrawing to scale: C (0,0), A (0,10), B (30,0), D (3,9), E (0,9), F (3,0) at ~24 px/unit). Question: "Area of △ABC = ?".
**try2** pause, `<Countdown seconds={5}>`.
**variant-sol**. L1: `t^3 = \dfrac{27}{1} = 27`, `t = 3`. L2: labels ED 3, EC 9, AC = 1 + 9 = 10; CF 3, BC = 3 + 27 = 30.
L3: `\tfrac12 \cdot 10 \cdot 30 = 150` green.

**recap** (chapter "Recap"). L1: the 1:2 figure with all small triangles lit in orange/blue dot style, "all scaled copies". L2: card
`\dfrac{BF}{AE} = \left(\dfrac{BC}{AC}\right)^3`. L3: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
