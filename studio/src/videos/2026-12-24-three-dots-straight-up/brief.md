# Build brief: 2026-12-24-three-dots-straight-up
AMC 8-style, `amc_practice_amc8_arithmetic_template:c2-077`, Level 4. Answer **20** (fifth choice, index 4). Variant (24, 16, 42 teeth) answer **14**.
Listed parent (perimeter-24-triangles) is unrelated. The gear drawing and two opening lines of Solution 1 come from `2026-12-01-three-gears-marks-home`: reuse its gear component.

Prompt (verbatim): "Gears A, B and C have \(18\), \(24\) and \(30\) teeth. Gear A meshes with gear B, and gear B meshes with gear C. Each gear has a dot painted on its edge, and at the start all three dots point straight up. What is the fewest turns of gear A after which all three dots point straight up again at the same time? (Count only a whole number of turns of A.)"
Choices: 4, 12, 15, 18, 20. **Letter collision:** gears are A, B, C, so choice chips carry NO letters; the narration names choices by value.

## Global rules
- Line numbers are 1-based inside each scene. Stage above y = 860, numbers >= 48 px, equation rows >= 56 px, one equation per row, never chained. Shown == said.
- Full bank prompt and the choice row appear at question L1 (by ~8 s) and stay through try1. Later lines only highlight.
- try1 / try2: pause card, `<Countdown seconds={5}>`, the question still visible, nothing moving.
- Traps in error red #ef4343, correct answers in success #21c45d. The reveal line is its own beat, with the chime at its end.
- The variant and try2 cards show the variant question only, no choices.
## Must not show early
- Before sol1-turns L3: 20 as a result, a tick on chip 20, "360 ÷ 18 = 20". Before the pause: no LCM, primes, 360, "4 turns" or "5 turns", and never the three gears all back at the top.
- Before variant-answer L5: 14 as a result. "2 turns" only from L2, "7 turns" from L3.

## Figure
Real meshing gears drawn in SVG with the exact tooth counts, radius proportional to teeth (all gears need the same tooth size to mesh; no length is
labelled and no length is asked for). Neighbours turn opposite ways, speed inversely proportional to teeth; offset a neighbour by half a tooth so teeth mesh.
Pitch radius 9 px per tooth: A 162, B 216, C 270; centres y = 440, x = 474, 852, 1338. A green #0cc281, B violet #7b61ff, C amber #f59e0b, letter on the hub,
tooth count under it. Red dot on each rim at 12 o'clock and a fixed faint tick above it ("straight up").

## Scenes
- intro L1: the three gears turn slowly from frame 0; dots leave the top (stop before any gear completes a turn).
- question L1: gears shrink left, prompt card right, chips below. L2 tooth counts pulse. L3 contact points and dots pulse. L4 dots at the top. L5 "fewest turns" underlined. L6 chips light one by one.
- asked L1: gear B alone makes one turn, its dot flashes at the top. L2: chips "first time", "all three", "turns of A".
- sol1-teeth L1: zoom on the A-B contact, one tooth pushes one tooth. L2: the same counter travels to the B-C contact. L3: rows "A: every 18", "B: every 24", "C: every 30". L4: "least common multiple of 18, 24, 30".
- sol1-multiple L1-L2: rows 18 = 2 × 3 × 3; 24 = 2 × 2 × 2 × 3; 30 = 2 × 3 × 5. L3: glow three 2s in 24, two 3s in 18, the 5 in 30; they drop to a new row. L4: 8 × 9 × 5, next row = 360 teeth.
- sol1-turns L1: "1 turn of A = 18 teeth". L2: 360 ÷ 18 = ?. L3: **20 turns**, chip 20 ticks, all dots land straight up. L4: \dfrac{360}{24} = 15 (B), \dfrac{360}{30} = 12 (C). L5: three ticks.
- sol2 L1: two empty tracks "A with B", "A with C". L2: track 1 fills 18, 36, 54, 72. L3: 72 = 3 × 24, "every 4 turns of A". L4: track 2 shows 18, 36, 54, 72 greyed, then 90 = 3 × 30. L5: 90 = 5 × 18, "every 5 turns of A".
  L6: turn ticks 1 to 20 on one line, B marks every 4, C marks every 5, both at 20. L7: "small numbers" tip card.
- traps L1: chips 15 and 12 red, tags "B's turns", "C's turns". L2: chip 18, "teeth, not turns". L3: chip 4, "72 teeth: A and B only". L4: 72 ÷ 30 not whole; gear C drawn at 2 turns and 12 teeth past the top (144° past).
- variant: new gears, 7 px per tooth: A 24 (r 168), B 16 (r 112), C 42 (r 294); centres y = 440, x = 554, 834, 1240. Dots straight up.
- variant-answer L1: 24, 48 and 48 = 3 × 16. L2: "A and B: every 2 turns". L3: 168 = 4 × 42 may be drawn as four groups of 42; 168 ÷ 24 = 7, "A and C: every 7 turns". L4: "multiple of 2 and 7". L5: **14 turns**. L6: 336 teeth, B 21 turns, C 8 turns.
- recap L1: "same teeth pass → common multiple". L2: "÷ that gear's teeth → its turns". L3: `<SignOff text="Happy spinning!" />`.

## Traps
- 4: stopped when A and B are up (72 teeth). 12: turns of C. 15: turns of B. 18: teeth on A.

## Thumb
Chip "AMC 8 Practice", hook "When Do They Align?". The three gears big, dots NOT at the top (A turned 90° with B and C at matching angles). No numbers except tooth counts, no 4, 20 or 360.
