# Review: 2026-12-24-mode-twelve-only
Maths: verify.py passes (31, variant 48). Every scene number, chip letter, trap list, equation and beam bar agrees with the question. No leaks, no leftovers.

1. MUST question, 0:05–0:06: the card and the choices fade in while the seat row is still shrinking, and cover the seat numbers. Fix: row in place in 16 frames, card + choices from frame 14.
2. MUST sol1-small L2: "no second 9" is on screen for about 0.5 s. Fix: keep line 2's picture until "seventy" in L3, where the 70 bar comes in.
3. MUST sol1-seats L3: "at least 2 twelves ✓" stays only 1 s, beside "12: once" while two 12s are in the seats. Fix: the "once / tie" chips leave when the second 12 lands; the result stays until "aim higher".
4. NICE question, variant: "have" and "and" are bolder than the clues around them. Fix: card weight 600, the same as an unlit `Mark`.
5. NICE all seat rows: a number swap starts at scale 0, so the seat vanishes for a few frames. Fix: start at 75%.
6. NICE sol1-seats and sol2 openings: an empty stage for 1.5–2.7 s. Fix: seats and beam on screen from the start.
7. NICE sol1-seats L4: "aim higher!" shows for 1 s. Fix: keep it until "free to grow".

## Fixed
1. Row lands first, then card + choices (complete at frame 184); checked at frames 166–188.
2. "no second 9" stays 2 s; the 70 bar enters on "seventy".
3. "once / tie" chips leave when the second 12 lands; "at least 2 twelves ✓" stays 5.6 s.
4. Card weight 600.
5. Swaps start at 75% scale.
6. Seats and beam on screen from the start of their scenes.
7. "aim higher!" stays until "free to grow".
