# Review: 2026-12-28-two-digit-loops-under-100

Re-solved blind: core in {11, 33, 99} -> 11, 22, 44, 88, 55, 33, 66, 99 = 8 (D). Variant: cores 27, 37 -> 27, 54, 37, 74 = 4. Narration maths is right.

1. MUST sol2: the products (11 … 99) and the slots sit 80 px left of their "11×k" tiles, so each number reads under the wrong tile. Fix: same centre for all three.
2. MUST sol2 L5: the 7 slot turns green (= good) while the voice says 7 doesn't divide 9. Fix: grey, then red; tile 11×7 never green.
3. MUST sol1-strip L5: the machine says "÷ 2 ÷ 5", but 22 ÷ 2 ÷ 5 isn't 11 (nor 66 -> 33). Fix: "strip 2s, 5s" and the factoring below (66 = 2 × 33).
4. MUST sol1-nines: the rule's overline is hidden by the chapter pill (0.block without its bar); 100x appears before x exists. Fix: move down, x first, minus sign.
5. MUST variant-answer: "core divides 999" is half behind the pill. Fix: new rows.
6. MUST try2: the card is under the pill and the badge, the ring goes below y 860. Fix: card left, ring right.
7. MUST traps: card E is under the pill and touches the badge; rows A–C have their text on the bottom border. Fix: move / centre.
8. MUST asked: "33 also repeats" is struck out although it is true. Fix: no strike; label "1 digit".
9. MUST sol1-strip: the 1/22 row touches the caption; "core" sits 200 px left of its disc. Fix: smaller fractions on the tape's middle line, label centred.
10. MUST sol2 L6: "9 − 1 = 8" stays only 1.7 s. Fix: clears later, builds word by word.
11. NICE sol1-list L0 and sol2 L1: 3 s of empty stage. Fix: "core divides 99" on its words; the old lines stay until the tiles come.
12. NICE all split equations: "5 +2 +1= 8" spacing and wobbling baselines. Fix in EqSplit.
13. NICE "a | b" bars in sol2 and the recap. Fix: the word "divides".
14. NICE question: card touches the pill, choices off centre, example highlight is a thin stripe. Intro / asked: tape not level with the fraction bar.
15. NICE thumb: 88 almost touches the digit boxes. variant-answer: 111 shows before 1, 3, 9.

## Fixed
1. Tile, product and slot of each column share one centre (x 160 … 1760).
2. The 7 slot is grey on "stays", red on "doesn't"; tile 11×7 only turns red.
3. Machine reads "strip 2s, 5s", with 22 = 2 × 11, 55 = 5 × 11, 66 = 2 × 33 below.
4. Rule moved below the pill, x = 0.4545… first, minus sign on "subtract".
5. "core divides 999" and "999 = 27 × 37" in one row at y 130, the rest moved up.
6. Card left, countdown right, both above y 860.
7. Card E at y 125 with "1/77 =" inline; text of rows A–C centred.
8. No strike on "33 also repeats"; label "1 digit".
9. Fractions at size 64, level with the tape; "core" under its disc; chip "5/11 ÷ 10".
10. "9 − 1 = 8" builds on its words and stays 2.2 s.
11. "core divides 99" on its words; sol2's first lines stay until the tiles come.
12. EqSplit: shared baseline, KaTeX operator spacing.
13. "divides" in words in sol2 and the recap.
14. Card lower, choices centred, full highlight; tapes level with the fraction bars.
15. Smaller 1/88 on the thumb; 111 shows after 37.
Narration unchanged. All sheets (line ends, mid-lines) and the thumb re-read.
