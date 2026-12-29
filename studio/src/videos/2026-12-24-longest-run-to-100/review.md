# Review: 2026-12-24-longest-run-to-100
Re-solved blind: runs of 5 (18-22) and 8 (9-16), so 8 = C; variant 90 -> 12. verify.py passes.

1. MUST question: choices only at frame 423. Fix: card and choices with "Hi, I'm Vantee".
2. MUST choices: lib row is 44 px / 32 px. Fix: own row, 48+ px.
3. MUST asked, try1: question card touches the chapter pill; goal card close to the caption. Fix: new spacing.
4. MUST longest L7-8: labels 1-8 under the steps show the answer while the table says "?". Fix: labels off until the reveal.
5. MUST variant-answer L2: "1 + 2 + ... + 12" and labels 1-12 give away 12. Fix: "91 - 13 = 78", labels off until they return as 2-13.
6. MUST middle L3-5: "the count must divide 100" is false for even counts (8 doesn't). Fix: "an odd count must divide 100".
7. MUST results gone in under 2 s: 55, 91, "5 works", run 9-16, "8 wins again", "not the longest", "not whole", "+1 block each". Fix: hold each longer; traps B + D stay while E shows below.
8. MUST stairs L3: the "11" labels run into the next bracket and the blocks. Fix: wider columns, higher brackets.
9. NICE stairs L1: empty stage for 5 s. Fix: goal line.
10. NICE stairs L4-5: labels stay 1-10 on a lifted staircase. Fix: labels follow the lifts.
11. NICE pairs: odd / even tags touch the tiles. Fix: moved down.
12. NICE middle L5, pairs L4-5: 4, 4 pairs and 20 pairs have no "where from". Fix: 100 / 25 = 4, 100 / 5 = 20 on screen.
13. NICE question: the card text re-wraps when a highlight turns bold. Fix: fixed break.

## Fixed
1. Card at frame 180, all five choices by 230.
2. Own `ChoiceRow` in Composition.tsx, letters 48, values 52-60.
3. Card at y 130 / 150, goal card ends near y 806.
4. Labels hidden from "one step shorter" to the reveal.
5. As planned; the staircase stays up instead of the tile strip.
6. Title changed.
7. All eight held about 2 s or more.
8. Column width 76, brackets 30 px higher.
9. Goal line added.
10. Labels follow the lifts.
11. Tags 12 px lower.
12. Working added.
13. Line break fixed.
