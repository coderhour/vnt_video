# Review: 2026-12-24-marked-teeth-two-minutes
Solved blind before opening the scenes: 60 teeth in 4 s = 15 teeth/s, lcm(45, 60) = 180 teeth = 12 s, 120 / 12 = **10 (B)**. Variant: lcm(16, 40) = 80 teeth = 10 s, 90 / 10 = **9**. Both agree.

1. MUST all gear scenes: the gear bodies stood still and only the orange mark travelled round the rim, so the gears did not turn, and between whole teeth the mark sat in a gap. Fix: rotate the whole gear.
2. MUST asked: the question and the choices were missing. Fix: question card, choices and figure on screen.
3. MUST traps C and variant-answer: a red cross stood next to true statements ("the start is not again", "16 does not divide 40"). Fix: cross the wrong idea / the count 40.
4. MUST sol1-teeth L3: "a multiple of both" ran over the big gear, came on the first "both" and said "teeth count". Fix: smaller, lower gears; cue on "multiple"; "tooth count".
5. MUST sol1-time, traps D/E, variant-answer: "teeth", "turns" and "÷ 10 = ?" floated alone before their number. Fix: show them with the number.
6. NICE sol1-lcm, variant-answer: 60 teeth flashed by in under a second. Fix: slower turns that end as the "no" / "yes" is said.
7. NICE sol2 L0-L3: right half empty. Fix: gears turning at the spoken rate (15 teeth/s: big turn 4 s, small turn 3 s).
8. NICE variant: "touches in 90 s?" could include the starting touch. Fix: "new touches in 90 s?".
9. NICE sol1-teeth L0: the blue pair lit up only after it had passed the spot. Fix: lit from "their teeth", then it passes.
10. NICE small layout: intro title near the chapter pill, crowded fraction in trap A, tight "10times", 30 not marked while its trap is explained, recap "at a" -> "at each".
11. NICE verify.py: assert that the drawn teeth interleave at every step and that sol2 runs at 15 teeth/s.
12. MUST sol1-teeth, sol1-lcm, sol1-time, sol2, variant-answer: gears ran at up to 1/2 tooth a frame or more, so the rims would shimmer or seem to turn backwards. Fix: at most 1/5 tooth a frame everywhere, slow motion labelled.

## Fixed
1. Done: body, hub and mark turn together (mid-tooth frames checked: teeth interleave).
2. Done.
3. Done.
4. Done.
5. Done.
6. Done, then replaced by 12 (labelled skips).
7. Done, then slowed down by 12.
8. Done.
9. Done.
10. Done.
11. Done.
12. Done: sol2 and sol1-time are "slowed down" with a clock in true seconds (3.0 s, 4.0 s, 12.0 s on the spoken words); sol1-lcm and variant-answer say "skip to N teeth" and roll in the last 4-5 teeth; sol1-teeth counts to 45 more slowly. verify.py reads the motion from Composition.tsx and asserts the limit and the meeting frames.
