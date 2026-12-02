# Review: 2026-12-01-crossing-lines-shaded

Verdict: **FIXES: 4 MUST + 4 NICE**. The math is correct. I re-solved it blind: 3x = y + 9 and 2y = 3x + 6, so y = 15, x = 8 and the
shaded area is 23. Solution 2 gives 3S = 69, so S = 23. Trap checks: FPE = 3, so AFE = 20; S = 27 gives APE : APB = 18 : 11, not 3 : 2;
the whole triangle is 40. Variant (2, 4, 5): 2x = y + 5 and 4y = 5x + 10, so x = 10, y = 15 and the area is 25. verify.py: ALL CHECKS
PASSED. The off-scale figure is good: with any label (2, 6, 9 or the sum 17) as a ruler, the drawn shaded piece lands nearest 17 or 20,
never 23. There is no answer leak: 23, x = 8 and y = 15 first appear on their spoken words, and the reveal boxes stay empty through
"which makes…". Packaging is good: the intro is 6.6 s, the question card and choices are up by 8.6 s, the title is 53 chars, every
chapter is at least 10 s, the duration is 6:08, the pinned comment is there and "(Level 5 of 5)" is in the description. Some rows look
missing in the line-end stills, but they are not late. The stills are taken at 90% of each line, before the last word; every reveal is
keyed to words.json.

1. **MUST: name clash (batch rename): Ravi → Juniper everywhere.** Change these places:
   - `narration.json` intro line: "Juniper knows three of this triangle's four pieces. Can you find the shaded one?" (or the wording in
     item 8), then re-voice the intro line.
   - `Composition.tsx:414` chip `Ravi&apos;s triangle` → `Juniper&apos;s triangle`.
   - The hook line in `videos/<slug>/script.md`.
   - The `hooks.txt` row for this slug.

   The name is not in the bank prompt, so it can change freely. Re-run tts.py, because the intro timing shifts every later scene and
   the chapter times in the description must be regenerated.
2. **MUST: sol1-ratio1 L3 says something false (kid test, "rules exactly true").** "Triangles AFP and APC have the same bases, FP and
   PC" says the bases are the same, but FP ≠ PC. The point of the step is that the triangles share a height. Use this new line:
   "Now look from corner A. Triangles AFP and APC sit on bases FP and PC, with one shared height."
   Spoken: "…Triangles A F P and A P C sit on bases F P and P C, with one shared height." Caption: "…Triangles AFP and APC sit on
   bases FP and PC, with one shared height." The `wd()` keys on this line (`same`, `bases`…) need re-checking after the reword.
3. **MUST: sol2 tick marks show 1 : 2, not 1 : 3** (`Composition.tsx:618-621`). FP gets one tick at its midpoint, but PC is split by
   two dividers at 1/3 and 2/3. A kid counts 1 tick against 2. Use one tick per part, centred in each part:
   - FP: `at={[0.5]}` (unchanged).
   - PC: `at={[1/6, 1/2, 5/6]}`.
   - EP: `at={[1/6, 1/2, 5/6]}`.
   - PB: `at={[1/4, 3/4]}`.

   That gives 1 tick against 3, and 3 against 2.
4. **MUST: overlap in the traps "27" card** (traps L5, `Composition.tsx` 27 block). The label "Test S = 27" (y = 290) runs into the
   numerator of `x = \dfrac{27+9}{4}` (y = 340). The denominator "4" of that row also collides with the "36" of the next row (y = 480).
   Move the rows: `x = \dfrac{27 + 9}{4}` y 340 → 420, `x = \dfrac{36}{4}` y 480 → 580, `x = 9` y 640 → 720. Keep "Test S = 27" at
   290. All rows stay inside the card, whose bottom is about y 790.
5. **NICE: variant scene, the A label is hidden under the chapter chip** "Your turn: new areas". In `Fig tx={120} ty={170}`
   (`Composition.tsx:730`), A sits at x ≈ 420, y ≈ 130, behind the chip. Change it to `tx={300}` and keep ty, which puts A at
   x ≈ 600 and C at x ≈ 1120. Then move the `AFPE = ?` chip from x 1080 to x 1250.
6. **NICE: a skipped step in sol1-ratio1 L4.** The rows go from `AFP = \dfrac{1}{3} \cdot APC` and `APC = y + 9` straight to the boxed
   `3x = y + 9`. Add the row `x = \dfrac{1}{3}(y + 9)` before the box and change the line to: "So x is one third of A P C, which is y
   plus nine. Times three: three x equals y plus nine!" Caption: "So x is 1/3 of APC, which is y plus 9. Times 3: 3x equals y plus 9!"
7. **NICE: rows too tight in sol2 L2–L4.** The numerator of `x = \dfrac{S+9}{4}` (y 395) touches `AFC = S + 9` (y 320). Use these
   y values:

   | Row | y |
   | --- | --- |
   | `S = x + y` | 165 |
   | `AFC = x + (y + 9)` | 240 |
   | `AFC = S + 9` | 315 |
   | `x = \dfrac{S + 9}{4}` | 425 |
   | `ABE = S + 2` | 560 |
   | `y = \dfrac{3(S + 2)}{5}` | 660 |

   The last row ends at about y 730.

   Also in variant-answer, the left column (X1 = 700) starts right next to the figure's C label (C at x ≈ 664). Change it to
   `X1 = 740`. Its long rows (`8x − 20 = 5x + 10`) sit below the X2 column's rows, so the shift has room.
8. **NICE: hook wording is close to the two-corner-pieces hook** ("Omar knows just two corner pieces…"). Both are "<name> knows N
   pieces". A more distinct version (13 words, no leak): "Juniper's triangle is cut into four pieces. Three areas are known.
   What's the shaded one?" If you use it, fold it into item 1.

## Fixed
1. Ravi -> Juniper (narration, chip, hooks.txt row; script.md regenerated by tts.py): done, with the item 8 wording.
2. sol1-ratio1 L3 reworded ("sit on bases FP and PC, with one shared height"): done.
3. sol2 tick marks (1/6,1/2,5/6 and 1/4,3/4): done.
4. Traps 27 card rows moved (380 / 555 / 685, adjusted so nothing overlaps or leaves the card): done.
5. Variant figure tx 300, AFPE chip x 1250: done.
6. Added row x = 1/3(y+9) and reworded sol1-ratio1 L4; rows respaced: done.
7. sol2 row spacing (415/585/670, chip 585) and X1 = 740: done.
8. Hook wording: done (with item 1).
Chapters in meta.json description updated; words.json re-run; voice check and name_check pass; no text sizes under 48.
