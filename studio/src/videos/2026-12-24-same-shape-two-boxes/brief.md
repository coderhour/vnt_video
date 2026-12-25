# Build brief: 2026-12-24-same-shape-two-boxes

Question `amc_practice_amc8_geometry_template:c1-674` (level 4). Answer **C = 160** (index 2). Variant answer **56**. Parent (NEAR): `2026-12-15-pyramid-midpoint-plane` (topic only; draw everything new; for a box drawing see `2026-11-17-box-volume-area`).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed per scene (L0 = first). 1920×1080, y down, stage above y ≈ 860, maths ≥ 48 px.
Badge "AMC 8-style". Pauses hold 5 (`<Countdown seconds={5}>`), question card still visible. SFX: tick on pauses, chime at the END of the two reveal lines.

Prompt (verbatim): "Two boxes have the same shape. The smaller box has volume \(54\) and surface area \(90\). The larger box has volume \(128\). What is the surface area of the larger box?"
Choices: A 120, B 150, C 160, D 164, E 180.

## Not on screen too early
- 160: only as choice C before sol1-area L4 (L3 shows `10 × 16 =`, no result). No ✓ on C before then.
- k, 4/3 and any edge length: nothing before the pause. Edges 3, 3, 6 not before sol2 L1; 4, 4, 8 not before sol2 L4.
- 56: not before variant-answer L4 (L3 shows `14 × 4 =`).

## Figure before the pause (OFF scale)
Two cardboard boxes drawn as cuboids with generic edges 150 × 190 × 260 px and 240 × 304 × 416 px (every edge × 8/5, NOT 4/3; as a ruler it gives 230, near no right choice).
Neither has a square end. Tag "not to scale". Labels: small "volume 54, surface 90"; large "volume 128, surface ?".

## Scenes
- **intro**: small and large box, no numbers; a sheet of cardboard slides toward the big one.
- **question**: L0 name line, nothing new. L1 both boxes. L2 small labels. L3 large labels, `?` pulses. L4–L5 choices one by one.
- **asked**: L0 left chip "volume = how much fits inside" (box fills with cubes), right chip "surface = 6 faces" (net unfolds). L1 the small box grows into the big one, three edges each tagged `× same number` (the letter k comes in the next scene).
- **sol1-ratio**: L0 `k`, three matching edge pairs with arrows `× k`. L1 `V = length × width × height`, a k drops under each. L2 `k × k × k = 128/54`. L3 `= 64/27`. L4 `4×4×4 = 64`, `3×3×3 = 27`. L5 `k = 4/3` boxed.
- **sol1-area**: L0 one face lights up, two k's on its two edges, third k greyed. L1 `4/3 × 4/3 = 16/9`. L2 `90 × 16/9`. L3 `90 ÷ 9 = 10`, `10 × 16 =`. L4 `160`, C badge, confetti.
- **sol2** (new true-scale boxes, 3×3×6 at 55 px per unit with unit grid lines): L0 `? × ? × ? = 54`. L1 the box, `3×3×6 = 54`. L2 faces 9, 18, 18 (pairs coloured alike), `45`, `× 2 = 90` ✓. L3 square end highlighted, "long edge = 2 × short edge". L4 box 4×4×8 at the same 55 px, `= 128` ✓. L5 faces 16, 32, 32, `80 × 2 = 160`. L6 chip "any box that fits → same answer" (other real edge lengths also give V 54, S 90; the scale rule covers them).
- **traps** (red cards): L0 A `90 × 4/3 = 120`. L1 a square face stretched one way (wrong), then both ways. L2 B `90 + 30 + 30 = 150`. L3 a face as a unit square: strip 1/3 on the right, strip 1/3 on top, the missing corner 1/3 × 1/3 = 1/9 flashes, "10 more". L4 D `128 − 54 = 74`, `90 + 74 = 164`. L5 cube icon + square icon, ✗. L6 E `90 × 2 = 180`. L7 two bars: volume × 64/27 is longer than surface × 16/9.
- **variant**: large box "volume 81, surface 126", small box "volume 24, surface ?" (off scale again, no edges). **try2** pause.
- **variant-answer**: L0 `81/24 = 27/8`, `k = 3/2`. L1 `3/2 × 3/2 = 9/4`. L2 arrow large → small, `÷ 9 × 4`. L3 `126 ÷ 9 = 14`, `14 × 4 =`. L4 `56`. (Real boxes behind it: 3×3×9 and 2×2×6; may be shown after L4.)
- **recap**: L0 "volume: k × k × k" and "surface: k × k". L1 `<SignOff start={at(scene, 1, 0.55)} text="Keep growing!" />`.

## Traps in one line each
A 120 scales by k once · B 150 adds a third twice, misses the corner (10) · D 164 adds the volume difference 74 · E 180 doubles, as the volume roughly doubles.

## Thumb
Chip "AMC 8 Practice", hook **"Bigger Box, How Much Paper?"**; figure: the off-scale pair, "54 → 128" on the volumes, big `?` on the large box. No 160, no 120, no 4/3.
