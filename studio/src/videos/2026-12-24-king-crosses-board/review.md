# Review: 2026-12-24-king-crosses-board
Maths: verify.py passes. By hand: rows 1 1 1 1 / 1 3 5 7 / 1 5 13 25 / 1 7 25 63 and 1 1 1 1 1 / 1 3 5 7 9 / 1 5 13 25 41; every arrow starts in the left, lower or diagonal neighbor.
Cases 20 + 30 + 12 + 1 = 63 (each listed by verify.py). Boards are 4 by 4 and 5 wide by 3 tall, in squares.

1. MUST sol2 L3, L6, L7: "= 20", "= 30", "= 12" leave the working row after 21-26 frames. Fix: keep each sum 70 frames.
2. MUST sol1-fill L5 and variant-answer L4: "13 + 7 + 5 = 25" leaves after 35-37 frames. Fix: hold it until "mirror" / "twenty-five".
3. MUST sol2 L4: the fifth tile lands 9 frames before the row is cut, and the king never reaches the star. Fix: hold the row and the trip until "six orders".
4. NICE sol2 L6: the fifth spot lands 20 frames after "after". Fix: start earlier, steps still at least 18 frames.
5. NICE asked: the question text re-wraps at the cut from the question scene. Fix: keep the marks on.
6. NICE traps L1: "forgets the diagonal" is up 42 frames. Fix: 60.
7. NICE traps L3: the 3-move trip is cut before it lands, the 6-move trip as it lands, the edge crosses are up 51 frames. Fix: start the first trip at "anywhere", the edge at "edge", crosses 10 frames later.
8. NICE thumb: at phone size "?" and the star blur together. Fix: no star, larger "?".

## Fixed
1. Each sum stays 70 frames (`STAY`), into the next line.
2. Up 61 frames (sol1-fill) and 81 frames (variant-answer).
3. Full row and finished trip stay up until "six orders" (about 65 frames).
4. Spots at 13, 37, 55, 73, 91: the fifth lands 11 frames after "after", while the phrase is still being said.
5. Same marks and line breaks in both scenes.
6. Label and cross 18 frames earlier: up 60 frames.
7. Both trips reach the star before the cut; crosses up 62 frames.
8. Star removed, "?" 150 px; checked at 320 px wide.
