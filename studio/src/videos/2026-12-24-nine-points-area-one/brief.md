# Build brief: 2026-12-24-nine-points-area-one
Question `amc_practice_amc8_mock_test_template:c2-447` (Level 5). The area here is **1/2**, not 1 (the slug is misleading).
Answer **32** (choice D, index 3). Variant (2 rows of 5 dots, area exactly 1/2): **40**.
Prompt (verbatim on the card): "The figure shows nine points in a square array, with neighboring points \(1\) unit apart. How many triangles with all three corners among these points have area exactly \(\frac{1}{2}\)?"
Choices: (A) 16, (B) 24, (C) 28, (D) 32, (E) 36.
Parent: `2026-12-14-tic-tac-toe-triangles` (area 1 on the same grid). Reuse its grid (dots at x 420/620/820, y 200/400/600; (gx,gy), gy DOWN), shelf bars, no-shelf scene and trap cards.
Lines are 1-based. Captions show digits. On screen write `\dfrac{1}{2}`. Even spacing is given, so the grid is drawn true.

## Not before its line
- 32, a ✓ on chip D: sol1-total L2. 16 as a count: sol1-squares L4. No unit square, 1×2 box, shelf or family colour before the pause.
- Variant answer 40: variant-answer L6; "2 × 4 × 5": L5. The variant and try2 cards show the 10 dots and the question only.

## Scenes
- **intro**: 9 pins on a cork board; on "pins triangles" the triangle (0,0),(1,0),(0,1) draws; tag "area = 1/2". No name tag, no tic-tac-toe lines.
- **question, asked, try1**: as parent, with THIS card; "area exactly 1/2" highlighted. asked L2: goal row "Keep: area = 1/2 square unit".
- **sol1-squares** (parent's sol1-legs with a unit square): L1 rows `Area = 1/2 × base × height`, `base × height = 1` (boxed).
  L2: square (0,0)–(1,1), diagonal, one half green, legs 1 and 1, row `1/2 × 1 × 1 = 1/2`. L3: other diagonal, 4 halves flash, ×4.
  L4: the square steps through its 4 spots; `4 × 4 = 16`, green chip "Family 1: 16".
- **sol1-lean** (new, violet): L1: lying box (0,0)–(2,1), its diagonal (0,0)–(2,1) drawn thick. L2: third dot (1,0), the middle of the top side, lights; triangle (0,0),(1,0),(2,1) fills.
  L3: base (0,0)–(1,0) labelled 1; dashed height from (2,1) up to the extended top row, labelled 1; row `1/2 × 1 × 1 = 1/2`.
  L4: same box: middles (1,0) and (1,1) with this diagonal, then with (2,0)–(0,1); `2 × 2 = 4`.
  L5: boxes step through lying (0,0)–(2,1), (0,1)–(2,2), standing (0,0)–(1,2), (1,0)–(2,2); `4 × 4 = 16`, chip "Family 2: 16".
- **sol1-total**: two chips, `16 + 16`, then `= 32`, chip D green ✓; chime at the END of the line.
- **sol2-noshelf**: L1–L3 as parent. L4: triangle (0,0),(1,2),(2,1) in the 2×2 box, corner areas 1, 1, 1/2. L3: small row `3 × 2 × 1 = 6` on "six ways". L5: rows `1 + 1 + 1/2 = 5/2`, `4 − 5/2 = 3/2`.
- **sol2-level**: L1 red tag "3/2 > 1/2". L2: a shelf of 2 on the top row with "height 1/2?" pointing between the rows, red ✗. L3: shelf (0,0)–(1,0), middle-row dots glow, "height 1".
  L4: the two top-row shelves, 3 dots below each, `2 × 3 = 6`. L5: bottom row 6; middle row `2 × 6 = 12`; then row `6 + 6 + 12 = 24` (the 24 pops on sol2-upright L1).
- **sol2-upright**: as parent; the 16 "both" triangles are the unit-square halves (legs 1 and 1). L5 (new): the two family chips 16, 16 return with a ✓; L6 = the parent's L5.
- **traps**: A 16: only family 1 (inside the little squares). B 24: only level shelves, upright ones dashed. C 28: one standing box's 4 leaning triangles dashed, `32 − 4 = 28`.
  E 36: adds the 4 no-shelf triangles, `32 + 4 = 36`; L5 tags each 3/2.
- **variant** (one line)**, try2**: 2 rows × 5 dots, x 420 + 160·gx, y 300/460; card "2 rows of 5 dots, 1 unit apart. How many triangles with all three corners on the dots have area exactly 1/2?" No choices.
- **variant-answer** (new): L1: a triangle with two top dots and one bottom dot; row tags "2" and "1". L2: its one shelf bar, tag "exactly one level shelf".
  L3: "height 1 → shelf 1". L4: the four top-row shelves flash (×4), then one shelf with the 5 bottom dots glowing (×5).
  L5: row `2 × 4 × 5`. L6: `= 40`, green; chime at the END of the line.
- **recap**: L1 card "Area 1/2: base × height = 1" and "Sort by shape or by shelf". L2 `<SignOff start={at(scene, 1, 0.1)} text="Try a leaning triangle!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Tiny Triangle Hunt"**. Figure: the 9 dots big with a magnifying glass over the middle, a tag "area 1/2". No triangle, box or shaded square
(a shaded half square is trap A), no count, no choices.

## As built (differences)
- sol1-lean L1: the leaning triangle draws at "leans", then its longest side goes bold, then the box; L2 lights the third dot and both long sides. L4: the four triangles of one box are four small boards beside it.
- sol2-noshelf L4: the three corners shade as their areas are spoken. sol2-level L1 also has the chip "every winner has a shelf"; the rows top 6, bottom 6, middle 12 stack up.
- sol2-upright L2: the 16 right triangles are 16 small boards (4 × 4), level leg green, upright leg violet. Both 24s stay above them. L5 shows one triangle of each family with "16 + 16 ✓".
- sol2-noshelf L3: the six boards and the chip "4 triangles" stay through L4.
- traps: A and B name the counted / left-out group on chips; C shows the skipped standing box dashed (not its 4 triangles).
- variant: the ten dots are at x 180 + 170·gx, y 300/470, so that the card fits on the right. variant-answer L1 tags: "2 dots in one row", "1 in the other"; no badge, the 40 ends the row.
