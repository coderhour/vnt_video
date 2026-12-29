# Build brief: 2026-12-24-ladder-over-fence

`amc_practice_amc8_geometry_template:c1-484` (Level 4). Answer **20** = choice C (correct_index 2). Variant answer **15**.
TWIN of `2026-10-30-ladder-over-box`. `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene.

Prompt (verbatim): "A fence \(8\) ft tall stands \(6\) ft from a wall, as shown. A ladder has its foot on the ground \(6\) ft from the fence on the other side. It rests on the top of the fence and reaches the wall. How long is the ladder, in feet?"
Choices, in order: (A) 10 (B) 16 (C) 20 (D) 24 (E) 28

## Global rules
- Badge "AMC 8-style". Question card and the five choice chips on screen from question L1. Numbers ≥ 48 px. Captions carry the maths as digits.
- Numbers appear when spoken, not before. Traps in red #ef4343, the answer in green #21c45d. Strong beat + chime only on the two reveal lines.

- Badge says AMC 8-style, no "Level 5". Before the pause no wall height, no ladder length ("?" only); 12 only at asked L2. No 16 before slope L5, no 20 before pythag L5.
  Variant: no 9, no 15 before variant-answer.

## Figure (parent's side view, but the box becomes a thin FENCE with open ground behind it)
- Pre-pause, OFF-scale (px, ground y = 0, y up; verify.py checks): foot (0, 0), fence x = 300 height 250, wall x = 600; ladder ends at (600, 500), passing through the fence top.
  Labels 6 | 6 under the ground, 8 on the fence, "?" on the ladder. Right-angle marks at fence and wall.
- From slope on, true scale 36 px per foot: fence (216, 288), wall x = 432, ladder top (432, 576).
- Variant pre-pause, OFF-scale: fence x = 175 height 210, wall x = 525, ladder top (525, 630); labels 4 | 8, 3. True scale in variant-answer (60 px/ft): fence (240, 180), wall x = 720, top (720, 540).
- Colours as the parent: small triangle green #0cc281, big triangle violet #7b61ff, upper triangle amber.

## Scenes (parent scene of the same id unless noted)
- intro (new, one line): fence and wall stand, the ladder swings over the fence top onto the wall, "?". No numbers.
- question: like the parent's; L2 fence 8, brace 6 to the wall; L3 brace 6 on the ladder's side; L4 fence top and wall point pulse; L5 "?"; L6 chips 10, 16, 20, 24, 28.
- asked: L2 6 + 6 = 12 under the ground (parent: 9 + 12 = 21). L3 the full ladder glows.
- try1: pause card, countdown 5 s (parent 10).
- slope: L1 small triangle; L2 6 across, 8 up; L3 arrow along the ladder; L4 12 = 2 × 6, two equal steps of 6 across, 8 up; L5 2 × 8 = 16 on the wall.
- pythag: L1 big triangle 12, 16; L2 L² = 12² + 16²; L3 144 and 256; L4 144 + 256 = 400; L5 reveal 20, chip C green.
- pieces: L1 split at the fence top; L2 6² + 8² = 100, lower piece 10; L3 upper triangle 6 across, 8 up; L4 the green triangle slides up onto the amber one, exact fit, 10 + 10 = 20; L5 text only.
- traps: L2 lower piece 10; L3 wall height 16; L4 "2 × 12 = 24"; L5 "12 + 16 = 28"; L6 the across-and-up path next to the straight ladder.
- variant / try2: new fence 3, 4 | 8, "?"; pause card 5 s (parent 12).
- variant-answer: L1 4 + 8 = 12 = 3 × 4; L2 three steps of 4 across, 3 up, 9 on the wall; L3 144 + 81 = 225; L4 "? × ? = 225"; L5 reveal 15; L6 pieces 5 and 10.
- recap: like the parent's without its first line and without "Vantee, signing off"; L3 SignOff "See you at the next one!".

## Traps
A 10 = lower piece; B 16 = wall height; D 24 = 2 × 12; E 28 = 12 + 16.

## Thumb
Hook "Up and Over?". Off-scale ladder over the fence with 6, 6, 8 and "?" on the ladder; the parent's thumb shows a box and other numbers: redraw.

## As built (differs from the plan above)
- Off-scale figures changed so a longer given length is never drawn shorter: question a = b = 270, fence 281; variant 210 | 420, fence 110 (verify.py checks order and rulers).
- True scale: question 34 px/ft, variant 48 px/ft. The fence's left edge is the measured one; the ladder touches its top left corner.
- intro: the ladder grows from the foot, reaching the fence top on "fence" and the wall on "wall" (no swing).
- question / asked: same full card, chips and figure; try1: shorter card, chips, figure.
- traps: chip, card and picture cut together on the spoken number; L5 also shows 12² + 16² = 20².
- variant-answer L6: the rows make way for 3² + 4² = 5² and 8 = 2 × 4 → 2 × 5 = 10, then 5 + 10 = 15.
- recap ends on SignOff without confetti.
- Fixed cue offsets (words.json is late there, taken from its voice segments): question L6 "twenty-four" = 108, pythag L1 "sixteen up" = 107.
- Captions: no-break spaces keep numbers with their units and equations on one line.
- Panel rows from the first seconds: slope "ladder's foot → top of the fence", pythag "How long is the ladder?", pieces "Same ladder, a second way" then "lower piece + upper piece"; rows sharing a slot cut straight over.
- Pause cards state all three given lengths.
