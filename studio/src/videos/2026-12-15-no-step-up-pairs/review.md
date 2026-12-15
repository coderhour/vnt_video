# Review: 2026-12-15-no-step-up-pairs (Opus, independent)

Verdict: **FIXES 1 MUST + 6 NICE**. Math is correct: I re-solved it blind (I-E 720 − 600 + 240 − 60 + 10 − 1 = 309; recursion
G(n) = (n−1)G(n−1) + (n−2)G(n−2): 1, 3, 11, 53, 309), `verify.py` passes, and the variant gives 720 − 480 + 144 − 24 + 2 = 362
(the "+ 2" is 135 | 246, so 2! orders). All four trap stories are true as spoken. No answer leaks: 309 shows only at sol1-total L3 and
sol2-build L6, 362 only at variant-answer L3, and the ✓ lands on "Choice A". Intro is 5.5 s, the card is up at about 5.7 s and the
choices at about 7.1 s. Runtime 5:38. Chapters are all ≥ 18 s and match the description. Title is 55 chars and shares no key word
with the thumb ("No Step Ups Allowed"). The thumb reads at phone size and shows no answer. Captions are ≤ 2 lines, nothing sits
below y ≈ 860 and nothing overlaps. No wording is copied from `2026-12-15-clean-card-pairs` or `2026-11-18-address-letters`, and
the tile visuals differ from both.

1. **MUST — sol2-build L3–L4: the kid doesn't see where the coefficients 3, 2 (and 4, 3) come from.** L1 gives
   G(6) = 5 × G(5) + 4 × G(4) and L2 only says "the same rule works at every size". A kid has to work out on their own that
   5 = spots for the biggest number and 4 = pairs it can split, which become 3 and 2 at size 4.
   Fix (narration + screen):
   - L3 → "Four numbers: three spots times three, plus two pairs times one, gives eleven."
   - L4 → "Five numbers: four spots times eleven, plus three pairs times three, gives fifty-three."
   - Update the matching `captions` entry for L3 ("4 numbers: 3 spots times 3, plus 2 pairs times 1, gives 11.").
   - On screen, add grey 48 px labels under the coefficients of the L1 row (y ≈ 250): "spots" under the 5 (x ≈ 230) and
     "pairs" under the 4 (x ≈ 480), timed to `wd(scene, 0, 'five')` / `'plus'`. Move the "same rule at every size" label and the
     G(2)/G(3) mini rows down 40 px (290→330, 380→420, 490→530) so they clear the new labels.
2. NICE — variant-answer L2: the counts 4, 6, 4 and the final 2 are never tied to "1, 2, 3, all 4 links". Add grey 48 px labels
   above each term at y ≈ 470 (clear of the tiles, which end at y ≈ 354, and of the row at 560): "1 link" over `- 4×120`,
   "2 links" over `+ 6×24`, "3 links" over `- 4×6`, "all 4" over `+ 2`. Fade each one in with its term. No narration change.
3. NICE — sol2-erase L6: the 4th chip "4→5" shows up only after the line ends, while "4 pairs to choose" is already up (3 chips
   under a "4" label in the line-end still). Change the stagger `wd(scene, 5, 'four', 1) + i * 8` → `+ i * 4`.
4. NICE — sol2-erase L5 caption reads "Case 2: …" (caption_digits) while the chip says "Case two" and L3's caption says "Case one".
   Add a `captions` entry: "Case two: exactly one banned link appears, and the six was splitting it." →
   "Case two: exactly one banned link appears, and the 6 was splitting it."
5. NICE — intro + sign-off say "cards", but every visual is a number tile (the brief asked for tiles, not cards). The sign-off
   "hunt for any step up of one" also reads oddly, and it differs from hooks.txt ("a step up by one"). Re-voice the recap L2 and
   SignOff `text` as "Deal a few cards tonight and hunt for a step up by one. Until we meet again!" (the hooks.txt wording). Keep
   the hook as it is.
6. NICE — sol1-overlap L2: the 10 pair chips fill left/right alternately, so neither column reads in order
   (1→2+2→3, 1→2+4→5, 2→3+3→4 …). Fill column by column instead: `x = 150 + Math.floor(k / 5) * 760`, `y = 330 + (k % 5) * 84`.
7. NICE — KaTeX spacing in the split rows: `5 \times\,` renders as "5× 120" (no space before ×) in sol1-glue L4, sol1-overlap L4
   ("10× 24") and variant-answer L2. Use `5 \;\times\;` (and the same for `10`, `4`, `6`) so the × sits evenly.

## Fixed
1. MUST done: sol2-build L3/L4 reworded (spots/pairs), caption updated, grey "spots"/"pairs" labels under the 5 and 4 of the L1 row (end at line 2 so they never hit the G(4) row), mini rows moved down.
2. NICE done: variant-answer link labels ("1 link", "2 links", "3 links", "all 4") at y 500 over each term (row moved 560->580, answer 690->700 to clear the tiles).
3. NICE done: erase chip stagger i*4.
4. NICE done: "Case two:" caption entry added.
5. NICE done: recap L2 + SignOff reworded to "…hunt for a number followed by the next one up." ("step up by one" was misheard by TTS twice); SignOff split over 2 lines. Intro hook kept.
6. NICE done: overlap pair chips fill column by column.
7. NICE done: \;\times\; spacing in the three split rows.
