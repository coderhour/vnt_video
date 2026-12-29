# Review: 2026-12-24-nora-skips-fours

Blind solve: fives in 5, 10, 15, 25, 30 = 6, twos in 2, 6 ... 30 = 8, answer 6 (C). Variant: 8 fives, 11 twos, answer 8. Crossed-out, blue and amber tiles match the computed lists in both.

1. MUST thumb: the red slashes miss the 4, 8 and 12 tiles (run up and out of the tile). Centre them on the tile.
2. MUST try2: two-digit numbers touch the borders of the 72 px tiles. Use the 10-per-row tiles of try1 (104 px), five rows.
3. MUST traps L5: "left over" is printed over the last 5 chip. Move it under the two lone 2 chips.
4. MUST traps headers: red strike on a red chip is invisible and just cuts the digit. White chip, dark digit, red strike.
5. MUST sol2 L3: "20 = 4 x 5 -1 five" reads as one false equation. Put "-1 five" in its own red chip.
6. MUST traps L2: the strike sits on the true equation 5 x 5 = 25, and off the digit. Strike the second of two 5 chips below it.
7. MUST variant / try2: the "Your turn!" pill touches the question card. Separate them.
8. MUST results under 2 s: sol1-twos "one zero"; sol1-fives 20 = 4 x 5, the two 5 chips, "x2"; traps A twos, D put-back 20, E "no pair, no zero"; recap "skipped". Start earlier or hold into the next line.
9. NICE traps D: "20 put back" shows before "twenty" is said.
10. NICE tiles: slashes sit 5 px off-centre, poke out of the corner and slide while drawing. Same in the recap tile.
11. NICE asked: the digit boxes nearly touch the tiles (5 px), and "…" touches the first dashed box.
12. NICE sol1-fives / sol2: "x2" and "+1" pills touch tile 25.
13. NICE recap: uneven padding in the pair box; the 25 tile isn't centred over its chips.
14. NICE sol2: uneven spacing in "6 +1= 7" and "4x 5".
15. NICE copied helpers: unused `greyEnd`, red tile style and `greenAt`.
16. NICE sol2 L2 caption breaks as "Twenty- / five".

## Fixed
1. Slashes centred on 4, 8, 12.
2. try2: 104 px tiles, 10 per row, digits clear of the borders.
3. "left over" sits under the two lone 2 chips.
4. White value chips with a visible red strike.
5. "−1 five" is its own red chip.
6. Equation left whole; the second 5 chip is struck.
7. Pill moved up (variant) and above the countdown (try2).
8. All start earlier or stay into the next line; trap cards stay until the next choice's letter.
9. "20 put back" appears on "twenty".
10. Slashes centred and drawn from the corner, recap tile too.
11. Boxes and "…" moved apart.
12. Pills moved 10 px down.
13. Box padding evened, 25 centred over its chips.
14. Spacing evened.
15. Unused helper code removed; verify.py now checks the tile lists typed into the scenes.
16. Left: caption only, both parts read fine, not worth touching the finished narration.
