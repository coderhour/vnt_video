# Builder brief: 2026-11-19-trapezoid-equal-halves

Question `amc_practice_amc8_geometry_template:c1-361`. Answer **C = 13**. Variant: bases 5 and 11, top part = one
quarter of the area, answer **7**. `narration.json` + `verify.py` are the contract (49 lines). Don't change maths or
meaning; list any reworded line. Line numbers are 0-indexed within each scene (L0 = first line). `caption_digits: true`.

Hook pattern: **surprise** (not trap-first: the bank's main trap, 12, is the choice right next to 13). Intro L0 "Stretch
it tall or squash it flat: the equal-area cut keeps the same length." It is true (x² = (7² + 17²)/2, no height), it
narrows no choice, and it is paid off in `sol2` L7 ("No height anywhere!").

Prompt on screen: "In trapezoid ABCD, AB = 17 is parallel to DC = 7. A segment of length x, parallel to AB, cuts the
trapezoid into two parts of equal area. What is x?" Choices: A 10, B 12, C 13, D 14, E 15 (KaTeX/Nunito ≥ 48 px).

## Global rules
- **Before `sol1-solve` L2: no 13, no 169, no C highlight.** 289 / 49 / 240 / 120 first appear in `sol1-tiles` as said.
  Never show the tile grid, point E, or any tile count before `try1` ends.
- **Variant: never show 7 (as the cut), 49 (as tiles above the cut) or the true-scale variant before `variant-answer`.**
  121 / 25 / 96 / 24 appear only in `variant-answer` L0–L1 as said; 49 at L2; 7 only at L4 after `<short pause>`.
- **Off-scale before the pause (required).** The bank SVG is exactly to scale: top 107 px = 7, bottom 260 px = 17, and
  the dashed segment is 198.8 px = **13.0** exactly. Do NOT use its coordinates before `try1` ends. Draw instead (px,
  y down, scale up as you like, keep proportions): **A(0,153) B(260,153) C(200,0) D(60,0)** (top drawn 140 px), dashed
  cut at **y = 44.6 from x = 42.5 to 217.5** (175 px, above the drawn middle). Labels: "7" above DC, "17" below AB,
  "x" just above the dashed line. `verify.py` checks every ruler: by the 7 label 8.75, by 17 11.44, by 7+17 10.50,
  by the difference 9.92 / 14.58: nearest choice is never 13.
- **After the pause** (`sol1-extend` L0 "redrawn to scale") morph to the true-scale figure below and keep it for
  Solution 1, Solution 2 and the traps.
- **Variant before `try2` ends** is off-scale too: A(0,153) B(260,153) C(205,0) D(55,0) (labels "5" top, "11" bottom),
  dashed cut at y = 125.2 from x = 10.0 to 250.0, label "?" (rulers read 8.0 – 13.1, never 7). Morph to true scale at
  `variant-answer` L0.
- Corners: **A bottom-left, B bottom-right, C top-right, D top-left** (AB = 17 at the bottom, DC = 7 on top).
  Cut endpoints P (on AD) and Q (on BC) are on screen only; the narration never says P or Q. Apex E above DC.
- Colors: top piece / small-triangle tiles primary `#0cc281`; the 120 added tiles (between DC and the cut) secondary
  `#7b61ff`; bottom piece neutral or a warm accent; traps `#ef4343`; correct `#21c45d`. Labels ≥ 48 px, own slots.

## True-scale coordinates (units, apex E at origin, **y down**; e.g. 30 px/unit → big triangle 510 × 510 px)
Isosceles, same as the bank (row height = 1 width unit): E(0,0); D(−3.5,7), C(3.5,7); cut P(−6.5,13), Q(6.5,13);
A(−8.5,17), B(8.5,17). Trapezoid height 10. The midline (length 12) is at y = 12, endpoints (±6, 12). In this frame a
parallel cut of length c sits at y = c (cuts for traps: 10 → y 10, 12 → y 12, 14 → y 14, 15 → y 15).
**Tile grid** (17 rows; row k, from y = k−1 to y = k, holds 2k − 1 tiles; half point up, half down, all the same size):
horizontal lines y = 1..17 (from (−y/2, y) to (y/2, y)); for i = 0..17 the lines (−8.5+i, 17) → (i/2, i) and
(−8.5+i, 17) → (−(17−i)/2, 17−i). Triangle EDC = top 7 rows = 49 tiles; rows 8–13 = 120 (purple); rows 14–17 = 120.
The cut lies exactly on grid line y = 13. Shoelace check in `verify.py`: each piece has area 60 square units.
Variant true scale: E(0,0); top side (±2.5, 5); cut (±3.5, 7); bottom (±5.5, 11); 11 rows; top 5 rows = 25 tiles,
rows 6–7 = 24 tiles, rows 8–11 = 72.

## Scenes (what must be on screen; shown == said)

**intro** L0 — off-scale figure from frame 0 with 7, 17, dashed cut "x". Stretch the trapezoid vertically to tall,
then squash to flat, then back (scale y only, keep the cut at the same fraction of the height, so its drawn length
stays 175 px). A small bracket over the cut reads "same length". No other numbers. Headline text optional (hook words).

**question** L0–L2 — full prompt card next to the figure by ~8 s. L0: "17" on AB and "7" on DC pulse, letters A B C D
visible. L1: dashed cut pulses; both pieces tint lightly (two different colors). L2: choice row 10 / 12 / 13 / 14 / 15,
each lights as said.

**asked** L0 name line only. L1: "Top area = Bottom area" and "x = ?" chips; a "NOT to scale" tag on the figure on
"Careful".

**try1** pause card, `<Countdown seconds={5}>`, off-scale figure + question still visible.

**sol1-extend**
- L0: morph to true scale (coordinates above), keep labels 7 / 17 / x.
- L1: extend AD and BC upward as dashed lines meeting at E; label "E".
- L2: outline three nested triangles from E as each base is said: EDC (base "7", green), E-P-Q (base "x"), EAB
  (base "17"); small parallel arrows on DC, the cut and AB on "parallel".

**sol1-tiles**
- L0: tile grid fades into EAB; one tile at E glows with "base 1".
- L1: side panel: a base-2 triangle split into 4 tiles (count 1–4 popping), then a base-3 triangle with 9 tiles.
  Show the numbers "4" and "9".
- L2: rows `2 × 2 = 4`, `3 × 3 = 9` (already there), then `17 × 17 = 289`; whole grid in EAB glows.
- L3: top 7 rows (triangle EDC) fill green; `7 × 7 = 49`.
- L4: trapezoid rows 8–17 highlight; `289 − 49 = 240`.
- L5: `240 ÷ 2 = 120`; two "120" tags, one for each piece (the cut line can blink but its value stays "x").

**sol1-solve**
- L0: rows 8–13 fill purple on top of the green 49; `49 + 120 = 169`.
- L1: `x × x = 169`, `x = ?`.
- L2: on the beat after `<short pause>`: `13 × 13 = 169`, `x = 13`, cut label becomes 13, choice C glows green,
  chime at the line end.
- L3: rows 14–17 glow; `289 − 169 = 120`, "120 = 120 ✓".

**sol2** (true-scale trapezoid only, no tiles, no E; equation panel on the right)
- L0: width labels at top "7", at the cut "x", bottom "17"; growth tags "x − 7" (top piece) and "17 − x" (bottom).
- L1: height brackets on the left: `h_top = g(x − 7)`, `h_bottom = g(17 − x)`.
- L2: formula card `Area = (a + b)/2 × h`.
- L3: row `(7 + x)/2 · g(x − 7) = (x + 17)/2 · g(17 − x)`; strike g and the "/2" on BOTH sides (same row, no new row).
- L4: row `x² − 7x + 7x − 49 = 289 − 17x + 17x − x²`, strike ±7x and ±17x pairs, then `x² − 49 = 289 − x²`.
- L5: `+x²` and `+49` on both sides; `2x² = 338` (small note `289 + 49 = 338`).
- L6: `x² = 169`, `x = 13`.
- L7: card `x² = (49 + 289)/2 = 169`, i.e. `(7² + 17²)/2`; the height brackets fade/cross out on "No height anywhere".
- L8: pill "One equation, any trapezoid".

**traps** (true-scale figure with the tile grid; trap cuts in red)
- L0: red cut at y = 12 (midline), label "12"; row `(7 + 17)/2 = 12`; choice B in red.
- L1: `12 × 12 = 144`, `144 − 49 = 95`; top piece tag "95".
- L2: `289 − 144 = 145`; bottom tag "145"; "95 ≠ 145".
- L3: arrow pushing the cut down; "fair cut: lower, longer than 12".
- L4: row `17 − 7 = 10`, choice A in red; red cut at y = 10 (higher than the 12 line).
- L5: choices D, E in red; cut slides down past 13 to y = 14 (step, don't sweep through 13's label: show no number while moving).
- L6: cut at y = 14, label "14"; `14 × 14 = 196`, `196 − 49 = 147` on top.
- L7: `289 − 196 = 93` on the bottom tag.
- L8: cut at y = 15, label "15"; `15 × 15 = 225`, `225 − 49 = 176` top, `289 − 225 = 64` bottom.

**variant** L0: off-scale variant figure, labels "5" and "11". L1: dashed cut, top piece tinted, tag "¼ of the area";
cut label "?".

**try2** pause card, `<Countdown seconds={5}>`, variant figure + text still visible.

**variant-answer**
- L0: morph to true scale, extend to apex, 11-row tile grid; `11 × 11 = 121`, `5 × 5 = 25`.
- L1: `121 − 25 = 96`, `96 ÷ 4 = 24`.
- L2: rows 6–7 fill purple; `25 + 24 = 49`.
- L3: `x × x = 49`, `x = ?`.
- L4: after `<short pause>`: `7 × 7 = 49`, cut label "7", chime at line end.

**recap** L0: card "Stretch the sides into one triangle. Count area in tiles." with the 17-row figure.
L1: `3 × base → 9 × area` with the base-3 tile triangle. L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next slice!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook "Equal Halves. How Long?" (96 px); the OFF-SCALE trapezoid big, the two pieces tinted in
two colors with "=" between them, labels 7 and 17, cut labelled "x = ?". No 13, no tiles, no choices.

## meta.json (created 2026-11-19)
- title: `Equal Areas, One Cut: How Long Is It? | AMC 8 Geometry`
- description:
  ```
  A trapezoid with parallel sides 7 and 17 is cut into two equal areas by a parallel segment. How long is the cut?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on trapezoid area, solved with similar triangles and area tiles, plus an equation method. (Level 5 of 5)
  ```
  (then the chapter lines from `tts.py`)
- pinned_comment: `A trapezoid has parallel sides 7 and 17. A cut parallel to them splits it into two equal areas. How long is the cut: 10, 12, 13, 14 or 15? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_geometry_template:c1-361`
