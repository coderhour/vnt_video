# Review: 2026-12-24-nines-adding-to-eighteen

Re-solved before opening the scenes: 54 (C), variant 28. No parent number, name or label left in Composition.tsx or parts.tsx.

1. MUST traps, card D: the 999 chip sits on the card's bottom border (card A's second line and card B's numbers nearly touch theirs). Fix: tighter chip line and gaps, cards 310 high.
2. MUST sol1-nine: the "1 → 9" … "9 → 1" chips have both digits touching the border. Fix: wider chips, smaller arrow margins.
3. MUST sol2:7: the ✓ pill touches the caption box; "2 + 3 + …" and "4 × 12 = 48" are tight too. Fix: 48 + 6 = 54 and ✓ up into the empty panel, the other rows a bit higher.
4. MUST variant-answer:4: "1 + 2 + 3 + … + 7" stands level with the count "6" of row 8 and reads "6 1 + 2 + 3". Fix: move it beside the empty rows 1 and 2.
5. MUST recap:1: "− 1" fades in as the line ends and is gone a moment later. Fix: cue the row on "take the other groups".
6. MUST asked:0: the ✓ shows for under 1 s. Fix: cue it on "so eight hundred ninety-one".
7. MUST sol2:0: empty stage for the first 4 s. Fix: "digit sum 18" from "another way", "→ multiple of 9" when it is said.
8. MUST traps, card B: struck only after the line has ended. Fix: strike on "missed".
9. NICE sol2:3: "the tens digit can start one lower" has nothing on screen to show it. Fix: first numbers of the rows, 189, 279, 369 (asserted in verify.py).
10. NICE sol2:6: "+ 6" pill is close to row 6's last dot and disappears before 48 + 6. Fix: move right, keep it.
11. NICE sol1-answer:0: caption says "sum 27", the voice says "digit sum twenty-seven". Fix: caption override.
12. NICE "=?" has no space (sol1-answer, variant-answer); tip card breaks after "Count"; "bin sum 9 / not bin sum 18" is clumsy; ↔ is small.

## Fixed
1. Done: 999 chip and all second lines clear of the borders.
2. Done: chips 174 wide, digits clear of the border.
3. Done: 48 + 6 = 54 ✓ at y 540; the other rows at y 775.
4. Done: sum at y 222, the 28 pill below it.
5. Done: the full row is up from "other groups".
6. Done: ✓ from "so eight hundred ninety-one".
7. Done: card from "another way".
8. Done: struck on "missed".
9. Done: 189, 279, 369, … shown, assert added.
10. Done: pill at x 780, kept to the end of the scene.
11. Done: caption only, no audio or timing changed.
12. Done: spacing, line break, "counted: digit sum 9 / asked for: digit sum 18", bigger ↔.
