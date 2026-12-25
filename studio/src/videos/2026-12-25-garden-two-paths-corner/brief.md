# Builder brief: 2026-12-25-garden-two-paths-corner

Question `amc_practice_amc10_geometry_template:c1-348` (AMC 10, level 4, bank figure).
Prompt: In triangle ABC, AB = 4, BC = 5, and CA = 6. The bisector of ∠A meets BC at D, and the bisector of ∠B meets CA at E. They cross at I. What fraction of the area of triangle ABC is the area of quadrilateral CDIE?
Choices: A 17/45 · B 2/5 · **C 19/45 (correct)** · D 4/9 · E 7/15. Variant (AB 15, BC 10, CA 15): **11/40**.
Core trick: I is equally far from all three sides, so a triangle from I to an edge has the share edge ÷ perimeter; the bisector ratio gives DC = 3 and CE = 10/3.
`verify.py` asserts every number below and prints the coordinates. 58 lines; line refs `L0` = first line of a scene.
Hook pattern: **real-world setup**, as assigned (paths in a garden, rose corner). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
App-first (`"mp4": "pending"`): do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the lines tts.py prints.

Title: "Two Bisectors, One Corner: What Fraction? | AMC 10 Geometry" (59). **Thumb hook: "How much is shaded?"**
Pairs considered (title hook → thumb hook):
1. "Two Bisectors, One Corner: What Fraction?" → "How much is shaded?" (chosen)
2. "4-5-6 Triangle: What Fraction Is Shaded?" → "Size this corner!"
3. "2/5 or 19/45? Two Bisectors in a Triangle" → "How big is it?"
4. "It Looks Easy: What Part of This Triangle?" → "Two cuts, one corner"
5. "Sides 4, 5, 6. Two Cuts. How Much Is Left?" → "Just the roses"
Why 1 beats 2: it carries the search word "bisectors" and still reads alone in 41 characters.

Related, not duplicates: `2026-12-25-center-one-third-up` (same equal-shares idea, asks for a length ID), `2026-12-24-shaded-corner-pdce` (areas given, no bisectors), `2026-12-25-three-bisector-feet`.

## Figure (maths coordinates, y up, true to scale)
A(0.5, 3.969) [height √15.75], B(0, 0), C(5, 0), D(2, 0), E(2.5, 2.205), I(1.5, 1.323); r = 1.323 (never print this number).
Screen, 145 px per unit: A (202, 165), B (130, 740), C (855, 740), D (420, 740), E (492, 420), I (348, 548). Figure left, equation panel x ≈ 960–1880.
Feet of the drops from I: on AB (157, 524), on BC (348, 740), on CA (474, 404). Feet of the drops from D: on AB (135, 704), on CA (610, 524).
- **Don't mislead:** the foot on CA is only 24 px from E, and the foot on BC is left of D. A drop from I is NOT a path. While drops are shown, dim both paths, D and E to 20%, draw drops dashed in their own colour with right-angle marks.
- By coincidence E is straight above the middle of BC (BE = CE here). Never draw that vertical line or equal ticks on BE, CE.
- Labels: A above-left, B left, C right, D below, E above-right, I above-left of its point (between the paths, inside triangle AIB). Side labels 4 left of AB, 6 above-right of CA,
  5 on a bracket below BC (y ≈ 815). When BC splits: 2 and 3 sit just under BD and DC (D's letter moves above-right of D, inside the shape), and the 5 bracket stays at y ≈ 815.
- CE = 10/3 label: outside CA, right of CE's middle. The side label 6 moves up beyond A's end or onto an outer bracket parallel to CA (as in the bank figure), so it never reads as CE = 6.
- Variant: A(5, 14.142), B(0, 0), C(10, 0), D(5, 0), E(8, 5.657), I(5, 3.536), 42 px per unit: A (440, 156), B (230, 750), C (650, 750), D (440, 750), E (566, 512), I (440, 602).
  Here AD really is perpendicular to BC (AB = CA), so no warning is needed, but don't print a right-angle mark.

Colours: paths brown/dark ink; rose corner CDIE pale green fill with thick green `#0cc281` outline; piece DIC green, piece CIE purple `#7b61ff`; D-drops and I-drops orange dashed. Traps `#ef4343`, correct `#21c45d`.
Garden look only in the intro: light lawn fill, paths as wide soft strips, a few flat rose dots in CDIE. From question L0 on, plain geometry.

## Global rules
- No 2, 3 on BC before sol1-split L4. No 10/3 before sol1-split L7. No ninths marks on CA before sol1-split L6.
- No line IC before sol1-share L5. No "r" or equal drops before sol1-share L2 to L4.
- Outside the choice row, 19/45 not before sol1-finish L2, and choice C not highlighted before then. 2/5 as an area not before sol2 L3; 4/9 and 7/15 not before traps.
- Variant: no 40, 5, 6, 3 or 11/40 before the variant-sol line that says them. The D midpoint ticks wait for variant-sol L1.
- Never a decimal on screen. Every spoken number is on screen at that moment, KaTeX with `\dfrac`, digits ≥ 48 px. Rows end before x ≈ 1880, stage above y ≈ 860.

## Scenes
1. **intro**. Garden from frame 0 with both paths already there, no letters, no numbers. L0: a light sweep runs along each path. L1: the rose corner fills and its outline pulses, a "?" inside.
2. **question**. Garden look melts into the plain figure; full prompt card on the right from L0. L0: 4, 5, 6 pop on their words. L1: equal arcs at A, then AD draws and D pops; equal arcs at B, then BE and E.
   L2: I pops, CDIE fills. L3–L4: choice row A 17/45, B 2/5, C 19/45, D 4/9, E 7/15 pops on the words. L5: name line, nothing new.
3. **asked**. L0: arcs at A, then at B, glow in equal pairs. L1: row `\dfrac{\text{area } CDIE}{\text{area } ABC} = \,?`.
4. **try1**. Pause card, `<Countdown seconds={5}>`, figure and choices stay visible.
5. **sol1-share**. L0: I pulses. L1: small side sketch in the panel: one angle with its bisector, a dot sliding along it with two equal perpendicular drops (dot position driven by a formula, always equal).
   L2: on the figure, drops from I to AB and CA, right-angle marks, one equal tick each. L3: the drop to BC joins, same tick. L4: all three labelled r.
   L5: IC draws; AI and BI strengthen, AIB, BIC, CIA fill in three light tints (ID and IE stay dimmed). L6: panel rows `\tfrac12 \cdot 4 \cdot r,\ \tfrac12 \cdot 5 \cdot r,\ \tfrac12 \cdot 6 \cdot r` (use `\dfrac`), then `4 : 5 : 6`.
   L7: the three sides cut into 4, 5 and 6 unit edges; thin lines from I to every unit mark make 15 slivers of equal area; row `4 + 5 + 6 = 15`. This is the aha beat: count up 1 to 15 around the edge.
   L8: slivers fade, drops fade, paths come back; DIC fills green, CIE purple; edges DC and CE glow. L9: "DC = ?" and "CE = ?" on the figure, `\text{share} = \dfrac{DC + CE}{15}` pinned at the top of the panel.
6. **sol1-split**. L0: only AD kept strong; ABD and ADC tinted. L1: orange drops from D to AB and CA, right-angle marks, equal ticks. L2: bases 4 and 6 glow; `\dfrac{ABD}{ADC} = \dfrac{4}{6}` (word "area" above).
   L3: D's drops fade, dashed height from A to BC (foot (202, 740), left of D) with right-angle mark; `\dfrac{BD}{DC} = \dfrac{4}{6}`. L4: `= \dfrac{2}{3}`, BC in 5 unit parts, labels 2 and 3.
   L5: AD dims, BE strong; `\dfrac{CE}{EA} = \dfrac{BC}{BA} = \dfrac{5}{4}`, with sides BC and BA glowing in the colours of CE and EA. L6: CA cut into 9 equal parts (5 on the C side, 4 on the A side), `6 \div 9 = \dfrac{6}{9} = \dfrac{2}{3}`.
   L7: the 5 parts from C glow, `5 \times \dfrac{2}{3} = \dfrac{10}{3}`, label on CE.
7. **sol1-finish**. Pinned row on top, green and purple pieces with edges 3 and 10/3. L0: `3 + \dfrac{10}{3} = \dfrac{9}{3} + \dfrac{10}{3} = \dfrac{19}{3}`. L1: `\dfrac{19/3}{15}`, written as `\dfrac{19}{3} \div 15`.
   L2: `= \dfrac{19}{3 \times 15} = \dfrac{19}{45}`; Answer badge, choice C green, chime at the END of the line.
8. **sol2**. Clean figure: CDIE green, no IC; keep 2, 3 and the 5 : 4 marks. L0: triangle BCE outline draws. L1: BCE = green corner + orange BID; picture equation `CDIE = BCE - BID` pinned.
   L2: height from B to line CA, dashed, foot (447, 380) (just past E on the A side, outside triangle BCE), with right-angle mark; `\dfrac{CE}{CA} = \dfrac{5}{9}`, `BCE = \dfrac{5}{9}`. L3: height off; ABD tinted, `\dfrac{BD}{BC} = \dfrac{2}{5}`, `ABD = \dfrac{2}{5}`, tiny note "same height from A".
   L4: isolate ABD (rest at 15%), equal arcs at B glow. L5: BA = 4 and BD = 2 glow; `\dfrac{AI}{ID} = \dfrac{4}{2}`, then AD cut in 3 equal parts, 2 above I and 1 below, `ID = \dfrac{1}{3} AD`.
   L6: BID inside ABD, base ID on AD, same height from B; `\dfrac{1}{3} \times \dfrac{2}{5} = \dfrac{2}{15}`. L7: `\dfrac{5}{9} = \dfrac{25}{45}`, `\dfrac{2}{15} = \dfrac{6}{45}`. L8: BID slides away from BCE, leaving the green corner;
   `\dfrac{25}{45} - \dfrac{6}{45} = \dfrac{19}{45}` ✓, chime at the end. L9: compare card: "Bisectors → share by the edge" / "Know how the lines cut the sides and each other → big minus small".
9. **traps**. Figure left, one red card at a time. L0: card A `CE = \dfrac{4}{9} \cdot 6 = \dfrac{8}{3}`, `\left(3 + \dfrac{8}{3}\right) \div 15 = \dfrac{17}{45}`; the figure itself keeps the true E.
   L1: BC (5) and CE glow together, then BA (4) and EA. L2: card B, triangle CIA fills, `\dfrac{6}{15} = \dfrac{2}{5}`. L3: card D, triangle ABE fills, `\dfrac{AE}{AC} = \dfrac{4}{9}`.
   L4: card E "if EA = 2": `CE = 6 - 2 = 4`, `3 + 4 = 7`, `\dfrac{7}{15}`; the wrong E is only in the card, never on the figure.
10. **variant**. New figure. L0: 15, 10, 15 on their words. L1: arcs, paths, letters, corner fills, "fraction = ?". **try2**: `<Countdown seconds={5}>`, figure and question visible.
11. **variant-sol**. L0: `15 + 10 + 15 = 40`. L1: equal ticks on AB and CA, `15 : 15`, DC = 5. L2: `\dfrac{CE}{EA} = \dfrac{10}{15} = \dfrac{2}{3}`. L3: CA in 5 parts, `15 \div 5 = 3`, `2 \times 3 = 6`, label CE = 6.
    L4: `\dfrac{5 + 6}{40} = \dfrac{11}{40}`, Answer badge, chime at the end.
12. **recap**. Main figure. L0: three equal drops from I (paths dimmed). L1: CDIE as two triangles, edges glow, `\text{share} = \dfrac{\text{edge}}{\text{perimeter}}`. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", lines "How much", "is shaded?" ("shaded?" in red). Figure, big: triangle with 4, 5, 6 (≥ 56 px), both bisectors with equal arcs at A and B, CDIE solid green with a thick outline and a big white "?" inside. No letters, no line IC, no drops, no 2, 3, 10/3, no choices.
