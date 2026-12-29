# Review: 2026-12-24-point-over-slanted-mirror

Re-solved before opening the scenes: over y = x + c, (a, b) goes to (b − c, a + c). (5, 2) with c = 1 → (1, 6) = B; (3, 7) with c = −2 → (9, 1). Both agree.
Reworded line "Use this faster way when the mirror climbs…" (was "Pick this way when…"): same claim, and true for the variant (6 up from (3, 1) becomes 6 right, (9, 1)).

1. MUST: question. The card re-wrapped to two lines when the highlights came on, and nearly touched the choices. Fix: size 48, always one line.
2. MUST: sol1-land L3, traps, variant-answer L4. Stacked pills touched or overlapped. Fix: more space between them.
3. MUST: results on screen under 2 s ("1 left, 1 up", "2 steps past", "→ (1, 6)" in sol2, "only halfway", "mirror y = x", "1 more step", "−1, −1", "3 ≠ 3 + 1", "1 right, 1 down"). Fix: hold them into the next line.
4. MUST: "y = x + 1" sat on the across axis, and the dashed y = x line ran into it in the traps. Fix: move the label.
5. NICE: axis numbers almost touched two-line captions. Fix: grids 10 px higher.
6. NICE: arrowheads hidden under the dots, trap arrows drawn over our point. Fix: stop arrows at the dot edge.
7. NICE: sol2 L5–L6. The 45° arcs lost their upright side when the dashed line vanished. Fix: keep it.
8. NICE: sol2 L6 card said only "down → left", which doesn't fit the variant (point above the mirror). Fix: add "up → right".
9. NICE: variant-answer. The trail started at (4, 6), and the arrow to (8, 2) left before (7, 3) had its dot. Fix: start at (3, 7), re-time.
10. NICE: three captions split a coordinate pair over two lines. Fix: no-break space.
11. NICE: intro ray was not quite square to the mirror. Fix: end it at the true foot.
12. NICE: verify.py did not read the plotted points. Fix: asserts on mirror ends, path, trap dots, distances and right angles.

## Fixed
1. Card size 48, one line in every still.
2. Pills at least 18 px apart.
3. All held 2 s or more.
4. Label moved right and up, clear of the axis and the dashed line.
5. Both grids moved up.
6. Arrows have a gap at each dot.
7. Dashed upright line stays.
8. "up → right" added, with an assert.
9. Trail starts at (3, 7); dots and arrows in spoken order.
10. No-break spaces in the caption overrides; no voice line changed, chapter times the same.
11. Ray ends at the foot of the perpendicular.
12. Asserts added; verify.py passes.
