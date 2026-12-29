# Review: 2026-12-24-june-first-weekends
Maths: verify.py passes; all 14 June 1 and 10 July 4 weekdays on screen match Python's calendar, and every leap-year hop is +2.

1. MUST sol2 L0-L1: lower half empty for about 10 s. Fix: seven weekday tiles that turn into 0-6.
2. MUST sol1-shift L4: the June-to-June line is called "to scale" but Jan 1 and Feb 29 were about 70 px too far left. Fix: 214 + 59 + 93 days -> x 711 and 866.
3. MUST sol1-list, sol2, variant-answer: a label or chip faded to nothing before the next one popped in (blank slot on the last frames of sol1-list L1). Fix: cross-fade.
4. MUST traps L2: "Stopped after 2031" was up about 2.7 s before the year is said. Fix: start on "after".
5. NICE sol1-shift L4 and recap L1: the new picture faded in from an empty stage. Fix: straight cut.
6. NICE try1: the calendar page ended about 10 px above the caption. Fix: moved up and slightly smaller.
7. NICE traps L1 and L3: only the first year of a list has "two thousand"; the others are short ("thirty-two"). Clear by ear, captions give all four digits: left.

## Fixed
1. Done: seven tiles Tue ... Mon get 0-6 as the voice says "count", Sat 4 and Sun 5 on their words, gone when the +7 arcs start.
2. Done: Jan 1 at x 711, Feb 29 at x 866.
3. Done: the old label or chip now fades out while the next one comes in.
4. Done: the card starts on "after".
5. Done: straight cuts (consecutive frames checked).
6. Done: page and table end at y 816.
7. Left as is (would need a new recording for no gain).
