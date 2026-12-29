# 5 Keys, 5 Locks: How Many Tries?
Question `amc_practice_amc8_counting_template:c1-861` (Level 4). Answer **10 (choice B, index 1)**. Variant answer **21**. Parent: none (NEAR; new visuals. The sock and marble videos share only the "worst case" topic).
Prompt: Each of 5 keys opens exactly one of 5 locks, and no two keys open the same lock. A try means putting one key in one lock. What is the fewest tries that are sure to be enough to match every key to its lock?
Choices: (A) 5 (B) 10 (C) 15 (D) 20 (E) 25
`narration.json` and `verify.py` are the contract. Shown == said: a line's numbers appear with that line, not before. Rows are KaTeX, >= 56 px; other numbers >= 48 px. Chime at the END of each reveal line.
Shared pieces: PauseCard with Countdown 5, trap cards (red border, one per wrong choice), SignOff on the last line.
Line numbers are 1-based inside each scene; `at()` counts from 0.
## Main visual: a key-by-lock grid
5 keys (rows, labelled Key 1 to Key 5) by 5 padlocks (columns, Lock 1 to Lock 5). A miss is a red x, a sure match a green check.
Before the pause show ONLY loose keys on the left and padlocks on the right: no grid, no x marks, no counts.
- intro: a key ring and five shut padlocks, question marks on the locks.
- question: full card + choices up at L1. L2: one key slides to one lock, pill "1 try".
- asked: L1 key at a lock, "fits / doesn't fit"; L2 pill "Know: key -> lock"; L3 pill "Works even with the worst luck".
- sol1: the grid appears. L2 row 1 gets four x marks, one by one (locks 1 to 4). L3 lock 5 gets a green check marked "known, no try".
  L4 tag "4" at the right end of row 1; row 1 and column 5 fade. L5 row 2: x x x, then a check in lock 4, tag "3"; fade row and column.
  L6 row 3 tag "2" (check in lock 3), row 4 tag "1" (check in lock 2). L7 row 5: check in lock 1, tag "0". The x marks form a triangle.
- sol1-sum: L1 tags travel into 4 + 3 + 2 + 1 + 0. L2 "= ?". L3 "= 10", choice B green.
- sol2: five key icons on a circle, no lines at first. L2 pill "Awful luck: miss whenever a miss is possible". L3 pill "Only misses teach us".
  L4 two keys with their own locks, dashed cross lines "never tested". L5 the two locks swap places, both ways marked "?".
  L6 one solid line joins the two keys: "1 miss covers 1 pair". L7 four lines grow from one key, then 5 x 4 = 20.
  L8 all lines drawn, 20 / 2 = 10. L9 "at least 10" meets "our plan: at most 10". L10 pill "Proof that nothing is faster".
- traps: cards A 5, C 15, D 20, E 25. L1 row 1 with one x and four open cells. L2 5 + 4 + 3 + 2 + 1 = 15.
  L3 the grid with the five diagonal-end checks flashing as tests nobody needs (10 x marks + 5 = 15). L4 5 x 4 = 20. L5 full 5 by 5 grid, 25 cells.
- variant / try2: seven keys, seven padlocks, no numbers but 7.
- variant-answer: 7 by 7 grid, triangle of x marks. L1 tag 6. L2 tags 5, 4, 3, 2, 1, 0. L3 the sum "= ?". L4 21. L5 7 x 6 = 42, 42 / 2 = 21.
- recap: L1 rule card, L2 one row with misses and a free last check, L3 SignOff.
## As built (where it differs from the plan above)
- sol1: row tags read "4 tries"; a legend (x = a miss, one try; check = known, no try) stays bottom right. sol2: the two example keys are green and violet, and each lock has its own key's colour.
- sol2 pictures stay about 30 frames into the next line (e1, e5, e6, e8) so late words stay up 2 s, then cross-fade.
- traps: one red card with the choice row on top; the struck chip and the picture switch together (15 -> 20 at L4 + 10 frames).
- traps D: the grid greys out the locks already matched; E: all 25 cells filled. recap row: lock 5 greyed "skip", three misses, lock 4 "free!".
- L5 of sol1 (0-based line 4) re-voiced: "After three misses, the last lock is known." ("its lock too" was heard as "it's lock two").
- After review: sol1 rows stay bright 2 s after their check, then fade (rows 2 to 4 fade a little after the next key is named); tag "3" lands on "misses".
- sol2 L5: the dashed "never tested" lines and pill go as the locks trade. Trap D ends on the true picture: 10 x marks, 5 checks, 10 grey cells.
## Traps
A 5: one try per key. C 15: tests the known last lock too. D 20: four tries for every key. E 25: every key in every lock.
## Not on screen before
10 (outside the choices), a triangle of x marks or the word "pairs": not before the pause; the total 10 not before sol1-sum L3. 21, 42: not before variant-answer L4 / L5.
## Thumb
Hook "No Labels!" Figure: five keys facing five shut padlocks with question marks. No x marks, no numbers.
Counts are drawn true to number; nothing on screen is a length to measure, so no figure can act as a ruler.
