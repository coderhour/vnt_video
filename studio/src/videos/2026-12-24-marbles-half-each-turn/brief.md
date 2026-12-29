# Builder brief: 2026-12-24-marbles-half-each-turn

Question `amc_practice_amc8_arithmetic_template:c1-972` (AMC 8, level 4), NEAR: no parent scenes reused.
Prompt: Ann, Ben and Cy have some marbles. First, Ann gives away half of her marbles, split equally between Ben and Cy. Then Ben does the same with half of his marbles, and then Cy does the same with half of hers. Now each of them has 16 marbles. How many marbles did Ann have at the start?
Choices: A 4, B 8, C 14, D 16, E 26.
Answer 8 = B (index 1). Full history (Ann, Ben, Cy): start 8, 14, 26 → after Ann 4, 16, 28 → after Ben 8, 8, 32 → after Cy 16, 16, 16. Total 48.
Variant answer 12. History (Dan, Eve, Fay): 12, 9, 10 → 6, 12, 13 → 9, 6, 16 → 13, 10, 8. Total 31.

## Figure (all new)
Three round trays side by side: Ann green #0cc281, Ben violet #7b61ff, Cy orange; name below, big count in the tray (≥ 48 px).
Below them a history table, rows top to bottom "start / after Ann / after Ben / after Cy", columns Ann, Ben, Cy; it fills from the BOTTOM up.
A gift = a small marble cluster tagged with its number that slides along an arrow. Never tween a count: it changes when the gift lands.
Before the pause trays show "?" with the same 3 decorative marbles in each (no countable amounts). Only the final 16s are shown, from question L4.

## Scenes (lines 0-based)
- intro: three trays from frame 0, marbles hopping between them, "start = ?" above.
- question: card with the full prompt; L2 lights Ann as giver, L3 Ben then Cy, each with two equal gift arrows; L4 counts 16, 16, 16; L5 "Ann at start = ?"; L6 choices one by one.
- asked: L0 pulse the end row and Ann's start cell. L1 one tray splits: "keeps 1/2", two gifts "1/4" each. try1: pause card, question visible, 5 s.
- sol1-idea: L0 a rewind icon, table with only the bottom row 16 16 16. L1 the arrows reverse.
- sol1-cy: L0 Cy 16 + ghost 16 = 8 + 8 out. L1 gifts fly back → row 8, 8, 32. L2 total strip appears. L3 8+8+32 = 48 = 3×16, tick.
- sol1-ben: L0 4 + 4. L1 → row 4, 16, 28.
- sol1-ann: L0 2 + 2. L1 Ann cell shows "4 + 4 = ?"; Ben and Cy start cells stay "?" . L2 reveal 8. L3 badge B. L4 fill 14 and 26, total 48 tick.
- sol2: Ann's 16 as one bar of three pieces: "kept", "from Ben", "from Cy" (sizes unlabelled at L1). L2 from Cy = 8. L3 Ben's own bar 16 = 8 kept + 8 from Cy, so gift 4. L4 16 − 8 − 4 = 4. L5 4 × 2 = 8. L6 tip card.
- traps: the finished history table; each line circles its cell in red: L0 after-Ann row, Ann (4); L1 start row, Ben (14) then Cy (26); L2 end row (16).
- variant / try2: trays Dan, Eve, Fay with end counts 13, 10, 8; order arrows 1, 2, 3.
- variant-sol: L0 row 9, 6, 16. L1 row 6, 12, 13. L2 "6 + 6 = ?". L3 reveal 12 (then the rest of the start row 9, 10 may appear).
- recap: rewind icon + the key idea, SignOff on the last line "See you at the next one!".

## Must not be on screen early
8 as Ann's START (or badge B) before sol1-ann L2 (8 as a gift or later count is fine); 14 and 26 outside the choice row before sol1-ann L4; variant 12 as Dan's start before variant-sol L3.

## Traps
A 4: Ann after her turn. C 14: Ben's start. D 16: the end. E 26: Cy's start. (All from choice_notes.)

## Thumb
Hook "Rewind It!" Figure: three trays, arrows between them, each labelled 16, and a "?" over Ann's tray. No 8, 14, 26, no history table.

## As built
(After review: trays go back to "?" in `asked` L1; the variant's start row fills with 9 and 10 after "Twelve marbles!"; no "Your turn!" chip.) Trays at x 660/1140/1620 (names left in compact scenes, below in big ones); the question card and choices are on screen from the start of `question`/`asked`/`try1`; gifts are number chips that fly to the receiver (counts change on landing); sol2 uses two 16-unit bars (Ann: 4+4+8, Ben: 8+8); traps use the finished table with red rings plus a struck choice row. Rewording: sol2 line 3 now "Look at Ben: his final sixteen holds eight from Cy." (TTS misheard "includes Cy's").
