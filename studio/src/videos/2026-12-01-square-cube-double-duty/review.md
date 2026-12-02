# Review: 2026-12-01-square-cube-double-duty

Verdict: **FIXES 2 MUST + 7 NICE**. The math is correct. I re-solved it without looking: 12n square and 18n cube give n = 12t⁶, so
n = 12, 768, 8748, which is **3** (C). Variant: n = 4p³ with 3p a square, so p = 3, 12 and n = 108, 6912, which is **2**. `verify.py` prints ALL OK.
The p rename matches verify.py's j (n = 4j³, j = 3s²). Duration 6:24. Intro 7.1 s. The question card and choices are up by about 8 s.
Every chapter is at least 21 s. Title is 59 chars. Pinned comment and "(Level 5 of 5)" are present. Basil rename is done, and no "Wren" is left.
No answer leaks before either pause.

## MUST

1. **intro L1 (hook): the wording is false as spoken and points to choice D.** "Basil's n makes a square AND a cube" says that n
   itself is a square and a cube, which means a sixth power. Sixth powers under 10000 are 1, 64, 729 and 4096, which gives 4 (choice D). In this problem only
   12n and 18n need to be a square and a cube, and n itself (12t⁶) is neither.
   New line (14 words, same real-world pattern, and it matches the on-screen "Square test" / "Cube test" cards):
   `"Basil's n faces two tests: square and cube. How many pass under ten thousand?"`
   Caption: `"Basil's n faces two tests: square and cube. How many pass under 10,000?"`. Re-voice intro L1. In `Intro`,
   `sqAt`/`cuAt` (`wd(scene,0,'square')`, `'cube'`) and `pillAt` (`'ten'`) still resolve, so check them after re-timing. Update
   `videos/<slug>/script.md` line 5 and the hooks.txt row for this slug.

2. **Thumb (Composition.tsx, `Thumb` → `card()`): the "Square" / "Cube" labels are 46 px, under the 48 px minimum.**
   Change `fontSize: 46` to `fontSize: 52`. The card is 620 wide, and the label plus the 64 px Tex still fits. Re-check at 0.25 scale.

## NICE

3. **Near-twin wording (asked L1), copied from 2026-10-30-square-and-cube asked L1** ("A perfect square is a whole number
   times itself, like…"). Reword:
   L1 `"Thirty-six is a perfect square: six times six."`
   L2 `"Twenty-seven is a perfect cube: three times three times three. The same n must pass both tests."`
   Keep the `EqSplit` cues on 'six' / 'thirty-six' and 'three' / 'twenty-seven'. The 36 and 27 parts now come first in the speech, so show the
   whole row on the first word (`wd(scene,0,'thirty-six')` for both parts of row 1, `wd(scene,1,'twenty-seven')` for row 2).

4. **Near-twin variant.** The twin's variant is "2n a square, 3n a cube, smallest n", and this video's is "3n a square, 2n a cube, how many
   under 10000". The visuals and route differ (count, not smallest), so it can stay. If you change it, keep it a counting variant. Example:
   5n a square and 3n a cube; this needs a new verify.py block first.

5. **sol2 L4: no "where from" for the threes.** The twos get their two conditions spoken and shown, but the threes jump to
   "one, seven, thirteen", and "multiple of six" for other primes has no reason. Split L4 into two lines:
   L4a `"Same for the threes, with y of them: y plus one is even, and y plus two is a multiple of three."`
   L4b `"So y is one, seven, thirteen. Any other prime needs an even count that's a multiple of three: a multiple of six."`
   On screen under "threes" (x = 1000), rows `12n:\; y + 1` with chip "even" at y 420, and `18n:\; y + 2` with chip "multiple of 3"
   at y 520. Move the "other primes" chip to y 620 and keep the 1/7/13 number line at y 775.

6. **traps L6 (E): "that's over one hundred eighty thousand" doesn't say what "that" is.** Reword:
   `"Choice E, five, is just too many. A fifth value needs t equals five: twelve times five to the sixth is over one hundred eighty thousand."`
   If the caption runs past 2 lines, split it after "too many.". Add a row `12 \times 5^6` at (150, 420) on "twelve", and move the
   "over 180,000" chip to y 520.

7. **variant-answer L5: no "where from" for p = 3, 12, 27.** Reword the second half:
   `"So three p is a square. Then p is three times a square: three, twelve, twenty-seven… and twenty-seven is past thirteen."`
   If the caption runs past 2 lines, split before "Then". Optionally add a small muted label `3 \times 1,\ 3 \times 4,\ 3 \times 9` under the p chips at y 470.
   The "past 13" label sits at (1470, 480), so put the new label at x 1000.

8. **sol1-squares L8: the "3" badge (center 1450, 600, r 120) touches the bottom of the 8748 chip** (chip row y 372, about 452 at the bottom).
   Move `Badge` and `Confetti` to y = 615. The badge then spans 495–735, which clears the chips and the ChoiceRow at y 780.

9. **sol1-squares L6→L7: the `216 = 6^3` row appears on the very last word ("cubed") and the whole check block vanishes at L7**,
   so it is on screen for only about 1 s. Extend the check `Win` to `to={L8}` and move the "?" chip to (1700, 560), clear of the rows at x 1000–1660.

Checked and fine: captions are all 2 lines or fewer. Math rows are at least 56 px, and labels and chips at least 48 px. Everything sits above y 860 (the sol2
number-line labels reach about 845). No false chained equations. Chime is at the line end on both reveals. Thumb hook "Under 10,000?" shares no
word with the title and reads at phone size.

## Fixed
1. MUST intro hook: done ("Basil's n faces two tests: square and cube. How many pass under ten thousand?"), re-voiced; script.md and hooks.txt row updated.
2. MUST Thumb labels: done (46 -> 52 px, checked at the thumb still).
3. asked L1/L2 reworded (thirty-six / twenty-seven first); done, whole row shown on the first word.
4. variant near-twin: skipped (visuals and route differ, counting variant, brief says it may stay).
5. sol2 L4 split into L4a/L4b: done (y rows with chips on the threes side, other-primes chip at y 620, 1/7/13 line at 775); L4b split once more into two lines to keep captions at 2 lines.
6. traps L6 (E) reworded and split after "too many."; done (12 x 5^6 row at y 420, chip moved to y 520).
7. variant-answer L5 reworded and split before "Then"; done ("3 x 1, 3 x 4, 3 x 9" muted label at x 1000, y 470).
8. sol1-squares Badge/Confetti moved to y 615: done.
9. check Win extended to L8, "?" chip moved to (1700, 560): done.
Duration now 6:38 (11942 frames). Chapters re-copied into meta.json.
