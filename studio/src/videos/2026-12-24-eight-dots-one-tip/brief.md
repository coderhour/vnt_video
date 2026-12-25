# Build brief: 2026-12-24-eight-dots-one-tip

AMC 8-style, question `amc_practice_amc8_geometry_template:c1-108` (level 4). Answer **45°** (choice B, index 1). Variant (12 points, five steps): **30°**.
Prompt (verbatim): "Eight points are equally spaced around a circle. Each point is joined to the two points that are three steps away from it, making the star shown. What is the angle at each tip of the star?"
Choices: A 30°, B 45°, C 60°, D 90°, E 135°.
Reuse the scenes of `2026-11-17-star-seven-tips` (ant, wedge, arc, dashed line). `2026-12-24-eight-point-star-tips` is the same star (chips and letters differ): share its scenes if it is built first.
Lines are 1-based inside a scene. `narration.json` and `verify.py` are the contract.

## Figures
- Circle centre (524, 454), R 352. Point i of n at −90° − (360°/n)·(i−1): point 1 on top, numbers COUNTERCLOCKWISE on screen.
  8 points: 1 (524, 102), 2 (275, 205), 3 (172, 454), 4 (275, 703), 5 (524, 806), 6 (773, 703), 7 (876, 454), 8 (773, 205).
- Star lines: 1-4, 4-7, 7-2, 2-5, 5-8, 8-3, 3-6, 6-1 (the bank's own true figure). No labels, point numbers or degree marks before the pause.
- Tip wedge green `#0cc281`, turn violet `#7b61ff`, arc 4→6 (through 5) amber, long arc 4→1→6 red.
- Variant star: same rule, n = 12, lines i to i + 5 (one closed path through all twelve points).

## Not on screen early
- 45 as a tip and a green chip B: first on sol1 L10. "45°" as a gap: first on traps L4. sol1 L9 shows `90° ÷ 2 =` with no result.
- Variant and try2: star and question only. Gap 30° on variant-sol L2, `60° ÷ 2 =` on L3, `30°` on L4.

## Scenes
- **intro**: 8 dots, the star draws line by line, one tip glints with "?".
- **question**: prompt and chips A–E by L2. L3 flashes 1→4 and 1→6 with three hop marks each. L4 pulses the 8 wedges, L5 the chips.
- **asked**: L1 zoom on the top tip. L2 the wedge hops round all 8 tips.
- **try1**: pause card, countdown 5.
- **sol1** (10 lines): the scene of `star-seven-tips` sol2 L1–L4 with new numbers. L1 numbers 1–8; L2 lines 1-4 and 1-6; L3 arc 4→6 lit; L4 "whole circle = 360°"; L5 ticks 4-5, 5-6, `2/8 = 1/4`;
  L6 `360 ÷ 4 = 90°`; L7 rule "tip = ½ × arc"; L8 mini half circle 180° → 90°; L9 `90° ÷ 2 =`; L10 `45°`, ✓ chip B.
- **sol2** (5) = `star-seven-tips` sol1 (ant walk), **sol2-tip** (7) = its sol1-tip L1–L3 at tip 1 (arrives on 6→1, leaves on 1→4), then rows. Ant 1→4→7→2→5→8→3→6→1; `8 × 3 = 24 gaps = 3 laps`; `3 × 360 = 1080`; tip + turn = 180;
  `8 × 180 = 1440`; `1440 − 1080 = 360`; `360 ÷ 8 = 45°`.
- **traps** (5):
  - L1 D 90: arc 90° ✓, tip = 90° ✗, "half!".
  - L2 E 135: the long red arc through tip 1, "wrong arc"; then the amber arc 4→6 pulses.
  - L3–L5 A 30 and C 60: "30 needs arc 60", "60 needs arc 120"; a gap ruler 45, 90, 135 with 60 and 120 between the marks.
- **variant** (2), **try2**: the 12-point star, card "12 points, each joined to the two points 5 steps away. Angle at each tip?".
- **variant-sol** (4): L1 numbers 1–12, lines 1-6 and 1-8. L2 arc 6→8 (through 7), `360 ÷ 12 = 30°`. L3 `2 × 30 = 60°`, `60° ÷ 2 =`. L4 `30°`, chime.
- **recap** (3): L1 rule card. L2 "count gaps → degrees → half". L3 `<SignOff text="See you at the next one!" />`.

## Thumb
Hook **"How Pointy?"**. Figure: the 8-point star, big, one tip green with "?°". No point numbers, no other numbers, no arc.
