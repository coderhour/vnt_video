# Review: 2026-12-28-right-angles-on-nine-points

Own solve: corners 4 x 4 + side middles 4 x 5 + center 8 = 44 (E); variant 12 + 2 = 14. verify.py OK. No wrong maths, leftovers or leaks on screen.

1. MUST recap: the slanted corner icon is cut off at the edge of its svg. Fix: show overflow, draw it as a V.
2. MUST sol1-upright L6, variant-answer L2-L3: the count badges cover the slanted line, the triangle legs and the square-corner mark. Fix: badges leave before the slanted lines.
3. MUST traps, variant: the cards touch the chapter pill. Fix: move them down (variant card narrower too).
4. MUST asked, try1: "all three corners" and "a right angle" are thinner than the rest of the card. Fix: one weight, key words stay highlighted.
5. MUST sol1-upright L6: Imogen's note touches the caption. Fix: 25 px up.
6. MUST sol2 L1: the four triangles flash by in 0.4 s each, after "four" is said. Fix: about 0.9 s each from "every".
7. NICE question: the choices are solid only at frame 242, and the grid slides under the card. Fix: grid first, card at 12, choices at 24 (solid at frame 226).
8. NICE traps D: the forgotten center triangles show for under 1 s. Fix: start at "slanted".
9. NICE sol1-slanted L5: the third triangle shows for 4 frames. Fix: key the steps to "one", "side", "four".
10. NICE sol2 L4: nine rectangles in 1.6 s. Fix: 9 frames each.
11. NICE sol1-check: uneven gaps around "=". Fix: spacing.
12. NICE asked L2, sol1-slanted L1, recap card: chip close to the caption, label close to the leg, "upright / first" split over two lines. Fix: move, move, line break.

## Fixed
1. Icon is a full V.
2. Badges fade out at "on a slant" and at "bottom middle".
3. Trap cards start at y 128, the variant card at y 128 with a clean line break.
4. Card weight 600, key words highlighted in both scenes.
5. Note moved to y 625.
6. Triangles step every 26 frames.
7. Card and choices solid by frame 226.
8. Center triangles and "forgotten!" start at "slanted".
9. Steps keyed to the words.
10. Rectangles step every 9 frames.
11. Even spacing.
12. All three moved or re-broken.
