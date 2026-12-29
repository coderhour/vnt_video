# Review: nora-candy-flavors
Re-solved blind: biggest failing grab 9 + 1 + 1 = 11, so 12 (D); variant 11 + 1 + 1 + 1 = 14, so 15. Both agree with the bank and verify.py.

1. **MUST** all scenes: flavors differed only by color (cherry / lime = red / green). Fix: one mark per flavor on the candy.
2. **MUST** recap L2: "biggest group in full" drew 6 lemon, not 9. Fix: 9 lemon, 1 cherry, 1 lime.
3. **MUST** sol1-worst: a loose candy before each lane read as one more candy in the row (6 cherry). Fix: the flavor's name instead.
4. **MUST** traps: candy rows ran under the choice chips, bottom chips touched the card border, "sure" and "not fewest" overlapped. Fix: new card layout.
5. **MUST** traps L6: chip said "sure ✓" (old wording), the voice says "That works". Fix: "works ✓".
6. **MUST** asked: no bag on screen. Fix: bag + 5 / 7 / 9 tags.
7. **MUST** question: the card jumped from 3 to 4 lines when the last phrase was highlighted. Fix: 48 px text.
8. **MUST** sol1-worst L6: "biggest" on screen under 2 s, near the caption. Fix: cue on "That's", chip beside the 11.
9. **MUST** traps L6: the strike on the spare second candy showed under 2 s, with a ghost candy on top of the real one. Fix: cue on "has", ghost removed.
10. NICE sol1-worst: the failing 11 was green like a right answer. Fix: violet.
11. NICE question, try1, variant, sol1: tags, bag and chips touching each other or the logo. Fix: spacing.
12. NICE variant-answer: confetti over the "15 candies" chip. Fix: moved right.
13. NICE recap: half-empty first card, awkward line break. Fix: smaller card, break after "in full,".
14. NICE thumb: full bag plus 3 more candies = 6 / 8 / 10. Fix: 4 / 6 / 8 in the bag, one of each outside.

Leftovers: none (no "marble", no parent numbers). sol2 L6 and traps L6 mean the same as in HEAD.

## Fixed
1. Marks added (dot, spokes, stripes, ring).
2. Row is 9 + 1 + 1; asserted in verify.py with the bag counts.
3. Lanes named cherry / lime / lemon.
4. Chip + equation, candies, verdict chip, each on its own line.
5. "works ✓".
6. Bag and tags added.
7. Card stays at 3 lines.
8. Shown 2.2 s, clear of the equation and caption.
9. Shown 2.4 s, ghost removed.
10. Violet.
11. Spaced out.
12. Moved.
13. Done.
14. Done.
