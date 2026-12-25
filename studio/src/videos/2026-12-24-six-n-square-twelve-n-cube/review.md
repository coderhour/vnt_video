# Review: 2026-12-24-six-n-square-twelve-n-cube
Maths, choices, traps and variant match the bank (486, D; variant 72). verify.py recomputes everything. No answer leaks. Chapters match timeline.json.
1. MUST threes:1–3: the "6 on both strips" ring is up only ~0.6 s after it is spoken, then "y + 1 = 6" floats alone bottom-right, below the later "y = 5". Fix: hold the strips until the first "three", put y + 1 = 6 and y = 5 together at the right.
2. MUST traps:3 (E): "5832 ✗ = 18³" reads as "is not 18³", which is false. Fix: true equation first, ✗ last, only the ✗ red.
3. MUST twos + variant-answer: number strips don't say what they list ("x + 1 is even" beside a lit 1, 3, 5). Fix: "x:" / "y:" in front.
4. NICE twos/threes: where x + 1 and x + 2 come from. Fix: 6 = 2 × 3 and 12 = 2 × 2 × 3 stay at the top.
5. NICE list: cube strip starts at 8, but 1 is a cube too. Fix: add 1.
6. NICE list:0 nearly empty for 5 s. Fix: show the goal "6N must be a perfect square".
7. NICE variant-answer: label descenders touch the strips. traps:4: bar almost touches the caption. Fix: spacing.
8. NICE asked: cube card says "a number", should be "a whole number".
9. NICE threes:4: "The threes" and N = 2^x × 3^y stay above the method comparison. Fix: fade them.
10. NICE traps: wrong rows had a green outline before their verdict, like the right one. Fix: violet.

## Fixed
1. Strips and ring stay until the first "three" (~2.5 s after "six"); y + 1 = 6 above y = 5 at the right, the threes row starts at the left.
2. E row: "5832 = 18³ ✗", "11664 = 108² ✗", equations in dark ink.
3. "x:" / "y:" added in front of the strips in twos and variant-answer.
4. 6 = 2 × 3, 12 = 2 × 2 × 3 at the top of twos and threes.
5. Cube strip starts at 1 (brief.md too).
6. "6N must be a perfect square" at list:0; the pill shows from the first word.
7. Labels moved off the strips; the traps bar is 22 px clear of the caption.
8. "a whole number × itself × itself".
9. Header fades before the comparison cards.
10. Violet outline until the verdict, then red.
