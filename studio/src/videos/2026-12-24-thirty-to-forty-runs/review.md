# Review: 2026-12-24-thirty-to-forty-runs
Maths, traps and variant are right: verify.py passes; the board marks, run tiles, totals, halving chains, factors and choice letters all match. No parent leftovers, no leaks; chapters match the timeline (5:59).

1. MUST, sol1-board2 L6 and variant-answer L4: confetti is drawn over "5 numbers" / "7 numbers" and the "29 prime" row. Fix: draw it first, behind the text.
2. MUST, empty openings: sol2-splits L1 (2.6 s blank), recap L1 (2.1 s blank), sol1-board L1 (1.5 s blank), sol2-rows L1 (1 s blank). Fix: "every run of 15", the rule card, the board and "find a rule" from the start.
3. MUST, sol2-rows L4, rule card: "count 3 (odd), first + last 10 (even)" has no "=", so it reads as a list. Fix: "first + last = 10", same for 15.
4. NICE, sol2-splits L5 and L6: in the odd divisor lists the 15 came in before the 5. Fix: earlier cues for 1, 3, 5.
5. NICE, question card: "two or more" and "exactly one way" were lighter than the rest until marked. Fix: one weight.
6. NICE, equations built in parts: no space beside ×, =, + and ÷ ("count×", "÷2= 7"). Fix: normal KaTeX spacing.
7. NICE, sol2-rows: the "SMALLER factor" pill touched the card's bottom edge. Fix: moved up.
8. NICE, sol2-halve L1 and L2: 11 s with an empty lower half. Fix: show the eleven numbers until the halving starts.
9. NICE, sol2-splits L6: "twos never add a run" is a true rule, shown in trap red. Fix: green.

## Fixed
1. Confetti is drawn first, behind all text, in both answer scenes.
2. All four openings show their content from the first second.
3. Rule card now says "first + last = 10 (even)" and "first + last = 15 (odd)".
4. 1, 3, 5, 15 appear in order in both lists.
5. Question card uses the same weight as the unmarked words.
6. Split equations have normal spaces; the split cards are 20 px wider so the "= 7" and "= 4" stay clear of the edge.
7. Pill moved up 12 px, clear of the card's edge.
8. The eleven numbers fill the scene until the halving starts.
9. "twos never add a run" is green.
