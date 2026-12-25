# Review: 2026-12-24-divisors-30-to-4
Blind answer 9 (D) = correct_index = verify.py; variant 7. No parent leftovers. Hook, title and thumb do not leak.

1. MUST sol2:3: row "2, 2" was cued on "two" of "the other two" and row "4, 1" on "one and four", both before their words. Cue the 2nd "two" / 2nd "four".
2. MUST variant-answer:1: card 2 x 2 x 2 appeared at "four times two". Cue the 2nd "two".
3. MUST variant-answer:3: 2 x 3 x 7 = 42 appeared while "two, two, two" was spoken. Cue the 4th "two".
4. MUST sol1-slots: "slot: copies + 1" right under four tiles reads as 4 + 1. Say on screen that the copies are those used in the divisor (0 to 4).
5. MUST sol1-slots:0, variant-answer:0: the x signs sat against the right-hand tile. Centre them.
6. MUST sol1-count:5, variant-answer:5: "6 + 3" / "6 + 1" touched the answer circle. Move left.
7. MUST sol2:5: tag touched the two-line caption. Move up.
8. NICE sol1-count:1, sol2:4: result shown before it was spoken. Split the equation.
9. NICE sol1-count:3: no link from slots 5, 2, 2 to four 2s, one 3, one 5. Add "copies = slot - 1".
10. NICE traps:3: the count that gives 8 was never added up. Show 1 + 2 + 2 + 3 = 8.
11. NICE traps:4: the correct 5 x 4 x 1 / 6 orders was red. Make it violet.
12. NICE sol2:0: nearly empty for 6 s. Show "some slot is a multiple of 5".
13. NICE question, asked: choice row off centre.

## Fixed
1. sol2:3 rows appear with "one and four", "two and two", "four and one".
2. variant-answer:1 card 2 x 2 x 2 waits for "two times two times two".
3. variant-answer:3 2 x 3 x 7 = 42 waits for "two times three times seven".
4. sol1-slots:1-2 "copies used in the divisor, plus 1", then "a divisor uses 0 to 4 copies".
5. x signs centred between the tiles.
6. 6 + 3 and 6 + 1 moved clear of the answer circle.
7. sol2:5 tag moved up, clear of the caption.
8. 3 x 2 = 6 and 3 x 3 = 9 show the result when it is spoken.
9. "copies = slot - 1" under the tiles of 240.
10. 1 + 2 + 2 + 3 = 8 shown from "three" until the 5 x 4 x 1 row replaces 5 x 4.
11. 5 x 4 x 1 and "6 orders" in violet.
12. "some slot is a multiple of 5" added.
13. Choice row centred.
No narration changes. Stills re-rendered (--lines, --at 0.5, frames 7085 and 7125); verify.py and meta.json pass.
