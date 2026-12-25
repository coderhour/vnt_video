# Build brief: 2026-12-24-cone-rolls-about-tip
AMC 8-style, `amc_practice_amc8_geometry_template:c1-718` (level 4). Answer **4** (choice C, index 2). Variant (slant 20, base 8 across) answer **5**.
Nearest videos `2026-12-14-triangle-laps-square`, `2026-10-30-rolling-ring`: NEAR (only the rolling topic); all figures here are new.
Prompt (verbatim): "A paper cone lies on its side on a table and rolls around its tip, which stays in one place. The slanted side of the cone is 12 cm
long and its base has a radius of 3 cm. How many full turns does the cone make about its own center line before it first returns to where it started?"
Choices A–E: 2, 3, 4, 6, 8. No bank figure.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene. Px on 1920×1080, y down, stage above y ≈ 860. Shown == said:
no extra numbers. Choice row and prompt card on by ~8 s. try1 / try2: PauseCard, `<Countdown seconds={5}>`, question and figure stay.

## Figures (cone `#7b61ff` at 25% fill, edge `#333`; stripe `#f59e0b`; path circle dashed `#0cc281`)
- **Side view, pre-pause, OFF-scale** (intro, question, asked, try1; chip "Not to scale"): cone lying on a table line, slanted side flat on the table,
  420 px long, base radius 160 px (base = a narrow ellipse at the right end, tilted square to the center line). Labels "12 cm" along the table, "3 cm" base radius.
- **Top view, after the pause, TRUE scale 25 px per cm**: tip fixed at (620, 470), path circle radius 300. Contact line = 300 px from the tip to the circle.
  Cone from above: base ellipse centered 281 px out along the contact direction (half-width 19 px along it, 75 px across), tip lines tangent to it.
  Rolling: when the contact line turns by θ around the tip, the cone spins 4θ about its center line, the opposite way. The stripe is on the
  table (drawn dashed, seen through the cone) at θ = 0, 90, 180, 270, 360 degrees only.
- **Flat paper**: slice of radius 300 px, angle exactly 90°, straight edges "12", curved edge "6π".

## Not on screen before
- Pre-pause: no path circle, no 24π, 6π, no turn counter, no full trip (intro: less than half a turn, chip on).
- `sol1-turn` L4: 4 as the result, ✓ on C, four stripe marks on the circle. `variant-answer` L4: 5 as the result. Quarter slice only in sol2.

## Scenes
- **intro**: side view at frame 0, rocks forward a little; curved arrow around the tip.
- **question**: L2 pin on the tip. L3 labels 12, 3. L4 highlight "full turns", "center line". L5 chips pulse in order.
- **asked**: L1 center line drawn, tip to middle of the base. L2 stripe painted on the contact line; one small roll lifts it off the table.
- **sol1-path**: top view. L1 rim glows. L2 pin "tip stays". L3 segment "12" from tip to rim. L4 the circle draws, radius 12. L5 `2π × 12 = 24π`.
- **sol1-turn**: L1 the base face-on at the right, radius 3, `2π × 3 = 6π`. L2 the cone rolls a quarter of the circle; that arc turns orange, "6π", tag "1 turn".
  L3 `24π ÷ 6π =`. L4 `= 4` big, C green ✓, chime at line end. L5 the other three arcs roll out; stripe down at the start.
- **sol2**: L1 cut along the stripe, base drops off, side unrolls flat. L2 edges "12". L3 curved edge "6π". L4 ghost of the full circle, "24π", slice = ¼.
  L5 top view: the cone rolls over one slice, leaving it tinted. L6 four slices fill the circle. L7 tip pill.
- **traps** (red cards): L1–L2 A 2: `12π ÷ 6π`, half the circle red, then the whole. L3–L4 E 8: a circle with radius 24 against ours; diameter bar 24, radius 12.
  L5 B 3: 18π of the circle covered, a quarter still open. L6 D 6: `6 × 6π = 36π`, runs past the start.
- **variant**: side view again, OFF-scale (slant 420, base radius 130), labels "20 cm" and "8 cm" ACROSS the base.
- **variant-answer**: L1 `8 ÷ 2 = 4` as a radius mark, `2π × 4 = 8π`. L2 circle of radius 20, `2π × 20 = 40π`. L3 `40π ÷ 8π =`. L4 `= 5` green. L5 the 2π's fade, `20 ÷ 4`.
- **recap**: L1 circle + slanted side as radius. L2 "turns = path ÷ rim". L3 `<SignOff text="Keep on spinning!" />`.

## Traps
2 = half the path (bank note). 8 = twice the slant as radius (bank note). 3 = the base's radius. 6 = the base's width (both just numbers from the figure).

## Thumb
Hook **"Count the Spins?"** (last word red). Off-scale side view of the cone, big, tip pinned, curved arrow around the tip. Labels 12 and 3 only.
No path circle, no slices, no answer.
