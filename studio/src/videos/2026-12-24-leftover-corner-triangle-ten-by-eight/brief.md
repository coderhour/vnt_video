# Builder brief: 2026-12-24-leftover-corner-triangle-ten-by-eight
Question `amc_practice_amc8_geometry_template:c1-938` (AMC 8, level 4). Answer **12** (index 1, 2nd choice). Variant answer **20**.
NEAR, new figure. Sibling: `2026-12-24-fold-b-onto-cd` folds the same size of sheet (8 by 10) but asks for one length. App-first (`"mp4": "pending"`).

## Prompt (verbatim)
Rectangle \(ABCD\) has \(AB = 10\) and \(AD = 8\). It is folded along \(DE\), with \(E\) on side \(BC\), so that corner \(C\) lands on point \(F\) on side \(AB\), as shown. What is the perimeter of triangle \(BEF\)?
Choices: 10, 12, 14, 16, 18.

## Figure (width 1, y UP, scale by about 760 px)
Drawn OFF-scale on purpose: the sheet is 1 wide and 0.92 tall although the labels say 10 and 8. A (0, 0), B (1, 0), C (1, 0.92), D (0, 0.92), E (1, 0.259), F (0.392, 0) (exact values: `verify.py` prints them). It is a true mirror fold, so the flap animation closes exactly.
Letters outside. Crease DE dashed purple #7b61ff; flap DEF light green; triangle BEF amber; old corner triangle DCE dashed ghost.
The solutions keep this drawing (only labels change). No ruler, no grid, no measured lengths.

## Must not be on screen early
- AF = 6 before `sol1` line 4, FB = 4 before line 5. **12 nowhere (except the choice row) before `sol1b` line 4.** 3 and 5 only from `sol2` line 4 / 5.
- Variant: 20 not before `variant-answer` line 3 (12 is a given length there).

## Scenes
- **intro**: sheet from frame 0, corner C folds over DE onto F; triangle BEF turns amber with "?".
- **question**: line 1 labels 10 (AB) and 8 (AD); line 2 crease, flap, letters E and F; line 3 outline of BEF pulses; line 4 choice row, each pops as spoken.
- **asked**: line 0 BEF amber; line 1 its sides light up one by one: FB, BE, EF.
- **try1**: `<Countdown seconds={5}>`, figure + question + choices.
- **sol1** (chapter): line 0 flap opens and closes; line 1 DC and DF same colour, "DF = DC = 10"; line 2 triangle ADF shaded, square corner at A, labels 8 and 10; line 3 "AF² + 8² = 10²" on the triangle; line 4 "10² − 8² = 100 − 64 = 36", "AF = 6"; line 5 "FB = 10 − 6 = 4".
- **sol1b**: line 0 EC and EF same colour; line 1 "FB + BE + EF" morphs into "FB + BE + EC" (the EF segment swings back up to EC); line 2 BE and EC join into side BC, "8"; line 3 "4 + 8"; line 4 green 12, chime at END; line 5 E gets a small "?" crossed out.
- **sol2** (chapter): line 0 BE = y; line 1 EC = EF = 8 − y; line 2 "y² + 4² = (8 − y)²"; line 3 "64 − 16y + y²", y² terms fade; line 4 "16y = 64 − 16 = 48, y = 3"; line 5 sides 3, 4, 5 on the triangle, "3 + 4 + 5 = 12"; line 6 tip card.
- **traps** (chapter), red cards: 14 = "AF + BC = 6 + 8" with AF glowing; 18 = "AB + BC = 10 + 8"; 10 = DF glowing, outside BEF; 16 = "FB would be 8" but AB = 6 + 4. Line 4: outline of BEF traced once.
- **variant** (chapter): same drawing, labels 13 (AB) and 12 (AD). **try2**: Countdown 5.
- **variant-answer**: line 0 "13² − 12² = 169 − 144"; line 1 "= 25, AF = 5, FB = 13 − 5 = 8"; line 2 "BE + EF = BC = 12", "8 + 12"; line 3 green 20, chime.
- **recap**: line 0 EF swings onto EC once more; line 1 `SignOff` text "Now go fold something!".

## Thumb
Hook "Trace the Triangle" (chip "AMC 8 Practice"). Figure: folded sheet, amber triangle with "?", labels 10 and 8. No 12, no 6, no 4, no equal-length marks.

## As built
Own Composition (no parent scenes reused; one fixed figure, SC 570, A at (270,714), no morph; AB's length sits on a dimension line under the letters (`Dim`)). Differences from the plan: line 0 of `question` is "Hi, I'm Vantee." (line numbers above are 0-based);
`asked` and `try1` show the question card, the choices and the figure (`asked` also the chip "FB + BE + EF = ?"); the question line 2 reads "We fold along D E…" (TTS misheard "Fold it");
sol2 line 3 shows the expansion, then both `y²` terms struck; sol2 line 6 tip is a text card ("Need just one slanted length? Use this way."); traps use four red cards, not strikes; the variant keeps the same drawing with labels 13 / 12.
Thumb: "Trace the Triangle", amber BEF with "?", labels 10 and 8.

Review: in `question` the sheet is open first and folds on "Corner C lands"; EF swings to EC by turning about E (constant length); trap cards fill in as spoken.
