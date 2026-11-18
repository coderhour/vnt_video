# Build brief: 2026-11-12-prism-cylinder-volume

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-pythagorean-theorem`, `2026-11-11-mean-sum`. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-volume"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (83 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene. The big builder risk is 3D: use the ONE projection below for every
box, prism, tank and brick. Never improvise a perspective.

## Colours (one per quantity, whole video, figure AND KaTeX)
- volume **V** (and every final volume number) = primary green `C.primary` #0cc281.
- base area **B**, every base face / base outline / base grid = violet `C.violet` #7b61ff (base faces: violetSoft fill).
- height **h** (height rulers, depth labels, straight-up arrows) = amber `C.amber` #f59f0a.
- radius **r** and circumference **C** (the wrapping side of the paper) = blue `C.blue` #3c83f6.
- **Water** is NOT a variable: fill `rgba(56, 189, 248, 0.22)` (light cyan) with a 3 px `#38bdf8` surface line. It never
  appears in a scene that shows r (water only in ex1, ex2, traps L7; r only in formula, check, proof2, ex3, traps L1–L3).
- Unit cubes at rest: pale neutral fill (#e8edf5 front, #dfe5ee top, #d2d9e4 side; matching dark tokens) with a 2 px slate
  outline. A layer that is moving gets violet outline + violetSoft tint while it moves, then returns to neutral.
- Traps red `C.red` #ef4343, correct answers success green `C.green`.
- KaTeX: `{\color{#0cc281}V} = {\color{#7b61ff}B} \times {\color{#f59f0a}h}`;
  box `{\color{#0cc281}V} = l \times w \times {\color{#f59f0a}h}`; cube `V = s^3`;
  cylinder `{\color{#0cc281}V} = \pi {\color{#3c83f6}r}^2 {\color{#f59f0a}h}` (the `\pi r^2` part may sit in a violet
  underbrace labelled B). Use `\dfrac` for every fraction (≥ 48 px digits).

## The projection (put it in a shared `iso.ts`; every 3D figure uses it)
Maths coords: x to the right, y UP, z = depth (into the screen). Oblique "cabinet" view:
```ts
export const proj = (X0: number, Y0: number, u: number) => (x: number, y: number, z: number) =>
  [X0 + u * (x + 0.5 * z), Y0 - u * (y + 0.35 * z)] as const;
```
Faces drawn: front (z = 0), top (y = max), right side (x = max). Hidden back edges (x = 0 side, z = max bottom/back) dashed
1.5 px muted. Painter's order for cubes: z descending (far first), then y ascending, then x ascending.
**Cylinders are NOT projected:** draw them upright as two ellipses (rx = u·r, ry = 0.3·rx) joined by vertical sides,
bottom back half-ellipse dashed. Coins likewise.

## Figure A: the prism (names, formula, summary)
House-shaped (pentagon) base in the floor plane y = 0, vertices (x, z): (0,0) (4,0) (4,2) (2,3.2) (0,2); height 4 (top face
= same pentagon at y = 4). `proj(220, 800, 70)` → bottom (220,800) (500,800) (570,751) (472,722) (290,751); top the same with
y − 280. Right of it (centre x ≈ 1050, so it never touches the prism), a cylinder (no numbers): base centre (1050, 780),
rx 130, ry 39, height 280 px.
- **intro** is Figure R (below), not this.
- **names** L1 prism draws; a translucent horizontal slice plane (the same pentagon, violetSoft, violet 2 px outline) rises
  from y = 0 to y = 4 over the line and back to 2; a small ghost copy of the pentagon floats beside it with "same shape"
  ✓ each time (show it at y = 1 and y = 3). L2 the bottom face fills violet, label `B` (≥ 64 px) on it, caption chip
  "base area". L3 amber arrow straight up from the base to the top face (along the front-left edge x = 0, z = 0, from y 0 to 4)
  with label `h`; a tiny right-angle mark where it meets the base.
- **formula** L1 card `V = B × h` (≥ 96 px, coloured), built term by term, on the right half (x ≥ 760). Prism shrinks left.
  L2 a small box (Figure P's 4 × 3 × 5 outline, no numbers, ≈ 40 % size) with edges labelled `l`, `w` (ink) and `h` (amber),
  row `V = l \times w \times h`; then a small cube with edges `s`, row `V = s^3`. L3 the cylinder: radius drawn blue `r`
  on the base ellipse, the base fills violet with `\pi r^2`, amber `h`; row `V = \pi r^2 h`.
- **check** L1 three mini solids side by side: a prism ✓, a cylinder ✓ (green ticks), and a cone with a red ✗ and
  "top ≠ bottom" (the cone's tip is the point; draw cone as ellipse + two lines to an apex). L2 the cylinder alone, labels
  `r = 3` (blue), `h = 5` (amber). L3 rows `B = \pi \times 3^2 = 9\pi` then `V = 9\pi \times 5 = 45\pi` (45π green).
  Keep `r = 3, h = 5, V = 45π` small in a corner card: trap one reuses it.

## Figure P: the box of cubes (proof1, proof2, traps L4–L6, Thumb, short) — THE key visual, build it exactly
Box 4 (x) × 5 (y, up) × 3 (z), unit cubes. `proj(200, 800, 80)`:
bottom (0,0,0) → (200,800), (4,0,0) → (520,800), (4,0,3) → (640,716), (0,0,3) → (320,716);
top y = 5: (200,400) (520,400) (640,316) (320,316). Figure spans x 200–640, y 316–800 (stage left). Rows on the right panel
(x 900–1880), one row per line, never skip a step.
- **proof1** L1 card `volume = number of unit cubes`; one unit cube (outline, 1 × 1 × 1) pops beside the panel with the
  label "1 cubic unit". L2 the base: a 4 × 3 grid of unit squares on the floor (violet lines, violetSoft fill), the cells light
  one by one (12 × 3 frames) with a counter `12` and row `B = 4 \times 3 = 12`; edge labels `4` (front edge) and `3`
  (right-side bottom edge, along z).
- L3 bottom layer: 12 cubes drop onto the cells ONE AT A TIME (each falls 1 unit from above, 6 frames apart, painter's order),
  counter `12 cubes`. Small amber tick "1" at the left edge, height 0–1.
- L4 layers 2–5: each layer drops as a whole slab of 12 (≈ 25 frames each, moving layer tinted violet until it lands);
  the counter steps 24 → 36 → 48 → 60 as each lands; an amber ruler on the left edge counts 1…5, label `h = 5`.
  Row `5 \times 12 = 60`. Do not show 60 before its layer lands.
- L5 row `V = 12 \times 5 = B \times h` (B violet, h amber, V green); the base grid glows violet, the ruler glows amber.
- L6 row `4 \times 3 \times 5 = 60` = `l \times w \times h` ✓.
- **proof2** (no cube grid now: draw the box as a solid with faint layer lines at y = 1…4.)
  L1 a dashed cut line draws on the top face from (0,5,0) to (4,5,3) and on the floor from (0,0,0) to (4,0,3), then a
  vertical cutting plane (ink 20 % fill) through them; the two halves separate: the front-right half
  {(0,0,0) (4,0,0) (4,0,3)} × y 0..5 slides +1.5 in x over 30 frames; the back-left half {(0,0,0) (4,0,3) (0,0,3)} stays.
  Each half has its own outline colour while moving (front half violet, back half slate).
- L2 the front half's floor triangle fills violet, row `B = \tfrac12 \times 4 \times 3 = 6` (use `\dfrac{1}{2}`).
- L3 its 5 layers flash in turn (6 frames apart) with counter 6, 12, 18, 24, 30; rows `6 \times 5 = 30` and `60 \div 2 = 30` ✓.
- L4 inset (right panel top): a blob-shaped base (any curvy closed shape, ≈ 260 × 160 px) with a faint unit grid inside;
  one grid square lifts up into a unit column (cube) to show "1 square unit → 1 cubic unit"; then the whole blob
  thickens into a slab of height 1, label `B` on the base and `B` cubic units on the slab. No numbers.
- L5 a cylinder (no numbers, rx 150 px) builds as a stack of coins: 5 coins of thickness 1 unit (60 px) drop one at a time,
  each with `\pi r^2` on it (r blue); then each coin splits into 2 thinner coins (silent, last third of the line): "thinner
  layers" chip. Row `V = \pi r^2 \times h`.
- L6 tie-back card, centred, big: `V = B \times h` with "the base, stacked h high". Strong motion beat, soft chime at line end.
  Hold 1.5 s.

## Figure R: the paper tubes (intro, ex3, try3, ex3-solve1/2, ex3-wrong, Thumb no, short no)
Sheet: rectangle 6 wide × 10 tall at 40 px/unit (240 × 400 px), white fill, slate outline, at x 180–420, y 300–700.
Its short sides (length 6, top and bottom) are blue when they are "the wrapping side" of the tall tube; its long sides
(length 10) are blue for the short tube. Tubes at 48 px/unit:
- tall tube: r = 3/π ≈ 0.955 → rx = 46 px, ry = 14, height 10 → 480 px; base centre (760, 800).
- short tube: r = 5/π ≈ 1.592 → rx = 76 px, ry = 23, height 6 → 288 px; base centre (1050, 800).
(These radii are exact to the maths, so the picture is honest: the short tube is visibly wider.)
- **intro** L1 frame 0: the sheet (no numbers). Over the line two copies peel off the sheet and roll (animate the
  rectangle's width shrinking while the curved side shades in) into the tall and the short tube; a "?" above each,
  then a chip "same amount?". Do NOT show water, numbers, or any ">" between them. L2 title card
  "Volume of Prisms and Cylinders" (≥ 80 px) top, tubes stay.
- **ex3** L1 sheet with labels `6` (top edge) and `10` (left edge). L2 left copy rolls into the tall tube (`h = 10` amber,
  top rim blue "6 around"), right copy into the short tube (`h = 6`, rim blue "10 around"). L3 `\dfrac{V_\text{short}}{V_\text{tall}} = ?`.
  L4–L5 choice chips (A–E): `1`, `\dfrac35`, `\dfrac53`, `\dfrac{25}{9}`, `\dfrac{125}{27}` (L4 shows A–C, L5 adds D–E).
  **Leak rule:** no volume numbers, no "holds more" mark, no water, until ex3-solve2 L4.
- **ex3-solve1** (tall tube left, rows right) L1 row `V = \pi r^2 h`, the blue rim pulses, "r = ?" on the radius.
  L2 the sheet's top edge (6) glows blue and wraps around the rim (a blue arc travels around the top ellipse); row `C = 6`.
  L3 rows `2\pi r = 6`, `r = \dfrac{6}{2\pi} = \dfrac{3}{\pi}` (blue). L4 rows `B = \pi \left(\dfrac{3}{\pi}\right)^2 =
  \pi \cdot \dfrac{9}{\pi^2}`, then `= \dfrac{9}{\pi}` (violet; one π strikes through). L5 row `V = \dfrac{9}{\pi} \times 10 =
  \dfrac{90}{\pi}` (green), label it on the tall tube.
- **ex3-solve2** (short tube, same layout, tall result stays as a chip `V_\text{tall} = 90/π`) L1 rows `2\pi r = 10`,
  `r = \dfrac{10}{2\pi} = \dfrac{5}{\pi}`. L2 `B = \pi \cdot \dfrac{25}{\pi^2} = \dfrac{25}{\pi}`. L3 `V = \dfrac{25}{\pi}
  \times 6 = \dfrac{150}{\pi}`. L4 row `\dfrac{150/\pi}{90/\pi} = \dfrac{150}{90} = \dfrac{5}{3}` (the two π strike through,
  then 150/90 reduces): answer reveal, strong beat, chip `5/3` turns green, chime at END of line. L5 the short tube gets
  a green "holds more" badge; in a big `\pi r^2 h` highlight `r^2` (blue, tag "wrapping side, squared") and `h` (amber,
  tag "height, once").
- **ex3-wrong** L1 chip `1` grey + tag "same paper ≠ same volume" (both sheets side by side, `6 × 10 = 10 × 6`: same area, not same volume).
  L2 chip `3/5` grey + tag `90/150` "upside down"; chip `25/9` grey + tag `\dfrac{25/\pi}{9/\pi}` "bases only".
  L3 chip `125/27` grey + tag `(5/3)^3`, and a mini "scaled copy?" check: `\dfrac{6}{10} \ne \dfrac{10}{6}` ✗.

## Figure F: the fish tank (ex1, ex1-solve, traps L7, short `use`)
Tank 50 (x) × 40 (y, tank height, NEVER labelled: it isn't given) × 30 (z), cm. `proj(180, 800, 9)`:
bottom (180,800) (630,800) (765,706) (315,706); tank top y = 40: (180,440) (630,440) (765,346) (315,346).
Water box y 0..20: its top face (180,620) (630,620) (765,526) (315,526). Glass: slate outline, very light fill; water as above.
- ex1 L1 tank draws; labels `50` on the front bottom edge, `30` on the right bottom (depth) edge. L2 water fills up to
  y = 20 (≈ 40 frames), amber `20` on the front left at the water; "? liters". L3 side chip `1 L = 1000 cm³`.
- ex1-solve L1 the water box outlines green, chip `V = B × h`. L2 the water's bottom face fills violet, row
  `B = 50 \times 30 = 1500` (cm²). L3 amber ruler on the water (0–20) ✓; a red ✗ ruler on the tank's full height with tag
  "not the tank". L4 row `V = 1500 \times 20 = 30000` (cm³). L5 rows `30000 \div 1000 = 30`, answer chip `30 L`, chime at END.
  Leak: no 30000 before L4, no 30 before L5.

## Figure W: the brick in the tank (ex2, try2, ex2-solve, ex2-wrong, tips L1, Thumb no)
Tank bottom 20 × 20, height 50 (drawn, never labelled: "tall"), cm. `proj(230, 840, 12)`.
Tank vertices (x, y, z): bottom (0,0,0) (20,0,0) (20,0,20) (0,0,20); top y = 50. Brick: x 5..15, z 5..15, y 0..40
(standing on its 10 × 10 end, centred). Old water top y = 12, new water top y = 16. Brick: warm terracotta fill
(#e7b9a0, outline #b86b4b), it is NOT a variable colour. Brick drawn after the back half of the water and before the
front water face (water front face semi-transparent over it), so it reads as "in" the water.
Top-view inset (right panel, top): 20 × 20 square at 12 px/cm (240 × 240), brick hole 10 × 10 in the middle.
- ex2 L1 tank + labels `20` (front bottom edge) `20` (depth edge). L2 water fills to 12, amber `12`. L3 the brick lowers in
  from above (40 frames), labels `10`, `10`, `40` on its edges. After it lands, the water surface becomes a dashed cyan
  line at y = 12 with a "?" beside it (the water is NOT redrawn higher). L4 choice chips 12, 15, 16, 22, 48 (A–E).
  **Leak rule:** the water may not rise on screen before ex2-solve L7.
- ex2-solve L1 the brick fades to 30 % for a moment; chip "same water" (no number yet).
  L2 a ghost of the brick-free tank (water 12 deep) beside it: base violet, rows `B = 20 \times 20 = 400`,
  `V = 400 \times 12 = 4800` (green). L3 top-view inset appears: square violet, brick hole white with brick outline;
  L4 row `400 - 100 = 300` (the frame-shaped region fills violet, hole stays empty, label `300 cm²`).
  L5 3D view: the frame-shaped floor ring fills violet and dashed vertical walls rise from its edges (to the tank top, NO water
  surface, so no height leaks); chip "still a prism, while the brick sticks out ✓".
  L6 row `h = \dfrac{V}{B}`. L7 row `h = \dfrac{4800}{300} = 16`; the water now rises from 12 to 16 (30 frames), amber `16`:
  answer reveal, chip 16 green, chime at END of line. L8 row `16 < 40` ✓, the brick's dry top (y 16–40) glows.
- ex2-wrong L1 chip 12 grey + tag "brick ignored". L2 chip 48 grey + tag `4800 \div 100 = 48`, with the brick's end (top-view hole)
  flashing red. L3 the brick part below y = 12 tints amber, row `10 \times 10 \times 12 = 1200`. L4 rows `1200 \div 400 = 3`,
  `12 + 3 = 15`, chip 15 grey; then the water's ghost at 15 rises and the brick band 12–15 lights: "more brick under water".
  L5 rows `10 \times 10 \times 40 = 4000`, `4000 \div 400 = 10`, `12 + 10 = 22` with the brick drawn fully under a ghost
  water line at 22 crossed out (its top is out of the water), chip 22 grey.

## Traps, tips, summary
- **traps** L1 red title card "Trap 1: diameter ≠ radius". L2 the check cylinder (r = 3, h = 5) with a blue diameter line
  across the base, label `d = 6`. L3 red row `\pi \times 6^2 \times 5 = 180\pi` ✗ next to green `45\pi` ✓ and
  `180\pi = 4 \times 45\pi`; pill "halve the diameter: r = 3".
  L4 Figure P (cubes) returns; over the line the layers slide right: layer k (y from k to k+1, k = 0…4) shifts by +0.5·k units
  in x (each layer moves one at a time, ~15 frames each, PURE TRANSLATIONS). L5 counter `5 \times 12 = 60` stays; chip
  "still 60". L6 a red dashed line along the slanted left edge (from (0,0,0) to (2,5,0)) with ✗ "slanted side"; an amber
  straight-up arrow from the floor to the top layer's height with ✓ `h = 5`.
  L7 Figure F small: `30000\ \text{cm}^3 = 30\ \text{L}` ✓ and red `30000\ \text{L}` ✗. L8 the cylinder with a cone inside
  (same base ellipse and height, cone apex at the top centre), cone tinted, pill `V_\text{cone} = \dfrac{1}{3} B h`,
  and red "not a prism: it comes to a point".
- **tips** L1 card `h = \dfrac{V}{B}` and a mini Figure W with `4800 \div 300 = 16`. L2 a cube 10 × 10 × 10 (cm) drawn with
  `proj`, filled with water, labels `10` on three edges, rows `10 \times 10 \times 10 = 1000` and `1000\ \text{cm}^3 = 1\ \text{L}`.
- **summary** (the screenshot frame; keep it clean): card with Figure A's prism small + `V = B \times h` big (≥ 96 px) +
  `\text{box: } l \times w \times h` and `\text{cylinder: } \pi r^2 h` + "same shape all the way up; h straight up".
  L4 three mini reminders "Fish tank: straight", "Brick: frame-shaped base", "Paper: r from C". Last line =
  `<SignOff start={at(scene, 4, 0.6)} text="Keep stacking!" />` (`at` is 0-based: line 5), late, so the card is readable first.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `Why Is` / `V = B × h?` (96 px; check it fits the 560 px column, else
`Stack the` / `Base!`), figure: Figure P with 4 layers landed and the 5th slab hovering above with a violet outline,
violet base grid visible, amber height ruler (no numbers). Never an example's answer (no 30, 16, 5/3, 45π).

## Meta
Written: `videos/2026-11-12-prism-cylinder-volume/meta.json` (add the chapter list from `tts.py` into the description where
it says `<chapters>`, i.e. after the 3 lead lines, before the footer). Poster from `Thumb`. Render:
`.claude/skills/math-explainer/scripts/render.sh 2026-11-12-prism-cylinder-volume <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
Header like `2026-11-11-mean-sum/short/narration.json` (style "warm and upbeat, … brisk, energetic pace, no laughing",
`line_gap` 0.15, `scene_tail` 0.4, `caption_digits` true). Suggested lines (builder may tune for TTS, keep the numbers):
- **hook**: "AMC eight formula! Why is volume always base times height?" Frame 0: card `V = B × h` (96 px) at y ≈ 385,
  Figure P's empty 4 × 3 base grid below it, big (u ≈ 110 px, re-laid out centred). No fade-in.
- **proof** (15–18 s): "A four by three base has twelve squares. One layer holds twelve cubes." (cells light, 12 cubes
  drop, `SFX.click` every 3rd) / "Stack five layers: twelve, twenty-four, thirty-six, forty-eight, sixty!" (slabs drop,
  counter, amber ruler 1–5) / "Cut it in half, corner to corner. Each half is six times five: thirty!" (cut + slide, whoosh) /
  "Round base? Stack coins. Pi r squared, times h!" (coin stack, `V = πr²h`). Something moves every 2–3 s.
- **use** (~8 s, Figure F): "A tank fifty by thirty, water twenty deep. One thousand five hundred times twenty is thirty
  thousand cubic centimeters: thirty liters!" Answer chip `30 L` pops on "thirty liters" (riser 31 frames before, chime at line end).
- **reveal**: "Save this for the AMC 8! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0 (card + empty base grid, same place) for a clean loop.
Every number in the short comes from the long video (4, 3, 12, 24, 36, 48, 60, 5, 6, 30, 50, 20, 1500, 30000, 30 L),
checked in verify.py. Nothing from Examples 2–3.
