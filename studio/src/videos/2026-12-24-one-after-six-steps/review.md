# Review: 2026-12-24-one-after-six-steps
Blind solve (forward brute force and backward tree): starts 64, 10, 8, 1 = 4 (D); variant 160, 26, 24 = 3. verify.py passes. Every arrow in the trees, the chains and the loop follows the rule.

1. MUST variant-answer L5: the red line strikes out "(13 − 1) ÷ 3 = 4", which is true (and overshoots the text); the spoken 12 is never shown. Show 13 − 1 = 12, 12 ÷ 3 = and cross out only a ghost tile 4.
2. MUST sol2-first L3: the chain 8 → 4 → 2 → 1 for "step 3" ends above step dot 6, with the "step 3" label over the 8. Give each first visit its own row starting at dot 0, so every 1 stands over its own dot.
3. MUST sol2-first: dots 0, 3 and 6 are green before "zero, three or six" is said.
4. MUST sol2-first: "= 4" stays under 2 s; the dots, their numbers and the equation are squeezed against the caption.
5. MUST sol1-undo: the fraction fills its box up to the border; the chip touches the caption and leaves out "whole".
6. MUST recap: the loop ends about 10 px above the caption while it pulses.
7. MUST variant-answer L1: "= 10" stays under 1 s. Hold it through line 2.
8. MUST variant-answer L5: "4 is even…" touches the caption. Move it up.
9. MUST try2: the question runs into its card's right border; "Your turn!" almost touches the lane pill.
10. NICE question L1: two seconds of empty screen, and choices a hair after frame 240. Show the card and choices from the scene's start.
11. NICE question card: highlighted words change weight, so the text shifts. Constant weight.
12. NICE tree scenes: the answer chips sit between the "2 back" / "1 back" headers and their tiles, like part of the tree. Move them below.
13. NICE answer rings are 6 px off centre and cut the arrows.
14. NICE equations: no space after "+" ("1 × 3 +1").
15. NICE "6 steps" is off centre under its dots (asked, sol1-answer); intro labels on two heights, line stops short of the 1.
16. NICE sol1-undo L1 and recap L1 stay nearly empty for 3 s or more: show the 1 at "the end".
17. NICE traps L2: 10 is ringed for under 1 s. Ring both at "just".
18. NICE leftover unused parent code (perimeter strip type, Dot).
19. Checked, no change: the reworded sol2-first L1 means the same as HEAD's "when each start FIRST sits on one"; variant line 2 appears in reading order, so there is no hole inside the sentence.

## Fixed
1. True equations stay unstruck, 12 is shown, only the ghost tile 4 is crossed out.
2. Three rows from dot 0, labelled "first 1 at step 0 / 3 / 6"; each 1 stands over its dot.
3. Dots stay grey until their number is spoken.
4. "= 4" held about 2 s (tip card starts 14 frames later); rows, equation and dots moved up and apart.
5. Taller fraction box, scene moved up, chip says "only if odd, positive and whole".
6. Loop smaller, higher and clear of the tree.
7. "3 × 3 + 1 = 10" held through line 2.
8. Label moved up, clear of the caption.
9. Smaller question text and more space in try2.
10. Card and choices from the scene's first frame.
11. Constant weight in the card.
12. Chips below the tree.
13. Rings centred and tighter.
14. Spacing fixed in every equation.
15. Labels centred and level, intro line reaches the 1.
16. The 1 appears at "the end" in both scenes.
17. 64 and 10 ringed from "just".
18. Unused code removed.
