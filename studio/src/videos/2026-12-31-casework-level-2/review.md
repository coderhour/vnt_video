# Review: 2026-12-31-casework-level-2 (independent reviewer, Dec 31)

Maths solved again from scratch by brute force: board 32 (corner 5, side 3, centre 0; cut corner 3 and 2), example 1 = 12, dice 25 (8 of 56 groups), rabbit 72 (90 without the pair rule, 84 with an old pair on Wednesday), last answer 14, challenge 5 (x = -2, 1, 2, 4, 6). All match the screen.
The dice hook leaks nowhere before Example 2: intro, title, signals, steps, pause screen and poster checked.

1. MUST ex1 5: a case was missing. With a 9 the other two make 12, and 6 + 6 was neither spoken nor shown. Fix: the red row now shows the pairs 9 + 3, 7 + 5 and 6 + 6, each with its repeated digit circled.
2. MUST ex3-solve 5-6: the grey "done" column covered the "y" of Wednesday. Fix: narrower column, day names 12 px left.
3. MUST ex2-solve 6-7: "multiply the 2: two dice give at least 2 × 2 = 4" did not say why the 2 can't be the product. Fix: "2 is not the product: the others give at least 4".
4. MUST safe 1: the board had already turned when "one corner" was said, so "this corner" pointed at a square red had left, and "that corner" stood far from red. Fix: the turn starts on "corner", labels sit next to their corners, board smaller so it clears the heading and the caption while turning.
5. NICE ex3-solve 8: the Wednesday and Thursday tokens flew across the rows above at every change. Fix: they appear in place.
6. NICE ex3-check 2-3: the red rings waited in the row before their tokens arrived. Fix: ring and token move together.
7. NICE ex2-check 2: about 2 s with nothing under the choices. Fix: "25" at the start, "− 1 = 24" on its word.
8. NICE traps 6, tips 1: about 1.5 s of empty screen. Fix: the heading comes with the line.
9. NICE steps 1: the DEAD stamp hid the box it kills. Fix: smaller stamp.
10. NICE try3: "Pause & try it!" ended 24 px from the edge. Fix: 25 px left.
11. NICE captions: one number as a word next to one as a digit, a list broken over two lines ("2, / 3, 6"), and "a 2. 2 × 2". Suggested:
- ex1 2 -> "The first digit has 9 options. The last digit has only 2: 0 or 5. Split there!"
- ex2-solve 1 -> "If it's 3 or more, any 2 dice multiply to at least 9. Dead! So the smallest is 1 or 2."
- ex2-solve 6 -> "Case 2: the smallest is a two. 2 × 2 = 4 and 2 × 3 = 6. After that, it's too big."
- ex2-solve 7 -> "Split again. 2, 2, 4 has a repeat: 3 rolls. But 2, 3, 6 are all different: 6 rolls. 9 rolls."
12. NICE last-answer, challenge (lib/Challenge.tsx): stretches of 5-9 s without a change, and each step shows at the start of its line, so "x = 14" is up before it is spoken.

The other rebuilt captions fit in two lines and agree with the speech; ex3-solve 3 and 8 leave the "none back" card free, and the challenge question matches its caption.

## Fixed

- 1: fixed in s2.tsx; verify.py now checks that these are all the pairs that make 12.
- 2-10: fixed in kit.tsx and s1-s4.tsx. All lines re-rendered at the end and at 0.5, compared with the old stills, changed ones read; frame bursts read again.
- 11: not applied, captions need a tts.py run by the orchestrator.
- 12: not applied, shared library outside this folder.
- Poster: unchanged, no answer in it.
