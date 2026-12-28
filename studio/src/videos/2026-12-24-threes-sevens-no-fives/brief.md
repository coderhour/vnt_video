# Build brief: 2026-12-24-threes-sevens-no-fives (parent `2026-12-14-six-or-ten-sieve`, TWIN)

Question `amc_practice_amc8_mixed_template:c1-440`. Answer **343** (choice C, index 2). Variant answer **80**.
Prompt (verbatim): "How many whole numbers from \(1\) to \(1000\) are multiples of \(3\) or \(7\), but not multiples of \(5\)?"
Choices A–E: 285, 334, 343, 352, 428.
Reuse the parent's Composition scene by scene (`2026-12-24-ten-or-twelve-not-fifteen` is the closest script). Lines below are 1-based.
**Key difference from the parent:** the kicked out numbers are NOT the middle. They come from both circles: × 15 inside the × 3 circle,
× 35 inside the × 7 circle, and those two groups overlap in × 105 (inside the middle). The stamp must not land on the lens alone.

## Not on screen before
- 343 as a result, ✓ on C: sol1-answer L2. 21: sol1-seven L2. 47 and 475: sol1-both L1, L2. 428 (outside its chip): sol1-both L3.
- 15, 66: sol1-five L2. 35, 28: L3. 94, 105: L4. 9: L5. 85: L6. No counts in intro / question / asked / try1.
- Variant: 100, 40, 10, 20, 120, 6, 33, 15, 13, 46, 30, 80 only in variant-answer.

## Venn
Parent's two EQUAL circles (never sized by count), left "multiples of 3" green #0cc281, right "multiples of 7" violet #7b61ff, lens amber = × 21.
Red #ef4343 "× 5" stamp. "Fives band" (from sol1-five L1), as built: everything below a red dashed line across BOTH circles (the lower cap, not a
strip), so it cuts the left-only part, the lens and the right-only part. Cap of the left circle = × 15, of the right = × 35, cap ∩ lens = × 105.
In Solution 2 the caps are cut off and the circles keep a flat bottom.

## Scenes
- **intro** (parent intro): circles "× 3", "× 7", stamp "× 5" beside them; no counts, no name tag.
- **question**: prompt card + chips A 285 · B 334 · C 343 · D 352 · E 428, up by frame 240. L2 highlight "1 to 1000", "3 or 7"; L3 "not multiples of 5".
- **asked**: L1 rows "3 or 7 divides it → in", "5 divides it → out". L2 row "both → counts once".
- **try1**: as parent.
- **sol1-three** (parent sol1-six): L1 `3 × 333 = 999`; L2 "333" by the left circle.
- **sol1-seven** (parent sol1-ten): L1 `7 × 142 = 994`, "142" by the right circle; L2 lens glows, label "× 21".
- **sol1-both**: L1 `21 × 47 = 987`, "47" in the lens; L2 `333 + 142 = 475`, lens flashes twice; L3 `475 − 47 = 428`.
- **sol1-five**: L1 stamp slides in with "?", the band draws. L2 left part of the band (with the lens piece) lights, "3 and 5 → × 15", `15 × 66 = 990`, "66".
  L3 right part (with the lens piece) lights, "7 and 5 → × 35", `35 × 28 = 980`, "28". L4 `66 + 28 = 94`; band ∩ lens flashes twice, chip "105".
  L5 "× 105: 9 numbers", `94 − 9`. L6 `= 85` completes.
- **sol1-answer**: L1 `428 − 85 =` blank; L2 `343` green, chime at line end; L3 chip C ✓.
- **sol2-idea**: the stamp hits each circle in turn, band is cut away.
- **sol2-clean** (instead of the parent's piles; the circles STAY overlapped): L1 `333 − 66 = 267`; L2 `142 − 28 = 114`; L3 lens: `47 − 9 = 38`.
- **sol2-answer**: L1 `267 + 114 = 381`, lens flashes twice; L2 `381 − 38 =` blank; L3 `343` green; L4 tip "Finish each circle, then mix".
- **traps** (red cards, trap chip lit): L1 E 428 "fives still in". L2 B `428 − 94 = 334`. L3 same card, × 105 piece of the lens flashes twice.
  L4 D `94 − 9 − 9 = 76`. L5 same card `428 − 76 = 352`, "9 sneak back". L6 A `428 − 143 = 285`, then "only 85 to kick out", 143 struck.
- **variant** / **try2**: card "How many whole numbers from 1 to 200 are multiples of 2 or 5, but not multiples of 3?" Venn "× 2" / "× 5", stamp "× 3".
- **variant-answer**: L1 "100" left, "40" right; L2 lens "× 10", "20", then "120" on a ring round both circles;
  L3 "× 6: 33", "× 15: 13"; L4 "× 30: 6", row `33 + 13 = 46`, then `46 − 6 = 40`; L5 `120 − 40 =` blank; L6 `80` green, chime at line end.
- **recap**: L1 card "Count each group, take the overlap away once."; L2 card "The kicked out numbers can overlap too.";
  L3 SignOff text "See you next time!".

## Traps in one line each
A 285: no natural slip; it needs 143 numbers kicked out, but only 85 qualify · B 334: 428 − 94, multiples of 105 kicked out twice ·
D 352: 428 − 76, the nine taken off two times · E 428: fives never removed (bank note).

## Off-scale
Equal circles, no region sized by its count; there are no lengths to measure.

## Thumb
Chip "AMC 8 Practice", hook **"No Fives Allowed!"** ("Fives" red). Figure: the Venn "× 3" / "× 7" with the red "× 5" stamp tilted beside it,
no band. No counts, no choices.

## Built differently from the plan
- sol1-five: the "105" chip (then "× 105: 9 numbers") sits under the circles with a pointer to the lens piece; same for "× 30: 6 numbers" in variant-answer.
- traps L6: "kick out 143?" is the struck text, not the true equation `428 − 143 = 285`.
- variant-answer: extra row `100 + 40 − 20 = 120`; question card keeps "not multiples of 5" on one line.
- variant-answer L3: rows `6 × 33 = 198`, `15 × 13 = 195` show where 33 and 13 come from; they leave at L4.
