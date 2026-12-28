# 2026-12-24-odd-four-digits-over-5000 (amc_practice_amc8_counting_template:c1-122)
**Answer:** 1232, choice C (index 2). **Variant** (odd three-digit numbers over 600, different digits): 144.
**Prompt (verbatim):** How many odd four-digit numbers greater than \(5000\) have four different digits?
**Choices:** A 1120, B 1200, C 1232, D 1344, E 1400. No bank figure.
**Parent:** 2026-12-24-odd-digits-sum-12 (TWIN by assignment, but only the tile style helps: no digit sums, candies or dividers here).
**Real source:** Example 3 of 2026-11-12-multiplication-principle (scene `ex3-solve`, brief "Figure E3: picky slots"): same question, OTHER choices
(1008 and 2500 are not choices here). Kept lines are word for word from it, with recorded voice there. Lines are scene:line, counted from 0. 46 lines.

## Not on screen early
- 1232 only in the choice row before case-even:3. 672 only from case-odd:3, 560 from case-even:1.
- The grid never before `grid`. 22 only from grid:3. 144 only from variant-answer:3.

## Look
Four slots in a row. First slot tiles blue, last slot tiles teal, digits in both (5, 7, 9) amber. Count badge under each slot.

## Scenes
As built (differs from the plan below): the question card and choices are up from frame 0 of the intro. Each case gets the full-width board
(slots, option tiles, count discs, equation row), not a half panel; the two cases come back as cards that slide together at case-even:2.
Amber links in slots:4 are straight lines. In trap A, rows 6 and 8 also lose one cell until traps:1 gives it back.
- intro:0 four `?` slots; chips "big" under the first slot, "odd" under the last, "no repeats" between (same layout in variant:0).
- question:0 name line, card up; :1 full prompt, mark "odd", "greater than 5000", "four different digits"; :2 five choices.
- asked:0 tiles `7 0 4 3` with ✓ ✓ ✓; :1 tiles `6 1 6 3`, both 6s red ✗.
- try1:0 pause card, question + choices.
- slots (E3 board):0 four empty slots, first and last glow; :1 first-slot tiles 5 6 7 8 9; :2 `5000` tagged "even", `5001` tagged "odd, bigger" (it only shows size; its digits repeat, so no ✓);
  :3 last-slot tiles 1 3 5 7 9; :4 5, 7, 9 turn amber in BOTH columns, arcs between them, "count changes"; :5 board splits into two panels, "first digit odd" / "first digit even".
- case-odd (left panel):0 first 5 7 9 → 3; last, with sample first digit 7: 1 3 5 9 lit, 7 struck → 4; :1 middle slots 8, 7; :2 digits 0 to 9 with 7 and one last digit struck, 8 left (0 is lit);
  :3 3 × 4 = 12, 12 × 8 = 96, 96 × 7 = 672.
- case-even (right panel):0 first 6 8 → 2, last 1 3 5 7 9 → 5; middle 8, 7; :1 2 × 5 = 10, 10 × 8 = 80, 80 × 7 = 560; :2 panels slide together, 672 + 560; :3 reveal 1232, chip C green, chime at line end.
- grid (new, key visual):0 slots 1 and 4 lift out as a pair; :1 5 × 5 grid, rows 5 6 7 8 9 (first), columns 1 3 5 7 9 (last), "25 pairs";
  :2 cells (5,5), (7,7), (9,9) crossed in red; :3 25 − 3 = 22; :4 one good cell opens into two middle slots, 8 × 7 = 56; :5 22 × 50 = 1100, 22 × 6 = 132; :6 1100 + 132 = 1232 ✓; :7 tip chip.
- traps (small grid beside each red card):0 A, 5 × 4 × 56 = 1120; :1 rows 6 and 8 glow, all 5 cells free; :2 E, all 25 cells lit, 25 × 56 = 1400; :3 tiles `5 1 2 5`, both 5s red;
  :4 D, only ONE of the three matching cells crossed; :5 24 × 56 = 1344, then all three crossed; :6 B, "every total = 56 × pairs"; :7 number line 21 × 56 = 1176, 1200 (✗), 22 × 56 = 1232.
- variant:0 three empty slots, chips "odd", "over 600", "3 different digits". try2:0 pause.
- variant-answer:0 first 6 7 8 9, last 1 3 5 7 9; :1 4 × 5 grid = 20, cells (7,7) and (9,9) crossed, 18; :2 middle slot 8, `18 × 8`; :3 reveal 144.
- recap:0 slots with amber arc; :1 "cases" and "grid" thumbnails, then × middle; :2 `<SignOff text="See you at the next one!" />`.

## Traps
- A 1120: four odd endings every time. - B 1200: no natural slip; not a multiple of 56, so impossible. - D 1344: only one matching pair removed. - E 1400: five odd endings every time (bank).

## Thumb
Chip "AMC 8 Practice", hook **"Fill These Slots!"** (last word red). Figure: four slots `? ? ? ?`, a tag "> 5000". No amber shared digits, no grid, no choice numbers.
