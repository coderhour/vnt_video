# Build brief: 2026-12-24-cone-cup-two-lines
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-937` (level 4). Answer **57** (choice C, index 2). Variant (135 mL, 1/3 → 2/3) answer **35 mL**.
Nearest by wording (`2026-12-01-last-digit-up-front`) is unrelated: NEAR. The cone cup drawing in `2026-11-11-area-volume-scaling` (Example 2) can be copied.
Prompt (verbatim): "A paper cup is a cone with its point at the bottom, as shown. When full, it holds \(192\) mL. Water fills it to half its height. How many more mL of
water are needed to fill it to \(\frac{3}{4}\) of its height?" Choices A–E: 24, 48, 57, 81, 96.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene. Px on 1920×1080, y down, stage above y ≈ 860. Shown == said:
no extra numbers. Choice row and prompt card on by ~8 s. try1 / try2: PauseCard, `<Countdown seconds={5}>`, question and figure stay.

## Figures (cup outline `#333`, water `#3b82f6` at 35%, second line dashed `#7b61ff`)
- Cup: point (600, 760), rim ellipse centered (600, 260), 250 px half-width, height 500 px. Water width at height h is always 250 · h/500 on each side.
- **Pre-pause, OFF-scale** (chip "Not to scale"): water at 42% of the height, dashed line at 80%, labels "½" and "¾" on brackets from the point. Don't use the bank figure (to scale).
- **After the pause, TRUE**: water at 50% (y 510, half-width 125), dashed line at 75% (y 385, half-width 187.5). Steps at y 635, 510, 385, 260.
- **Variant, OFF-scale**: water 26%, dashed line 74%, labels 1/3 and 2/3; true thirds in variant-answer.

## Not on screen before
- Pre-pause: no 1/8, 27/64, no equal-step marks. `sol1-half` L5: 24 as water. `sol1-more` L3: 81 as water. `sol1-more` L5: 57 as the answer, ✓ on C.
  Parts (1, 8, 27, 64) only in sol2. `variant-answer` L4: 35.

## Scenes
- **intro**: cup with water at frame 0; a pitcher or drops above.
- **question**: L2 "192 mL" on the full cup. L3 label ½. L4 label ¾ and the band between glows. L5 chips pulse in order.
- **asked**: L1 brackets measured from the point. L2 only the band stays tinted.
- **sol1-half**: L1 water lifts off as its own small cone beside the cup. L2 height bar ½, straight sides glow, width bar ½. L3 top ellipse with two arrows (side to side, front to back).
  L4 `½ × ½ × ½ = 1/8`. L5 `192 ÷ 8 = 24`, "24 mL" on the water.
- **sol1-more**: L1 water rises to the dashed line, bars ¾. L2 `¾ × ¾ × ¾ = 27/64`. L3 `192 ÷ 64 = 3`, `3 × 27 = 81`. L4 `81 − 24 =`. L5 `= 57 mL`, C green ✓, chime at line end.
- **sol2**: L1 four step lines, first step "1 part". L2 "8" at two steps. L3 "27", "64" at three and four steps (totals up to each line, not per layer). L4 `192 ÷ 64 = 3` mL per part.
  L5 lines ½ = 2 steps, ¾ = 3 steps. L6 `27 − 8 = 19`. L7 `19 × 3 = 57`. L8 tip pill.
- **traps**: L1 B 48: `¼` of the height = `¼` of the cup, red. L2 the four layers side by side, wider ones higher. L3 D 81: whole water to the line, the lower part greyed.
  L4 A 24: lower water. L5 E 96: half cup vs. the true `1/8`.
- **variant-answer**: L1 three true steps, `3 × 3 × 3 = 27`. L2 `135 ÷ 27 = 5`. L3 `8 − 1 = 7`, `7 × 5 =`. L4 `= 35 mL` green. L5 bars 5 mL → 40 mL, "× 8".
- **recap**: L1 rising water with height and width arrows. L2 "fraction of water = height fraction, three times multiplied". L3 `<SignOff text="Happy pouring!" />`.

## Traps
48 = water in step with height (bank note). 81 = total at ¾ (bank note). 24 = starting water. 96 = half of the full cup.

## Thumb
Hook **"Keep Pouring?"** (last word red). The off-scale cone cup, big, water and dashed line, "½" and "¾". No layers, no mL result.
