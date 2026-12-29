# Review: 2026-12-24-number-times-own-factorial

Blind solve: k × k! = (k+1)! − k!, sum = 10! − 1 = 3,628,799 (C). Variant 8! − 3! = 40,314. Both agree with the bank and verify.py.
verify.py is unchanged from HEAD. The reworded line ("Does the pattern continue?") keeps the maths and the meaning.

1. MUST — variant + pause card: "?! − ?!" reads as punctuation. Fix: "□! − □!".
2. MUST — sol2, variant-answer, recap: the cancel links were squiggles along the box edges that joined nothing. Fix: a straight line from each + number to its − twin.
3. MUST — sol2, variant-answer: rows never said which term they split. Fix: "1 × 1! =", "2 × 2! =" … in front of each row.
4. MUST — try2: the variant card ran under "Pause & try it!". Fix: narrower card.
5. MUST — choices faded in at frame 262–276. Fix: visible by frame 240.
6. MUST — results on screen under 2 s: "= 18", "6 × 5! − 1", "3 × 3! = 4! − 3!", trap B's equation, chips B and D. Fix: held into the next line or shown earlier.
7. MUST — trap D: the "−1" sat off the baseline and its strike touched the "!" of 10!. Fix: same baseline, clear gap, diagonal strike.
8. MUST — captions "5!.", "5!s", "6!." and "3. 3 × 3!" run the "!" or a number into punctuation. Fix: parentheses or a new wording (captions only).
9. MUST — asked and pause cards lacked the question's "n! = 1 × 2 × ⋯ × n". Fix: added (asked: during its first line).
10. MUST — intro: tile text touched the tile borders. Fix: wider tiles in two rows.
11. NICE — "3!=" and "10!−1" were set tight, and the question's "?" sat against "9!". Fix: normal operator gaps, "?" apart in violet.
12. NICE — sol1-small: spoken products (3 × 6, 4 × 24) were not in the table. Fix: "4 × 24 = 96" in the row; last header "factorial".
13. NICE — sol1-why: the jump from 7! to "after term 9". Fix: steps labelled 4, 5, 6 terms; "after 9 terms:" stays above the answer.
14. NICE — trap strips did not look like sums. Fix: "+" between tiles (gone next to a struck tile).
15. NICE — sol2: last row was a blurred smudge; variant-answer struck 7! as it appeared. Fix: clean "□!", 9! shown when said; 7! struck one line later.
16. NICE — asked: "over 3 million" touched "(not drawn to scale)". Fix: moved above the bar.

## Fixed
- 1. "□! − □!" on both variant cards.
- 2. Straight links; recap dimming removed so they stay readable.
- 3. Term labels in both ladders.
- 4. Card narrowed, clear of the countdown label.
- 5. Choices start at frame 212, checked on frame 240.
- 6. All held or cued earlier.
- 7. Trap D redrawn.
- 8. 14 captions changed; no audio change, words.json identical.
- 9. Definition added.
- 10. Two rows of wider tiles.
- 11.–16. Done as described.
