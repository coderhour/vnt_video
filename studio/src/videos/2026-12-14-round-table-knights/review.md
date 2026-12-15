# Review: 2026-12-14-round-table-knights (Opus, independent)

**Verdict: FIXES 1 MUST + 4 NICE.** The math is right. I solved it blind and got 6, and verify.py passes: the possible
knight counts for 9 seats are {5, 6}, the variant gives 7 and 99 seats give 66. Every trap story is true as spoken:
E 7 fails, C 5 is valid with 4 liars, the most liars is 4 (B), the best seating has 3 liars (A), and 9 seats can keep at
most 4 liars apart. Nothing leaks: every seat stays grey "?" until sol1-check L1 (after the pause). "Try 6 knights" is
spoken in L4, and the "6 knights" badge and green D ✓ appear at the end of L7 (frame 3400 checked). The variant shows no
choices, and "7 knights" appears at the end of variant-answer L6. The thumb has no answer and reads at phone size. The
intro is 6.4 s, and the question card and choices are up at 6.4 s. The title is 60 chars. The thumb hook "Liar Beside Me?"
shares no word with the title. All chapters are ≥ 10 s and their timestamps match timeline.json. The video runs 4:38.
"Declan" is used by no other video in hooks.txt. Near-twins: no copied scenes (round table, no numbered line, no truth
grid) and no copied wording beyond the shared boilerplate ("Now the traps", "That's choice D").

1. **MUST** · traps L7 (kid test, the 5 has no "where from"). "Three or four knights can't even happen. Nine seats can't
   keep five liars apart." skips the step from 3 or 4 knights to 5 or 6 liars, so the kid hears "five liars" out of
   nowhere. New line: "Three or four knights means five or six liars. Nine seats can't keep five apart." (re-voice that
   one line). On screen, add a row under "9 seats" at (PX, 700), size 52, red, timed on "means": "9 − 4 = 5, 9 − 3 = 6
   liars". Keep "5 liars: no room" on "apart". If that row crowds the 5-liar placement, put it at y 860 − (row height)
   and keep it above 860.
2. **NICE** · sol1-check L3: the note "8 or 9 knights: even fewer liars ✗" shows 8 and 9, but the voice never says them.
   Either change the label to "more knights: even fewer liars ✗", or change the line to "Eight or nine knights means
   even fewer liars, which is worse." (it re-voices).
3. **NICE** · sol1-check L1: "Then there are two liars". The 9 − 7 isn't shown. Change the red pill "2 liars" (top right,
   under "Try 7 knights?") to "9 − 7 = 2 liars" at the same size, timed on "two liars".
4. **NICE** · variant-answer L4 caption reads "knight groups of 2, 2, 2 and one between them" (digits, then a word). Make
   it consistent: in narration.json, write the caption text as "two, two, two and one" so caption_digits turns all four
   into digits ("2, 2, 2 and 1"), or override that caption. Audio unchanged.
5. **NICE** · recap L1: in the green rule card "Every knight sits next to a liar" (x 130, w 760, 52 px), "liar" drops
   onto its own line. Use w 820 (the card is 820 wide at x 100) or the shorter text "Knights sit next to a liar" (the
   wording used in sol1-check). Keep 52 px.

Checked and fine: no caption runs over 2 lines; nothing sits below y 860 except captions and logo; math and labels are
≥ 48 px (EqSplit words = 64 × 0.78 = 50 px); the pause cards show the table; the chimes fall at line end.

## Fixed
1. done: traps L7 re-voiced ("Three or four knights means five or six liars. Nine seats can't keep five apart."), red row "9 − 4 = 5, 9 − 3 = 6 liars" at y 620 on "means"; "5 liars: no room" moved to "apart"; "can't even happen" cue moved to "means".
2. done: label now "more knights:" (no re-voice).
3. done: pill now "9 − 7 = 2 liars".
4. done: caption override in narration.json ("groups of 2, 2, 2 and 1").
5. done: recap rule card w 820.
