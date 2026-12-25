# Build brief: 2026-12-24-petals-in-square-6

Question `amc_practice_amc8_mixed_template:c1-812` (level 5). Answer **18π − 36** (choice B, index 1). Variant (side 8) answer **32π − 64**.
Parent: `2026-10-30-half-circle-petals` (TWIN: side 4 there, and it asked for the part OUTSIDE the petals).
`narration.json` (50 lines) and `verify.py` are the contract. Line numbers are 1-based within a scene (`at()` is 0-based). Coordinates in px on
1920×1080 (y down), stage above y ≈ 860. Numbers ≥ 48 px. Parent code: `studio/src/videos/2026-10-30-half-circle-petals/Composition.tsx` ("parent" below): copy its helpers,
change its numbers, and never import its data arrays unchanged. Pauses are `hold: 5` here (parent 10+): `Countdown seconds={5}`.
Everywhere: chip "AMC 8-style", "Level 5"; drop the parent's "Vantee" wordmark in the intro (the name line is question L1).

Prompt (verbatim): "Inside a square with side length \(6\), a semicircle is drawn inward on each side, as shown. The semicircles overlap in four
petals. What is the total area of the four shaded petals?"
Choices: A 9π − 18, B 18π − 36, C 18π − 18, D 36π − 72, E 36π − 36.

## The big change from the parent
**Colours swap: here the PETALS are shaded (violet `SHADE`), the rest of the square is white.** Give `Figure` a mode that fills the four `petal(S, k)`
paths and leaves the square white. Every parent label "white petals", "shaded = square − petals", "Petals? Not asked!" is FALSE here: remove.
`S = 6` everywhere the parent has 4: `P = plane(200, 770, 560/6)` (same 560 px square). Radius 3. Side label "6".

Scale: half circles can't be stretched, so the figure stays true to scale like the bank's. That is safe: no choice is a length, and verify.py asserts
that no length in the figure (6, 3, 8.49, 4.24, 1.76) is nearest to the answer. Before the pause show no dot grid and no unit squares.

## Not on screen too early
- "18π − 36", or a ✓ on B: not before total L4. (18π and 36 as separate parts: also not before total L4.)
- "32π − 64": not before variant-answer L4. "64" alone: L4 too (L3 shows `8 × 8`).

## Scenes
- **intro** (1): parent Intro figure, frame 0: square already there, the four arcs draw in one by one ("half circles"), petals fill violet on "flower".
  Heading "How big are the petals?". No numbers.
- **question** (5): full prompt card + the five choices visible by L2 (by ~8 s), figure with "6" beside it (parent Question layout). L3 arcs pulse,
  L4 petals glow, L5 chips pulse.
- **asked** (3): parent Asked. L1 bottom side blue, "Diameter = 6". L2 amber radius from (3,0) to (3,3), "Radius = 3". L3 two half circles lit, their
  petal outlined; then all four petals glow, row "goal: 4 petals". No area formula here.
- **try1**: parent makePause(6, 5, "Total area of the four petals?") + the choices.
- **split** (4): parent Split. Dashed cuts at 3; labels "3", "3"; text "4 small squares, each 3 by 3"; "One petal in each"; L4 zoom to bottom left.
- **slice** (7): parent Slice/Zoomed with `Z = plane(200, 770, 500/3)`, radius 3: QB centre (3,0), QL centre (0,3), TRI (0,0),(3,0),(3,3).
  L5 the whole circle ghosts in, `whole circle = π × 3² = 9π`, then `quarter circle = 9π/4`. L6 `triangle = 3 × 3 / 2 = 9/2`. L7 boxed `slice = 9π/4 − 9/2`. Use `\dfrac`.
- **total** (5): L1 `petal = 2 × (9π/4 − 9/2) = 9π/2 − 9`. L2 petals numbered 1–4. L3 `4 petals = 4 × (9π/2 − 9)`.
  L4 (reveal) `= 18π − 36`, big, B badge + chime at line END + confetti. L5 `≈ 20.5 ≈ 57% of 36` muted.
- **count** (9): parent Count. L1 half circles light one at a time. L2 `half circle = π × 3² / 2 = 9π/2`. L3 `4 × 9π/2 = 18π`.
  L4 NEW: both diagonals dashed; the bottom triangle fills and its half circle lights around it, then the other three in turn.
  L5 NEW: bottom + top half circles lit, touching at the ringed center point; then left + right. L6 "1" on the white spots, "2" on the petals
  (parent COUNT_SPOTS × 1.5). L7 `18π = square + petals`. L8 `petals = 18π − 36`. L9 pill "Covers it all, overlaps two at a time? Count twice!".
- **traps** (5): five cards like the parent, new mini figures.
  - L1 A: one slice (half) of each petal red; `4 slices = 9π − 18`.
  - L2 C: petals sum with only half the square removed; `18π − 18`, note "took away half the square".
  - L3 D: `2 × (18π − 36)`, note "doubled at the end".
  - L4 E: four full circles of radius 3 spilling out of the square; `4 × 9π − 36`, note "full circles".
  - L5: `C ≈ 38.5`, `D ≈ 41`, `E ≈ 77`, all `> 36`; ✓ on B.
- **variant** (2): parent Variant, side 8, `plane(1150, 770, 540/8)`, question "Total area of the four petals?". No hint pill, no choices.
- **try2**: makePause(8, 5, …).
- **variant-answer** (4): L1 radius 4 drawn. L2 `π × 4² = 16π`, `half = 8π`. L3 `4 × 8π = 32π`, `− 8 × 8`. L4 `32π − 64` big + chime at line end.
- **recap** (3): parent Recap card (its figure with 1s and 2s, petals violet). L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy drawing!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Measure the Flower?"** (last word red), the figure big with violet petals and side "6". No diagonals or cuts, no answer.
