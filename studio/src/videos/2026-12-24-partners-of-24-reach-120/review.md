# Review: 2026-12-24-partners-of-24-reach-120

Re-solved by brute force: m = 5, 10, 15, 20, 30, 40, 60, 120, so 8 (C); variant n = 7, 14, 28, 35, 70, 140, so 6. Both lists are complete, and the other 8 factors of 120 all have LCM 24 with 24.
Traps line 2 (reworded): the count of all factors of 120 is 16, 8 of them have no 5; same claim as in HEAD. verify.py's changed check only follows the new word order (120, then five), so it is no weaker.

1. MUST — traps A: the strike on "the 3" started 0.7 s before the card went away, and the box itself was up only 1.5 s. Fix: strike at "forgot", card held longer (see 2).
2. MUST — traps E: "LCM(3, 24) = 24 ≠ 120" was up 1.3 s, and "✓ works" (B) under 1 s, while the next card opened blank. Fix: each card stays until the next choice's number is said.
3. MUST — sol1-answer: the eight surviving cards vanished at the scene start and came back one by one. Fix: they stay white until they light up.
4. MUST — variant-answer (and, less, sol2): the "choices" chips touched the bottom border of their slots. Fix: taller slots, chips moved up.
5. MUST — thumb: the hook was squeezed to four lines, one word each. Fix: the figure is scaled in the layout too, so the hook takes two lines.
6. NICE — split equations had no space around = and × ("120 =2 × 2 × 2×3×5"). Fix: spacing in EqSplit.
7. NICE — sol1-test: "120 = 24 × 5" disappeared when the 5 moved to m. Fix: it stays, and the 5 starts on it.
8. NICE — sol2: the voice says what 24 brings, with no 24 on screen. Fix: "24 = 2 × 2 × 2 × 3" under the slots until 4 × 2 × 1.
9. NICE — variant-answer: the green 7 came from empty space. Fix: it leaves from the 7 in 140 = 2 × 2 × 5 × 7.
10. NICE — asked: the LCM line touched the choices; "9 fails" was up 1.9 s. Fix: moved apart, chip at "nine".
11. NICE — question card: the line break jumped when words were marked. Fix: "equal to 120?" is kept together.
12. NICE — small layout: off-centre slot dots, trap D boxes near the right border, strikes running past 11 and too high on "3 choices", trap cards half empty. Fix: moved / resized.
13. NICE — verify.py: traps line 2 is also tied to "every factor … no five". Fix: one more check added.

## Fixed

1. strike at "forgot", readable for about 2 s; the box for 2.5 s.
2. E, A and D cards open on "sixteen", "four", "ten"; the results before them now stay about 2 s.
3. survivors stay visible.
4. slots 340 high, chips clear of the border in both scenes.
5. two-line hook, smaller digits in the cards.
6. EqSplit spacing.
7. equation kept, the 5 aligned.
8. the 24 row added.
9. the 7 aligned.
10. moved and re-timed.
11. no more jump.
12. all moved / resized.
13. check added, verify.py OK.

No narration change. All stills (line ends, middles, card changes, thumb) re-rendered and looked at after the last change.
