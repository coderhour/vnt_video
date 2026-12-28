# Review: 2026-12-28-aabbccd-pairs-apart

Re-solved first (brute force over 630 rows): 246 = C. Variant BALLAD 84. No bank bug, no parent leftovers.

1. MUST question: the choices only came in as read (from about frame 700) and the card faded in after frame 240. Fix: card and all choices from the scene's first frame; each chip lights up as it is read.
2. MUST asked: no question or choices on screen, "rows of letters" label said nothing. Fix: question line and choice row added, label replaced by "one good row".
3. MUST variant-ans: "5!/2 = 60 x 2 = 120" read as a false chain; 180, 60 and 24 showed before they were spoken; fractions nearly touched. Fix: separate "2 x 60 = 120", each number on its word, wider rows.
4. MUST sol2-drop: the "one touch" row had no red bracket (the empty slot between the As hid it). Fix: bracket skips empty slots.
5. MUST sol1-fix: the - + - strip came up on the last word, under 2 s, all at once. Fix: each sign arrives with its own step.
6. MUST sol1-glue: brackets under all three pairs while the voice says only the A tiles touch. Fix: bracket on the As only.
7. NICE sol1-sum: 540 had no "where from". Fix: 3 x 180, 3 x 60, 4! under the terms.
8. NICE try1, try2, variant: loose question wording. Fix: the spoken question; E chip moved clear of the countdown ring.
9. NICE sol1-fix L0, sol2-none L0, sol2-one L4: empty moments. Fix: a row stays on screen.
10. NICE sol2-setup label close to the caption, sol2-drop confetti close to the right edge. Fix: moved.
11. NICE traps L1: caption breaks at "take-/away". Left: two lines, readable.

## Fixed
1-10 fixed in Composition.tsx, stills re-rendered and read. 11 left. Narration and voice unchanged.
