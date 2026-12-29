# Review: 2026-12-24-leaves-one-two-three
Blind answer 16 (B): N + 2 is a multiple of 60, so 58 ... 958. Variant 5: N + 3 is a multiple of 84, so 81 ... 417. Both agree. verify.py OK; the builder's `short = say` asks for the full spoken numbers, no assert got weaker.

1. MUST intro: the leftovers 1, 2, 3 are on screen seconds before they are spoken, and frame 0 is empty. Fix: empty cards from frame 0, "÷ d" and "leaves r" each on its word.
2. MUST try1: the rule cards touch the two-line caption. Fix: shorter cards (190) wherever there is no result line.
3. MUST sol2 L4: two "+20" float with no tiles, 18 and 38 vanish and come back. Fix: 18 and 38 stay, first "+20" on "twenty", second with 58.
4. MUST sol2 L7: "1 + 15 = 16" leaves after 1.5 s, then an empty stage. Fix: the rows stay until "groups".
5. MUST traps E: "forgot this rule" shows a second before the rule it points at. Fix: chip first, then the label.
6. MUST sol1-count: "N" is never introduced (the voice says "our number"). Fix: "our number" in both rows; the list 60, 120, ... lines up with the other rows.
7. NICE sol1-sixty: text only, and "each last group is two short" has no picture. Fix: the three cards on the right, full at first, two slots empty again on "two short".
8. NICE sol2 L1: empty for 4 s. Fix: the three rules in grey from the start, each turns violet when used.
9. NICE sol2 L4: 58 turns green only as the scene moves on. Fix: green on "leaves one".
10. NICE sol2 L8: the tip wraps to a single last word. Fix: narrower box, two even lines.
11. NICE split equations read "3 ×4 ×5", "58 +15 ×60". Fix: even spacing round the signs.
12. NICE traps A: empty until "counted". Fix: the dot row is there from the start of the line.
13. NICE sol1-gap: everything sits in the top half. Fix: cards and rows moved down.

## Fixed
1. Empty cards from frame 0; "÷ d" and "leaves r" appear on their words.
2. Rule cards are 190 tall outside question / asked; clear of the caption in try1.
3. 18 and 38 stay on screen; "+20" on "twenty", the second one with 58.
4. The rows stay until "groups" (3.8 s for the 16).
5. Rule chip on "three", the label just after it.
6. "our number" in both rows; the list is left-aligned.
7. Three cards on the right, full, then two slots empty on "two short".
8. Grey rule chips from the start of the scene, violet when used.
9. 58 turns green on "one".
10. Tip in two even lines.
11. Signs have even space on both sides.
12. White dot row from the start of the line, green on "jumps".
13. Cards moved down.
