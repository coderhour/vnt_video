# Build brief: 2026-12-24-three-inch-cubes-touch
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-544` (level 4). Answer **696** (choice B, index 1). Variant (1 × 2 × 3 ft, 4-inch cubes) answer **134**.
Nearest: `2026-12-21-iced-sugar-slab` (paint, works backwards): NEAR; its isometric cube-box drawing can be copied, not its numbers.
Prompt (verbatim): "The inside of a box is \(2\) feet wide, \(3\) feet long and \(4\) feet tall. It is filled exactly with cubes that are \(3\) inches on each edge. How many of the
cubes touch at least one side of the box (a wall, the floor or the lid)?" Choices A–E: 381, 696, 832, 840, 1,536. No bank figure.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene. Px on 1920×1080, y down, stage above y ≈ 860. Shown == said:
no extra numbers. Choice row and prompt card on by ~8 s. try1 / try2: PauseCard, `<Countdown seconds={5}>`, question and figure stay.

## Figures (cubes white with `#333` edges, touching cubes `#0cc281`, hidden block `#7b61ff`)
- **Pre-pause, OFF-scale** (chip "Not to scale"): plain box, drawn edges 300 (2 ft), 340 (3 ft), 380 px (4 ft), and ONE loose cube beside it, 60 px edge, "3 in". No grid on the box.
- **After the pause, TRUE**: isometric box of 8 × 12 × 16 cubes, about 28 px per cube edge, thin grid lines on the three visible faces.
  Hidden block 6 × 10 × 14, exactly one cube in from every face.
- **Variant, OFF-scale**: plain box edges 280, 320, 360 px, loose cube 50 px, "4 in". variant-answer: true 3 × 6 × 9 grid, hidden 1 × 4 × 7.

## Not on screen before
- Pre-pause: no cube grid, no 8, 12, 16, no hidden block. `sol1-total` L3: 1536 as the total. `sol1-inside` L4: 840 as hidden. `sol1-inside` L6: 696 as the answer, ✓ on B.
  `variant-answer` L5: 134.

## Scenes
- **intro**: box, lid lifting, a few cubes dropping in (no countable rows).
- **question**: L2 labels 2 ft, 3 ft, 4 ft. L3 loose cube "3 in". L4 a wall, the floor and the lid flash in turn. L5 chips pulse in order.
- **asked**: L1 "feet" and "inches" chips. L2 a corner of the box: a cube with three glowing contact faces, tag "1 cube".
- **sol1-total**: L1 a 1-foot ruler, `12 ÷ 3 = 4` cubes. L2 edges become 8, 12, 16 with the grid. L3 `8 × 12 = 96`, layers stack, `96 × 16 = 1536`.
- **sol1-inside**: L1 "touches no side" tag. L2 one row: both end cubes fade; then the whole skin peels off. L3 `8 → 6`, `12 → 10`, `16 → 14`. L4 `6 × 10 × 14 = 840`.
  L5 `1536 − 840 =`. L6 `= 696`, B green ✓, chime at line end.
- **sol2**: exploded box. L2 floor and lid slabs, `2 × 96 = 192`. L3 height bracket 14. L4 two long walls, `2 × 12 × 14 = 336`. L5 short walls, corner columns belong to the long walls, 6 across.
  L6 `2 × 6 × 14 = 168`. L7 `192 + 336 + 168 = 696`. L8 tip pill.
- **traps**: L1 C 832: the six faces add up. L2 an edge cube tagged ×2, a corner cube ×3. L3 D 840: hidden block. L4 E 1536: whole box. L5–L6 A 381: `7 × 11 × 15 = 1155`, `1536 − 1155 = 381`;
  a row with one end cut, then both.
- **variant-answer**: L1 `3 × 6 × 9`. L2 `3 × 6 = 18`, `18 × 9 = 162`. L3 `1 × 4 × 7 = 28`. L4 `162 − 28 =`. L5 `= 134` green.
- **recap**: L1 "touching = all − hidden". L2 a row with its two ends. L3 `<SignOff text="Keep stacking!" />`.

## Traps
832 = six faces added (bank note). 840 = hidden (bank note). 1536 = all (bank note). 381 = one off each length instead of two.

## Thumb
Hook **"2 Feet, 3 Inches?"** (last word red). Off-scale plain box with the loose cube, labels 2 ft, 3 ft, 4 ft, 3 in. No hidden block, no grid counts.
