# Build brief: 2026-11-12-arcs-and-sectors

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-pythagorean-theorem`, `2026-11-11-mean-sum`. Sibling (AMC 10, same proof idea with six
slices, different examples): `2026-11-11-sectors-segments` — its `figs.tsx` has sector/arc helpers worth copying into this
slug (copy, don't import across slugs). No `question_id`: `meta.json` has `"contest": "AMC 8"`, `"formula": "amc8-sectors"`.
Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (76 lines, ≈ 8–9 min) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS,
and list it). Line numbers below are 1-based within each scene.

## Colours (one per thing, whole video, figure AND KaTeX)
- radius **r** and the straight cuts / radii = violet `C.violet` #7b61ff (strokes, the letter r, the numbers 4, 9, 6, 2 when they are radii).
- angle **θ** = amber `C.amber` #f59f0a (angle arcs at the tip/centre, the letter θ, every degree number: 90°, 45°, 135°, 80°, 120°, 360°).
- **arc / crust** = primary green `C.primary` #0cc281, as a THICK stroke (8 px), and the word/term "arc". Lengths with π that are arcs (2π, 4π) green.
- **sector area / cheese** = blue `C.blue` #3c83f6 tint rgba(60,131,246,0.18), the word "area" and area values (4π, 18π, 12π) in blue.
  (The AMC 10 sibling used green for the sector; here green = arc and blue = area so kids can tell length from area —
  trap three depends on it. Keep that split everywhere.)
- pizza slices at rest (proof): pale warm fill #fde8c4 (dark mode: a muted matching token), thin #c9a46a cut lines; crust always green.
- band (Ex 3) = slate #3b4252 (light) / #d8dee9 (dark), 6 px; triangle of centres dashed neutral grey; pipes pale grey fill.
- traps red `C.red` #ef4343; correct answer chips success green `C.green` #21c45d.
KaTeX (use `\dfrac` everywhere, exact forms only, no decimals anywhere):
- `\text{fraction}=\dfrac{\color{#f59f0a}\theta}{360}`
- `{\color{#0cc281}\text{arc}}=\dfrac{\color{#f59f0a}\theta}{360}\cdot 2\pi{\color{#7b61ff}r}`
- `{\color{#3c83f6}\text{area}}=\dfrac{\color{#f59f0a}\theta}{360}\cdot \pi{\color{#7b61ff}r}^2`
- `\text{perimeter}={\color{#0cc281}\text{arc}}+2{\color{#7b61ff}r}`

## Figure 1: the quarter pizza (intro, check, traps L1, summary inset)
Maths coords, y up. Centre O = (0,0), r = 4, ~95 px/unit (radius 380 px), right half of the stage.
Whole pizza = circle radius 4, pale warm fill, cut into 4 by the axes. The quarter Q = sector 0°…90° (from P = (4,0) to (0,4)).
- **intro L1** (frame 0: the whole pizza already on screen, cut lines visible): Q slides out by 0.6 units along 45° (pure
  translation, ~25 frames). On "quarter of the crust" Q's arc glows green (thick) and a "?" chip appears beside it. On
  "No!" a red ✗ pops; on "two straight cuts" the two radii of Q flash violet (pulse twice). NO numbers in the intro.
- **intro L2**: title card "Arcs & Sectors" (≥ 96 px) top-left; the slid-out quarter stays.
- **check** (Q stays slid out; label "4" violet on its bottom radius):
  L1 amber 90° arc at Q's tip, row `\dfrac{90}{360}=\dfrac14`.
  L2 rows `\dfrac14\cdot 16\pi = 4\pi` (Q tints blue, value blue) then `\dfrac14\cdot 8\pi = 2\pi` (Q's arc glows green, value green).
  L3 the edge is traced: arc (green) then both radii (violet), pill "perimeter = arc + 2r".
  L4 row `2\pi + 4 + 4 = 8 + 2\pi` (the two 4s violet, 2π green). Small ✓ next to the hook's ✗.
  L5 two pills: "θ in degrees" (amber), "r = radius, not diameter" (violet); a faint diameter line across the whole pizza
  with a red ✗ label "8 ≠ r".

## Figure 2: a general sector (names, formula, summary card)
Centre O = (0,0), r = 4 (~85 px/unit), full circle drawn faint dashed. Sector from 25° to 125° (θ = 100°, deliberately not
a friendly angle). Radii violet, arc green thick, amber angle arc at O.
- **names** L1 the sector fills blue-tinted, words "sector" (on the area) and the two radii pulse violet ("two radii").
  L2 the arc glows green, word "arc"; labels r (violet, on one radius) and θ (amber, at O). L3 the faint circle turns solid;
  rows `\text{area}=\pi r^2` (blue) and `\text{circumference}=2\pi r` (green, whole crust glows).
- **formula** big card (≥ 72 px), built line by line: L1 `\text{sector}=\dfrac{\theta}{360}\ \text{of the circle}`
  L2 adds the arc row (arc glows). L3 adds the area row (sector tint glows). Card stays for `check` as a small panel top-right.

## Figure 3: the pizza proof (proof1, proof2) — THE key visual, build it exactly
Circle centre (0,0), radius 3.5 (~95 px/unit, ≈ 665 px across), left/centre of the stage. Cuts (radii) at 0°, 45°, …, 315°.
Slices S1…S8, S1 = 0°–45°, counter-clockwise. Pale warm fill, cut lines thin, crust = green arc on the rim.
Rows go on a right panel (x ≥ 1150 px), one per line.
- **proof1 L1** circle appears, the 8 cuts draw one at a time (~6 frames each).
- **L2** a translucent copy of S1 (its own violet outline + light tint) ROTATES about the centre by +45° (~35 frames) and
  lands exactly on S2; then a second spin S2 → S3 (~35 frames). Then all 8 slices flash the same outline once (they match).
- **L3** S1 tints blue (cheese) with chip `\dfrac18` "of the cheese"; then S1's crust arc glows green with chip `\dfrac18` "of the crust".
- **L4** eight small amber angle arcs at the centre, each with "?" briefly; then row `8 \text{ tips} = 360^\circ` and
  `\text{each} = 45^\circ` (S1's tip label "45°").
- **L5** row `\dfrac{45}{360}=\dfrac18` with a ✓ linking it to the `\dfrac18` chips. Hold 0.5 s.
- **proof2 L1** S1, S2, S3 (0°–135°) tint blue together, their combined crust green, one amber arc 0°→135°; row
  `3\times 45^\circ = 135^\circ`.
- **L2** row `\dfrac{3}{8}\ \text{of the pizza}` then `\dfrac{135}{360}=\dfrac38` ✓ (the 135/360 reduces visibly: ÷45).
- **L3** the 8 cuts fade; 360 hair-thin spokes (every 1°, very light, ~1 px) fade in over ~20 frames; chip "1° each". A wedge
  of θ of them (use 100°, the Figure-2 angle, NO number shown, just "θ" amber) tints blue, with label "θ slices".
- **L4** rows `\dfrac{\theta}{360}\ \text{of the cheese}` (blue), `\dfrac{\theta}{360}\ \text{of the crust}` (green).
- **L5** tie-back card centred, big: "A sector is a fraction of the pizza: `\dfrac{\theta}{360}`" — strong motion beat
  (shotcraft reveal), soft chime at line end. Hold 1.5 s.

## Figure 4: the pizza slice (ex1, ex1-solve, traps L1–L2, short `use`)
Centre O = (0,0) at the bottom (the tip points down), r = 9, sector 50°…130° (symmetric about the y axis, crust at the top).
Scale ~45 px/unit (slice ≈ 405 px tall). For the "whole pizza" lines, a faint dashed full circle (radius 9) at 25 px/unit in an
inset (or zoom the camera out); don't let it overlap the rows panel.
- **ex1 L1** slice draws (radii violet, crust green), labels "9 in" on the left radius, "80°" amber at the tip.
  L2 two "?" chips: "area?" (blue, on the slice) and "perimeter?" (on the edge). No answer choices.
- **ex1-solve** rows on the right, one per line, never skipped:
  L1 `\dfrac{80}{360}` → `\dfrac{80\div40}{360\div40}=\dfrac29` (amber 80).
  L2 inset whole pizza fills blue: `\pi\cdot 9^2 = 81\pi`.
  L3 `\dfrac29\cdot 81\pi`, then `81\div 9 = 9`, `9\times 2 = 18` → `18\pi` (blue) — the slice fills blue, area chip
  becomes `18\pi\ \text{in}^2`, small chime at END of line.
  L4 inset whole crust glows green: `2\pi\cdot 9 = 18\pi`.
  L5 `\dfrac29\cdot 18\pi = 4\pi` (green), crust label `4\pi`.
  L6 the two radii flash violet, each tagged 9; row `4\pi + 9 + 9 = 18 + 4\pi` — answer reveal, perimeter chip becomes
  `18 + 4\pi\ \text{in}`, chime at END of line.
- Do NOT show 2/9, 81π, 18π, 4π or 18 + 4π before their lines.

## Figure 5: the clock (ex2, try2, ex2-solve, traps L3–L4)
Clock face centre (0,0): rim circle radius 7 (neutral, 4 px), numbers 1–12 at radius 6.3 (≥ 40 px font, fine on a clock face),
minute hand length 6 (violet, thick, round cap), hour hand length 3.5 (grey, thicker), centre dot. Scale ~55 px/unit
(face ≈ 770 px across), left half. Maths angles: 12 o'clock = 90°, 3 o'clock = 0°, 4 o'clock = −30°.
- At 3:00: minute hand at 90° (pointing at 12), hour hand at 0° (pointing at 3).
- At 3:20: minute hand at −30° (pointing at 4); hour hand at −10° (it moves 10°: 0.5° per minute). Animate both together.
- The swept region = sector radius 6 from −30° to 90° (clockwise from 12 to 4), blue tint, its arc (radius 6) green.
- **ex2 L1** clock at 3:00, label "6 cm" violet along the minute hand. L2 time chips "3:00" → "3:20"; the minute hand sweeps
  clockwise to 4 (~60 frames) and the swept sector fills blue BEHIND it as it goes (hour hand creeps 10°). NO angle shown.
  L3 choice chips 2π, 4π, 12π, 18π, 36π (A–E).
- **ex2-solve** (rows right):
  L1 pill "sector → area" (blue). L2 minute hand pulses violet, `r = 6`.
  L3 the minute hand does one quick full ghost lap (translucent, ~30 frames), chip "60 min = 360°".
  L4 rows `\dfrac{20}{60}=\dfrac13`, then `\dfrac13\cdot 360^\circ = 120^\circ`; amber angle arc 90°→−30° labelled 120°.
  L5 whole face (radius 6 disk) faint blue: `\pi\cdot 6^2 = 36\pi`.
  L6 `\dfrac13\cdot 36\pi = 12\pi` — answer reveal (sector pops, chip 12π green, chime at END of line). Do NOT show 12π or
  120° earlier.
  L7 chip 36π grey + tag "whole circle"; chip 18π grey + tag "half turn" (a half-disk ghost flashes).
  L8 the arc (radius 6, −30°…90°) glows green, row `\dfrac13\cdot 12\pi = 4\pi` (green), chip 4π grey + tag "arc = length".
  L9 a thin 20° amber wedge ghost from 12 o'clock, red tag "20 min ≠ 20°", row `\dfrac{20}{360}\cdot 36\pi = 2\pi`, chip 2π grey.

## Figure 6: the band around three pipes (ex3, try3, ex3-solve1, ex3-solve2, tips L4) — the challenge
Maths coords, y up (same layout as the bank figure c1-709: right angle bottom-left). Centres A = (0,0), B = (8,0), C = (0,6),
radius 2. Dashed triangle ABC with labels 8 (AB, below inside), 6 (AC, left inside), 10 (BC). Scale ~50 px/unit
(bounding box x −2…10, y −2…8 → 600 × 500 px), left half. Right-angle mark at A inside the triangle.
Tangent points (verified in verify.py):
- straight part 1 (along AB): (0,−2) → (8,−2)
- straight part 2 (along BC, outward normal (0.6, 0.8)): (9.2, 1.6) → (1.2, 7.6)
- straight part 3 (along CA): (−2, 6) → (−2, 0)
Arcs (radius 2, counter-clockwise): at A from 180° to 270° (90°); at B from 270° to 413.13° (= 53.13°, 143.13° of arc);
at C from 53.13° to 180° (126.87°). Never show 143.13 / 126.87 / 36.87 / 53.13 anywhere (not spoken).
- **ex3 L1** three grey pipes, then the band draws around them (slate, 6 px), label "r = 2" violet on pipe B (a radius drawn).
  L2 dashed triangle of centres with 6, 8, 10; "?" chip on the band. L3–L4 choice chips 24 + 2π, 24 + 4π, 36 + 4π, 24 + 8π,
  48 + 4π (A–E; chips appear as read across the two lines).
- **ex3-solve1** L1 the band splits visually: straight parts stay dark slate, curved parts turn green (arcs). L2 at straight part 1: radii from A to (0,−2) and from B to (8,−2), right-angle marks at both
  tangent points. L3 rectangle A, B, (8,−2), (0,−2) tints pale violet, the two radii tagged 2; tag "rectangle". Repeat the
  rectangle quickly (lighter) on the other two sides (so all 6 radii are drawn). L4 the straight parts get labels 8, 10, 6
  (same as the sides), row `6 + 8 + 10 = 24`. Do NOT show 24 before L4.
- **ex3-solve2** rows right, one per line:
  L1 the three green arcs pulse; "?" amber at each pipe's arc angle.
  L2 zoom/inset on pipe B: around centre B show four angles in turn — right-angle mark (radius to (8,−2) vs side BA),
  amber-dashed interior angle of the triangle at B labelled "triangle's angle", right-angle mark (radius to (9.2,1.6) vs side
  BC), and the arc's angle (amber, solid) labelled "arc's angle"; a full-turn ring chip `360^\circ`.
  L3 row `\text{arc's angle} = 360^\circ - 90^\circ - 90^\circ - \text{triangle's angle}`, then
  `= 180^\circ - \text{triangle's angle}`.
  L4 pipe A: its arc is visibly a quarter circle; row `180^\circ - 90^\circ = 90^\circ` ✓, tag "quarter circle".
  L5 row `3\times180^\circ - (\text{triangle's 3 angles})`, then the triangle's three angles flash and show `= 180^\circ`.
  L6 row `540^\circ - 180^\circ = 360^\circ` — THEN the strong motion beat: the three arc wedges (sector from each centre to
  its arc, green rim + light green tint, each its own outline while it moves) slide by pure translation (~35 frames each, one
  at a time: A, then B, then C) to one common centre on the right panel (e.g. screen x ≈ 1450, y ≈ 620, at the same scale), where
  their angle ranges (180–270, 270–413.13, 413.13–540) tile exactly one full circle. Label "one full circle".
  L7 row `2\pi\cdot 2 = 4\pi`, then `24 + 4\pi` — answer reveal, chip 24 + 4π green, chime at END of line. Do NOT show
  4π or 24 + 4π before L7.
  L8 chips 24 + 2π grey + tag "r = 1", 24 + 8π grey + tag "r = 4 (diameter)". L9 chip 48 + 4π grey + tag "sides twice".
  L10 chip 36 + 4π grey + tag `24 + 3\times4`; the straight parts flash with "= side" tags.

## Traps, tips, summary
- **traps** (each a small card with its figure re-used small, wrong move red, right move green):
  L1 Figure 4 small: red `4\pi` ✗ "crust only", green `18 + 4\pi` ✓ (radii flash violet).
  L2 Figure 4: a diameter line across the ghost pizza labelled 18 with red ✗ `r = 18 \Rightarrow 8\pi`, green `r = 9 \Rightarrow 4\pi`.
  L3 Figure 5 small: arc glows green `4\pi` "length", sector tints blue `12\pi` "area" — side-by-side tags.
  L4 Figure 5: red `20^\circ` ✗ wedge vs amber `120^\circ` ✓ sector; row `\dfrac{20}{60}\ \text{of a turn}`.
- **tips** L1 heading "Friendly angles". L2 five mini pizzas in a row, each with its sector tinted blue and amber angle:
  90° → `\dfrac14`, 120° → `\dfrac13`, 60° → `\dfrac16`, 45° → `\dfrac18`, 30° → `\dfrac1{12}`, each appearing as said.
  L3 mini clock: minute hand ticks one minute with chip `6^\circ` per minute; hour hand moves one hour with chip `30^\circ` per hour.
  L4 Figure 6 small with the three arc wedges assembled into one circle, plus a second tiny example: four equal logs on a
  square with a band, its four quarter-circle corners glowing (no numbers). Pill "equal pipes, all touching the band".
- **summary** (the screenshot frame): formula card (Figure 2 small + the fraction, arc, area and perimeter rows big).
  L4 three mini reminders appear: "Pizza: area + perimeter", "Clock: time → angle", "Band: arcs = one circle".
  Last line = `<SignOff start={at(scene, 4, 0.6)} text="Go grab a slice!" />` (`at` is 0-based: that's line 5), started
  late so the card is readable first.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `It's Just a` / `Fraction!` (96 px; check the 560 px column), figure: the
8-slice pizza from Figure 3 with S1–S3 pulled out together (blue cheese tint, green crust, amber 135° arc, NO number) and the
card `\dfrac{\theta}{360}` small under it. No example answers (no 18π, 4π, 12π, 24 + 4π).

## Meta
Already written: `videos/2026-11-12-arcs-and-sectors/meta.json` (title, description without chapters: add the chapter list
from `tts.py` after the third description line, before the MAA footer; pinned comment = Example 2; short block).
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-arcs-and-sectors <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
Write the short narration yourself (math-short SKILL rules, ~30–40 s), these four scenes:
- **hook** (~3 s) "AMC eight formula! What fraction of the pizza is one slice?" Frame 0 = Figure 3's 8-slice pizza big
  (≈ 110 px/unit) centred, with the card `\dfrac{\theta}{360}` (96 px) above at y ≈ 385. No fade-in.
- **proof** (15–18 s, re-laid out big): S1 spins onto S2 (whoosh), all 8 match; S1 tints blue + `\dfrac18`; 8 tips = 360°,
  each 45°, `\dfrac{45}{360}=\dfrac18` ✓; three slices together 135°, `\dfrac{135}{360}=\dfrac38` (zoom 1.4 on the slices and
  back); the formula rows `\text{arc}=\dfrac{\theta}{360}\cdot2\pi r`, `\text{area}=\dfrac{\theta}{360}\cdot\pi r^2`.
  Something changes every 2–3 s.
- **use** (~8 s) Example 1's crust: slice r = 9, 80°; rows `\dfrac{80}{360}=\dfrac29`, `2\pi\cdot9=18\pi`,
  `\dfrac29\cdot18\pi=4\pi`; answer chip `4\pi` pops on the spoken "four pi" (riser 31 frames before, chime at line end).
- **reveal** (~5 s) "Save this for the AMC 8! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's pizza + card, same place (clean loop).
Every number in the short comes from the long video (8, 45, 360, 1/8, 135, 3/8, 9, 80, 2/9, 18π, 4π), checked in verify.py.
Do NOT use Example 2's or 3's answers (12π, 24 + 4π) in the short.
