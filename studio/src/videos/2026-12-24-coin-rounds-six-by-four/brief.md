# Build brief: 2026-12-24-coin-rounds-six-by-four
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-522` (level 4). Answer **20 + 2π** (choice B, index 1). Variant (radius 2, 10 by 3) answer **26 + 4π**.
Nearest: `2026-11-18-disc-rolls-in-square` (inside, an area): NEAR. Useful scenes: `2026-12-24-coin-around-square` sol1-path (same center path; it counts turns).
Prompt (verbatim): "A coin with radius \(1\) rolls around the outside of a \(6\) by \(4\) rectangle, always touching it, until it returns to where it started.
How far does the center of the coin travel?" Choices A–E: 20 + π, 20 + 2π, 20 + 4π, 28 + 2π, 28 + 4π. The bank figure is to scale: don't use its proportions pre-pause.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene. Px on 1920×1080, y down, stage above y ≈ 860. Shown == said:
no extra numbers. Choice row and prompt card on by ~8 s. try1 / try2: PauseCard, `<Countdown seconds={5}>`, question and figure stay.

## Figures (rectangle fill `#f1f3f5`, edge 6 px `#333`; coin `#7b61ff` 25% with a center dot; center path `#0cc281` 6 px)
- **Pre-pause, OFF-scale** (intro to try1; chip "Not to scale"): rectangle 400 × 280 px, coin radius 120 px on the top side. Labels 6, 4, 1.
- **After the pause, TRUE scale 75 px per unit**: rectangle 450 × 300 centered (700, 460): x 475–925, y 310–610; coin radius 75. Center path: four straights
  75 px outside the sides + four quarter circles of radius 75 centered on the rectangle's corners.
- **Variant, OFF-scale**: rectangle 420 × 160 px, coin radius 110 px, labels 10, 3, 2, same chip.
- On a side the coin spins (distance ÷ drawn radius), clockwise when it goes clockwise; at a corner it turns 90° about the corner point.

## Not on screen before
- Pre-pause: no center path, no quarter circles, no 20 or 28 outside the choice row. The intro rolls along part of the top side only, with no trail.
- `sol1-total` L2: ✓ on B. The outer 8 by 6 rectangle: sol2 only. `variant-answer` L4: 26 + 4π.

## Scenes
- **intro**: coin on the top side at frame 0, its center dot pulses, then the coin starts to roll. No trail.
- **question**: L2 labels 1, 6, 4. L3 lap arrow. L4 "center" highlighted, chips pulse in order.
- **asked**: L1 the edge greys out, the center dot pulses. L2 a pencil icon on the dot.
- **sol1-sides**: L1 bracket "1" from edge to center. L2 coin rolls the top side, green segment "6". L3 the other sides' segments light, `6 + 4 + 6 + 4 = 20`; corners still open.
- **sol1-corners**: zoom on the top-right corner. L1 coin on top, center above the corner point. L2 tips around the point. L3 radius "1" sweeps with it.
  L4 quarter circle glows. L5 all four quarters slide together into one circle. L6 `2π × 1 = 2π`.
- **sol1-total**: L1 `20` and `2π` side by side, "?" for the sum. L2 `20 + 2π`, B green ✓, chime at line end. L3 small note "2π: a little more than 6", "total: a bit over 26".
- **sol2**: L1 dashed outer rectangle 600 × 450 px. L2 "8", "6", `2 × (8 + 6) = 28`. L3 the green path inside it, rounded. L4 the two pieces of length 1 at each corner turn red and fade,
  "8". L5 `28 − 8 + 2π`. L6 `= 20 + 2π`. L7 tip pill, "shorter than 28".
- **traps**: L1 A: two quarters missing, then four. L2 C: a second red circle, crossed out. L3–L4 D: each straight stretched by 2, `20 + 8 = 28`; the stretch turns grey at the
  corner. L5 E: cards C and D together.
- **variant-answer**: L1 `10 + 3 + 10 + 3 = 26`. L2 quarters join, `2π × 2 = 4π`. L3 "?" L4 `26 + 4π` green. L5 a small and a wide coin on the same sides: straights equal.
- **recap**: L1 straights, then the arcs joining. L2 corner point with the coin's radius. L3 `<SignOff text="See you on the next lap!" />`.

## Traps
20 + π = half a circle (note). 20 + 4π = two circles (note). 28 + 2π = coin's width added to each side (note). 28 + 4π = both of the last two.

## Thumb
Hook **"Follow the Dot?"** (last word red). Off-scale rectangle with the coin on top, center dot bright, labels 6, 4, 1. No path, no arcs, no choices.
