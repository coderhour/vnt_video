# Review: 2026-12-24-no-touching-heads-five
Solved blind: 2, 3, 5, 8, 13 → 13/32 (D); variant 2, 4, 7, 13, 24, 44 → 44/64 = 11/16. Agrees with the scenes. Every flip list drawn matches a computed list. No parent numbers left.

1. MUST `asked`: the "Count the lists…" card touches the caption; the choices are jammed between the question card and the coins, and the HH ring touches them. Fix: choices left, coins right, card up.
2. MUST `try1`: the question card sits under the chapter pill; the countdown ring nearly touches the caption (also `try2`). Fix: card and row down, ring up.
3. MUST traps E: "× 2 = 16" and "= 13" are on screen for about 1 s. Fix: keep 8 × 2 = 16 beside 16 − 3 = 13, hold 13 into the next line.
4. MUST traps B: the two lists are struck in the last second of the line. Fix: show them on "what you'd get", strike on "banned".
5. MUST traps A: 10 of 32 has no "where from" and shows only at the very end. Fix: 5 × 4 ÷ 2 = 10, on "two heads".
6. MUST traps C: 3/8 = 12/32 touches the fourth list row. Fix: move it right of that row.
7. MUST `variant`: the card has a blank hole until "three" is said. Fix: text there from the start, turns red on the word.
8. MUST `variant-answer`: 44 is gone about 1 s after it is said. Fix: the chain stays until "forty-four over sixty-four"; 2^6 = 64 moves beside it.
9. MUST `sol2`: the table header touches the "2^5 = 32 lists" chip; "= 6" shows for under 1 s. Fix: table down, equation held into the next line.
10. NICE `sol1-small`, `sol1-ends`: list outlines overlap from row to row; the "3 struck" tag comes before the strikes and touches a ring; the two tags touch. Fix: more row space, "3 have HH", tag gap.
11. NICE `sol1-ends`: "must be T" gives no reason. Fix: "must be T (no HH)".
12. NICE `sol1-build`: the D badge touches the "32 lists" card; "=?" is cramped. Fix: badge down, a space.
13. NICE ticks for TTTTT and HTTTH come with the last word. Fix: on "never breaks" and "aren't side by side".
14. NICE `variant-answer`: the first tile almost touches the rule card. Fix: tiles 20 px down.
15. NICE coin.tsx: a leftover parent comment (2^7 = 128). Fix: removed.
16. NICE verify.py: typed flip lists were not checked. Fix: asserts that read them from Composition.tsx.

## Fixed
1. Done, card ends near y 785.
2. Done.
3. Done.
4. Done.
5. Done, 10 asserted in verify.py.
6. Done.
7. Done.
8. Done.
9. Done.
10. Done.
11. Done.
12. Done.
13. Done.
14. Done.
15. Done.
16. Done.
