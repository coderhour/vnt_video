# Review: 2026-12-24-never-a-run-under-100
Maths (7 = C, variant 10), new cells per run length, chips, traps and KaTeX all agree with verify.py and the narration. No leftovers from the parent, no leaks.

1. MUST, board / board2: the voice says cells "light up" and asks "what's still dark?", but the unlit cells are bright white. Fix: dark slate cells with white numbers that light up in colour.
2. MUST, rule L3: only a heading on an empty stage for about 6 s, and "every other number has an odd factor" comes without an example. Fix: 6 = 2 × 3, 20 = 4 × 5, 28 = 4 × 7 with the odd factor in violet until 18 is said.
3. NICE, intro: 12 and 13 turn red with a ✗, but 12 + 13 = 25 is a fine run. The "?" is what fails. Fix: the tiles stay green and slide apart, the "?" frame turns red, no ✗.
4. NICE, rule L8: the chime plays over "and this way works…". Fix: at the end of the line.
5. NICE, asked: the choices sit 10 px under the card and 18 px above the tiles. Fix: spread the rows.
6. NICE, Thumb: 12 and 13 with a crack could also be read as a pair that fails. No sum is claimed and the frame says "?".

## Fixed
1. Unlit cells are dark slate with white numbers; rings and lit colours checked on both boards.
2. The three examples show at "odd factor" and leave when 18 is said.
3. The "?" frame turns red; the tiles stay green; the ✗ is gone.
4. Chime moved to the end of the line.
5. Choices moved to y 326, tile rows to 438 / 546 / 654.
6. Left as is (the brief's design).
