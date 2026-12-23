# Review: 2026-12-21-last-digit-on-top

Verdict: FIXES 1 MUST + 3 NICE (no math error).

The math checks out: I re-solved it blind and got 120 (rows C(c,2) for c = 2..9; bijection (a-1, a+b, c) to 3 distinct digits, C(10,3)).
`verify.py` OK. Variant 165 is right, and the traps A 36, C 84 and D 100 are right as spoken.
Every line-end and 0.4 mid frame was rendered, plus the Thumb, including intro, question, sol1-add and sol2-code after the font fixes.
Numbers appear word-synced and none shows before it is spoken. No 120, 165 or row value leaks before its line.
Every result stays up at least 2 s (sol1-add 120: 4.5 s; variant 165: 4.3 s; traps 100: 3.1 s; sol1-rows 36: about 2 s, then it stays in sol1-add).
I found no stray shapes apart from the unlit lamp disc (item 4). The confetti only shows on the 120/165 reveals.
Packaging: the intro is 7.0 s and the question card + choices are up at about 7.8 s. The hook does not leak, and "Marcus" is unique in hooks.txt.
The title is 58 chars, and the thumb "Which Scores Win?" shares no key word with it, has no answer and reads at phone size.
The chapters are all at least 10 s and match the timeline (0:58 / 2:18 / 3:34 / 4:07 / 4:29 / 4:50). "(Level 5 of 5)" and pinned_comment are present, and the total runtime is 5:04.

1. **MUST: traps L2 (B 45), the trap story is false as spoken and as shown.**
   "Choice B, forty-five, is what you'd get if you counted the ties" and the card label "ties counted too" both mean
   "ties as well as wins", which gives 120 + 45 = 165, not 45. 45 is the count of ties ONLY (verify.py `ties == 45`; the brief's tag
   was "ties only → 45").
   Fix: line → "Choice B, forty-five, is what you'd get if you counted only the ties, like two hundred thirteen."
   Card label (Composition.tsx line 616, `Label ... start={w(scene, 1, 'ties')}`) → `only the ties` (keep size 50; re-key its start
   word to `'only'` or keep `'ties'`). Re-voice traps L2 only, then re-run timeline/words for that scene.

2. **NICE: sol2-code L1 uses the channel's stock opener (51 videos), which is also word-for-word the same as same-batch twin `2026-12-21-front-back-same-sum`.**
   Both Solution 2 chapters open with "Here's a slicker way." (same topic: digit sums; they may publish close together). Fix: "Now a shortcut. Turn each
   number into three new digits." (no answer, ≤ 12 words). Other overlaps ("front sum", "is what you'd get if", "When would you
   pick this one?") are channel template wording or a needed term, so they can stay.

3. **NICE: traps L5, the D card's diagonal strike crosses the sum row while "one hundred" is spoken.**
   The red line (Composition.tsx about line 628, `<line x1={24} y1={312} x2={844} y2={30} .../>`) cuts through "36" in `36 + 28 + 21 + 15 = 100`
   and through "only last digits", so the leading 36 is hard to read during the line. Fix: end the diagonal above the sum row:
   `x1={24} y1={235} x2={844} y2={30}` (crosses the bars + label only), or start it at the END of the line
   (`w(scene, 4, 'hundred') + 20`) so the row is read first.

4. **NICE: the WIN lamp stays dark on every winning score after the intro.** `Board` (Composition.tsx line 186) only lights
   `lamp` in the intro (line 381) and the Thumb. The intro teaches that a lit lamp = WIN, but 109 (asked L3), 217 (sol2-code), 329 ("It works!",
   sol2-back L3), 412 (variant L2) and 100 (variant-answer L1) all sit beside a dark disc, which reads as "lost".
   Fix: pass `lamp={[<the ✓ frame>, INF]}` on those boards (leave 213 dark in asked and traps B), or hide the disc on the small boards.

Twins (check 6): `2026-11-15-first-digit-sum` uses a number table, boxes and stars-and-bars. `2026-12-14-hidden-sum-digit` uses
place-by-place cards and a bus hook. This video's bar staircase, scoreboard and code ladder are visually distinct. Variant-answer L2 ("The rows are one,
three, six, and so on, up to forty-five") is close to first-digit-sum's trap line ("the rows shrink to one, three, six, up to
forty-five"), but the sequence is the math itself, so it is acceptable. The E chip outline in the question-L4 end still is the read-along
pulse (sin over 26 frames, like A to D), not a leak.

Checked and fine: sol1-rows L5 side card (dots: 1 way, 2 ways) plus the 103/113/203 chips give the "where from". The variant/try2
cards show only the variant question. Pause cards show the question + choices (no bank figure). All text sizes in Composition.tsx are at least 48 px effective (the Board digit is 112 px × scale 0.45 = 50 px; the smallest Label/EqSplit is 48),
and the full-res frames 3420, 4150 and 7420 were checked, and nothing goes past y ≈ 860 except the captions.

## Fixed
1. MUST traps L2 (B 45): done. Line now "...counted only the ties, like two hundred thirteen."; card label "only the ties"; verify.py asserts ties-only 45 and wins+ties 165; verify.py OK; re-voiced, words.json rebuilt.
2. NICE sol2-code L1 opener: done ("Now a shortcut. Turn each number into three new digits.").
3. NICE traps D diagonal: done (starts at y=235, above the sum row).
4. NICE WIN lamp: done (new `win` prop lights the lamp once the last digit shows on 109, 217, 329, 412, 100; 213 stays dark).
Timeline unchanged at chapter level (0:58 / 2:18 / 3:34 / 4:07 / 4:29 / 4:50), meta description chapters still match. All sheets re-read, no FAILED; no sizes under 48.
