# Brief: 2026-12-24-exactly-one-of-4-6-10

Question `amc_practice_amc8_number_theory_template:c1-829`. Answer **140, choice B (index 1)**. Variant answer **28**.
Parent `2026-11-15-exactly-two-of-2-3-5` (TWIN, but it counts exactly TWO; here exactly ONE). Lines are 0-based within each scene.

Prompt (verbatim): "How many whole numbers from \(1\) to \(600\) are multiples of exactly one of the numbers \(4\), \(6\) and \(10\)?"
Choices A-E: 110, 140, 170, 210, 310.

No bank figure, nothing to scale. Reuse the parent's Venn with circles **4** blue, **6** violet, **10** amber.
**The green (counted) regions are now the three OUTER parts, not the lenses.** Lens labels 12 (4&6), 20 (4&10), 30 (6&10); centre 60.
Lens and centre = grey, "not counted". Overlaps are least common multiples, NOT products (12, not 24).

## Not on screen too early
- 140 not before sol1-only 7 (except as a neutral choice chip). 28 not before variant-answer 5.
- No live counter running through 110...310.

## Scenes
- intro 0: NEW. Card + choices from frame 0; three list cards "4, 8, 12...", "6, 12, 18...", "10, 20, 30..."; "just one?" pulses at the end.
- question 0-4: card; 1 mark "from 1 to 600"; 2 mark "exactly one"; 3-4 chips pulse (A B C, then D E).
- asked 0: chip 8 into the 4-only part, "counts". 1: chip 12 into the 4&6 lens, "2 lists: no". 2: chip 60 into the centre, "3 lists: no".
- try1 0: same pause card, this prompt and these choices.
- sol1-lists: 0 three circles light up. 1: 600 / 4 = 150. 2: 600 / 6 = 100, 600 / 10 = 60.
  3: strips 4 8 **12** and 6 **12** meet at 12; "4 x 6 = 24" struck out. 4: whole 4&6 pair outlined, 600 / 12 = 50.
  5: 600 / 20 = 30 (4&10), then 600 / 30 = 20 (6&10). 6: centre, 600 / 60 = 10.
  Keep a side table: lists 150, 100, 60; overlaps 50, 30, 20; all three 10.
- sol1-only: 0: circle 4 outlined, 150. 1: -50, -30 (each whole pair greys out). 2: centre flashes twice, "taken out 2 times".
  3: +10; row 150 - 50 - 30 + 10 = 80, label 80 in the 4-only part. 4: 100 - 50 - 20 + 10 = 40. 5: 60 - 30 - 20 + 10 = 20.
  6: overlaps grey out; 80 + 40 + 20, no total. 7: REVEAL "= 140", badge B, chime at the end.
- sol2 (tile grid 1-60, 6 rows x 10 columns, smaller tiles than the parent's 1-30):
  0: 60 in the 4, 6 and 10 lists. 1: arrow +60, same tags. 2: tiles 4 8 16 28 32 44 52 56 blue, "8".
  3: tiles 6 18 42 54 violet, "4". 4: tiles 10 50 amber, "2"; 8 + 4 + 2 = 14 per block. 5: 600 = 10 x 60, 10 x 14 = 140, check. 6: "when?" card.
- traps 0-6: a table "times counted" with rows for 12 and 60, instead of the parent's ladder. See below.
- variant 0-1: NEW, Venn circles 6/9/15, no counts. try2 0: same pause card.
- variant-answer: 0: 180/6 = 30, 180/9 = 20, 180/15 = 12. 1: lens labels 18 (6&9), 30 (6&15), 45 (9&15).
  2: 180/18 = 10, 180/30 = 6, 180/45 = 4; centre 90, 180/90 = 2. 3: 30 - 10 - 6 + 2 = 16.
  4: 20 - 10 - 4 + 2 = 8; 12 - 6 - 4 + 2 = 4; 16 + 8 + 4, no total. 5: REVEAL 28 on its own.
- recap 0: row "list - overlaps + all three". 1: SignOff "Keep checking!".

## Traps (table: 12 counted / 60 counted)
- E 310 (lines 0-1): 150 + 100 + 60; 12 counted 2 times, 60 counted 3 times.
- D 210 (2): 50 + 30 + 20 = 100 taken out once; 12 counted 1 time.
- A 110 (3): 100 taken out twice; 12 counted 0 times, 60 counted 3 - 6 = -3 times.
- Right (4): 110 + 3 x 10 = 140, B green; both rows 0.
- C 170 (5): what you'd get adding that 30 twice (110 + 60). The bank has no note for C, so this story is ours.

## Thumb
Hook "Who Stays?", plain Venn 4/6/10 with a "?", nothing shaded (shading gives the idea away). No counts, no 140.

## As built
The "24" (not the first meeting point) is struck, not an equation. In traps the 60 row shows 0 for choice D. Lens labels read 12s / 20s / 30s / 60s (meeting points, not counts).
In traps the D line also shows 50 + 30 + 20 = 100, and the counted-times table stays up until the "Test one number" card.
