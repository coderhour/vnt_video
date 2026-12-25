# Build brief: 2026-12-24-coin-around-square
AMC 8-style, `amc_practice_amc8_geometry_template:c1-708` (level 5). Answer **5** (choice C, index 2). Variant (coin radius 5, rectangle
20π × 10π) answer **7**. Parent (scenes to copy): `2026-11-29-coin-racetrack-lap` (stadium track → SQUARE). TWIN, app only.
Prompt (verbatim): "A coin with a radius of 2 cm rolls without slipping once around the outside of a square with sides of \(4\pi\) cm,
always touching it. How many full turns does the coin make?" Choices A–E: 3, 4, 5, 6, 8. No bank figure.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene. Px on 1920×1080, y down, stage above y ≈ 860.

## Figures (square filled `#f1f3f5`, edge 6 px `#333`; coin `#7b61ff` with a white dot; center path dashed 4 px `#0cc281`)
- **Pre-pause, OFF-scale** (intro, question, asked, try1): square side 320 px, coin radius 90 px, coin on the top side; chip "Not to scale".
  Labels only "4π" on one side and "2" on the coin's radius. verify.py: no ruler reading lands nearest 5. Keep these proportions when scaling.
- **After the pause, TRUE scale** (sol1-path to traps): square side 377 px, center (960, 470): x 771.5–1148.5, y 281.5–658.5; coin radius 60 px.
  Center path: 4 straights 60 px outside the sides + 4 quarter circles of radius 60 centered on the square's corners. No "not to scale" chip.
- **Variant, OFF-scale** (variant, try2, variant-answer): rectangle 480 × 220 px, coin radius 70 px, labels "20π", "10π", "5"; "Not to scale".
- Rolling: on a side the dot rotates by (distance)/(drawn radius) clockwise; at a corner the coin rotates 90° about the CORNER POINT
  (contact stays there). Off-scale figures never show a full lap with the dot turning, and never a turn counter.

## Not on screen before
- `sol1-path` L1: the center path. Pre-pause: 16π, 20π, "1 turn", quarter circles, any counter, arrows at corners.
- `sol1-total` L3: 5 as a result, ✓ on C. (4 turns appears first in sol2 L3.) `variant-answer` L5: 7 as a result; 60π / 10π / 70π only as spoken.
- Variant and try2 cards: question only. Shown == said: no extra numbers. Rows as in the caption overrides.

## Scenes (parent scene → change)
- **intro** (same): off-scale figure from frame 0; coin rolls about a quarter of the top side and fades back; "?" badge.
- **question** (same): L1 card + choice row A 3, B 4, C 5, D 6, E 8 (all on by ~8 s). L2 highlight "radius of 2 cm", "outside of a square", label 2.
  L3 highlight "sides of 4π cm", "always touching", "without slipping", label 4π. L4 highlight "How many full turns", chips pulse in order.
- **asked** (same): L1 rows "coin: radius 2", "each side: 4π". L2 row "Goal: full turns in one lap" + faint lap arrow.
- **try1**: PauseCard, countdown 5; card + figure + choices stay.
- **sol1-flat** (same flat road, coin radius 100 px, rolls 628 px): L3 label `2π × 2 = 4π`; L4 arrow "4π", chip `1 turn ⟷ center moves 4π`.
- **sol1-path** (new figure, true scale): L1 path draws behind the coin's center, "2" bracket edge → path. L2 the four straights light one by
  one, "4π" on the first, row `4 × 4π = 16π`. L3 zoom on the top-right corner: coin tips from on top (center 60 px above the corner) to beside
  (60 px right of it), pivoting on the corner point. L4 its center's arc glows with radius "2". L5 the four arcs slide together into one
  circle of radius 2, row `2π × 2 = 4π`.
- **sol1-total**: L1 row `16π + 4π = 20π`. L2 `20π ÷ 4π =`. L3 `= 5` big, C green ✓, strong beat, chime at line end.
- **sol2**: path hidden, edge glows purple. L2 one side unrolls onto the coin's rim, tag "1 turn". L3 tags on all 4 sides, row `4 turns`.
  L4 coin tips around the top-right corner again, a small grey arrow fixed in the coin swings from up to right (90°). L5 tag "¼ turn" at each
  corner, row `4 × ¼ = 1 bonus turn`. L6 row `4 + 1 = 5` green. L7 pill "Edge is easy → add the bonus turn".
- **traps** (parent's red cards, small true-scale figure at the right):
  - L1–L2 B 4: sides only, `16π ÷ 4π = 4`; L2 the four corner arcs flash green (skipped).
  - L3–L4 D 6: `5 + 1 = 6`, bonus counted twice; L4 note "center path = sides + swing".
  - L5–L6 E 8: `4 + 4 = 8`, a whole turn per corner; L6 one corner tagged ¼, four of them make 1.
  - L7–L8 A 3: `4 − 1 = 3`, bonus subtracted; L8 the minus becomes a green plus (don't write "= 5" again here).
- **variant** / **try2**: rectangle figure. L1 label 5. L2 labels 20π, 10π, pill "How many full turns?". Countdown 5.
- **variant-answer**: L1 path + row `20π + 10π + 20π + 10π = 60π`. L2 arcs join into one circle, `2π × 5 = 10π`. L3 `= 70π`, careful chip
  `1 turn = 2π × 5 = 10π`. L4 `70π ÷ 10π =`. L5 `= 7` green, chime at line end. L6 `60π of edge → 6`, `6 + 1 = 7` ✓.
- **recap**: L1 square + dashed path with the corner arcs glowing. L2 card "Turns = center path ÷ coin's circumference".
  L3 `<SignOff start={at(scene, 2, 0.1)} text="Follow the center. Happy rolling!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"How Many Spins?"**. Off-scale square, big, coin on its top side with the white dot and a curved "↻ ?" arrow; labels
"4π" and "2". No center path (the method), no corner arcs, no number of turns, no choice row. The parent's thumb draws a stadium: don't reuse it.
Title pick: "Coin Rolls Around a Square: Count the Turns" over "4π Square, 2 cm Coin" (it has the search words coin, square, turns).
