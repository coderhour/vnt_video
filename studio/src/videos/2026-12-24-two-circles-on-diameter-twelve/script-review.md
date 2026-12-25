# Script review: 2026-12-24-two-circles-on-diameter-twelve

1. Blind answer 4 (C), variant 6: both agree with the bank and the script. The falling total proves only one pair of radii works, fractions included.
2. MUST sol1-answer L3 and variant L2 start with a bare "A C" (read as the word "a"). Add a word in front, and in the captions.
3. NICE traps L1: "four times that" comes without a reason on screen. Show AC = 2r, CB = 2s.
4. NICE brief: the variant figure is off scale too and needs the "not drawn to scale" note.
5. NICE verify.py: trap A and E numbers and the variant ruler reading are not checked.
6. NICE sol2 L3: the automatic caption "2 r by s rectangles" reads as 2r by s.

## Fixed

- 2: "But A C is…" and "And A C is…", captions keys updated.
- 3: brief rows added; spoken line kept.
- 4: note added to the brief.
- 5: asserts added.
- 6: captions override keeps "two r by s rectangles".
