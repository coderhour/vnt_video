# Review: 2026-12-31-cut-and-rearrange (independent reviewer, Dec 31)

Maths, finished fits and thumbnail are right: no gap, overlap or stretch in any landed piece, no answer in the thumb.

1. MUST traps 0–1: the unrolling curve crossed the "2 × (10 + 6) = 32" row and the rectangle. Fix: order shape, curve, rectangle.
2. MUST ex2, ex2-solve, ex2-check: the bottom "10" touched the two-line caption, and the turning copies swept over the chapter chip and up to the text. Fix: draw figure T at 52 px per unit.
3. MUST ex1 3–5: "20 m" stayed above the grass after it had become 18 m wide. Fix: it leaves when the slide starts.
4. MUST traps 4: at "two straight" the lawn jumped to four pieces with empty gaps before the paths came. Fix: grass stays under until both paths cover it.
5. MUST ex3-check, all Example 3 chips: numerators touched the red border. Fix: smaller fraction inside the same chip.
6. MUST ex3-solve 6, 9, 10 and traps 5: old and new text faded through each other in the same place. Fix: the new text waits for the old one.
7. NICE ex1 3: the "2 m" slide arrow lay across the edge of the moved piece. Fix: inside the piece.
8. NICE safe 2: "part = whole − rest" was up for only 1.5 s, and the first equation came all at once. Fix: build it with the words, second line earlier.
9. NICE ex3-check 1: 4.5 s without a change, and "ours is a bit smaller" showed nothing. Fix: outline the middle square.
10. NICE ex2-check: the heading "The wrong choices" also covered the right one. Fix: "Check every choice".
11. NICE thumb: the "6" was close to its dashed line. Fix: 8 units left.
12. NICE caption, ex3-solve 11: "one of the 5 … one fifth" mixes words and digits. Suggested: "The middle square is 1 of the 5. So the fraction is 1/5. The answer is C!"
13. NICE caption, last-answer 3: the line breaks inside "45 × 1100". Suggested: "90 palindromes make 45 pairs, and 45 × 1100 = 49,500. The answer is B!"
14. NICE last-answer (lib/Challenge.tsx): each step shows at the start of its line, so "121 + 979 = 1100" is up a whole line (about 9 s) before it is spoken; long static stretches (up to 11 s) there and in `challenge`.

## Fixed

- 1–11: fixed in s1–s4.tsx and Composition.tsx, all scenes re-rendered at the line ends and at 0.5, touched sheets read again; bursts through every moving piece read.
- 12–13: not applied, captions need a tts.py run by the orchestrator.
- 14: not applied, shared library outside this folder.
