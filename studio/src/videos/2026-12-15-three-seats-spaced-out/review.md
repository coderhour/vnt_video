# Review: 2026-12-15-three-seats-spaced-out

Verdict: FIXES 3 MUST + 4 NICE. Math is correct. I re-solved it blind (squeeze to 1..24, 3·C(8,3) + 8³ = 680). verify.py passes,
the variant (gaps ≥ 7) gives 276, and all four trap stories reproduce their choices. There is no answer leak: the A ✓ and the "= 680"
appear only at sol1-count L4, and 276 only at variant-answer L5. The question card and all choices are up at 6.7 s. Title (55 chars),
thumb hook, chapters (all ≥ 10 s), "(Level 5 of 5)", pinned_comment and duration 5:24 are all OK. The hook name "Ramona" is unique in
hooks.txt. Near-twin 2026-11-30-subset-sums-by-three: both use "piles by remainder", but this problem and its wording are different.
Nothing is copied.

1. **MUST: Thumb (`Thumb`, Composition.tsx ~l.739-750).** The unpicked seat numbers are 28 px and the picked ones are 38 px. At phone
   size (320 px wide) the row is a grey smear. Fix: drop the digits from the unpicked tiles (plain grey seats). Use picks **1, 5, 9**
   (single digits, gaps exactly 4) on `n = 10` tiles with `PIt = 66`, `TWt = 60`, picked tiles 100 px tall with `fontSize: 56`
   (10 × 66 = 660 px, fits the 680 px box). Move the brackets to `[[1, 5], [5, 9]]`. Keep "≥ 4" at 52 px and the "÷ 3 ?" pill.
   Nothing on it hints at the answer.
2. **MUST: sol1-squeeze L6 (Composition.tsx l.442-444).** The "9 = 3 × 3" row and the green "multiple of 3" chip pop at the
   very end of the line (scene frames 1171 and 1179). Both are removed at L7 (frame 1206), so they stay on screen about 1 s, and the
   chip is still shrunk mid-pop in the line-end still. Fix: on both `EqSplit`s and the `Chip` at y = 735, change `end={L7}` to
   `end={wf(scene, 6, 'thirty nine', 0, -24)}`. The L7 rows land at 'thirty nine' − 16, so the two sets of rows hand over without
   overlapping, and the L6 result stays up about 3.7 s.
3. **MUST: sol1-piles L3 (Composition.tsx l.499-500).** The "3" in "0 + 1 + 2 = 3" lands at frame 636. The row and the
   one-of-each ✓ chip end at L4 (frame 658), so the spoken result is on screen about 0.7 s, and the line-end still shows
   "0 + 1 + 2 =" with no 3. Fix: remove `end={L4}` from the `MixChip` at y = 620 and from the `EqSplit` at y = 715. They don't
   collide with the six ✗ chips, which fill x 1290-1890 and y 300-~590. Keep `end={L4}` on the three ✓ chips at y 300/400/500 and on
   "mixes that work".
4. **NICE: traps L2 (where does 120 come from?).** "Three times one hundred twenty, plus one thousand" never says that 120 = 10 choose 3
   or 1000 = 10³. The "= 1360" part (l.592) also appears at 'thousand', the line's last word, so it shows for under 1 s. Fix: reword
   L2 to "From one to thirty, ten per pile: three times ten choose three, plus ten cubed." On screen, add the row
   `10 \text{ choose } 3 = 120` above `3 \times 120 + 1000` (both ≥ 56 px, in the empty card between y 440 and 580). Hold the card
   until L3 as it is now.
5. **NICE: traps L1 (l.589-590).** Striking through "skip the gap rule" reads as "don't skip it". The card should show the rule
   being ignored. Fix: change the label text to "gap rule ≥ 4" and keep the red Strike over it (x 760, w 420).
6. **NICE: variant-answer L1-L2 (kid jump).** It never says why the slides are 6 and 12. Sol1 did say "each gap shrinks by three".
   Fix: reword L2 to "Each gap shrinks by six, to one or more. Now z is at most eighteen, six per pile." (under 100 chars, so 2 caption
   lines). On screen, add the "≥ 1" brackets on the squeezed tokens (2, 3, 4) in the first Win. Keep `30 − 12 = 18` out of it unless
   it is spoken.
7. **NICE: traps L3 (981).** The card shows "row ends at 27" and "9 per pile" but no sum, so the kid can't see how 981 comes out.
   Fix (only together with a re-voice, so what's shown matches what's said): end L3 with "Two hundred fifty-two plus seven hundred
   twenty-nine." If that makes the caption 3 lines, split it into its own line. Then show `252 + 729 = 981` at y ≈ 720 (72 px, red
   total).

## Fixed
1. Thumb: done (picks 1, 5, 9 on 10 plain tiles, 56 px digits only on picked, brackets [[1,5],[5,9]]).
2. sol1-squeeze L6: done (rows and chip end at 'thirty nine' - 24).
3. sol1-piles L3: done (end={L4} removed from the MixChip and EqSplit).
4. traps L2: done (reworded to "ten choose three ... ten cubed", 10 choose 3 = 120 row, 3 x 120 + 10^3 = 1360).
5. traps L1: done (label "gap rule ≥ 4" under the strike).
6. variant-answer L2: done (reworded; squeezed tokens 2, 3, 4 with "both gaps ≥ 1").
7. traps L3 (981): done (new line "That is two hundred fifty-two plus seven hundred twenty-nine." + 252 + 729 = 981 row; traps now 6 lines).
Duration 5:32. meta.json chapters re-copied.
