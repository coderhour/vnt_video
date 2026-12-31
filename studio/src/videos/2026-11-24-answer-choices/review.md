# Review: 2026-11-24-answer-choices

Maths: verify.py and challenge_verify.py pass; every number, letter and sum on screen matches the narration.

1. MUST, whole video: reveals sat on fractions of a line, 0.5-4 s off the voice (ex1: 62, 85, 97 crossed out before "out, out, out"; demo -5, 6.5 and ✓ early; ex3-test shows 29 before it is said). Fix: key to words.json, throw on a missing phrase.
2. MUST, demo / ex1 / ex2 / ex3: the choices came after frame 240 of the scene. Fix: show them by then.
3. MUST, ex2-solve: "Check it forward" with arrows still pointing backward and "+1, then ×2". Fix: flip the arrows and labels back.
4. MUST, ex2-solve: three crowded chain rows, arrow labels touching the row above, choices touching the caption. Fix: two sums under each buyer's arrow, in the words of the voice.
5. MUST, traps: "minus → plus half → double" ran together. Fix: two labels.
6. MUST, traps: the "fits EVERY fact" pill covered the "proves nothing" stamp. Fix: smaller stamp, more space.
7. MUST, captions: 7 of ours took 3 lines. Fix: shorter `captions` overrides (voice unchanged).
8. MUST, demo / ex3-test: bench under the caption, question cards and summary under the chapter pill. Fix: move them.
9. MUST, ex1: last digits 3 → 8 → 3 with "+5" and no label reads as 8 + 5 = 3. Fix: "last digit:".
10. MUST, summary: sign-off covered the card before "make the choices do the work". Fix: start it on "and see you".
11. MUST, intro: hook lines 0-1 take 14.3 s, the limit is 8 s. Needs new narration and a new recording.
12. NICE, demo: 5's tag "Ana = −5" reads as her age now; 14 times and 2 times had no source. Fix: "10 years ago: −5", "28 ÷ 2", "20 ÷ 10".
13. NICE, trap 4: title "a formula is faster" doesn't fit the how-many half. Fix: "solving is faster".
14. NICE, captions: "Signal one … Signal 2", "Step one … Step 2". Fix: digits throughout.
15. NICE, ex2-check: sums touched the card edge. Fix: narrower bubble.
16. NICE, ex1: "Which of these" was thinner than its card and changed weight. Fix: constant weight.
17. NICE, tags touched the selection frame; tip 2's chip was off centre. Fix: spacing, centring.
18. NICE, thumb: letters touched the bubble edges. Fix: smaller letters.
19. NICE, challenge: caption of line 1 takes 3 lines; that scene is not ours to edit.

## Fixed

- 1-10: fixed as described. The remaining `at()` calls only place question cards, choice rows, headings, scene windows and fade-outs.
- 11: LEFT. Hook still 14.3 s; the script needs shortening and re-recording, which this pass was told not to do.
- 12-18: fixed as described.
- 19: LEFT, shared challenge scene.
- Also: intro algebra lines moved clear of the tags; `poster.jpg` made from the thumb; unused pilot helpers removed from parts.tsx.
- Checked after the last change: all 75 line stills render at the line end and at 0.5, verify.py passes, the folder type-checks, chapters are current.
