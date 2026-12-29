# Review (independent; replaces the builder's own notes)

Solved blind first: exterior angle 40°, P = 180 − 3·40 = 60° (B); 15 sides: 180 − 3·24 = 108°. Agrees with bank, narration and scenes; `verify.py` passes.
Trap D reword ("three outside angles of forty") is true, and the `verify.py` phrase only got longer, so the assert is stricter, not weaker.

1. MUST, variant-answer: the 108° label and its arc sat on corner C, so 108° read as the angle at C. Fix: small wedge at P, "108°" next to the letter P.
2. MUST, variant-answer: C's 24° tag hung next to P. Fix: leader lines from C and D to their tags.
3. MUST, try1: the countdown ring covered the choice chips' edge and ran under the caption. Fix: smaller ring between them.
4. MUST, choice chips: letters 40 px. Fix: 48 px.
5. MUST, traps D: 60° at P landed on C's 40°, and showed for about 1 s. Fix: C's tag leaves when the robot comes; 60° stays through trap E.
6. MUST, corner / triangle / walk: fractional cues ran off the voice (180° 3 s early, = 20° almost 3 s early, 60° at P 2 s early, 360° and = 1260° late). Fix: keyed to words.json.
7. MUST, triangle line 5: the 40° and 20° labels vanished just as the voice added them. Fix: they stay until "which is sixty" / "sixty too".
8. MUST, corner / triangle / traps: D's 40° (60°) sat on side CD, against C's 140°. Fix: moved inside the angle.
9. MUST, try2: the two cards touched, heading was under 48 px, ring went below y = 860. Fix: gap, no heading (the caption says it), ring moved up.
10. NICE, 15-gon: C and P are 54 px apart. Fix: dots on A-E, a violet dot on P.
11. NICE, walk: robot reached B, C, D, P off the spoken words. Fix: walk timing.
12. NICE, traps A: D's 40° showed while only B was named. Fix: it joins at trap C. Sticker D and the green B chip came too late to read: earlier.
13. NICE, triangle end: 140° leader, amber ticks and the DP tick collided with labels. Fix: faded / moved.
14. NICE, small: asked chips and "isosceles" chip nearly touching, chip crosses off centre, STOP letters smeared, dead code. Fix: done.
15. NICE, question line 2: the caption breaks "side E / D" over two lines. Left: needs a narration.json change for a cosmetic gain.

## Fixed
- 1, 2, 10: P's wedge and label, leader lines, dots.
- 3, 4, 9, 14: ring sizes, 48 px letters, gaps, crosses, STOP, dead code.
- 5, 12: trap labels and cues.
- 6, 7, 11: cues on the spoken words, labels held while they are used.
- 8, 13: labels off the lines.
- 15: left as it is. No narration change, so voice and chapters are unchanged.
