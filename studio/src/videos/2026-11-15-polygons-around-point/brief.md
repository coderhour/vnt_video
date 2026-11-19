# Builder brief: 2026-11-15-polygons-around-point

Question `amc_practice_amc8_geometry_template:c1-131` (AMC 8-style, difficulty 5). Answer **C, 4**.
Contract: `narration.json` + `verify.py` (run `python3 verify.py`). Don't change any maths or meaning; reword only for TTS and list every reworded line.
`caption_digits: true` plus a `captions` map for the fraction lines: keep the map in sync if you reword one of those lines.

Prompt on screen (KaTeX): "An equilateral triangle, a regular polygon with $b$ sides and a regular polygon with $c$ sides fit together
around a point, with no gaps and no overlaps, and $b < c$. How many pairs $(b, c)$ are possible?"
Choices: (A) 2 (B) 3 (C) 4 (D) 5 (E) 6.

## The figure (no bank SVG, so build it)

One helper draws every "polygons around a point" picture in the video. Maths coordinates, y up (convert to screen at the end), angles in degrees.

```ts
// regular n-gon with one corner at P, first edge leaving P at heading `start`, interior on the left (CCW)
function polyAt(P: [number, number], n: number, start: number, s: number): [number, number][] {
  const pts: [number, number][] = [P]; let [x, y] = P; let h = start;
  for (let k = 0; k < n - 1; k++) { x += s * cos(h); y += s * sin(h); pts.push([x, y]); h += 360 / n; }
  return pts; // its corner at P spans headings [start, start + (180 - 360/n)]
}
const corner = (n: number) => 180 - 360 / n;
// layout(first, b, c): c-gon centred straight down, then first (triangle/square), then b-gon, going CCW
c0 = 270 - corner(c) / 2;  t0 = c0 + corner(c);  b0 = t0 + corner(first);
```
All three polygons share their edges from P, so they all use the SAME side length s. Fill each lightly, with a darker outline:
triangle (or square) = secondary `#7b61ff`, b-gon = primary `#0cc281`, c-gon = a third tint (e.g. amber `#f5a524`). Label each
with its side count (big, ≥ 48 px) inside its region near P: "3", "7", "42". Mark P with a dot.

Main figure (hook, question, asked): (3, 7, 42), P = screen (960, 560) on a full-width stage (or (620, 560) when the question text
is on the right), s = 210. Start headings: 42-gon 184.29, triangle 355.71, 7-gon 415.71 (= 55.71). Math-coord bounding boxes at s = 200,
P = origin: triangle x 0..199, y −14..165; heptagon x −335..112, y −14..429; the 42-gon is a huge, almost flat shape (radius ≈ 1340)
whose edges near P form a shallow "shelf" below P: draw it and clip it at y ≈ 860 / the stage edge. That near-flatness is the point
(its corner is 171 3/7°, almost straight). Do NOT print 128.57° / 171.43° anywhere: no line speaks a decimal.
Angle labels when shown: triangle "60°" only. The other corners are never labelled in degrees for (7, 42).

Mini figures (2×2 grid in `test` and `pairs`, ~420×300 each, s ≈ 90): (3,7,42), (3,8,24), (3,9,18), (3,10,15). Big c-gons clip to their tile.
Trap figure: (3, 12, 12) (two dodecagons + triangle, a real tiling corner). Variant: (4, 5, 20), (4, 6, 12) and the rejected (4, 8, 8).
Check every figure renders with no gap/overlap at P (sum of the three corners = 360; verify.py checks the numbers).

## Scenes

### intro (chapter "The question"), ≤ 8 s
Figure on screen from frame 0, the three regions growing in from P (triangle, then 7-gon, then 42-gon) as line 0 names 3, 7, 42.
- L0: labels 3 / 7 / 42 pop in as each is said. A small "360°" ring around P closes at the end of the line (fits!).
- L1: a big "How many pairs?" + "(7, 42)" chip. Don't hint at the count.

### question
Figure shrinks to the left; prompt text + choice row on the right (KaTeX, ≥ 48 px). Full prompt visible by ~8 s.
- L0: prompt sentence 1 appears. L1: highlight $b$ sides / $c$ sides and $b < c$. L2: choices row A–E.

### asked
- L0 "Hi, I'm Vantee." (shared name clip; nothing special on screen).
- L1: a regular hexagon icon with equal-side tick marks and equal-corner arcs.
- L2: on the main figure, the three corner arcs at P coloured per polygon, sum chip "corners = 360°". Goal chip: "find every pair $(b, c)$, $b < c$".

### try1 (pause, hold 5)
`PauseCard` with `<Countdown seconds={5}>`, question + choices still visible.

### turns (chapter "Solution 1: share the turns")
A regular hexagon (centre stage left), a small arrow "walker" travelling along its edges.
- L0: hexagon + walker appear; walker sets off along the first edge.
- L1: walker walks edge by edge; at each corner draw the TURN arc (outside the hexagon, extended edge dashed). Step corner to corner, never smooth-cut corners. Counter "6 turns = 360°", then "each turn = 60°".
- L2: at one corner: dashed extension makes a straight line; corner arc (inside, green) + turn arc (outside, purple) with "120° + 60° = 180°". Row: $180^\circ - 60^\circ = 120^\circ$.
- L3: general row on right panel: $\text{turn} = \dfrac{360^\circ}{n}$, $\text{corner} = 180^\circ - \text{turn}$.
- L4: equilateral triangle: turn 120°, corner 60°.

### share
Back to the main figure (left) + equation rows (right panel, one idea per row, each ending before x ≈ 1880):
- L0: $\text{corner}_3 + \text{corner}_b + \text{corner}_c = 360^\circ$, then each corner → $180^\circ - \text{turn}$, then row $3 \times 180^\circ = 540^\circ$
- L1: $\text{turns} = 540^\circ - 360^\circ = 180^\circ$
- L2: $120^\circ + \text{turn}_b + \text{turn}_c = 180^\circ$ → $\text{turn}_b + \text{turn}_c = 60^\circ$
- L3: a full-turn pie: 60° slice shaded = $\dfrac{1}{6}$ of a full turn; a $b$-gon turns $\dfrac{1}{b}$ of a full turn.
- L4: boxed key fact $\dfrac{1}{b} + \dfrac{1}{c} = \dfrac{1}{6}$ (keep it pinned at top through `range` and `test`).

### range
A bar of length 1/6 (the "share") split into a 1/b part and a 1/c part.
- L0: row $\dfrac{1}{b} < \dfrac{1}{6} \Rightarrow b > 6$ (the 1/c part can't be zero).
- L1: the 1/b part is the bigger one: it covers more than the bar's midpoint.
- L2: midpoint labelled $\dfrac{1}{12}$; row $\dfrac{1}{b} > \dfrac{1}{12} \Rightarrow b < 12$; chip "test $b = 7, 8, 9, 10, 11$".

### test
A table with columns $b$ | $\dfrac{1}{6} - \dfrac{1}{b}$ | $c$, filled row by row; the 2×2 mini figures can replace/accompany the table if space allows.
- L0: row b = 7: $\dfrac{1}{6} - \dfrac{1}{7} = \dfrac{7 - 6}{42}$
- L1: $= \dfrac{1}{42}$, $c = 42$ ✓ (green) + mini figure (3,7,42).
- L2: b = 8: $\dfrac{1}{6} - \dfrac{1}{8} = \dfrac{1}{24}$, c = 24 ✓.
- L3: b = 9 → $\dfrac{1}{18}$, c = 18 ✓; b = 10 → $\dfrac{1}{15}$, c = 15 ✓.
- L4: b = 11 → $\dfrac{5}{66}$ ✗ in red ("not 1 over a whole number").
- L5: answer reveal: count "4 pairs" with the four green rows glowing, Answer badge "C) 4" (chime at the END of the line). The one strong motion beat.

### factor (chapter "Solution 2: the factor trick")
Equation rows (right), rectangle (left), terms morphing:
- L0: $\dfrac{1}{b} + \dfrac{1}{c} = \dfrac{1}{6}$
- L1: "× 6bc" label, then $6c + 6b = bc$
- L2: $bc - 6b - 6c = 0$ (6b and 6c travel across)
- L3: "+36 both sides": $bc - 6b - 6c + 36 = 36$
- L4: rectangle b wide × c tall (draw, e.g., 520×420 px, NOT square-looking, and don't label lengths with numbers). Cut a vertical strip 6 wide (area 6c, red tint) and a horizontal strip 6 tall (area 6b, red tint).
- L5: their 6×6 overlap square flashes (cut twice); a "+36" square drops back in.
- L6: the remaining (b − 6) × (c − 6) rectangle highlights green, sides labelled $b-6$, $c-6$; row $(b-6)(c-6) = 36$ boxed.

### pairs
- L0: chip "b > 6, c > 6 → both factors positive".
- L1: factor pairs listed one by one: 1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6.
- L2: 6 × 6 → (12, 12) struck through in red, "b < c".
- L3: each remaining pair "+6" → (7, 42), (8, 24), (9, 18), (10, 15) (the 2×2 mini figures can reappear).
- L4: "4 pairs" + a small "pick this when the list is long" note.

### traps (chapter "Common traps")
Trap cards, red `#ef4343` choice letter + story; the card shows the working:
- L0–L2: (D) 5: figure (3, 12, 12), row $60^\circ + 150^\circ + 150^\circ = 360^\circ$; then "b = c ✗ (needs b < c)".
- L3: (B) 3: list of the 4 pairs with (7, 42) crossed out; note "corner not a whole number of degrees, but it still fits".
- L4: (E) 6: b = 7, 8, 9, 10, 11, 12 counted (6 values), with 11 and 12 then crossed.
- L5: (A) 2: list stopped after two pairs; the other two fade in; "test the whole range".

### variant (chapter "Your turn: a square")
- L0: the triangle in the main figure morphs/swaps to a square (no b, c values shown: draw generic grey "b" and "c" regions, NOT 5/20 or 6/12).
- L1: question text: "A square, a regular $b$-gon and a regular $c$-gon fit around a point, $b < c$. How many pairs $(b, c)$?"

### try2 (pause, hold 5) — `<Countdown seconds={5}>`, variant question visible.

### variant-answer
- L0: row $90^\circ + \text{turn}_b + \text{turn}_c = 180^\circ$ → 90° left = $\dfrac{1}{4}$ of a full turn (pie), then $\dfrac{1}{b} + \dfrac{1}{c} = \dfrac{1}{4}$
- L1: $(b-4)(c-4) = 16$
- L2: 1 × 16, 2 × 8, 4 × 4
- L3: 4 × 4 → (8, 8): figure (4, 8, 8) (the octagon-and-square tiling corner), then struck through "b = c".
- L4: (5, 20) and (6, 12) with their figures; Answer badge "2 pairs" (chime at end of line).

### recap (chapter "Recap")
- L0: main figure, "corners = 360°".
- L1: row "turn = $\dfrac{1}{n}$ of a full turn".
- L2: $\dfrac{1}{b} + \dfrac{1}{c} = \dfrac{1}{6}$ → list the pairs.
- L3: `<SignOff start={at(scene, 3, 0.1)} text="Try the square without peeking!" />`

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Do these really fit?"** (or "3, 7 and 42 sides?"). Figure: the main (3, 7, 42) picture, big, with
labels 3 / 7 / 42 and the P dot. No answer (never "4"), no choices, no captions.

## meta.json text
- title (65 chars): `AMC 8 Practice: Regular Polygons Around a Point — A 42-Sided Fit?`
- description:
```
AMC 8 practice problem on regular polygons around a point, solved with turn angles and a whole-number equation, two ways. (Level 5 of 5)
A triangle, a 7-sided shape and a 42-sided shape fit perfectly around one point. How many pairs of regular polygons can join a triangle like that?
Walk around a polygon to find its turns, turn the angles into fractions, then solve with a short list or a rectangle factor trick. See why each wrong answer is tempting, then try a square version yourself.

<chapter lines from tts.py>

Sound effects: Freesound (CC0).
```
- pinned_comment:
```
An equilateral triangle, a regular b-sided polygon and a regular c-sided polygon fit around a point with no gaps or overlaps, and b < c. How many pairs (b, c) are possible?
(A) 2  (B) 3  (C) 4  (D) 5  (E) 6

Comment your answer before you watch the solution!
```
- `"created": "2026-11-15"`, `"question_id": "amc_practice_amc8_geometry_template:c1-131"`, `"posts": []`, no `status`.

## TTS watch-list
- "b" / "c" can blur into "bee"/"see"/"be": lines keep them next to "sides" or a noun; if `--check` flags one, reword (e.g. "the number b").
- "one over forty-two", "five over sixty-six", "one sixth minus one seventh": check exact words.
- "six times b times c", "b times c, minus six b, minus six c".
