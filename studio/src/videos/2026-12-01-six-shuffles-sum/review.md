# Review: 2026-12-01-six-shuffles-sum

Verdict: FIXES 1 MUST + 3 NICE. Math is correct.

Math: I solved it blind and got the same result. All 6 orders add to 222 × (digit sum), and 2886 ÷ 222 = 13. The sets of
3 different digits from 1 to 9 that add to 13 are {139, 148, 157, 238, 247, 256, 346}, so the answer is 7 (choice C).
`verify.py` passes. The variant is right: 2442 ÷ 222 = 11 gives {128, 137, 146, 236, 245}, so 5. Every trap story is true
as spoken. B is 6 (stop after the start-2 sets). A is 5 (also missing {1,3,9}; the A card shows {3,4,6} missing too).
D is 8 (keep {1,6,6}, whose 3 numbers add to 1443 ≠ 2886). E is 9 (start at 4 gives a smallest sum of 15 > 13).
No answer leaks. Nothing shows 13, 222, 7 or a ✓ before it is spoken. Nothing from the variant answer shows before try2.
There is no figure, so the off-scale check does not apply.
Packaging: the title has 60 characters, puts the hook first, ends "| AMC 8 Number Theory" and has no answer. The thumb
"Which 3 Cards?" shares no word with the title, reads at phone size and has no answer. The description has the chapters
(each ≥ 10 s; recap 5:20 to 5:42 = 22 s) and "(Level 5 of 5)". `pinned_comment` is there. Duration 5:43.

## Fixes

1. **MUST: intro is 8.4 s (limit 8 s), and the hook name clashes.** intro L1 is 220 frames plus the 0.3 s hold, which gives
   252 frames. "Zara" is also the hook name of `2026-11-29-zara-whole-angles` in hooks.txt.
   New intro line (11 words, no name, no leak):
   `"Three cards, six shuffles, six numbers. Their total: two thousand eight hundred eighty-six!"`
   If that runs over about 7.2 s, drop "six numbers," and use
   `"Three digit cards, six shuffles. Their total: two thousand eight hundred eighty-six!"`. In that case, key the
   "6 numbers" pill off `'six'` (the first match).
   Caption: `3 cards, 6 shuffles, 6 numbers. Their total: 2886!`
   Also change the following:
   - Composition.tsx `Intro`: `inAt = 196` is hard-coded. Derive it from the new line instead, e.g.
     `at(scene,0) + lineFrames - 4`. Then the question card no longer cross-fades over the big board while the hook is
     still playing. At frame 198 now, the board stack, the "3 cards"/"6 numbers" pills and the question text overlap into
     a tangle (see sheet-1, first tile). The `wf(scene,0,'three'|'six'|'total'|'eighty six')` keys still match the new line.
   - Update the hooks.txt row for this slug.
   - Then re-run TTS for the intro and re-check that the intro is ≤ 8 s.

2. **NICE: sign-off duplicates another video.** recap L3 ends "Happy shuffling!", which is the sign-off of
   `2026-11-29-consecutive-digits-by-36`. Change it to
   `"Grab three number cards, shuffle them all six ways, and add them up. Have fun adding!"`
   and set the `<SignOff text>` to `"Have fun adding!"`.

3. **NICE: the plus signs in sol1-thirteen L2 are small and cramped.** In the `□ + □ + □ = 13` row, the "+" signs sit
   squeezed between the dashed boxes at roughly 30 px. Widen the gap between the boxes to about 70 px and draw each "+"
   at ≥ 56 px, centred on the boxes' midline (as big as the "= 13").

4. **NICE: tiny "8 sets" chip in traps L4.** In the D card, the "8 sets" chip next to {3,4,6} is drawn smaller (about
   40 px) than the "6 sets"/"5 sets" chips (about 56 px). In L5 it jumps to full size at a different spot. Draw it at the
   same size and in the same slot as the others (right of the lists, x ≈ 550 in the card) from L4 on.

## Fixed
1. MUST intro: done. New line "Six shuffles of three cards. Total: two thousand eight hundred eighty-six!" (no name; the review's two options both measured 8.2 s with the hold, so I shortened further): scene 219 frames = 7.3 s. `inAt` derived from the line; "6 numbers" pill keyed to 'shuffles'. hooks.txt row updated.
2. NICE sign-off: done ("Have fun adding!" in narration and SignOff).
3. NICE plus signs in sol1-thirteen: done (box gap 120 px, "+" at 72 px on the midline).
4. NICE "8 sets" chip: skipped; code already uses size 56 and the same slot (x 1100) from L4 on; the small look was a mid-pop frame.
