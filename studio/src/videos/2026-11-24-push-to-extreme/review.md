# Review: 2026-11-24-push-to-extreme

Maths: `verify.py` and `challenge_verify.py` pass. Every number in the scenes was compared with the narration.

1. MUST demo line 4: bar 4 and "= 60" were keyed to the "sixty" inside "three hundred sixty", about 2 s early. Fix: second "sixty".
2. MUST demo line 5: the check stamp covered the 0 of "= 90". Fix: smaller equation and stamp, moved right.
3. MUST ex1: after the push, 50 striped cells (the answer) showed two lines before "fifty"; "80 − 30 = 50" also came early. Fix: overlap stays pizza-coloured with "how many like both?", then 50 cells turn striped at "fifty"; the equation is split.
4. MUST ex2-solve line 1: chip 7 appeared before 1, 3, 5 (cue hit "So use"). Fix: second "so".
5. MUST ex2-solve lines 3–4: the "90" label stood 100 px left of its wall. Fix: centred on the wall.
6. MUST ex3-nine line 1: the up arrow crossed "nothing above 9". Fix: arrow fades before the label.
7. MUST trap2: "59 < 60" covered the 59, the stamp covered the 60. Fix: moved right.
8. MUST all card scenes: the chapter pill overlapped question cards, trap tags and the summary card. Fix: everything moved below it.
9. MUST ex3 card and pause card: "median of 9. 12 appears" reads as 9.12. Fix: "The number 12 appears"; pause title no longer touches the card.
10. MUST text under 48 px: question cards (44, 46), summary headings (40), choice letters (35–45). Fix: 48.
11. MUST trap1: a true equation (60 − 22 = 38) was struck through. Fix: ✗ beside it. The second 10 keeps its red ring until 11 replaces it.
12. NICE ex3-nine tally: the brief's "12 × 3 < 9 × 4" is wrong on screen, because both sides are 36. The builder's "12 needs at least 5 copies / only 3 spots" is right and matches the voice. Kept; asserts added to verify.py.
13. NICE ex3-eight: "= 70" and "= 8 + 9" came before their words, and the brace touched the equation. Fix: split and moved up.
14. NICE ex3-check: "8 × 2, 9 × 2, 12 × 3" looks like products and touched the median tag. Fix: "two 8s, two 9s, three 12s"; chips follow their words.
15. NICE slots whose number was not said yet were a gap. Fix: empty dashed slot.
16. NICE captions "one, 1, 10, 10", "Signal one / Signal 2". Fix: caption overrides in narration.json and the same text in timeline.json (audio untouched).
17. NICE ex1 tags overlapped, "= 100%" touched its stamp, safe arrow crossed the wall, summary signal wrapped, thumb and summary bars stopped short of the wall. Fix: moved or resized.
18. NOT FIXED, intro hook: 2 lines run about 12 s, over the 8 s limit. Needs shorter narration and a new recording.
19. NOT FIXED, challenge line 1: 3-line caption. That scene belongs to challenges.py.
20. NOT FIXED, last-answer / challenge scenes: some text is under 48 px (lib/Challenge.tsx).

## Fixed
- 1–11: fixed as described, checked on stills.
- 12: builder's version kept, reasoning in brief.md, asserts added.
- 13–17: fixed as described, checked on stills.
- 18–20: left open, outside this review's files or needing a new recording.
- After the last change: 81 + 81 line stills rendered (0.93 and 0.5), folder type-check clean, verify.py passes, chapters current, poster.jpg made from the thumb.
