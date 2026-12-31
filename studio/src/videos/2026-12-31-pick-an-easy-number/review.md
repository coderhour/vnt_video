# Review: 2026-12-31-pick-an-easy-number

Every line looked at near its end and at half time, 66 reveal frames, thumb and poster. All numbers, counts and figures agree with narration.json and verify.py; nothing is shown before its word; the poster has no answer.

1. MUST, ex3-solve 7–8: six rows of maths squeezed together, fractions touching, choices against the caption. Fix: two pages in the column.
2. MUST, try3: "Pause & try it!" about 40 px. Fix: countdown scale 0.76 (48.6 px).
3. MUST, ex2-check: equations 44–46 px. Fix: stacked fractions at 58 px (digits 50 px).
4. MUST, demo: 1/3 touches 1/4, both in the question and in the work rows. Fix: respace the column.
5. MUST, safe 2: "= 1/2" is on screen for only 0.7 s. Fix: keep it until "one pick".
6. MUST, tips 0: the 12 is on screen for only 1 s. Fix: change the page after "number" in the next line.
7. NICE, traps 3: "30 kids" stays 1.3 s. Fix: change the page after "Trap two".
8. NICE, ex2-solve 7: "17 kids" stays 1.7 s, then the space is empty. Fix: keep it until 6/17 comes.
9. NICE, ex2-solve 1: about 4 s without a change. Fix: the shared box flashes on "pick that number".
10. NICE, traps 1 and 7: "12 boys" touches its bracket; "3/4 ≠ full" sits on "3 + 3 = 6". Fix: move both up.
11. NICE, captions: "3 tenths", "23 fortieths", "5 twelfths", "One out of 4"…, and safe 3 drops "no real amount". Fix: ten entries in narration.json `captions`.
12. NICE, ex2 / try2 (and the hook): the two bars are to scale before the pause, so 6/17 could be measured. brief.md asks for these bars.

## Fixed

1. Sides page, then area page; choices 30 px higher.
2. Done.
3. Done; choice boxes centred in their cards.
4. Done.
5. Done; the "no real amount" chip moved left to make room.
6. Done.
7. Done.
8. Done.
9. Done.
10. Done.
11. Written to narration.json; they show only after the next tts.py run (not run here).
12. Left as it is: planned in brief.md.
