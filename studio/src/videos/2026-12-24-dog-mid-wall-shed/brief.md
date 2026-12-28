# Build brief: 2026-12-24-dog-mid-wall-shed
AMC 8-style, `amc_practice_amc8_mixed_template:c1-823` (level 5). Answer **58π** (choice C, index 2). Variant (shed 16 by 7, leash 14, middle of a long side): **116π**.
Parent: `2026-11-17-goat-rope-shed` (tied at a CORNER → tied at the MIDDLE of a long side). TWIN, app only. Also `2026-12-24-goat-10-barn`.
Prompt (verbatim): "A dog is tied with a \(10\) meter leash to point \(P\), the middle of one long side of a \(12\) by \(4\) meter shed, as shown. The dog must stay outside the shed. What is the area the dog can reach, in square meters?"
Choices A–E: 50π, 54π, 58π, 66π, 100π.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920×1080, stage above y ≈ 860.

## Figure (bank SVG as base: shed seen from above, P on the middle of the TOP long side, labels 12 and 4)
- 35 px per metre, P = (480, 490) (moved down, clear of the chapter pill). Shed x 270–690, y 490–630. "Front" = above the shed on screen; the "back" corners are the two bottom ones.
- Labels INSIDE the shed (12 along the bottom wall, 4 by the right wall), "P" just below its dot, inside the shed, so no label sits on a coloured piece.
- Regions: half circle r 10 `M 130 490 A 350 350 0 0 1 830 490 Z` (green). Right piece, centre corner (690, 490), r 4 = 140 px:
  `M 830 490 A 140 140 0 0 1 690 630 L 690 490 Z` (violet). Left piece, centre (270, 490): `M 130 490 A 140 140 0 0 0 270 630 L 270 490 Z` (amber).
  Both corner pieces end exactly at the back corners (690, 630) and (270, 630).
- **Pre-pause** (intro, question, asked, try1): shed, P, dog (small side-view SVG, not the goat) and a SLACK curved leash labelled "10"; the dog stands
  6.6 shed-metres from P (`IDLE_D`, asserted). No reach region, no "6" on half the wall.
- **Variant**: 26 px per metre, P = (480, 490), shed x 272–688, y 490–672; half circle r 364, corner pieces r 156 (they stop 26 px above the back corners).
  Before variant-answer: shed, P, dog, slack leash "14" only.
- The tight leash never passes through the shed: it sweeps only above the wall, or runs P → front corner → end.

## Not on screen before
- `big` L2: the half circle. `corner` L2–L3: 6 and the leftover 4. `check` L5: 58π as a result, ✓ on C (choice row excepted).
- `variant-answer` L6: 116π; 8, 6, 98π, 9π, 18π only as spoken.

## Scenes (parent scene → change)
- **intro** (Intro): pre-pause figure from frame 0, dog wags, "?" over the grass.
- **question** (Question): L1 P and the leash pulse; card + choices up by ~8 s. L2 12 and 4 pulse. L3 goal, chips pulse. L4 nothing new.
- **asked**: L1 short question card, choices, four "?" round the shed (no exact shape). L2 shed outline pulses. **try1**: PauseCard, countdown 5.
- **big** (Big): L2 leash pulls straight, sweeps from along the wall on the left, over the top, to along the wall on the right; green fills behind.
  L3 short red arrows from P into the shed, each stopped at once. L4 the lower half of the circle as a faint dashed outline, "½". L5 `π × 10 × 10 = 100π`. L6 `½ × 100π = 50π`.
- **corner** (Top, on the right side): L2 wall splits at P, "6 | 6", `12 ÷ 2 = 6`. L3 leash along the wall, `10 − 6 = 4`. L4 the tail at the front right
  corner swings from pointing right (830, 490) down to (690, 630). L5 violet piece fills, "r = 4", quarter-turn mark. L6 `¼ × π × 4 × 4 = 16π/4 = 4π`.
  L7 the same swing mirrored on the left, amber, `4π`.
- **check** (Check): L1 back corner ringed, short wall "4". L2 leash tail "4" laid along it, ends exactly at the ring: "0 m left". L3 the three pieces pulse in turn.
  L4 row `50π + 4π + 4π`. L5 `= 58π`, C green, strong beat, chime at line end.
- **half** (new; use the same figure): L1 dashed vertical mirror line through P. L2 left half fades to grey. L3 right quarter circle r 10 `100π ÷ 4 = 25π`.
  L4 violet `4π`, row `25π + 4π = 29π`. L5 left half mirrors in, `2 × 29π = 58π` green. L6 pill "Mirror line? Do half, then double".
- **traps** (Traps): L1 A green only, both corner pieces red dashed "missed". L2 B one corner piece "missed", `50π + 4π = 54π`. L3 D a half circle of r 4 at each corner
  drawn red, its inner half ON the shed, `½ × 16π = 8π`, `50π + 8π + 8π = 66π`. L4 the short wall flashes, the half over the shed gets ✗. L5 E full circle through the shed ✗.
- **variant** / **try2**: L1 labels 16, 7, 14. L2 P pulses, "Area = ?". Countdown 5.
- **variant-answer**: L1 `π × 14 × 14 = 196π`, `½ → 98π`, half circle. L2 `16 ÷ 2 = 8`, `14 − 8 = 6`. L3 `6 < 7` on the short wall, small gap to the back corner.
  L4 both corner pieces, `¼ × 36π = 9π`, `9π + 9π = 18π`. L5 `98π + 18π`. L6 `= 116π` green, chime at line end.
- **recap**: L1 three coloured pieces. L2 leash bends once at each front corner. L3 `<SignOff start={at(scene, 2, 0.1)} text="See you next time!" />`.

## Traps, one line each
A 50π = half circle only · B 54π = one corner piece missed · D 66π = half circles at the corners · E 100π = full circle, shed ignored.

## Thumb
Chip "AMC 8 Practice", hook **"Where Can It Go?"** (last word red). Shed with 12 and 4, P, dog, slack leash "10", big "?".
No answer, no dashed circle or half circle (the parent's thumb outlines its big region; here a half circle would draw trap A).
