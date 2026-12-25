# Build brief: 2026-12-24-crossed-wires-other-pole

`amc_practice_amc8_geometry_template:c1-617` (Level 4). Answer **6** = choice B (correct_index 1). Variant answer **10**.
NEAR of `2026-11-29-fold-and-snip`. `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene.

Prompt (verbatim): "Two poles stand straight up. One is \(12\) m tall. A wire runs from the top of each pole to the bottom of the other, and the wires cross \(4\) m above the ground. How tall is the other pole, in meters?"
Choices, in order: (A) 4 (B) 6 (C) 8 (D) 9 (E) 16

## Global rules
- Badge "AMC 8-style". Question card and the five choice chips on screen from question L1. Numbers ≥ 48 px. Captions carry the maths as digits.
- Numbers appear when spoken, not before. Traps in red #ef4343, the answer in green #21c45d. Strong beat + chime only on the two reveal lines.

- Before the pause: no 1/3, 2/3, no split of the ground, no height for the other pole except "?". No 6 before sol1-second L5. Variant: no 10, no 2/5, 3/5 before variant-answer.
- The gap is never given: no number on the ground, ever. The other pole is drawn shorter than 12 (the bank's figure does it too).

## Figure
- Pre-pause, OFF-scale (px, ground y = 0, y up; verify.py checks): 12-meter pole x = 0, height 500; other pole x = 800, height 400; wires top → other foot,
  crossing at (444, 222). Labels 12, "?" and a dashed drop line labelled 4.
- From sol1 on, true scale 42 px per meter: poles 504 and 252 tall, 840 apart; crossing at (560, 168), exactly 2/3 across.
- Variant pre-pause, OFF-scale: poles 500 and 450 tall, 800 apart, crossing at (421, 237), labels 15, "?", 6. True scale in variant-answer (36 px/m): 540, 360, crossing (480, 216).
- First wire (from the known pole's top) green #0cc281, second wire violet #7b61ff.

## Scenes (all new drawings)
- intro: the figure; the unknown pole blinks "?". No numbers.
- question: L2 label 12; L3 wires draw themselves; L4 dashed drop line 4, "?" on the other pole; L5 chips pulse in order.
- asked: L1 12, 4 and "?" pulse. L2 a "?" brace on the ground, then it fades.
- try1: pause card, 5 s countdown, question visible.
- sol1: L1–2 a dot rides the green wire down. L3 dot stops at the crossing; 4 of 12: "4/12 = 1/3". L4 the ground's last third lights up. L5 brace "2/3" from the known pole.
- sol1-second: L1 a dot rides the violet wire up. L2 it stops at 2/3 across: "2/3 of the pole = 4". L3 a copy of the pole's height bar in three blocks, two filled: 2 + 2 = 4.
  L4 the third block fills in. L5 reveal 6, chip B green.
- sol2: L1 label h. L2 ground part after the crossing "4/12". L3 part before "4/h". L4 4/12 + 4/h = 1. L5 1/3 + 2/3 = 1, 4/h = 4/6, h = 6.
  L6 1/12 + 1/h = 1/4. L7 stretch the gap wider and narrower: the crossing height stays at 4. L8 text only.
- traps: A the violet wire going on past the crossing; L2 "12 − 4 = 8", "12 + 4 = 16"; L3 the spot 2/3 across, mark at 4 m; L4 poles of 8 and 16 with their wires
  passing above the mark (5⅓ on screen is fine); L5 a pole of 9, its wire at 6 there.
- variant / try2: new figure 15, 6, "?"; pause card.
- variant-answer: L1 6/15 = 2/5. L2 brace 3/5. L3 "3/5 of the pole = 6". L4 five blocks of 2. L5 reveal 10. L6 1/15 + 1/10 = 5/30 = 1/6.
- recap: L1 dot on a wire. L2 known wire → crossing → missing pole. L3 SignOff "See you at the next one!".

## Traps
A 4 = crossing height; C 8 = 12 − 4; E 16 = 12 + 4; D 9 has no natural slip: 2/3 of 9 is 6, not 4.

## Thumb
Hook "Missing Pole!". Off-scale figure with 12, 4 and a big "?" on the other pole; no fractions.
