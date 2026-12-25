# Script review: 2026-12-24-even-digits-by-nine
Blind answer: 10 (C), agrees; variant 11, agrees.

1. MUST recap L1: "count the digit sets" is wrong, 3 sets are not the answer; count the orders of each set.
2. MUST captions traps L2 "6, 6, 6 3 times", sol2 "add to 14. 6 and 8", "the other 2": misread as numbers; use words / colons.
3. NICE variant-answer: the search by largest digit does not say why it stops after 3.
4. NICE verify.py: assert that largest digit 1 gives nothing.
5. NICE (left open) the variant is also the variant of the unrelated-row video 2026-11-17-odd-digit-multiples-9; not the parent or a sibling in this group.

## Fixed
1. Recap L1 reworded.
2. Caption overrides for 11 lines.
3. New line "Largest digit one? ... so we stop."; brief line numbers moved.
4. Assert added.
5. Not changed: maths and wording are right.
