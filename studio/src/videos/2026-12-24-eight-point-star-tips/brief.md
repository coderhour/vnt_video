# Build brief: 2026-12-24-eight-point-star-tips

Question `amc_practice_amc8_mixed_template:c1-652`. Answer **45°** (choice C, index 2). Variant (nine points, second point after): **100°**.
Parent: `2026-11-17-star-seven-tips` (same ant, wedge, arc and dashed-line components). Big differences: the points are EVEN, we want ONE tip (not the sum),
and the circle solution comes first.
Prompt (verbatim): "Eight points are evenly spaced on a circle. A star is drawn by joining each point to the third point after it, going around the circle, as shown. What is the measure, in degrees, of the angle at each tip of the star?"
Choices: A 30, B 36, C 45, D 60, E 90. Lines are 1-based inside a scene. `narration.json` and `verify.py` are the contract.

## Figures
- Circle: centre (524, 454), R 352, as the parent. Point i of n at −90° − (360°/n)·(i−1): point 1 on top, numbers going COUNTERCLOCKWISE on screen.
  8 points: 1 (524, 102), 2 (275, 205), 3 (172, 454), 4 (275, 703), 5 (524, 806), 6 (773, 703), 7 (876, 454), 8 (773, 205).
- Star lines: 1-4, 4-7, 7-2, 2-5, 5-8, 8-3, 3-6, 6-1. This is the bank's own figure and must stay true; it carries no labels before the pause
  (no degree marks, no numbers), so nothing gives the angle away.
- Tip wedge green `#0cc281`, turn violet `#7b61ff`, arc 4→6 (through 5, at the bottom) amber.
- Nonagon star (variant): same rule with n = 9, lines i to i + 2.

## Must not be on screen early
- `45` as a tip and the green chip C: first on sol1 L10. **Don't label a gap "45°" before the reveal** (the voice counts gaps as fractions for that reason);
  gap = 45° first appears in traps L5.
- Point numbers from sol1 L1. `90°` arc on sol1 L6; sol1 L9 shows `90° ÷ 2 =` with no result.
- Variant and try2: star and question only. Gap 40° on variant-sol L2, `200° ÷ 2 =` on L3, `100°` on L4.

## Scenes (parent scene → what changes)
- **intro**: 8 dots, the star draws line by line, one tip glints. Chip "how sharp?". No points slide (the parent's hook).
- **question**: prompt and chips A–E up by L2 with the figure. L3 flashes 1→4 with hops "1, 2, 3" (hop marks only). L4 pulses the 8 wedges, L5 the chips.
- **asked**: L1 zoom on the top tip. L2 the wedge hops round all 8 tips, "all the same".
- **try1**: as the parent.
- **sol1** (10 lines; the parent's sol2 L0–L4 with new numbers): L1 numbers 1–8. L2 lines 1-4 and 1-6. L3 arc 4→6 lit. L4 "whole circle = 360°".
  L5 gap ticks 4-5, 5-6, `2/8 = 1/4`. L6 `360 ÷ 4 = 90°`. L7 rule card "½ × arc". L8 mini semicircle figure, 180° → 90°. L9 `90° ÷ 2 =`. L10 `45°`, ✓ chip C.
- **sol2** (5 lines): L1 ant 1→4→7→2→5→8→3→6→1. L2 as the parent. L3 line 1-4 is copied and spun about the CENTRE onto 4-7, "3 gaps".
  L4 `8 × 3 = 24 gaps = 3 laps`. L5 `3 × 360 = 1080°`.
- **sol2-tip** (7 lines): L1–L3 the parent's sol1-tip L0–L2 at tip 1 (the ant arrives on 6→1, leaves on 1→4). L4 `8 × 180 = 1440`. L5 `1440 − 1080 = 360`.
  L6 `360 ÷ 8 = 45°`. L7 "when to use it" pill.
- **traps** (6 lines), one card per choice:
  - L1 E 90: arc 90° ✓, tip = 90° ✗, "half!".
  - L2–L3 B 36: five-point star, arc `360 ÷ 5 = 72`, half 36, "5 points, not 8".
  - L4–L6 A 30 and D 60: "30 needs arc 60", "60 needs arc 120"; `360 ÷ 8 = 45°` per gap, then a ruler of gaps 45, 90, 135 with 60 and 120 landing between the marks.
- **variant** (2 lines), **try2**: the 9-point star, card "9 points, each joined to the 2nd after it. Angle at each tip?".
- **variant-sol** (7 lines): L1 numbers 1–9, lines 1-3 and 1-8. L2 arc 3→8, 5 gaps, `360 ÷ 9 = 40°`. L3 `5 × 40 = 200°`, `200 ÷ 2 =`. L4 `100°`, chime.
  L5 `9 × 2 = 18 = 2 laps`, `720°`. L6 `1620 − 720 = 900`. L7 `900 ÷ 9 = 100°`.
- **recap** (3 lines): L1 rule card. L2 "count gaps → degrees → half". L3 `<SignOff text="Stay sharp!" />`.

## Thumb
Hook **"Guess the Angle"**. Figure: the 8-point star, big, one tip filled green with a "?°" label. No other numbers, no point numbers.

## As built (where it differs)
- Circle centre (524, 470), R 280, so the numbers and turn wedges stay clear of the chapter pill and the 2-line captions. Each number sits 45° off its radius, away from the turn wedge.
- question L3: the hop bumps carry the counts 1, 2, 3 (they are not point numbers). asked and try1 show the question and the choices too.
- sol2 L4: `8 × 3 = 24 gaps`, then `24 ÷ 8 = 3 times around` (no chained equation); variant-sol L5 likewise.
- sol1 L10: "45°" is also written in tip 1; no answer bubble, the ✓ is on chip C.
- sol1 L8: the small semicircle figure stays up until "ninety" in L9. traps: card E swaps to card B on "thirty-six", not at the start of L2.
