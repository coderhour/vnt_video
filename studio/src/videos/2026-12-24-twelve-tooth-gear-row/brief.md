# Build brief: 2026-12-24-twelve-tooth-gear-row
AMC 8-style, `amc_practice_amc8_mixed_template:c1-379`, Level 4. Answer **15** (third choice, index 2). Variant (14, 20, 35 teeth) answer **10**.
Parent (TWIN): `2026-12-01-three-gears-marks-home` (10, 14, 21 teeth, asks for seconds). Here there are NO seconds, NO gear letters and NO owner's name: remove every such label.

Prompt (verbatim): "Three gears touch in a row. They have \(12\), \(20\) and \(45\) teeth. Each gear has a mark at its starting position. What is the fewest number of full turns the \(12\)-tooth gear must make before all three marks are back at their starting positions at the same time?"
Choices: 4, 9, 15, 60, 180.

## Global rules
- Line numbers are 1-based inside each scene. Stage above y = 860, numbers >= 48 px, equation rows >= 56 px, one equation per row, never chained. Shown == said.
- Full bank prompt and the choice row appear at question L1 (by ~8 s) and stay through try1. Later lines only highlight.
- try1 / try2: pause card, `<Countdown seconds={5}>`, the question still visible, nothing moving.
- Traps in error red #ef4343, correct answers in success #21c45d. The reveal line is its own beat, with the chime at its end.
- The variant and try2 cards show the variant question only, no choices.
## Must not show early
- Before sol1-turns L3: 15 as a result, a tick on chip 15, "180 ÷ 12 = 15". Before the pause: no LCM, primes, 180 teeth, or all marks home again.
- Before variant-answer L5: 10 as a result. 140 only from L3.

## Figure
Real meshing gears drawn in SVG with the exact tooth counts, radius proportional to teeth (all gears need the same tooth size to mesh; no length is
labelled and no length is asked for). Neighbours turn opposite ways, speed inversely proportional to teeth; offset a neighbour by half a tooth so teeth mesh.
Pitch radius 7 px per tooth: small 84, middle 140, big 315; centres y = 450, x = 505, 729, 1184. Small green #0cc281, middle violet #7b61ff, big amber #f59e0b.
Tooth count on each hub. Red mark at 12 o'clock on each gear and a fixed faint "home" tick.

## Scenes (parent scene in brackets where its layout can be reused)
- intro L1 [intro]: gears turn slowly, the 12-tooth gear pulses; stop before all marks are home.
- question [question]: L1 card and chips. L2 counts 12, 20, 45 pulse. L3 marks pulse. L4 "fewest full turns" and the small gear pulse. L5 chips light one by one.
- asked L1 [asked L1]: one gear turns once, mark flashes at home. L2: "all three", "first time".
- sol1-teeth L1 [sol1-teeth L1]: zoom on a contact point, one tooth pushes one tooth. L2: the counter passes along the row. L3: "home every 12 / 20 / 45 teeth".
- sol1-multiple L1: "smallest number 12, 20 and 45 all divide". L2: 12 = 2 × 2 × 3; 20 = 2 × 2 × 5. L3: 45 = 3 × 3 × 5. L4: glowing factors drop to 2 × 2 × 3 × 3 × 5. L5: 4 × 9 × 5, next row = 180 teeth.
- sol1-turns L1: "1 small turn = 12 teeth". L2: 180 ÷ 12 = ?. L3: **15 turns**, chip 15 ticks, all marks home. L4: \dfrac{180}{20} = 9, 4 turns for the big gear. L5: ticks on all gears.
- sol2 (new): a ladder with four rungs 45, 90, 135, 180 (one per big turn). L1 empty ladder. L2 rung 45: "odd", cross. L3 rung 90: 90 ÷ 12 = 7½, small gear drawn with its mark at the bottom, cross.
  L4 rung 135: "odd", cross. L5 rung 180: 15 × 12 and 9 × 20 as two rows, tick. L6 tip card "one big gear → few numbers to test".
- traps L1: chips 9 and 4 red, "middle gear's turns", "big gear's turns". L2: arrow to the small gear. L3: chip 180, "teeth, not turns". L4: chip 60, small and middle marks home after 60 teeth. L5: big gear at 60 teeth = 1 turn and 15 teeth (120° past home); "60 = teeth". L6: "60 turns: home, but later than 15 turns".
- variant L1-L2: new gears, 8 px per tooth: 14 (r 112), 20 (r 160), 35 (r 280); centres y = 450, x = 520, 792, 1232.
- variant-answer: ladder 35, 70, 105, 140. L1: 35 odd, cross. L2: 70 = multiple of 14, not of 20, cross. L3: 105 odd, cross; 140 lights up. L4: 140 ÷ 14 = ?. L5: **10 turns**. L6: middle 7 turns, big 4 turns, ticks.
- recap L1: "same teeth pass → smallest common multiple of the tooth counts". L2: "÷ the asked gear's teeth". L3: `<SignOff text="See you at the next puzzle!" />`.

## Traps
- 4: big gear's turns. 9: middle gear's turns. 60: smallest common multiple of 12 and 20 only (teeth). 180: teeth, not turns. (60 and 180 full turns do bring all marks home, just not first.)

## Thumb
Chip "AMC 8 Practice", hook "Back to Start?". The three gears big, marks NOT home, big gear cropped at the right edge. No 15, no 180.
