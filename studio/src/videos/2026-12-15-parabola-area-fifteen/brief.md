# Builder brief: 2026-12-15-parabola-area-fifteen

Question `amc_practice_amc10_geometry_template:c5-067` (AMC 10, level 5). P_n = (n, n²), n = 1..10. How many triangles with
all three corners among P1..P10 have area exactly 15? Choices A 4, B 9, C 10, D 18, E 22. **Answer 18 (D).**
App-first: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4 (user: no mp4 yet, vnt export only).
`verify.py` checks everything below (brute force over all 120 triples, the segment = p·q fact for every triple, the width
table, trap sums, variant = 12).
Hook pattern: **trap-first** (tempting answer 10 = finding gaps 2,3 and missing the lopsided 1,5).
Sign-off: "You have got this!" (`<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`).
Title: "Parabola Triangles With Area 15: How Many? | AMC 10 Geometry". **Thumb hook: "Think It's 10?"**
60 lines. Line references below are `scene[line]`, 0-based. `caption_digits: true`.

## Global rules
- Maths plane, y UP (like `2026-10-29-triangle-in-square`), **different x and y scales** (the true curve is 11× taller than wide).
  Put a small grey tag "x and y scales differ" in a corner of every plane. Never label a drawn length as if measured by ruler.
- **Never show 18 (or "5 + 5 + 4 + 4" summed) before `sol1-count[3]`.** The answer chip "18 · D" appears on `sol1-answer[0]`,
  chime at the END of that line. Never show the gap pairs (1,5)/(5,1) before `sol1-solve[3]`.
- Variant answer 12 only on `variant-answer[2]` (no 12 on screen during `variant` / `try2`).
- Letters p and q = the two x-gaps (left gap p, right gap q). Never use x / y for gaps (they are the axes).
- Colours: parabola grey-blue line; dots dark `#333`; current triangle fill primary `#0cc281` at 25 % with solid edge;
  left gap p = secondary `#7b61ff`, right gap q = orange `#f59e0b`; upright segment = primary green, thick; traps red `#ef4343`.
- Points label "P1".."P10" (KaTeX P_1..P_{10}), ≥ 48 px where they are the focus; on the full 10-dot plane use 36 px labels
  only for P1, P5, P10 plus the hovered ones, to avoid clutter at the crowded bottom-left (P1..P3 sit close vertically).
- Slide counting: slide ONE triangle dot-to-dot (never a smooth tween between dots), faint ghosts left behind, ×n counter.

## Figures (coordinates)
- **Full plane F10** (x ∈ [0, 10.6], y ∈ [0, 105]): origin at px (140, 820), x unit 95 px, y unit 6.8 px → P1 (235, 813),
  P5 (615, 650), P10 (1090, 140). Curve drawn for x ∈ [0, 10.4]. Dots r = 11. Leaves x > 1180 free for a right panel.
- **Zoom plane Z** (x ∈ [0, 4.6], y ∈ [0, 17.5]) for the P1, P2, P4 example: origin px (160, 820), x unit 190 px,
  y unit 38 px → P1 (350, 782), P2 (540, 668), P4 (920, 212). Chord P1→P4 at x = 2: px (540, 592) (height 6).
  Upright segment from (540, 668) UP to (540, 592) (P2 is BELOW the long side: the curve bends up). Not misleading:
  no right angles in the triangle, and the segment is clearly inside it.
- Right panel x ≈ 1200–1880 for KaTeX rows (one idea per row, ≥ 48 px, check the longest row ends before 1880).

## Scenes
- **intro[0]** (frame 0): F10 with all 10 dots and the curve already drawn. Big red "10?" pops on "ten", gets a red strike on
  "It's wrong". No triangle, no other number.
- **question[0–4]**: question card top-right (full prompt in KaTeX) next to F10. [1] labels P1 (1, 1), P2 (2, 4) then P10 (10, 100)
  as they're said. [2] underline "area exactly 15". [3] choice row A 4 · B 9 · C 10 · D 18 · E 22 (`Choices`, KaTeX). Full
  question + figure on screen by ~8 s. [4] name line, no visual change.
- **asked[0–2]**: [0] pick 3 dots (P3, P5, P8 — area 15, but no area label) and draw that triangle. [1] tag "never 3 in a line
  → always a triangle". [2] goal pill "count triangles with area = 15".
- **try1**: pause card (`<Countdown seconds={5}>`), question still visible.
- **sol1-cut** (chapter "Solution 1: a vertical cut"): switch to zoom plane Z, triangle P1 P2 P4. [1] draw the upright segment
  from P2 up to the long side (green). [2] shade the left piece (P1 side) and right piece (P4 side) in two tints, segment glows
  as shared base. [3] horizontal dimension arrows under the figure from x = 1 to 2 labelled "1" and from 2 to 4 labelled "2",
  then "1 + 2 = 3". [4] row: `\text{Area} = \tfrac12 \times \text{segment} \times 3` (use \dfrac).
- **sol1-segment**: [0] label endpoints (1, 1) and (4, 16) of the long side. [1] row `\text{slope} = \dfrac{16-1}{4-1} = \dfrac{15}{3} = 5`.
  [2] dots on the long side at height 6 and the curve at height 4, both at x = 2 (dashed guides to the y-axis, labels 6 and 4).
  [3] row `\text{segment} = 6 - 4 = 2`. [4] row `\tfrac12 \times 2 \times 3 = 3` (dfrac).
- **sol1-general**: [0] the gaps 1 (purple) and 2 (orange) and the segment 2 → row `2 = 1 \times 2`, small "no accident!" tag.
  [1] row `\text{slope through } x=a,\ x=c \text{ is } a + c`. [2] row `1 + 4 = 5` ✓, then the general factoring rows
  (one per row): `(a+c)\,b - ac - b^2` → `= (b-a)(c-b)`. [3] switch the figure to a general triangle on Z-like axes with
  corners labelled a, b, c on the x-axis; gap p (purple) from a to b, q (orange) from b to c; segment label `p \times q`;
  width label `p + q`. [4] boxed row `\text{Area} = \tfrac12 \cdot p \cdot q \cdot (p+q)`. [5] slide that triangle one dot right
  and back (dot-to-dot, on F10) with the same "Area" label unchanged.
- **sol1-solve**: right-panel rows, one per line: [0] `\tfrac12\,pq\,(p+q) = 15`; [1] `pq(p+q) = 30`; [2] `p \cdot p < 30 \Rightarrow p \le 5`;
  [3] `p=1:\ q(q+1)=30 \Rightarrow q=5` (show 5 × 6 = 30); [4] `p=2:\ q=3` (2·3·5 = 30) and `p=3:\ q=2` (3·2·5 = 30);
  [5] `p=4` struck red "4 ∤ 30" and `p=5:\ q=1` (5·1·6 = 30). End with four gap chips: (2, 3) (3, 2) (1, 5) (5, 1).
- **sol1-count**: F10. [0] triangle with gaps 2,3 at left corner P1 (P1, P3, P6), width bracket "5", then step it to left corner
  P2..P5 (P5, P7, P10) with ghosts, counter ×5. [1] row "10 − 5 = 5 spots"; gaps (3, 2) chip gets "5" (a quick ghost row
  P1, P4, P6 → P5, P8, P10 is fine, or just the chip + count). [2] gaps (1, 5): P1, P2, P7 slid to P4, P5, P10, ×4, width
  bracket "6"; chip (5, 1) gets "4". [3] row `5 + 5 + 4 + 4 = 18` (first time 18 appears).
- **sol1-answer[0]**: answer chip "18 · D" (`Answer`, chime at END of line), confetti optional.
- **sol2-width** (chapter "Solution 2: sort by width"): a table builds on the right: columns "width", "gaps", "area".
  [1] row `\text{Area} = \tfrac12 \times \text{width} \times pq`. [2] highlight that pq is smallest for (1, rest).
  [3] table row width 7: gaps (1, 6), `\tfrac12 \times 7 \times 6 = 21` in red "> 15". [4] arrow "wider → bigger".
- **sol2-table**: [0] rows width 2: area 1; width 3: 3; width 4: 6, 8 (with (2, 2) → 8 highlighted), all "< 15" in grey.
  [1] widths 5 and 6 rows glow. [2] width 5: (1, 4) → 10, (2, 3) → 15 ✓ and (3, 2) ✓. [3] width 6: (1, 5) → 15 ✓,
  (2, 4) → 24, (3, 3) → 27, (5, 1) ✓. [4] the same four gap chips as sol1-solve slide in.
  Table values (verified): w2 {1}, w3 {3}, w4 {6, 8}, w5 {10, 15}, w6 {15, 24, 27}, w7 min 21.
- **traps** (chapter "Common traps"): one red trap card per choice, each with its sum:
  [0] A 4: the four gap chips counted "1 + 1 + 1 + 1 = 4" vs one chip sliding many spots.
  [1–2] B 9: (2,3)&(3,2) merged → "5", (1,5)&(5,1) merged → "4", "5 + 4 = 9"; on [2] show the P1,P3,P6 and P1,P4,P6 triangles
  as mirror images (both outlined, different shapes).
  [3] C 10: "5 + 5 = 10", the (1, 5) chips greyed with "missed!".
  [4] E 22: "(11 − 5) + (11 − 5) + (11 − 6) + (11 − 6) = 6 + 6 + 5 + 5 = 22" vs correct "10 − width".
- **variant** (chapter "Your turn: a variant"): F10, card "Same 10 points. Area exactly 6?". No answer.
- **try2**: pause card 5 s.
- **variant-answer**: [0] `pq(p+q) = 12` → chips (1, 3), (3, 1) (1·3·4 = 12). [1] width bracket "4", row "10 − 4 = 6 spots",
  slide P1, P2, P5 to P6, P7, P10 ×6. [2] row `6 + 6 = 12` + answer chip "12".
- **recap** (chapter "Recap"): [0] key-idea card: `\text{Area} = \tfrac12\,(b-a)(c-b)(c-a)` with the triangle on the curve.
  [1] three icons: "find gap pairs", "keep both orders", "slide along". [2] `SignOff` "You have got this!".

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Think It's **10?**" (96 px, "10?" in red). Figure: F10 curve big with all 10 dots, one lopsided
triangle P2, P3, P8 (gaps 1, 5; area 15) filled purple with "A = 15" inside it in KaTeX. No 18, no choices, no captions.
