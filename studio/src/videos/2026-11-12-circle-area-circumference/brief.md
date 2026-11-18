# Build brief: 2026-11-12-circle-area-circumference

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-pythagorean-theorem`, `2026-11-11-mean-sum`. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-circle"` (already written; add the chapter list from `tts.py` after the third
description paragraph, before the MAA footer). Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (85 lines, ≈ 8–9 min) and `verify.py` are the contract: do not change maths or meaning (reword only for
TTS, and list every reworded line). Line numbers below are 1-based within each scene.
Scope note: sectors and arcs belong to a different video. Never show a θ/360 formula or label any angle here.

## Colours (one per quantity, whole video, figure AND KaTeX)
- radius **r** (and "little r") = violet `C.violet` #7b61ff: radius strokes (5 px) and the letter.
- big radius **R** (ring, Earth) = amber `C.amber` #f59f0a.
- diameter **d** = sky #0ea5e9 (diameter strokes, the "diameter sticks" in proof1, Trap 1's "10").
- circumference **C** / crust / belt curves / rope = primary green `C.primary` #0cc281 (5–6 px strokes, the letter C).
- area **A** = blue `C.blue` #3c83f6: disc and ring tint rgba(60,131,246,0.22), the letter A. Proof slices: top-half
  slices rgba(60,131,246,0.40), bottom-half slices rgba(60,131,246,0.18), each with a 2 px slate #475569 outline.
- π stays ink (#333). Traps red `C.red` #ef4343; correct answer chips success green `C.green` #21c45d.
- KaTeX: `{\color{#0cc281}C} = 2\pi{\color{#7b61ff}r}`, `{\color{#3c83f6}A} = \pi{\color{#7b61ff}r}^2`,
  `{\color{#0ea5e9}d} = 2{\color{#7b61ff}r}`, ring `\pi({\color{#f59f0a}R}^2 - {\color{#7b61ff}r}^2)`. Use `\dfrac` if any fraction.
- Captions say "big R" / "little r" (that's the spoken text); in KaTeX just `R` / `r` in their colours.

## Figure E: the Earth and the rope (intro, tips L1–L3)
Earth disc centre (960, 470) px, radius 300, fill pale #dbeafe, 2 px slate outline (not a quantity, so not blue-tinted).
Rope = green 6 px circle on the Earth's edge (r = 300). Frame 0: Earth + rope already on screen (no fade-in).
- intro L1: chip `+2π ft ≈ 6.3 ft` (green) appears on "two pi feet"; on "floats" the rope grows to a concentric circle of
  radius 330 px (exaggerated) and four small double-arrows at top/right/bottom/left read `1 ft` (48 px). Small muted tag
  "not to scale" bottom right of the figure. L2: title card "Circle Area & Circumference" (≥ 96 px) above the Earth.
- tips L1: same picture; the radius R (amber) from the centre to the old rope, then a `+1` amber extension to the new rope.
  L2 rows `2\pi(R + 1) = 2\pi R + 2\pi` (amber R, green "2πR" part = old rope). L3 chip `extra = 2π` (green), then two tiny
  icons beside it: a coin with its own +1 ring ("+2π") and the belt icon from Fig B with tag `+4 → +8π`.

## Figure C: one circle (names, formula, ring L6, traps, summary)
Centre O = (1380, 440) px, radius 220. Left half of the stage holds the formula cards.
- **names** L1: circle (2 px slate outline), centre dot O, violet radius O → (1600, 440), label `r`. L2: a second violet radius
  O → (1160, 440) appears, the two flash together and turn sky into the diameter (1160,440)–(1600,440), label `d = 2r`.
  L3: the rim traces green (draw-on, ~40 frames) with label `C` on "circumference"; then the disc fills blue with label `A`.
- **formula** L1 big card (≥ 96 px, left half) `C = 2\pi r`; the rim glows green. L2 `A = \pi r^2` under it; the disc glows
  blue. L3 `\pi = 3.14159\ldots` (48 px, ink) under the cards with chip "a little more than 3".
- **ring L6** (and traps L2): pill "formulas want the RADIUS" + mini `d → r = d ÷ 2` with a sky diameter halving into a violet radius.

## Figure R: the ring (ring, traps L5–L6, summary)
Centre (1380, 450) px, 50 px per unit. Big circle R = 5 → 250 px, little circle r = 3 → 150 px (both 2 px slate outlines).
Ring = evenodd fill blue tint; the little disc is plain background. Amber radius from centre at 45° up-right to the big
circle, label `R`; violet radius from centre to the left (to (1230, 450)), label `r`.
- ring L1 big circle, little circle, then the ring tint fills. L2 labels R and r; the big disc shows blue, then the little
  disc "lifts out" (a copy slides 200 px left and fades) leaving the ring. L3 rows (left half):
  `\pi R^2 - \pi r^2` then `= \pi(R^2 - r^2)` (the two π's highlight, then merge out front).
- L4 labels change to `5` (on R) and `3` (on r); rows `\pi \cdot 5^2 = 25\pi`, `\pi \cdot 3^2 = 9\pi`. L5 rows
  `25\pi - 9\pi = 16\pi` and `5^2 - 3^2 = 16` ✓ (16 green). Hold 0.5.

## Figure P1: rolling the circle (proof1) — build exactly
Ground line y = 700 px, x 200 → 1750 (3 px slate). Wheel radius 110 px, centre starts (300, 590), touching the ground at
(300, 700); a green dot on its rim at the contact point. Distance one turn = 2π·110 ≈ 691 px.
- L1: the wheel rolls right one full turn (no slipping: rotation angle = distance / 110 rad, clockwise), ending at centre
  (991, 590), the green dot back at the bottom. Draw the wheel's sky diameter as a spoke so the rotation reads.
- L2: as it rolls, a green 6 px track is drawn on the ground from x = 300 to the contact point (the wheel's rim fades from
  green to grey as it "paints"). End: track 300 → 991, label `C` (green) under it.
- L3: three copies of the sky diameter (220 px) lift from the wheel and lie on the track one at a time (~30 frames each),
  [300, 520], [520, 740], [740, 960], counters `1`, `2`, `3`. The leftover 960 → 991 glows with bracket "a little bit".
- L4: inset (top right, ~45 % scale): the same rolled picture at wheel radius 55 and 165 side by side, each with its own
  3 diameters + bit (zoom, everything scales together). Chip "same ratio for every circle".
- L5: rows `C \div d = \pi`, `C = \pi d` (the 3-and-a-bit bracket gets the label `π`). L6 rows `d = 2r`,
  `C = \pi \cdot 2r = 2\pi r` (boxed). Hold 0.5.

## Figure P2: pizza slices → rectangle (proof2) — THE key visual, build it exactly
Circle centre (520, 430) px, r = 200 px, n = 16 slices. Slice k (k = 0..15) spans maths angles [22.5k°, 22.5(k+1)°]
(maths y up, so k = 0..7 = TOP half, k = 8..15 = BOTTOM half). Each slice: blue tint (top 0.40, bottom 0.18), 2 px slate
sides, its arc stroked green 5 px (the crust). Half-angle h = 11.25°, chord c = 2r·sin h = 78.03 px, slice height
H = r·cos h = 196.16 px.
Strip: x0 = 1150, baseline y = 760, top line y = 760 − H = 563.8 (screen coords, y down).
- **Up-slice** position i (i = 0..7; apex DOWN): apex (x0 + c/2 + i·c, 760); arc ends (x0 + i·c, 563.8) and
  (x0 + (i+1)·c, 563.8); arc centred on the apex, bulging up. Top-half slice k goes to position i = 7 − k; rotate it so its
  bisector points up (rotation = 90° − (22.5k + 11.25)° in maths angle).
- **Down-slice** position j (j = 0..7; apex UP): apex (x0 + (j+1)·c, 563.8); arc ends (x0 + c/2 + j·c, 760) and
  (x0 + c/2 + (j+1)·c, 760), bulging down. Bottom-half slice k goes to j = k − 8; rotated so its bisector points down.
- Up-slice i's right side is exactly down-slice i's left side (checked in verify.py): the 16 pieces tile with no gaps.
  Whole shape: top edge x0 … x0 + 8c, bottom edge x0 + c/2 … x0 + 8.5c (≈ 663 px wide).
- L1: the 16 cut lines draw from the centre (one sweep). L2: the top 8 arcs glow green with `πr` above the circle, the bottom
  8 arcs glow with `πr` below; row `2\pi r \div 2 = \pi r`.
- L3: the 8 top slices move one at a time (rigid rotate + translate, ~30 frames each, starts 20 frames apart) into up-slice
  positions. A moving slice gets a 3 px dark outline and full-opacity tint while it moves, then returns to normal.
- L4: the 8 bottom slices move the same way into the down-slice positions.
- L5: labels on the strip: green `πr` above the top edge (brace), green `πr` below the bottom edge, violet `r` along the
  left slanted side (x0 + c/2, 760) → (x0, 563.8). Muted tag "almost a parallelogram".
- L6: crossfade to n = 48 (24 up + 24 down, same r; c = 26.16 px, H = 199.57, same x0 and baseline), then morph to the exact
  rectangle (x0, 560)–(x0 + 628.3, 760): bumps flatten, sides vertical. Labels move with it: `πr` on top, `r` on the left side.
- L7: rows where the circle was (it is empty now; x ≈ 140–1000, y ≈ 160–420):
  `A = \text{base} \times \text{height}`, `= \pi r \times r`, `= \pi r^2` — boxed, strong motion beat (rectangle pulses,
  shotcraft reveal), soft chime at the END of the line.
- L8: small side-by-side: the sliced circle ⇄ the rectangle, caption "same pieces, same area". Hold 1.5.
Never show a 16-slice shape with gaps or overlaps between pieces at rest.

## Example 1 (ex1, ex1-solve) — no choices on screen
Circle centre (560, 440) px, radius 220, blue disc with `A = 36\pi` inside (56 px), green rim with label `C = ?`.
- ex1 L1 the circle + labels. Do NOT show 6 or 12π before their lines.
- ex1-solve rows (right panel, x ≥ 900): L1 chips "know A", "want C", "need r" (violet). L2 `\pi r^2 = 36\pi` →
  `r^2 = 36` (the two π's strike out, tag "÷ π"). L3 `r = 6`; a violet radius draws with label 6. L4 `C = 2\pi \cdot 6 = 12\pi`
  — answer chip `12π` green, the rim glows, chime at END of line. Hold 1.

## Figure B: the belt (ex2, try2, ex2-solve, tips L3 icon) — no bank figure; draw it
Scale 14 px per cm. Wheel centres O1 = (620, 430), O2 = (1040, 430) px (30 cm = 420 px). Old radius 5 → 70 px, new radius
9 → 126 px. Wheels: fill #e8edf5, 2 px slate outline, centre dots. Belt (6 px): straight parts dark slate #475569 from
(620, 430 − ρ) to (1040, 430 − ρ) and (620, 430 + ρ) to (1040, 430 + ρ); curved parts green: the LEFT half of wheel 1 and
the RIGHT half of wheel 2 (ρ = the wheel radius in px). Dimension line between the centres (y = 430, dashed), label `30`.
Right panel for rows/chips: x 1220 – 1880.
- ex2 L1 wheels (radius 5) + belt; violet radius on wheel 1 labelled `5`. L2 the dashed centre line `30`. L3 both wheels
  grow 70 → 126 px (smoothly is fine: a wheel of any size is a valid state), the belt follows; chip `+8π longer` (green);
  new radius label `r = ?` (violet). Leave a faint dashed ghost of the old wheels and old belt. L4 chips 6, 7, 9, 11, 13 (A–E).
- Pause card: figure stays visible (the new-wheel state with `r = ?` and the ghost).
- ex2-solve (back to the OLD wheels, radius 5, labelled 5): L1 straight parts flash slate, curved parts flash green.
  L2 violet radii from O1 and O2 up to the top belt and down to the bottom belt, right-angle marks at the 4 touching points;
  the rectangle O1–(620,360)–(1040,360)–O2 tints pale. L3 both straight parts get the label `30`.
  L4 the two touching points top and bottom of each wheel pulse; the two green half-arcs lift off and slide together into
  one full green circle centred (830, 690), radius 70; label `2π · 5`. L5 row `30 + 30 + 2\pi \cdot 5`.
  L6 wheels grow to radius 9 (126 px), straight parts keep the label `30` (a ✓ next to it), the green circle grows too.
  L7 row `2\pi r - 2\pi \cdot 5 = 8\pi`. L8 rows `r - 5 = 4` (tag "÷ 2π"), `r = 9` — answer chip 9 green, chime at END
  of line. Do NOT show 9 anywhere before L8 (no ruler or label on the grown wheel).
- L9 chip 7 grey + tag `2 × 2π(r − 5) = 8π`. L10 chip 13 grey + tag `π(r − 5) = 8π`. L11 chips 6 and 11 grey + tags
  `6 → +2π`, `11 → +12π`. L12 pill `+1 radius → +2π of belt`. Hold 1.5.

## Figure H: the hidden ring (ex3, try3, ex3-solve) — redraw the bank figure with these coords
Centre O = (600, 450) px, 26 px per unit. Drawn with r = 6, R = 10 (a true 6-8-10 picture) BUT never label 6 or 10: the radii
are unknown in the problem. Big circle radius 260 px, little circle 156 px, ring evenodd blue tint, centre dot O.
Chord P Q on the line y = 450 − 156 = 294: P = (392, 294), Q = (808, 294), touching point T = (600, 294). Chord 4 px ink,
label `16` above it. Rows/chips on the right: x 1000 – 1880.
- ex3 L1 circles + ring, then the chord draws. L2 label `16`; "?" inside the ring. L3–L4 chips 16π, 32π, 64π, 128π, 256π (A–E).
- ex3-solve L1 row `\pi(R^2 - r^2)` with `R = ?`, `r = ?` (amber/violet). L2 violet radius O → T, label `r`, right-angle
  mark at T. L3 amber radius O → Q, label `R`; triangle O T Q tints pale violet. L4 labels: hypotenuse R, leg r, leg TQ "?".
  L5 amber radius O → P, triangle O T P tints the same; equal tick marks on TP and TQ. L6 TP and TQ labelled `8`, `8`
  (row `16 \div 2 = 8`). L7 row `r^2 + 8^2 = R^2`. L8 row `R^2 - r^2 = 8^2 = 64`.
- L9 row `\pi(R^2 - r^2) = 64\pi` — strong beat: the ring pulses blue → bright, chip 64π green, chime at END of line.
  Do NOT show 64 or 64π before L8 / L9.
- L10 pill "R = ? r = ? — never needed". L11 chip 16π grey + tag `16` "not squared"; chip 256π grey + tag `16^2`.
  L12 chip 128π grey + tag `16^2 \div 2`; green row `8^2 = 64` "halve first". L13 chip 32π grey + tag `64 \div 2`. Hold 2.

## Traps (traps)
- L1 heading card "Traps" (red accent). L2 Figure C small with a sky diameter labelled `10`; red row `\pi \cdot 10^2 = 100\pi` ✗,
  then green rows `r = 10 \div 2 = 5`, `\pi \cdot 5^2 = 25\pi` ✓.
- L3 the disc shows a faint unit-square grid inside (area = squares), pill "area → squared". L4 radius label `6`; rows
  `A = \pi \cdot 6^2 = 36\pi` (blue), `C = 2\pi \cdot 6 = 12\pi` (green), side by side.
- L5 Figure R with labels 5 and 3; red row `\pi(R - r)^2` ✗. L6 red rows `5 - 3 = 2`, `\pi \cdot 2^2 = 4\pi` ✗ and a small
  disc of radius 2 (100 px, red outline) beside the ring to show what 4π actually is; green row `\pi(25 - 9) = 16\pi` ✓.

## Tips (tips)
- L1–L3 Figure E (see above).
- L4 two circles side by side: radius 2 (100 px) and radius 4 (200 px), labels `r = 2`, `r = 4` (violet); green rims
  labelled `C = 4\pi`, `C = 8\pi` with `×2`. On "FOUR" the discs fill blue. L5 labels `A = 4\pi`, `A = 16\pi`, row
  `16\pi = 4 \times 4\pi` (×4 chip). Do not draw four small discs inside the big one (they don't tile it).

## Summary (the screenshot frame)
Card: Figure C small (radius violet, rim green, disc blue) + `C = 2\pi r` and `A = \pi r^2` big + Figure R small with
`\pi(R^2 - r^2)` + pill "radius first (halve the diameter)". L4 mini icons: rolled track with 3 diameters + bit ("π"),
mini slices → rectangle. L5 three mini reminders "Area → radius", "Belt: +2π per unit", "Ring: no radius needed".
Last line = `<SignOff start={at(scene, 5, 0.6)} text="Now go find some circles!" />` (`at` is 0-based: line 6).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `Why` / `A = πr²?` (96 px; A blue, r violet; check it fits the 560 px column),
figure: the 16-slice circle on the left with 3–4 slices already flying (ghost arrows) into the half-built strip on the right
(Figure P2 at about 0.7 scale). No numbers, no example answers (never 12π, 9, 64π).

## Meta
Already written at `videos/2026-11-12-circle-area-circumference/meta.json`. Add the chapter lines from `tts.py` to the
description (between the third paragraph and the MAA footer). Poster from `Thumb`.
Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-circle-area-circumference <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
Write it with the short header from `2026-11-11-pythagorean-theorem/short/narration.json` (brisk style, `line_gap`,
`scene_tail`, `caption_digits`). Suggested lines (≈ 32–36 s; reword for TTS only):
- **hook** (~3 s): "AMC eight formula! Why is a circle's area pi r squared?" Frame 0: the 16-slice circle (Figure P2 colours)
  centred big (r ≈ 300 px) with the card `A = \pi r^2` (96 px) above it at y ≈ 385. No fade-in.
- **proof** (15–18 s), Figure P2 re-laid out big (strip below the circle, r ≈ 260 px, something moves every 2–3 s):
  "Cut it into sixteen pizza slices. Half the crust is on top, half on the bottom." (the two crust halves glow, `πr`
  each) → "Line up the top slices, tips down. Fit the bottom ones in between." (slices fly, whoosh per group) →
  "Thinner slices make a rectangle: pi r wide, r tall." (48-slice morph, labels) → "Base times height: pi r times r. Pi r
  squared!" (zoom 1.4 on the rectangle and back, rows `\pi r \times r = \pi r^2`).
- **use** (~8 s), Example 1: "Area thirty-six pi? Then r squared is thirty-six, so r is six." → "The circumference is two
  pi times six: twelve pi!" Rows `\pi r^2 = 36\pi`, `r = 6`, `C = 2\pi \cdot 6`; answer chip `12π` pops on "twelve pi"
  (riser 31 frames before, chime at line end).
- **reveal** (~5 s): "Save this for the AMC 8! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's sliced circle + card, same place (clean loop).
Every number in the short comes from the long video (16, 36π, 6, 12π), checked in verify.py.
