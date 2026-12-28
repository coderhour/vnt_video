# Build brief: 2026-12-24-every-third-point-star

Question `amc_practice_amc8_geometry_template:c1-134`. Answer **10** (choice C, index 2). Variant (four steps, 120° tips): **24**.
Parent: `2026-11-29-star-tip-twenty` (same components). Big difference: the step is GIVEN (three), so there is no k, no "one unbroken path" rule and
no "fewest"; drop every trace of them. The bank has no figure and no choice notes: every figure is ours, trap stories say "what you'd get if".
Prompt (verbatim): "Some points are equally spaced around a circle. Each point is joined to the two points that are three steps away from it around the circle, making a star. Each tip angle of the star is 72°. How many points are there?"
Choices: A 5, B 8, C 10, D 12, E 15. Lines are 1-based inside a scene. `narration.json` and `verify.py` are the contract.

## Figures
- Star circle: centre (560, 465), R 310 (variant answer: centre y 500, so the small hop numbers clear the chapter pill). Point i of n at −90° + (360°/n)·i, clockwise, point 0 on top.
- **Never draw ten points or a ten-point star before sol1-count L7**, nor on the thumb. Before the pause only: the zoomed single tip and the 7-point example.
- Zoomed tip before the pause: draw it OFF-scale, about 55° instead of 72°, with a "72°" label, two lines and a faint circle, NO other points and NO step ticks.
  After the pause use the true 72° (ends at 90° ± 72° from the centre, i.e. 144° apart at the bottom).
- 7-point example: true star, points 0–6, lines i to i ± 3. No angle label (its tips are 25.7°).
- **Draw all n lines i to i + step; never trace a finished star as one pencil path** unless n = 7, 10, 5 or 8: 12 points (step 3) are three squares,
  15 (step 3) three pentagons, and the variant's 24 (step 4) four hexagons. In variant-answer L6 the pencil shows ONE swing only.
- sol1: the two sides of the tip are 3 steps each (violet `#7b61ff`), the far arc is green `#0cc281`.

## Must not be on screen early
- `10` and the green chip C: first on sol1-count L7. L5 shows `5 × 2 steps` with no result; L6 "points = steps".
- 144° on sol1-arc L4; 2/5 and 3/5 on sol1-count L2; 36° on sol1-count L8.
- Variant and try2: only the question and an off-scale tip marked 120° (draw about 100°). `3 × 8` on variant-answer L4, `24` on L5.

## Scenes (parent scene → what changes)
- **intro**: on a short piece of arc with a few fading dots, hops "1, 2, 3" land, a pencil draws the line, and it repeats once. Dots fade at both ends so nothing can be counted.
- **question**: prompt card and chips A–E, all up by L2. L3 highlights "three steps away", L4 "72°" and "How many points", L5 pulses the chips.
- **asked**: L1 7 points, from the top "1, 2, 3" each way, two lines. L2 the other lines draw. L3 goal card "every tip = 72° · how many points?".
- **try1**: question card and chips on the left, the off-scale tip in the middle, the countdown on the right (try2 the same).
- **sol1-arc** (4 lines): the parent's L1–L4; ends labelled "3 steps before" / "3 steps after"; rule card "½ × arc"; `72° → 144°`.
- **sol1-count** (9 lines): L1 circle cut in 5 equal coloured arcs, `360 = 5 × 72`. L2 two arcs = the far arc, `2/5`; the others `3/5`.
  L3 three step ticks on each side of the tip, "6 steps". L4 `3/5 = 6 steps`, `1/5 = 2 steps`. L5 `5 × 2 steps`. L6 dots land only at the ends of the six steps beside the tip; the far arc stays bare (no ten dots yet).
  L7 `10 points`, ✓ chip C, chime, the star draws itself. L8 `360 ÷ 10 = 36`, `10 − 6 = 4 steps`. L9 `4 × 36 = 144`, half `72°` ✓.
  The five arcs must start at an end of the far arc: point 3 → 7 is the far arc (4 steps = 2 pieces), then 7 → 9 → 1 → 3.
- **sol2** (6 lines): 10-point star. L1 pencil 0 → 3. L2 `180 − 72 = 108`. L3 line 0–3 is copied and spun about the CENTRE onto 3–6. L4 `3 steps = 108°`, `1 step = 36°`.
  L5 `360 ÷ 36 = 10`. L6 "when to use it" pill.
- **traps** (7 lines), one card per choice, each with its small true star; a card stays until the next choice is named (results ≥ 2 s):
  - L1–L3 A 5: `360 ÷ 72 = 5`; 5 points, "3 one way = 2 the other way"; tip 36°.
  - L4–L5 E 15: `6 steps = 2/5?` struck, "→ 1 fifth = 3, 5 × 3 = 15" in red, "3/5"; then `15 − 6 = 9`, step 24°, tip 108°.
  - L6 B 8: `8 − 6 = 2`, step 45°, arc 90°, tip 45°.
  - L7 D 12: `12 − 6 = 6`, half the circle, tip 90°.
- **variant** (2 lines), **try2**: card "Join points FOUR steps apart. Each tip is 120°. How many points?".
- **variant-answer** (6 lines): L1 `240°`. L2 `2/3`, `1/3` left. L3 4 + 4 = 8 steps. L4 `3 × 8`. L5 `24`, chime, the 24-point star. L6 (the pencil fades before the four hop numbers land) `180 − 120 = 60`, `60 ÷ 4 = 15`, `24 × 15 = 360`.
- **recap** (3 lines): L1 the parent's card. L2 "sides of the tip fill the rest". L3 `<SignOff text="Happy drawing!" />`.

## Thumb
Hook **"Jump 3. Repeat."**. Figure: a fading arc of dots with one line that jumps three, hop marks 1, 2, 3, and a big "72°" tip. Never ten dots, no whole star.
