# Review: 2026-12-24-one-short-side-twelve

Blind brute force: 4 triangles (5-12-13, 9-12-15, 12-16-20, 12-35-37) = choice C; variant 3 (12-16-20, 16-30-34, 16-63-65). Agrees with the bank, script and scenes.
12 as either leg, never the longest: the question says "one of the two shorter sides", `asked` L2 says "twelve is never the longest side", trap A says it can be the middle one. Clear.

1. MUST: try1: the question card touches the chapter pill. Fix: move the card down, make it shorter.
2. MUST: intro, variant, thumb: the "12" / "16" touches the upright side. Fix: more distance for the side label.
3. MUST: question, variant: the question text re-wraps (3 to 4 lines) while it is read, because highlighted words turn bold. Fix: same weight before and after.
4. MUST: sol1-build: the to-scale triangles are 38 px tall (5-12-13 only 16 px wide), unreadable on a phone. Fix: about twice as large.
5. MUST: traps E: "1 × 144" runs into the "E 6" chip; A, B and D nearly touch; D: "b = 0" sits on "no triangle". Fix: chip up, rows down.
6. MUST: sol2 L6: "longer runs: too big" is on screen for under 1 s. Fix: show it from "longer", hold the ruled-out rows until the triangles appear.
7. NICE: sol1-answer L1: an empty scene for 4 s below the choices. Fix: the four triangle cards come in on "every pair" (all four were on screen just before); the count still waits for its word.
8. NICE: sol1-even L2: "both even" vanishes for a moment before "both even ✓". Fix: keep it until the new chip covers it.
9. NICE: sol2 L4: 19 to 29 and 11 to 25 have no "where from", unlike the two rows above. Fix: add avg 24 and avg 18; asserted in verify.py.
10. NICE: sol1-setup, sol1-even: "+b²", "×(c + b)" are set tight on one side. Fix: normal operator spacing.
11. NICE: asked: the two chips touch. try2: the card is 20 px from "Pause & try it!". Fix: spread them.
12. NICE: variant-answer: tiny arrow before each triangle. Fix: drop it.
13. NICE: recap: "k = the short side", but there are two short sides. Fix: "k = the given short side", as the voice says.
14. NICE: traps A, B: the missed triangles come in on the last word. Fix: cue on "it" and "long".
15. NICE: caption "b 0" in sol2 L6 (elsewhere "b zero"). Fix: "b zero". No voice change. ("Six and 24" stays: "16. 6 and 24" would read as 16.6.)
16. NICE: brief.md differs from the scenes in sol1-build, sol1-answer and sol2. Fix: update it.

Checked, no fault: every text is at least 48 px (KaTeX 56); no numbers from the 65 video (65 only in 16-63-65, the variant); the reworded last line of sol2 is true
(four valid runs on screen, one triangle each; the flat run is gone by then), and "4 runs, 4 triangles" lands on "four".

## Fixed

1. try1: card at y 134, 260 tall; choices moved up with it.
2. Side label further out in every scene and the thumb.
3. Question and variant text keep one weight; no re-wrap.
4. sol1-build: triangles 79 px tall (scale 6.6 per unit), labels moved right.
5. traps: chips 14 px clear of the rows; "no triangle" lower.
6. sol2 L6: the note starts on "longer", ruled-out rows stay until the triangles appear (about 2 s).
7. sol1-answer: triangle cards come in from "pair"; "4" still on its word.
8. sol1-even: no gap between the two chips; "both odd" moved right so "both even ✓" doesn't touch it.
9. sol2: avg 24 and avg 18 added, asserted in verify.py.
10. Operator spacing in sol1-setup and sol1-even.
11. asked chips and try2 card spread.
12. variant-answer: arrows dropped.
13. recap: "k = the given short side".
14. traps A, B: missed triangles cued on "it" and "long".
15. Caption "b zero"; audio, words.json and chapter times unchanged.
16. brief.md updated.
