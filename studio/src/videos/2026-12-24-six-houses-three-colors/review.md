# Review: 2026-12-24-six-houses-three-colors

Maths: `verify.py` passes (30 = C, variant 288); every number, chip, street, bracket and arrow in the scenes matches the question and the voice. No leftovers from the block-tower source.

1. **MUST** sol1-count L2: "2 × 2 = 4" is complete for only 15 frames (0.5 s). Fix: keep the row until "that's" (8 + 4 + 4 + 8), and the street until "mirror".
2. **MUST** sol1-sum L3: "= 66" fades after 25 frames (0.8 s). Fix: keep that row until "leaves" in L4.
3. **MUST** sol1-count L1: "2 × 2 × 2 = 8" is complete for 31 frames (1 s). Fix: switch to the 1-3-6 street when "one" is spoken, not at the line start.
4. **MUST** sol2-fix L1: the key idea "so add it back once: +1" is on screen 26 frames (0.9 s). Fix: keep the cards and the pill until "four pieces".
5. **MUST** sol1-where L4: the fourth street (2-4-6) is complete for 51 frames (1.7 s). Fix: `hold` 0.5 → 0.9.
6. **MUST** sol1-where L2 caption: "at most 1. 3 reds" reads like 1.3. Fix: "at most one. Three reds means 1 red in every pair."
7. **NICE** sol1-where L3: the good case (red on 4) shows 1 s, the bad one 2.2 s. Fix: paint house 4 at "next red", switch at "reds touch", keep the bad case until "place the reds".
8. **NICE** asked L1: the ✗ on "3 of one color" shows 0.8 s. Fix: draw it with the card.
9. **NICE** question L5 caption: the line breaks inside "Choice / C". Fix: no-break space.
10. **NICE** traps: the red notes nearly touch the bottom border of the cards. Fix: 12 px up (the E street 8 px).
11. **NICE** sol2-fix L4: the boxed 30 is 10 px above the caption. Fix: both rows 12 px up.

## Fixed
1. Done: "= 4" now stays 5 s; the street stays until "mirror".
2. Done: "72 − 6 = 66" stays until "leaves" (4 s), under the choice row.
3. Done: "= 8" and its street stay 2.5 s.
4. Done: pill and cards stay until "four pieces" (2.2 s); the houses already glue above them.
5. Done: `hold` 0.9, the fourth street stays 2.1 s. Chapter times in meta.json re-copied (377.9 s in total).
6. Done: caption reworded, voice unchanged.
7. Done: good case 3 s with ✓, bad case 2.7 s with bracket and ✗.
8. Done: ✗ comes with the card.
9. Done: each choice stays on one caption line.
10. Done: notes, street and ✗ moved up.
11. Done: both rows moved up.
