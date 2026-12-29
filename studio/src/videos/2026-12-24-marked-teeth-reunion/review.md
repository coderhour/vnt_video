# Review: 2026-12-24-marked-teeth-reunion
Re-solved blind: lcm(16, 28) = 112 teeth = 4 turns of B, 20 s each = 80 s (C). Variant 120 teeth = 5 turns x 10 s = 50 s. verify.py OK.
Gears: 16 / 28 (variant 15 / 24) teeth drawn, same pitch, opposite directions, equal tooth speed, tooth in gap at every n.

1. MUST sol1-time L2: the voice says "we need four of those turns" but gear B makes only one (84 -> 112), and the marks jump apart at the scene cut. Fix: 0 -> 112.
2. MUST sol1-multiple: the turn icons go clockwise, gear B turns anticlockwise. Fix: mirror them.
3. MUST traps L3: both gears spin two turns backwards in half a second. Fix: cut to the start with the new card.
4. MUST sol2 L3-L4: 16 + 12 shows seconds before it is spoken. Fix: one part per spoken number; 12/16 on its words, then = 3/4.
5. MUST traps A, B: the fraction touches the card's bottom border. Fix: taller cards.
6. MUST try2: gear B touches the question's last row. Fix: smaller, lower gears.
7. MUST variant: the "24" label touches the caption. Fix: smaller gears, higher.
8. MUST question: the "3 turns a minute" chip nearly touches the caption. Fix: figure and chip higher.
9. MUST sol2: the table's vertical line touches the chapter pill. Fix: start it lower.
10. MUST traps D: the ✗ strikes a true product (7 x 20 = 140). Fix: the ✗ stays on the chip only.
11. NICE sol1-multiple, sol2, traps: a full turn of B takes 14 frames, a blur. Fix: 36 frames, and each ✗ lands when the gears stop.
12. NICE sol1-teeth L3: the gears roll on while the "mark is back" halo shows. Fix: hold at 16 and 28.
13. NICE sol2: "7" sits above its row; 12/16 crowds the table. Fix: align, move down.
14. NICE thumb: gear B's bottom tooth is clipped. Fix: larger viewBox.
15. NICE intro, asked, sol1-time, sol2 tip: tight gaps to the caption or chips. Fix: small moves.
16. MUST sol1-multiple, sol1-time, sol2, traps, variant-answer: gears ran at up to 2.65 teeth a frame, so the rims would shimmer or seem to turn backwards. Fix: at most 1/5 tooth a frame everywhere.

## Fixed
1. gears go 0 -> 112 (four turns of B, seven of A), the marks touch on "eighty".
2. icons mirrored, anticlockwise like gear B.
3. cut to the start on the new card, no backward spin.
4. 28, = 16, + 12, 12/16 and = 3/4 each appear with their words.
5. cards 30 px taller.
6. gears at 0.42 scale, clear of the text.
7. gears at 0.6 scale, "24" ends near y 795.
8. figure and chip 40 px higher.
9. the line starts at y 145.
10. ✗ only on the 140 chip.
11. 36 frames per turn; ✗ when the gears stop.
12. the gears hold at 16 and at 28.
13. "7" aligned, equations moved down.
14. viewBox enlarged.
15. intro gears, asked row, sol1-time chips and sol2 tip moved.
16. Done, peak 0.197: sol1-multiple, sol2 and traps say "skip to N teeth" / "skip to turn N" and roll in the last teeth; sol1-time skips to the end of each of the four turns of B with a true clock (20, 40, 60, 80.0 s on "eighty"); variant-answer rolls turn 5 of B, clock 50.0 s on "fifty"; sol2 line 1 turns B once, evenly, home on "gear A". This replaces 1 (0 -> 112 without a break), 3 (the D card now rolls A's 7th turn) and 11 (36 frames a turn). verify.py replays every scene frame by frame from Composition.tsx and asserts the limit and the meeting frames.
