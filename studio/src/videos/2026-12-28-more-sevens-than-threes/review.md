# Review: 2026-12-28-more-sevens-than-threes

Re-solved first: 3·8·8 + 3·9 + 1 = 220 = C; (1000 − 560) ÷ 2 = 220; variant (125 − 45) ÷ 2 = 40. verify.py passes. No wrong maths on screen, no parent leftovers, no leaks.

1. MUST · sol2-mirror L4: the 0 0 0 code drops straight through the "ties" title and the 7 3 0 row. Fix: pop it in at its place.
2. MUST · asked L0-L3: the question and the choices are not on screen. Fix: compact card on top, choice row at the bottom, examples between them.
3. MUST · try1: no figure on the pause card, and the card touches the chapter pill. Fix: small 7 3 7 lock beside the countdown, card 10 px lower.
4. MUST · question: the card and choices only fade in from frame 243, while the big lock slides over them. Fix: card up at the scene start, small lock already in its corner.
5. MUST · variant L1: the digit strip (and its glow) touches the question card; "repeats are fine" nearly touches the lock. Fix: space them.
6. NICE · traps: top cards 3 px under the chapter pill. Fix: move the rows down, trim the lower cards.
7. NICE · sol2-mirror: the pairing arrowheads are bigger than the gap and cover the bin borders. Fix: smaller heads.
8. NICE · all equations revealed in parts: "= 192" and "+48" have uneven gaps. Fix: proper operator spacing.
9. NICE · sol2-mirror L4: 1000 has no "where from". Fix: "000 to 999: 1000 codes".
10. NICE · variant-answer L2: 3 × 2 × 3 appears all at once. Fix: each factor with its phrase.
11. NICE · case table: header sits on the first row. Fix: 10 px higher.

## Fixed

1. 0 0 0 pops in inside the ties bin; nothing crosses the title.
2. Question card and choices stay on screen through the asked scene; examples re-spaced between them.
3. Lock added beside the countdown; card moved clear of the pill.
4. Card and choices are up from the scene's first frame (237); the lock starts small in the corner.
5. Digit strip moved down, glow removed; pill moved right.
6. Trap cards moved down, lower ones trimmed.
7. Arrowheads halved; they stay inside the gap.
8. Parts now use KaTeX operator spacing.
9. Header reads "000 to 999: 1000 codes".
10. Factors appear one by one.
11. Table header moved up.
