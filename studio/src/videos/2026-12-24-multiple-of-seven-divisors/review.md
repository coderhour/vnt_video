# Review: 2026-12-24-multiple-of-seven-divisors

Blind solve: 84 (C), variant 66, take-home 78: all agree; verify.py passes. No numbers left from eighteen-divisors; the recipe scene (24) matches its five lines.

1. MUST: sol2:4-5: the pills "nothing in between", "6 pairs", "12 divisors" overlap (70-80 px steps, 88 px tall). Fix: 100 px steps; say what is between ("between 7 and 12: none").
2. MUST: sol2:1-2: "8 divisors" shows for about 27 and 10 frames. Fix: "56: 8 divisors" and "70: 8 divisors" stay, top right, to the end of the scene.
3. MUST: traps:0-2: "8 divisors each", "10 divisors, not 12", "too big" stay under 2 s. Fix: hold each card until the next trap's number is spoken.
4. MUST: sol1-build:4: tile 3 shows for about 1 s. Fix: hold the tiles until "two squared".
5. MUST: traps:1 caption reads "times 7. 5 times 2" (looks like 7.5). Fix: caption override.
6. NICE: question: the card grows and the text re-wraps when the tag and the marks appear. Fix: tag from the start, fixed line break.
7. NICE: sol1-build:4 caption "plus the 2 smallest, 2 and 3" is ambiguous; sol1-shapes:0 breaks "plus-one"; sol1-recipe:3 mixes "zero, 1, 2". Fix: caption overrides.
8. NICE: sol1-recipe:0: 24 appears after its word. Fix: cue on "twenty-four".
9. NICE: alignment: asked "6" and its choice chips, "24 =" against the tiles, a wide gap before "= 88". Fix: move them.
10. NICE: recap tag "13, 8 divisors: ?" is cryptic. Fix: "multiple of 13, 8 divisors: ?".

## Fixed
1. Pills at 100 px steps, first one reads "between 7 and 12: none".
2. Both verdicts stay top right to the end of the scene.
3. Each trap card holds until the next trap's number is spoken (about 2.5 s).
4. Tiles 7, 2, 3 hold until "two squared".
5. Caption: "times 7. Five times 2 is 10 divisors".
6. Tag shown from the start, fixed line break: the card no longer moves.
7. Three caption overrides (voice unchanged, words.json identical).
8. 24 appears on its word.
9. "6", choice chips, "24 =", "4 × 2 = 8" and "= 88" aligned.
10. Tag reads "multiple of 13, 8 divisors: ?".
