# Review: 2026-12-28-three-ways-up-to-200

Re-solved by brute force: 59 (C); variant 9; 34 / 17 / 6 / 2, the 11 and 17 odd parts, 81/162 and the five numbers with 8 odd divisors all match.

1. MUST sol1-count L2: `16 + 9 + 5 + 2 = 32  + 27 + 125 = 34` is a false equation. Fix: `32 + 2 cubes = 34`.
2. MUST sol1-pairs L2-L4: 16 and 8 (in 2 x 16, 4 x 8) were green, the colour for odd. Fix: colour each number by its own parity.
3. MUST sol1-pairs L4: "the odd sides" ran into 2 x 16. Fix: shorter label.
4. MUST sol2-tally L1: `4 x 3 = 12` flashed for under 1 s; `4 + 4 = 8` sat in the row of 27. Fix: beside rows 15 and 21; both stay on screen until the total.
5. MUST total 7:01. Fix: recap hold 3 s to 1.4 s.
6. MUST intro: the 15 card was under the chapter pill, "0 ways" came too late, sum rows overlapped (also sol1-list).
7. MUST asked: no choices on screen.
8. MUST sol1-count: "at most 100" and "at most 50" overlapped; confetti covered 59.
9. MUST sol1-list: number line reached x 1884.
10. NICE sol1-stair: purple blocks 4 px off, outline cut the blocks.
11. NICE late cues: "rows = the short side", "no runs", the 17 chips after "17"; `4 - 1 = 3` came before "three".
12. NICE labels off their row's centre, tight `+17` spacing, headings touching the pill, 126 and 150 chips touching.

## Fixed

1-12: all fixed in Composition.tsx (5 in narration.json, recap hold only: no line re-voiced, chapter times unchanged). Final duration 6:59.8.
