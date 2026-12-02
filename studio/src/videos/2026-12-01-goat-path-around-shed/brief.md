# Build brief: 2026-12-01-goat-path-around-shed

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-712` (difficulty 5). Answer **11π** (choice C,
index 2). Variant (square shed 3 m, rope 4 m) answer **7π**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and every π line has a `captions` override (π, 3/4, 9π/2): keep them.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A goat is tied to a corner of a square shed with sides of 4 m, using a 6 m
rope, as shown. The goat walks around the outside of the shed with the rope always tight, from one spot where it touches a
wall of the shed to the other spot where it touches a wall. How long is the goat's path?"
Choices (in this order, lettered A–E): 9π, 10π, 11π, 12π, 13π (KaTeX `9\pi` … ).

Hook pattern: **guess-first** ("Ada's goat swings around this shed, rope pulled tight. Guess how far it walks!"). No size
claim, no choice ruled out, no method named. "Ada" appears only in the intro line (the bank prompt names no one).
Related older video: `2026-11-17-goat-rope-shed` (AREA a goat reaches, 6×4 shed, 8 m rope). This one is the PATH LENGTH;
different routes (follow the rope / mirror fold). Don't reuse its layout or wording.

## Global rules
- Full question card AND the choice row on screen by ~8 s (by question L3 at the latest; the choice row can be there
  from question L1 and highlight value by value on L5).
- Before sol1-big: NO arcs, no dashed circle, no "2 m", no angle marks, no path, no π values other than the five
  choices. Only the shed, the rope to the goat and the labels 4 m, 4 m, 6 m.
- Never show 11π as a result, a ✓ on choice C, or "9π + π + π" before sol1-total L1; "= 11π" and the ✓ only on
  sol1-total L3 (chime at line end). sol1-total L2 ("So the whole path is…") shows `9π + π + π =` with a blank.
- Never show 7π, "6π", "8π", "π/2" or "1 m" before variant-answer. The variant + try2 cards show only the variant
  figure (shed 3 m, rope 4 m), no choices.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Math ≥ 48 px, KaTeX rows ≥ 56 px; fractions with `\dfrac` (never `\tfrac`). No chained equations: one `=` per row
  except where the line says a chain (then split into rows).
- Trap cards in error red `#ef4343`; the correct total and the true path in success `#21c45d`.
- Directions on screen match words: "up" = screen up (the left wall goes UP from the tie corner).

## Figure (master coordinates)
Meters, math axes: shed = [0,4]×[0,4], tied at the shed's **bottom-left corner O = (0,0)** (same as the bank SVG: rope
leaves down-left). Screen map for the solution scenes: **60 px/m, O at (960, 470)**: screen = (960 + 60x, 470 − 60y).
- Shed: rect x 960–1200, y 230–470, fill `#dddddd`, dark stroke, label "shed" in the middle. Side labels "4 m" under the
  bottom side and right of the right side.
- Top-left corner C1 = (0,4) → (960, 230). Bottom-right corner C2 = (4,0) → (1200, 470).
- Big arc (radius 6 m = 360 px, centre O): from P_top = (960, 110) (rope straight up the left wall) through (600, 470)
  (left) and (960, 830) (down) to P_right = (1320, 470) (rope flat along the bottom wall). 270°.
- Corner arc 1 (radius 2 m = 120 px, centre C1): from P_top (960, 110) to T1 = (1080, 230) on the top wall. 90°.
- Corner arc 2 (radius 120 px, centre C2): from P_right (1320, 470) to T2 = (1200, 350) on the right wall. 90°.
- Mirror line (sol2): the diagonal y = x through O, dashed, screen from (1260, 170) to (660, 770). Its outward point on the
  big arc is D = (705, 725) (direction 225°).
- Pre-pause figure (intro, question, asked, try1): shed + rope from O to the goat at D, label "6 m" beside the rope,
  goat token at D (a small simple goat glyph or a circle labelled "goat"). Can be scaled ~0.8 and placed on the left half
  next to the question card; keep proportions. The bank SVG is to scale; we keep it to scale on purpose: the answer is a
  curve length that can't be read off the static figure, and no shown length, sum or area lands nearest 11π
  (checked in verify.py: 4, 6, 8, 10, 14, 16, 24 all land nearest a wrong choice). The figure has no accidental parallels
  that matter; the rope at 225° is the true diagonal direction (fine, it's the mirror line later).
- Variant figure: same layout with shed side 3 m (180 px), rope 4 m (240 px), labels "3 m", "4 m".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the pre-pause figure, big, center; the goat token wiggles slightly with the rope taut. A "Guess first!" pill fades
in on "Guess how far it walks!". Numbers: none (labels 4 m / 6 m already on the figure are fine).

### question, 5 lines
Figure slides left (scale ~0.8, centred x ≈ 520); question card on the right (x 1000–1880) and the choice row (A 9π …
E 13π) under it, both in by L2 (~5 s).
- L2: highlight "tied to a corner of a square shed". L3: highlight "4 m" and "6 m" in the card and pulse the labels on
  the figure. Numbers: 4, 6.
- L4: highlight "rope always tight" and "from one spot where it touches a wall… to the other". No wall-touch markers
  (they would show where the path ends): only text highlights.
- L5: highlight each choice as it's said: 9π, 10π, 11π, 12π, 13π.

### asked, 2 lines
"What we know" panel on the right.
- L1: row "Goal: length of the goat's path (not the rope)". Numbers: none.
- L2: rows "square shed, sides 4 m" and "rope 6 m, tied at a corner"; the tie dot at O pulses. Numbers: 4, 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure + question card + choices still visible, calm.

### sol1-big (chapter "Solution 1: follow the rope"), 5 lines
Master figure at 60 px/m (O at (960, 470)); equation panel at the right (x 1400–1880), rows stacked.
- L1: the rope straightens from O to the goat at D. No numbers.
- L2: the goat glides along the big arc (green trail drawn behind it) from P_top through left and down to P_right; the
  rope rotates around O. A ghost rope at P_top lies along the left wall, one at P_right along the bottom wall. No numbers.
- L3: a grey quarter-disc wedge inside the shed corner at O (the blocked 90°) with a right-angle mark; label the
  remaining wedge "3/4 turn". Numbers: 3/4.
- L4: a faint dashed full circle of radius 6 (only on this line); row `2π × 6 = 12π`. Numbers: 2, 6, 12.
- L5: dashed circle fades; row `\dfrac{3}{4} × 12π = 9π`; label "9π" on the big arc. Numbers: 3/4, 12, 9.

### sol1-corner, 6 lines
- L1: goat sits at P_top, rope along the left wall; "Not yet!" pop. No numbers.
- L2: rope bends at C1 (dot); label the wall part "4 m" and the leftover "2 m". Row `6 − 4 = 2`. Numbers: 6, 4, 2.
- L3: the goat sweeps corner arc 1 from P_top to T1 (green trail), the 2 m rope rotating around C1 until it lies on the
  top wall. Quarter-turn mark at C1. No new numbers.
- L4: T1 gets a "touches the wall" marker; label "2 m along" on the top wall. Numbers: 2.
- L5: faint dashed circle radius 2 m around C1 (only on this line); row `2π × 2 = 4π`, then `\dfrac{1}{4} × 4π = π`;
  label "π" on arc 1. Numbers: 2, 4, 1/4 (said "a quarter").
- L6: same animation at C2: rope along the bottom wall bends at C2, goat sweeps arc 2 from P_right to T2; label "π" on
  arc 2 and the "2 m" leftover. Numbers: 2.

### sol1-total, 3 lines
- L1: the three arcs flash in turn as `9π + π + π` builds. Numbers: 9.
- L2: row `9π + π + π =` with an empty slot. No answer.
- L3: `= 11π` fills the slot; choice C chip turns green ✓ (strong motion beat, chime at line end). Numbers: 11.

### sol2 (chapter "Solution 2: fold it in half"), 7 lines
Master figure with the whole green path already drawn.
- L1: dashed mirror line (the diagonal through O) draws in; the figure briefly flips across it (ghost) to show it maps to
  itself. No numbers.
- L2: the lower-right half of the path dims; the top half (T1 → P_top → D) stays bright. No numbers.
- L3: angle arc at O from the 225° direction (to D) to straight up (to P_top), label "135°". Numbers: 135.
- L4: label "3/8 turn" on the 135° angle; row `\dfrac{3}{8} × 12π = \dfrac{9π}{2}`. Numbers: 3/8, 12, 9/2.
  (No 360 anywhere: it isn't said.)
- L5: corner arc 1 flashes: label `π = \dfrac{2π}{2}`; row `\dfrac{9π}{2} + \dfrac{2π}{2} = \dfrac{11π}{2}`.
  Numbers: 2/2, 9/2, 11/2.
- L6: the dim half lights up again; row `2 × \dfrac{11π}{2} = 11π`. Numbers: 2, 11.
- L7: "When to use it" pill: "A mirror line? Solve half, then double." No new numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, with a small copy of the master figure (scale ~0.5) showing that trap's path.
- L1–L2 (9π, choice A): figure shows only the big arc; the two corner arcs appear as green dashed "missing!" pieces on L2.
  Numbers L1: 9.
- L3 (10π, choice B): big arc + arc 1 only; arc 2 pulses green "missing". Numbers: 10, 2 ("two ends").
- L4–L5 (13π, choice E): figure shows half circles of radius 2 at C1 and C2 in red (they cut into the shed walls'
  directions); row `9π + 2π + 2π = 13π`. L5: the red half circles shrink to the true quarter arcs, tag "¼ turn, not ½".
  Numbers L4: 13, 9, 2, 2.
- L6–L7 (12π, choice D): a red full circle of radius 6 (shed ignored), row `2π × 6 = 12π`. Numbers L6: 12, 2, 6.
  L7: the blocked quarter (the part of that circle inside the shed corner's directions) shades grey with tag "blocked";
  the two small arcs glow green with tag "only part back". No numbers on L7.
Strike only trap rows that are false as claims about the path (the `9π + 2π + 2π = 13π` row is true arithmetic: put the
red ✗ on the card, not a strike through the equation).

### variant (chapter "Your turn: a smaller shed"), 2 lines
Variant figure big, center: shed 3 m, rope 4 m, goat at its 225° point. L1: labels pulse "3 m", "4 m". L2: "How long is
the path?" pill. Numbers: 3, 4. No choices, no arcs.

### try2 (pause, hold 5)
PauseCard over the variant figure. Countdown 5.

### variant-answer (chapter "Smaller shed: the answer"), 5 lines
Variant figure at 60 px/m with the same layout (O at (960, 470); shed 180 px; big arc 240 px; corner arcs 60 px).
- L1: big arc draws (green); rows `2π × 4 = 8π`. Numbers: 3/4, 4, 2, 8.
- L2: row `\dfrac{3}{4} × 8π = 6π`. Numbers: 3/4, 8, 6.
- L3: corner arcs draw; rows `4 − 3 = 1` and `\dfrac{1}{4} × 2π × 1 = \dfrac{π}{2}`. Numbers: 4, 3, 1, 2, 1/2.
- L4: row `\dfrac{π}{2} + \dfrac{π}{2} = π`; then `6π + π =` with an empty slot. Numbers: 6.
- L5: `= 7π`, green badge "7π m" (chime at line end). Numbers: 7.

### recap (chapter "Recap"), 3 lines
- L1: card "A tight rope wraps a corner → the leftover rope is the new, shorter radius." Beside it the master figure
  with the three arcs in three colors. No numbers.
- L2: card "Split the path into arcs, one per corner, then add." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy measuring!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Guess the Path!"**. Figure: the shed, the 6 m rope, the goat, labels 4 m / 6 m,
and a dotted "?" trail starting from the goat (no complete path, no arcs ending at the walls, no π values, no choice row).

## Title + thumb pairs (pick: #1)
1. `6 m Rope, 4 m Shed: How Far Does It Walk? | AMC 8 Geometry` (58) + "Guess the Path!" ← picked: the two numbers
   from the problem lead, and it's clearly different from the older goat AREA video's "Goat on a Rope" title.
2. `Goat on a 6 m Rope: How Long Is Its Path? | AMC 8 Geometry` (58) + "Around the Shed?" (runner-up: too close to the
   2026-11-17 goat video's title).
3. `Goat Tied to a Shed: How Long Is Its Path? | AMC 8 Geometry` (59) + "Rope Pulled Tight!"
4. `Goat on a 6 m Rope Around a Shed: How Far? | AMC 8 Geometry` (59) + "Guess the Walk!"
5. `Ada's Goat, a Shed, a Tight Rope: How Far? | AMC 8 Geometry` (59) + "Track the Goat!"
Query test: "AMC 8 goat rope shed problem", "goat tied to shed arc length", "rope around a corner path length": goat, rope,
shed, AMC 8 are in the title / description line 1; "arc length" in the method line.

## meta.json
Written at `videos/2026-12-01-goat-path-around-shed/meta.json` (chapters to be appended by the builder).
