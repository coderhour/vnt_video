# Review: 2026-12-24-product-1200-neither-divides

Solved blind by brute force over all 15 factor pairs of 1200: only 30 × 40 has GCF 10 with neither dividing the other (10 × 120 has GCF 10 but 10 divides 120; 20 × 60 has GCF 20). Answer 40 (C). Variant 450 / GCF 5: only 10 × 45. verify.py passes; every pair, GCF and division claim on screen is right.

1. MUST · traps L2 (D): the two ✗ and "greatest common factor 20…" appear at "don't", under 1 s before the line ends. Fix: cue them earlier, hold into the next line.
2. MUST · traps L0, L1, L3, L4: "a step", "40 is the larger number", "not one of the two numbers" and the ✗ on clue 3 stay 1.2–1.8 s. Fix: hold each into the next line until its own note appears.
3. MUST · sol2 L0: "10 × y" stays 0.8 s before the product row replaces it. Fix: hold the blocks into L1.
4. MUST · asked: "smaller doesn't fit into larger" is loose (30 does fit into 40 once). Fix: "smaller doesn't go evenly into larger".
5. MUST · asked: the three stamps are 4 px apart and look stuck together. Fix: choices up, stamps 110 px apart.
6. MUST · sol1-check L1: "clues 2 and 3 fail" is on screen 2 s before it is said. Fix: "20 goes into both"; the boxes give the verdict.
7. NICE · question cards: gap before the full stop ("10 ."), and "factor / 10" splits over two lines. Fix: cancel the highlight padding, non-breaking space.
8. NICE · variant card: clue 3 isn't highlighted when it is read. Fix: third highlight.
9. NICE · variant-answer: the top half empties at L3; the xy box nearly touches the chips. Fix: keep the rows, move them up a little.
10. NICE · "? × ?", "30 × ?" and "= ?" are set too tight. Fix: brace the question marks.
11. NICE · recap: blocks say "g", a letter never introduced. Fix: "GCF".
12. NICE · recap chips and trap B chips are 8–10 px apart. Fix: more space.
13. NICE · sol2 L6: 120 shows before it is said. Fix: cue on "one hundred twenty".
14. NICE · intro row sits left of centre. Fix: move right.

## Fixed
1. ✗✗ and the GCF-20 note start at "other" and stay about 3 s, into the start of trap E.
2. Every trap note is held until the next line's own note starts (2 s or more each).
3. The 10 × x / 10 × y blocks stay until "ten times" in L1 (about 2 s).
4. Now "smaller doesn't go evenly into larger".
5. Stamps 110 px apart, choices moved up.
6. Now "20 goes into both"; the ✗s come with "clue two" and "clue three".
7. Padding cancelled, non-breaking space added; the card in asked / try1 widened to 1740 so it stays on two lines.
8. Third highlight added.
9. Rows stay to the end, moved up 20 px.
10. Question marks braced in all four rows.
11. Blocks say "GCF", 150 px wide.
12. Chips 30 px apart.
13. Cue moved to "one hundred twenty".
14. Row moved right 100 px.
