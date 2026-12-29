# Review: 2026-12-24-mystery-angle-above-e
Blind answer 150 (choice D), variant 30: both agree with the bank, the script and the scenes. True-scale figures (FS, FVT) measured: 60 / 75 / 75 / 150 and 60 / 15 / 15 / 30.

1. MUST intro, question, asked L1-L2, variant L1: the off-scale figure has no "not to scale" note (asked L2 even labels 60° on it). Fix: show the note as soon as the off-scale triangle is there; also on the thumb.
2. MUST sol1-iso L3: "= BC" is on screen for half a second. Fix: hold the row until "isosceles".
3. MUST sol1-iso L4-L5, sol2 L2, variant-answer L1-L2, recap L1: results (∠E = ∠C, 15° + 15°, = 15°, = 150°, = 180°, 360°) are gone in under 2 s. Fix: hold each into the next line.
4. MUST traps: strikes on 120° and 105° never finish and "75° on each side" / "D → E → B is bent" flash by. Fix: cue earlier, keep the 75° reminder through the 120 card.
5. MUST variant-answer: the E circle touches the caption. Fix: smaller figure (315 px), moved up, same off-scale ratio.
6. MUST recap L2: "Equal sides that share a side give a new triangle" is not a true or clear rule. Fix: same wording as the voice.
7. NICE traps: the strike runs into the minus sign and reads as a long dash. Fix: strike only the 90°.
8. NICE traps L4: 180° - 75° without showing which 75°. Fix: mark angle BEC in the figure.
9. NICE variant-answer L4-L5: the row 60° - 15° - 15° disappears at the answer. Fix: keep it and finish it with "= 30°".
10. NICE recap title touches the pie; sol1-turn pie almost touches the x chip. Fix: move the pies down.
11. NICE variant L1 caption splits "A B / E" over two lines. Fix: caption override "ABE".

## Fixed
1. "not to scale" shows from the moment the off-scale triangle appears in intro, question, asked, try1, variant, try2, and on the thumb.
2. BE = AB = BC stays until "isosceles".
3. Each result is held into the next line (at least 2 s); the recap pie stays 28 frames longer.
4. Strikes cued earlier and finish; the 75° labels and reminder stay through the 120 card; "is bent" comes in at "the path".
5. Variant figures 315 px, E circle clear of the caption; verify.py asserts the new ratios and the thumb's angle.
6. Recap card now asks "Shapes with equal sides share a side? Look for new triangles with two equal sides."
7. Only the 90° is struck, the minus sign stays readable.
8. Angle BEC marked 75° during the 105 trap.
9. 60° - 15° - 15° = 30° stays with the answer.
10. Both pies moved down.
11. Caption override "ABE" (voice unchanged, words.json identical, chapters unchanged).
