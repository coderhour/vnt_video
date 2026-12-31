# Review: 2026-12-31-count-something-easier

Checked: every example, trap and both challenges solved again by hand; verify.py, challenge_verify.py; every line still at 0.93 and 0.5; ~165 burst frames around the reveals; the poster.
The maths, the ball, the 9-gon, the crossings and the matches are right.

1. MUST · intro 0: 99 greyed players and one crowned: the hook's answer can be counted. Fix: only some lose, crown next to the question.
2. MUST · ex2 2, try2, ex2-solve 0: a dot on every crossing (all 126) before the solution. Fix: blink a few sample crossings.
3. MUST · ex1 2–8: the "loose" hexagons in the tray touch, so they look sewn together. Fix: smaller pieces.
4. MUST · ex3-solve 4–5: "no red 64" / "no blue 64" stand in the part of each circle without the overlap, which holds 63. Fix: label the whole circles from outside.
5. MUST · traps 1: the arrow back (852 to 8, 5, 2) lands as the scene leaves, so the good match looks one-way too. Fix: start it earlier.
6. NICE · traps 5: the "6" is gone after ~1.2 s. Fix: keep it until the turned copies come.
7. NICE · ex1 7–8: the last row touches the caption box; the ×3 badge covers a seam and the tip of the green corners. Fix: rows up, badge onto a white panel.
8. NICE · ex1 5–8: the divisors 2 and 3 are in another font than the rest of the row. Fix: math type.
9. NICE · tips 2: "then count those!" sits on the card's edge. Fix: move up.
10. NICE · captions: the condensed ones are right and fit two lines; three others break badly. Listed below, not applied (needs tts.py).

Not changed: the cube and the diagonals are drawn before their count, because they are the question itself. Confetti crosses the answer chip for under 1 s (ex2, ex3).

Caption edits proposed (spoken line -> caption), for the orchestrator:
- ex3-solve 2 -> "6 kids with 3 options each: 3⁶ = 729 ways." (now "each: 3 / to the sixth power"; check that the caption font has ⁶)
- traps 5 -> "16 paintings and 4 turns. So 16 ÷ 4, just 4? No, there are 6!" (now "So 16 / over 4")
- tips 0 -> "3 quick tips. Tip 1: test a tiny case. With 4 players: 3 losers, 3 games. It works!" (now "4 / players")

## Fixed
1. 24 of the 100 players go grey; the crown pops next to "How many games?". All 99 fall only in demo 3.
2. Three sample crossings blink one after another; all 126 dots come with the answer.
3. Every tray piece has 38 px sides: clear gaps, still 12 + 20 pieces.
4. "no red: 64" and "no blue: 64" stand above their circles.
5. 852 comes with "ten digits", the arrow on "120", the way back right after: both ways visible for ~1.5 s.
6. "6" stays ~1.7 s.
7. Rows moved up 12–24 px; ×3 sits on the white hexagon.
8. Divisors in math type, green box kept.
9. Figure and both labels moved up.
10. Not applied: caption edits above.
