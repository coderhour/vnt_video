# Builder brief: 2026-11-18-circles-in-semicircle

Question `amc_practice_amc8_mixed_template:c1-821`. Answer **A = 8π**. Small radius r = 2. Variant (diameter 24) answer **18π** (r = 3).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Captions: `caption_digits` is on and `captions` overrides the long lines (digits, π); keep them in sync if a line is reworded.
Line numbers are 0-indexed within each scene (L0 = first line). 51 lines. Hook pattern: **surprise** (middle circle = exactly half the semicircle: 16π vs 32π).

Choices (letters fixed): A 8π · B 12π · C 14π · D 16π · E 40π.

## Global rules
- Never show 8π as the result, "r = 2", or a 2 / 6 length label before it is said (the choices row in `question` L3 / `try1` excepted).
  r = 2 first at `guess` L4; 8π (answer) first at `areas` L1. The 16π / 32π hook numbers first at `middle` L3 / L4.
- Never show r = 3, 72π, 36π, 9π or 18π before `variant-answer`. No readout sweeping through choice values.
- Names on screen: **O** (center of the diameter), **M** (middle circle's center), **P** (right small circle's center). "triangle one" (from O, purple `#7b61ff`)
  and "triangle two" (from M, green `#0cc281`); keep those two colors for the two triangles everywhere, including the variant.
- Stage above y ≈ 860; maths ≥ 48 px; KaTeX rows end before x ≈ 1880; `\dfrac` for any fraction.
- Shaded region `#d9d9d9` as the bank, outlines `#333`; trap cards red `#ef4343` ✗; confirmed ✓ `#21c45d`.
- Equation rows: any strike-through (`\cancel`) strikes the term AND keeps the row true (in `algebra` L1, strike `+r^2` and `-r^2` together).
- **Off-scale:** none. The figure is fully fixed by its tangencies, so an off-scale drawing would show circles that don't touch. Keep the bank's
  true-scale figure, but before the pause show NO grid, ticks, ruler or radius label on the small circles (only "16" on the diameter).

## The figure (base for every scene)
Bank SVG (viewBox 0 0 366 231): 18 px per unit, O = (183, 183), arc radius 144 (= 8), middle circle center (183, 111) r 72 (= 4),
small circles at (183 ± 101.8, 147) r 36 (= 2), label "16" under the diameter. The shaded path uses `fill-rule="evenodd"`; reuse it.
Math coordinates (y up), units:
- O = (0, 0); diameter from (−8, 0) to (8, 0); arc top (0, 8).
- M = (0, 4), middle radius 4; it touches the diameter at O and the arc at (0, 8).
- P = (4√2, 2) ≈ (5.657, 2); mirror P' ≈ (−5.657, 2). Small radius 2.
- F = (5.657, 0): foot below P (where the small circle touches the diameter). G = (0, 2): point on segment O–M level with P.
- T ≈ (7.542, 2.667): small circle touches the arc (on ray O→P, 8 from O). K ≈ (3.771, 2.667): small touches middle (on segment M–P, 4 from M).
- Triangle one = O–F–P (right angle at F; across O–F, up F–P = r, slanted O–P = 8 − r).
- Triangle two = M–G–P (M down to G, then across to P; right angle at G; down M–G = 4 − r, across G–P, slanted M–P = 4 + r).
  Both across legs are horizontal (O–F at height 0, G–P at height r), same length.
  At r = 2 both are the same 6-slanted, 2-up triangle (true, not a drawing accident) — fine to show at `guess` L4.
Suggested stage: u = 55 px, O at screen (560, 800) → screen = (560 + 55x, 800 − 55y); arc spans x 120…1000, top y 360.
Right panel x ≈ 1060–1880 for rows. Never redraw the figure with r = 1 (invalid); the r = 1 guess is numbers only.

## Scenes

### intro (1 line, figure from frame 0) — chapter "The question"
- L0: full figure, shaded. The middle circle pulses (outline glow); the semicircle outline glows too. Header: "Middle circle = half the semicircle?!"
  Screen numbers: "16" on the diameter only. No areas yet.

### question (5 lines)
The WHOLE question card (all three sentences + the choices row) is on screen from L0 (≈ 5 s); highlight each sentence as it is read.
- L0: card text "A semicircle has diameter 16. Inside it are three circles." Label 16 on the diameter.
- L1: "The middle circle touches the diameter at its center and touches the arc." Flash dots at O and (0, 8).
- L2: "Two equal small circles each touch the diameter, the arc and the middle circle." Flash the touch points of the right small circle: F, T, K (and mirrors).
- L3: "What is the area of the shaded region?" + choices row A 8π · B 12π · C 14π · D 16π · E 40π. Full question up by ≈ 8 s.
- L4: name line, nothing new.

### asked (1 line)
- L0: row "shaded = semicircle − 3 circles" (words, no numbers); the three white circles get small tags; a chip "small radius = ?" (the ? green).

### try1 (pause, hold 5) — `<Countdown seconds={5}>`, figure + question + choices visible.

### middle (5 lines) — chapter "The middle circle"
- L0: radius from O to the arc end labelled "8"; small row `16 \div 2 = 8`.
- L1: dot O labelled "O"; dashed vertical line from O upward; note "center right above O". Screen: no new numbers.
- L2: middle circle's vertical diameter O → (0, 8) highlighted, bracket "8"; then radius label "4" (`8 \div 2 = 4`).
- L3: dot M labelled "M", bracket O–M "4". Row: `\pi \cdot 4^2 = 16\pi`.
- L4: rows `\pi \cdot 8^2 = 64\pi`, `\dfrac12 \times 64\pi = 32\pi`; then chip `16\pi \times 2 = 32\pi` ✓ "exactly double" (hook payoff; light motion beat).
  Screen: 8, 64π, 32π, 16π, 2.

### centers (6 lines) — chapter "Solution 1: two right triangles"
Work on the RIGHT small circle only; dim the left one a little.
- L0: dot P labelled "P"; small circle radius P–F labelled "r" (green), with a bracket from the diameter up to P "r".
- L1: ray from O through P to T (dashed beyond P); P–T labelled "r", O–P labelled "8 − r". Note "inside touch: big − small".
- L2: segment M–P through K; M–K "4", K–P "r", total label "4 + r". Note "outside touch: radius + radius".
- L3: triangle one O–F–P filled faint purple, right-angle mark at F; labels across "?" (O–F), up "r", slanted "8 − r".
- L4: triangle two M–G–P filled faint green (draw M → G down, then G → P across), right-angle mark at G; M–G labelled "4 − r" (show "M is 4 high, P is r high" as a tiny side note: 4, r).
- L5: slanted M–P "4 + r"; the two across segments (O–F and G–P) flash together with an "=" tag "same across".

### guess (6 lines)
Right panel: a 2-column table "triangle one | triangle two", rows per guess. Formula header first.
- L0: header `\text{across}^2 = \text{slanted}^2 - \text{short side}^2`; chip "guess and check".
- L1: row "r = 1": one `8 - 1 = 7`, `7^2 - 1^2 = 48`.
- L2: two `4 + 1 = 5`, `4 - 1 = 3`, `5^2 - 3^2 = 16`; then a red ✗ between 48 and 16 (no new number).
- L3: row "r = 2": one `8 - 2 = 6`, `6^2 - 2^2 = 32`.
- L4: two `4 + 2 = 6`, `4 - 2 = 2`, `6^2 - 2^2 = 32` ✓ green; box `r = 2`. On the figure the r labels may now read 2, O–P "6", M–P "6", M–G "2".
- L5: arrows on the two triangles: triangle one across "shrinks ↓", triangle two across "grows ↑" as r grows; note "only one r works".
  (No numbers besides those already shown.)

### areas (2 lines) — no chapter (tail of "Solution 1: two right triangles")
- L0: both small circles glow: `\pi \cdot 2^2 = 4\pi`, `\times 2 = 8\pi`.
- L1: `32\pi - 16\pi - 8\pi = 8\pi`; the shaded region pulses; answer badge "8π · Choice A", chime at line END (strong motion beat).

### algebra (6 lines) — chapter "Solution 2: set them equal"
Rows on the right panel; the two triangles small on the left (purple / green).
- L0: purple row `(8 - r)^2 = 64 - 16r + r^2`.
- L1: purple row `(8 - r)^2 - r^2 = 64 - 16r` (tag "minus up squared") (show `64 - 16r + r^2 - r^2` with `+r^2` and `-r^2` both struck, then the result).
- L2: green row `(4 + r)^2 = 16 + 8r + r^2`.
- L3: green row `(4 - r)^2 = 16 - 8r + r^2`; then `(4 + r)^2 - (4 - r)^2 = 16r`.
- L4: `64 - 16r = 16r` → `64 = 32r` → boxed `r = 2`.
- L5: chip "radius not a whole number? → algebra". Nothing new numeric.

### traps (5 lines) — chapter "Common traps"
One red trap card per choice, figure on the left with the relevant circles highlighted.
- L0: card B `12\pi`: `32\pi - 16\pi - 4\pi = 12\pi`; the left small circle flashes red "missing".
- L1: card C `14\pi`: header "2 used as the small DIAMETER"; small circle drawn with a diameter bracket "2" (red) — note: a label, not a redrawn circle.
- L2: "radius 1", `\pi \cdot 1^2 = \pi` each, `32\pi - 16\pi - 2\pi = 14\pi` ✗. (Screen numbers: 1, π, 32π, 16π, 2π, 14π. "1" is the radius you'd get from a diameter of 2.)
- L3: card D `16\pi`: `32\pi - 16\pi = 16\pi`; both small circles flash red.
- L4: card E `40\pi`: `64\pi - 16\pi - 8\pi = 40\pi`; a ghost lower half of the circle appears dashed red ("whole circle, not half").

### variant (1 line) — chapter "Your turn: diameter twenty-four"
- L0: same figure (same shape), diameter label "24". Card "Diameter 24. Shaded area = ?". No radius labels, no r value.

### try2 (pause, hold 5) — `<Countdown seconds={5}>`, variant figure + card visible.

### variant-answer (8 lines) — chapter "Diameter twenty-four: the answer"
- L0: `24 \div 2 = 12`, `12 \div 2 = 6`; labels 12 (semicircle radius) and 6 (middle radius).
- L1: triangle one: slanted `12 - r`, up `r`; triangle two: slanted `6 + r`, down `6 - r`.
- L2: chip "grew by half: 2 → 3"; "r = 3": small labels 12 − 3 = 9, 6 + 3 = 9 (slanted), 3 and 6 − 3 = 3 (short sides); row `9^2 - 3^2 = 72` under each triangle ✓. Box `r = 3`.
- L3: `\dfrac12 \times \pi \cdot 12^2 = 72\pi`.
- L4: `\pi \cdot 6^2 = 36\pi`.
- L5: `\pi \cdot 3^2 = 9\pi`, `\times 2 = 18\pi`.
- L6: `72\pi - 36\pi - 18\pi = 18\pi`; answer badge "18π", chime at line END.
- L7: chips "18π = two small circles (9π + 9π)" and "8π = two small circles (4π + 4π)" side by side.

### recap (3 lines) — chapter "Recap"
- L0: figure with both triangles drawn (purple, green); header "Circles touch → join the centers → right triangles".
- L1: two mini diagrams: outside touch "centers apart = radius + radius"; inside touch "centers apart = big − small".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Invent your own version!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Half the semicircle?!"** The bank figure big on the right, shaded, the middle circle outlined
in primary green; label "16" only. No r, no areas, no 8π, no choices.

## meta.json text
- title (55 chars): `One Circle Fills Half This Semicircle?! | AMC 8 Geometry`
- description:
  ```
  Three circles touch inside a semicircle with diameter 16. How much shaded space is left?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on circles inside a semicircle, solved with right triangles, guess and check, and the Pythagorean theorem (Level 5 of 5).
  Find the hidden radius of the small circles two ways: guess and check, or set the two triangles equal.
  Plus the traps behind every wrong choice and a your-turn variant.

  <chapter lines from tts.py>
  ```
- pinned_comment: `A semicircle with diameter 16 holds three touching circles. What is the area of the shaded region? Comment your answer before you watch the solution!`
