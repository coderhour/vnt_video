# Review: 2026-12-15-tangent-circles-tile (Opus, independent)

Math: re-solved blind (k = 3s/8, crossings s/8 in from two sides, area (3s/4)^2 = 81; variant s = 24 -> 324). verify.py ALL OK.
Every spoken step, trap story (bank-backed for A; "what you'd get if" for C; B/E as side-8/10 squares) and the recap rule is true.
Off-scale before the pause: only the square and circle AB are drawn; no dot, tick, label or highlight where circle AB meets AD/BC
(height 9) in intro, question, asked, try1 or the variant card. No 81 / D✓ / 9 / inner square before sol1-square L3/L4; no 18 / 324 / x = 3
before variant-answer. Packaging: intro 6 s, card + choices up at 6 s, title 57 chars, thumb hook shares no word with the title, chapters
all >= 10 s, "(Level 5 of 5)" present, pinned_comment present, duration 5:34.

## Fixes

1. **MUST — sol1-point L1, the "7.5" dashed segment.** The orange generic point on BD sits inside the circle, about 4 units from O, yet the
   segment carries a "7.5" length label (the radius labelled 7.5 in sol1-circle was 300 px; this one is ~160 px). A kid reads a false length
   on a to-scale figure. Fix: keep the dashed segment, drop the length label from it and put a violet chip `must be 7.5` (48 px) at
   (x 1000, y 300) on the right panel, start at w(0, 'seven'), end at L2 start. (Alternative: let the dashed segment run from O to the
   circle edge in the direction of the point and label that "7.5": then both readings are true.)

2. **NICE — sol1-fold L1, "fold line" label** sits above the TOP side between D and C (x 640, y 176), so it labels side DC, not BD.
   Move it next to the diagonal's middle, below-left of the line: `<Label x={420} y={520} ...>` (screen; diagonal midpoint is (560,480)),
   or rotate it 45° along BD at (600, 440).

3. **NICE — try1 / try2 pause cards:** in try1 the figure shrinks to a ~140 px thumbnail top-right (labels crowd it). Make it at least
   ~300 px: e.g. place the partial figure at the right column x 1640…1880, y 470…760 under the countdown ring (still the partial figure:
   square + circle AB only, no marks at the side crossings).

4. **NICE — crowded corner labels** in sol1-square L2–L4 and variant-answer L3–L4: the orange "1.5" (resp. "3") gap labels near D sit on the
   circle strokes and touch the "D" letter; "12" over the top bracket sits on the amber circle. Give the gap labels a white halo
   (`paintOrder: 'stroke'`, stroke #fff width 10) and move the top-left "1.5"/"3" label 30 px right of D (x = D.x + 70).

5. **NICE — sol1-point L2:** the jump from `(t-6)^2 + (7.5-t)^2 = 7.5^2` to `2t^2 - 27t + 36 = 0` hides the expansion. Add one muted
   48 px row between them: `t^2 - 12t + 36 + 56.25 - 15t + t^2 = 56.25` (start at w(1, 'tidy')), shift the later rows down ~70 px
   (t = 1.5 row then lands ~y 632, still above 860).

6. **NICE — hook wording** "What area hides in the middle?" is close to two batch hooks ("…find the middle's area?" Nestor; "What area is
   three layers thick?" Darius) and "hides" (Inez). Not a duplicate and it does not leak; only change it if the orchestrator wants more
   spread, e.g. "Xenia's new floor tile has four circles. How much floor is boxed in?" (≤ 12 words).

## Fixed
1. done: sol1-point L1 7.5 label removed from segment; violet chip "must be 7.5" (L1 only).
2. done: "fold line" label moved beside the diagonal (420, 520).
3. partly: try1 figure enlarged 108 -> 168 px (countdown ring moved down); not 300 px because the ring and caption fill the right column.
4. done: top gap labels ("1.5"/"3") moved 70 px right of D (halo already present in St).
5. done: added muted row 2t^2 - 27t + 92.25 = 56.25 (shorter than the suggested row, which overflowed the frame); later rows shifted 70 px.
6. skipped: hook kept (orchestrator's call).
