# Review: 2026-12-24-paths-dodge-one-dot

Brute force: 35 paths, 18 through (2, 1), 17 safe = B; variant 21, 12, 9. Narration, captions, grids and dot counts agree. No parent leftovers (one red dot everywhere).

1. MUST sol1-through L1-L2: three bugs stacked on the start dot, and the waiting ones stayed there while the first walked. Show one bug at a time.
2. MUST sol1-through L4-L5: "12 ÷ 2 = 6" and "6 ways to finish" were on screen for about 1 s. Hold them until "3 × 6".
3. MUST traps D: "nothing blocked", but its small grid still had the red dot. Remove the dot there.
4. MUST traps A: "via (1, 2):" is not a kid's word, and "(0, 3), (3, 0)" showed before it was spoken. Use the voice's word "through" and key each point to its word.
5. MUST traps: the red strike on a red chip looked like cut-out letters. Use a dark strike, the chip's width.
6. MUST traps: cards almost touched the chapter pill, chips the card border, and "B 17" the caption. Tighten the layout.
7. NICE asked L2: the slots still said R U U R R U R while the bug walked R R U. Slots follow the bug.
8. NICE question: the up arrow showed for under 1 s and both arrows started on top of the bug; "(2, 1)" was crossed by a grid line; two text weights in the card.
9. NICE try1: the flag touched the choice chips.
10. NICE sol1-through: "6 ways to finish" stood beside "4 × 3 = 12"; "3 ways" touched the next row.
11. NICE variant-answer L3: "3 ways" had no where-from. Add three spots, like the four above.
12. NICE labels: "safe paths to the dot" (which dot?), "How many paths?" (safe ones).

## Fixed
- 1. One bug at a time, drawn over the dot when it arrives.
- 2. Both stay until "3 × 6"; "any start, any finish" moved beside "3 ways".
- 3. No red dot in the D grid.
- 4. "only through (1, 2)" beside the chip; "also", "(0, 3)", "or (3, 0)" each on its word.
- 5. Dark strike, 190 px.
- 6. Cards at y 135 and 434, 286 px high; "B 17" ends about 20 px above the caption.
- 7. Slots show R R U on the second path.
- 8. Arrows go under the bug and stay to the end of the scene; label has a background; one text weight.
- 9. Pause grid a little smaller.
- 10. Label beside "= 6"; rows moved down.
- 11. Three spots added.
- 12. "safe paths to each dot", "How many safe paths?".
- verify.py now also checks the scene source: grid sizes, both red dots, and every drawn path (right/up steps only, end point, hits or misses the red dot).
