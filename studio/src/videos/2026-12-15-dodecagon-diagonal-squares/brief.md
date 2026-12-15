# Build brief: 2026-12-15-dodecagon-diagonal-squares

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c2-043` (difficulty 5). Answer **1080 + 108√3**
(choice C, index 2; ≈ 1267, never shown or said). Variant (regular hexagon, radius 2) answer **120**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on, and `captions` overrides already turn "root 3" into √3 and "3 over 2" into 3/2 for
15 lines (if you reword one of those lines, move its override key too). Line numbers are 1-based per scene (`at()` is 0-indexed).
Coordinates: px on the 1920×1080 frame, y down. Stage above y ≈ 860. **APP-FIRST: meta has `"mp4": "pending"`; do NOT render video.mp4.**

Bank prompt (verbatim on the question card): "A regular polygon with \(12\) sides is inscribed in a circle of radius \(3\).
What is the sum of the squares of the lengths of all of its diagonals (not including its sides)?"
Choices A–E in this order: `1080-108\sqrt3`, `1080`, `1080+108\sqrt3`, `1296`, `1512-108\sqrt3`.

Hook pattern: **trap-first** (assigned): "The tempting answer is 1296" = choice D (all segments, sides still in). Solution 2 lands
on 1296 as its midpoint, which pays the hook off ("That's the trap number!").

Thumb hook (in red): **"Think It's 1296?"** Title: "Square All 54 Diagonals of a 12-Gon | AMC 10 Geometry" (no shared key word).

## Figure (exact regular 12-gon, nothing to mislead)
Vocabulary: "jump k" = a segment joining corners k steps apart around the polygon (jump 1 = side, jumps 2–6 = diagonals).
The narration never names points; **no letters on the figure** (choice letters A–E are the only letters on screen).
Reference layout (solution scenes): circle center O = (480, 470), radius 210 px (radius 3 → 70 px/unit); vertex Vk at 30k°,
V0 on the right, counter-clockwise (printed by `python3 verify.py`):
V0 (690.0,470.0) V1 (661.9,365.0) V2 (585.0,288.1) V3 (480.0,260.0) V4 (375.0,288.1) V5 (298.1,365.0)
V6 (270.0,470.0) V7 (298.1,575.0) V8 (375.0,651.9) V9 (480.0,680.0) V10 (585.0,651.9) V11 (661.9,575.0)
Draw: circle thin grey; 12-gon black stroke 4 px; corners as small dots; radius label "3" on O→V0 only in question/asked.
Right panel x ≈ 860–1880 for rows/tables. Colours per jump (keep throughout): jump 2 blue `#3b82f6`, jump 3 purple `#7b61ff`,
jump 4 orange `#f59e0b`, jump 5 teal `#0cc281`, jump 6 dark `#333333`; sides (jump 1) grey/red when they're the trap.
Right-angle marks: small square (16 px) at the corner. Never draw all 54 diagonals at once except the faint mesh in intro/question
(thin 1.5 px, light grey ≤ 0.35 opacity), which is fine as "all of them" texture.

## Global rules
- Pre-pause (intro, question, asked, try1): no lengths, no squares, no jump labels, no right-angle marks, no 54.
- Never show 1080 + 108√3 or a ✓ on C before sol1-add L5 (chime at the END of L5). sol1-add L4 shows `108+216+324+216+216 = 1080`
  and `1080 + 108√3` stays hidden until L5.
- 1296 may appear in intro (as the red trap, crossed out on "It's wrong") and in the choice row; in solutions not before sol2 L6.
- Variant: never show 120 before variant-answer L5 (chime at its end); 144 first at L3. variant/try2 cards: the hexagon + question only.
- Shown == said: numbers listed per line are the NEW numbers for that line. Math ≥ 48 px, KaTeX rows ≥ 56 px, `\sqrt3`
  always with the radical bar visible. One equation per row, no chains past what the voice says.
- Trap cards red `#ef4343`, correct green `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: big 12-gon, center (960, 440), radius 300, all 54 diagonals as a faint grey mesh (it looks like "lots of diagonals").
A red chip "1296?" top-right of the figure (x≈1350, y≈200) appears with the line; on "It's wrong" a red strike crosses it.
Numbers: 1296.

### question, 6 lines (full card + choices on screen by ~8 s)
L1 ("Hi, I'm Vantee."): figure slides to the reference layout (O (480,470), r 210), mesh fades to 0.2; prompt card + choice row
appear on the right at once. Choice row: 5 KaTeX chips A–E (two rows if needed: A B C / D E), each ≥ 48 px.
- L2: highlight "regular polygon with 12 sides" and "radius 3"; draw radius O→V0 with label "3". Numbers: 12, 3 ("AMC 10" is a label).
- L3: highlight "sum of the squares of the lengths of all of its diagonals" and "(not including its sides)"; the 12 sides flash grey.
- L4–L6: each choice chip pulses as it's read (A, B on L4; C, D on L5; E on L6). No chip is marked.

### asked, 2 lines
- L1: corners pulse on the circle; one diagonal V0→V3 draws (neutral colour) while one side V0→V1 shows crossed (grey ✗). Numbers: 2.
- L2: small goal row on the right: "add (each diagonal)²" with a grey "sides: out" tag; "12 sides" chip. Numbers: 12.

### try1 (pause, hold 5)
`<Countdown seconds={5}>`; the question card and figure stay visible.

### sol1-sort (chapter "Solution 1: sort by length"), 4 lines
- L1: define "steps": a dot hops around the rim V0→V1→V2 with small step ticks (no numbers yet, no diagonals drawn).
- L2: from V0 draw V0V1 (grey, label "jump 1 = side"), then V0V2, V0V3, V0V4, V0V5, V0V6 in jump colours with small tags 2…6.
  Numbers: 1, 2, 3, 4, 5, 6.
- L3: add the mirror ones V0V10 (2), V0V9 (3), V0V8 (4), V0V7 (5): tags "×2" next to jumps 2–5 in a legend; jump 6 "×1". Numbers: 2, 5, 6.
- L4: table on the right builds its "how many" column: jump 2/3/4/5 → 12, jump 6 → 6; under it `12·4 + 6 = 54`. (The
  "two ends" reason: briefly highlight that V0V6 is also V6's jump 6, i.e. counted from both ends.) Numbers: 12, 6, 54.
Table layout (kept through sol1-add): columns "jump | how many | length²", rows 2,3,4,5,6, x≈900–1700, y≈200–620, row height 80.

### sol1-easy, 5 lines
- L1: V0V6 thick dark through O; label "6"; table row 6 gets `36`. Numbers: 6, 36.
- L2: hexagon V0 V2 V4 V6 V8 V10 draws in blue.
- L3: six spokes O→hexagon corners fade in to show 6 equilateral triangles (radius = side = 3); label one side "3"; table row 2 gets `9`.
  Numbers: 3, 9.
- L4: square V0 V3 V6 V9 draws in purple (a diamond); its diagonal V0V6 (6) highlighted. Numbers: 6.
- L5: row `s^2 + s^2 = 36` → table row 3 gets `18`. Numbers: 36, 18.

### sol1-right, 4 lines
- L1: equilateral triangle V0 V4 V8 in orange.
- L2: the fact card ("angle on a diameter = 90°"): diameter V0V6; a corner steps V1→V2→…→V5 (dot to dot, no smooth slide),
  drawing the two chords to V0 and V6 with a right-angle mark each time. Numbers: none (show the right angle as the square mark only,
  no "90").
- L3: path V0→V4 (orange) then V4→V6 (blue), right-angle mark at V4; row `\text{jump }4^2 + 9 = 36`. Numbers: 4, 2, 36.
- L4: row `36 - 9 = 27`; table row 4 gets `27`. Numbers: 36, 9, 27.

### sol1-five, 6 lines
- L1: V0V5 in teal; label "3" on O→V0. Numbers: 3.
- L2: 30-60-90 triangle O (480,470), V5 (298.1,365.0), foot F (298.1,470.0), right-angle mark at F, 30° at O, slant side O→V5 labelled "3".
  Numbers: 30, 60, 90, 3 (show "30°" at O; the 60/90 as the triangle's name tag "30-60-90").
- L3: labels: F→V5 "3/2" (vertical), O→F "3√3/2" (horizontal). Numbers: 3/2, 3√3/2.
- L4: big right triangle V0 (690,470), F (298.1,470), V5: horizontal leg V0→F labelled `3 + \dfrac{3\sqrt3}{2}` (=3 + its
  piece; brace the two parts "3" (O→V0) and "3√3/2" (F→O)), vertical leg "3/2". Numbers: 3, 3√3/2, 3/2.
- L5: rows `\left(3+\dfrac{3\sqrt3}{2}\right)^2 = 9 + 9\sqrt3 + \dfrac{27}{4}` and `\left(\dfrac32\right)^2 = \dfrac94`. Numbers: 9, 9√3, 27/4, 9/4.
- L6: row `\dfrac{27}{4} + \dfrac{9}{4} = 9`, then `\text{jump }5^2 = 18 + 9\sqrt3`; table row 5 gets `18 + 9\sqrt3`. Numbers: 27/4, 9/4, 9, 18 + 9√3.

### sol1-add, 5 lines
Table now complete (12/12/12/12/6 and 9/18/27/18+9√3/36). Add a "total" column per row as spoken:
- L1: highlight the "how many" column. Numbers: 12, 2, 5, 6.
- L2: rows 2,3,4 get `12·9 = 108`, `12·18 = 216`, `12·27 = 324`. Numbers: 12, 9, 18, 27, 108, 216, 324.
- L3: row 5 `12(18+9\sqrt3) = 216 + 108\sqrt3`; row 6 `6·36 = 216`. Numbers: 12, 216 + 108√3, 6, 216.
- L4: sum row `108 + 216 + 324 + 216 + 216 = 1080`, with the 108√3 carried aside (greyed, NOT yet joined). Numbers: 1080.
- L5: answer box `1080 + 108\sqrt3` green + choice C chip ✓ (+ chime at line end). Numbers: 1080 + 108√3.

### sol2 (chapter "Solution 2: pair up opposite corners"), 11 lines
Figure back to clean 12-gon (reference layout). Working corner P = V0, opposite V6.
- L1: banner "every segment, sides included" (no count: 66 is never said, so never shown).
- L2: V0V6 dark, label "6", chip `6^2 = 36`. Numbers: 36.
- L3: pick V2 and its opposite V8: chord V2V8 (dashed, diameter), segments V0V2 and V0V8, right-angle mark at V0.
- L4: step through the pairs (V1,V7) (V2,V8) (V3,V9) (V4,V10) (V5,V11), one per beat, each with a right-angle mark at V0 and a
  "36" tag; ×5 counter. Row `5 × 36 = 180`. Numbers: 36, 10 (caption only; show "10 other corners" as a small tag), 5, 180.
- L5: row `180 + 36 = 216` ("from every corner"). Numbers: 36, 216.
- L6: row `\dfrac{12 × 216}{2} = 1296`; a "counted twice" note (V0V2 lights from both ends). Numbers: 12, 216, 1296.
- L7: 1296 gets a red ring + "trap!" tag; the 12 sides flash red. Numbers: 1296, 12.
- L8: triangle V0, V1, V6: side V0V1 (red), jump 5 V1V6 (teal), right-angle mark at V1; row `\text{side}^2 = 36 - (18 + 9\sqrt3)`.
  Numbers: 36 (and the jump-five square on screen).
- L9: row `= 18 - 9\sqrt3`, then `12(18 - 9\sqrt3) = 216 - 108\sqrt3`. Numbers: 18 − 9√3, 12, 216 − 108√3.
- L10: rows `1296 - (216 - 108\sqrt3)` → `= 1296 - 216 + 108\sqrt3` (show this in-between row: the minus flips the sign) →
  `= 1080 + 108\sqrt3` green, "Same answer!". Numbers: 1296, 1080 + 108√3 (216, 108√3 on the in-between row).
- L11: two small cards side by side: "Sort by length" vs "Pair up opposite corners: many sides".

### traps (chapter "Common traps"), 5 lines
Card stack, one red card per choice, each shows its sum (all verified in verify.py):
- L1 D: `1296 = \text{diagonals} + \text{sides}` (red ✗; "sides not removed"). Numbers: 1296.
- L2 E: `1296 + (216 - 108\sqrt3) = 1512 - 108\sqrt3` ✗ ("sides added"). Numbers: 12, 1296, 216, 108√3 (1512 − 108√3 on card).
- L3 B: `1296 - 12 × 18 = 1080` ✗ ("√3 dropped"). Numbers: 1080, 18 (1296, 12 on card).
- L4 A: `1296 - 12(18 + 9\sqrt3) = 1080 - 108\sqrt3` ✗ ("side and jump 5 mixed up"). Numbers: 18 + 9√3.
- L5: on the figure from V0: side V0V1 (short) vs jump 5 V0V5 (long) side by side; tags `18 - 9\sqrt3` (green, small) and
  `18 + 9\sqrt3` (bigger). Numbers: 18 − 9√3. No decimals.

### variant (chapter "Your turn: a hexagon"), 2 lines
Regular hexagon, center (480,470), radius 200 (2 → 100 px/unit), vertex Hk at 60k°: H0 (680,470) H1 (580,296.8) H2 (380,296.8)
H3 (280,470) H4 (380,643.2) H5 (580,643.2); radius O→H0 labelled "2". Question card right. Numbers: 2.
### try2 (pause, hold 5): `<Countdown seconds={5}>`, hexagon + question visible, no choices.

### variant-answer (chapter "Hexagon: the answer"), 5 lines
- L1: from H0: H0H3 dark "4", `4^2 = 16`. Numbers: 4, 16.
- L2: pairs (H1,H4) and (H2,H5) with right-angle marks at H0; rows `2 × 16 = 32`, `16 + 32 = 48`. Numbers: 2, 16, 48.
- L3: `\dfrac{6 × 48}{2} = 144`; side H0H1 labelled "2", `6 × 2^2 = 24`. Numbers: 6, 48, 2, 144, 24.
- L4: row `144 - 24`. Numbers: 144, 24.
- L5: `= 120` green, chime at line end. Numbers: 120.

### recap (chapter "Recap"), 2 lines
- L1: the diameter V0V6 with one right-angle corner and `a^2 + b^2 = d^2` (key idea card). No numbers.
- L2: two-step card "1. add every segment  2. take the sides away"; `<SignOff start={at('recap', 1, 0.1)} text="You've got this!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice"; hook "Think It's **1296**?" at 96 px with 1296 in red; figure: the 12-gon big on the right (radius ≈ 260)
with ~10 coloured diagonals from one corner (V0→V2…V10 in the jump colours) plus a faint mesh, and a small "Σ (diagonal)²"
tag in dark text. Never 1080 + 108√3, no choice row, no captions. Check at scale 0.25.
