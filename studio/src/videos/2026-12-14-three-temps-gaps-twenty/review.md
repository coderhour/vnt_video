# Review: 2026-12-14-three-temps-gaps-twenty (Opus, independent)

Verdict: **FIXES 2 MUST + 4 NICE**. Math is correct.

## Checked and clean
- **Math**: re-solved blind. End pairs exactly 10 apart are only (−6, 4) and (−4, 6). Each has 4 numbers between them, so 4 + 4 = 8 (D).
  By middle: −4 → 1, −1/0/3 → 2 each, 4 → 1, which also gives 8. Variant (−5, −2, −1, 1, 4, 5, 7, total 18): the pairs 9 apart are (−5, 4) with 3 between
  and (−2, 7) with 4 between, so 7. `verify.py`: "all checks pass: answer 8 (choice D), variant 7".
  Trap stories, checked as spoken: 2 = the end pairs alone. 4 = one pair. 6 = dropping −4 and 4 as middles gives 3 + 3.
  12 = repeats allowed adds {−6,−6,4}, {−6,4,4}, {−4,−4,6}, {−4,6,6}, so 8 + 4. All four are true.
- **Leaks**: there is no 8, ✓, "two pairs" or number line before the pause. The caption "The number of ways is" doesn't show 8, and 8 first appears on
  "Eight!". The variant/try2 cards show only the list and "gaps add to 18 · how many ways?". 7 first appears on "Seven ways!".
  The answer is a count, so the figures can't give it away by scale.
- **Sync**: I rendered the exact last frame of sol1-walk L2/L3, sol1-ends L2, sol1-middle L1, traps L3 and variant L1.
  Every number that is said is on screen by the end of its line ("gap 3", "✓ works", the amber "10", the dot at 3, the 4 chip, the 7 chip).
  The contact sheet stills land a few frames before each line ends, which makes them look late, but they aren't.
- **Packaging**: intro 7.1 s (214 f). The prompt and the dimmed choice row are up at 7.1 s. Title is 60 chars, hook first, ends "| AMC 8
  Absolute Value", no answer. The thumb hook "Spot the Trios" shares no word with the title. The thumb circles −1, 0, 3, which is not an answer triple.
  Chapters in the description match timeline.json (1:05, 2:28, 3:19, 4:08, 4:34, 5:01) and all are ≥ 10 s. The description has "(Level 5 of 5)".
  The pinned_comment is present and meta.json is valid. Duration is 5:21. The hook and the name "Caspian" are not used by any other video in hooks.txt.
- **Near-twins**: absolute-value-sum (minimizing a sum, "walk" by stepping x) and triples-sum-0-abs-10 (teams/hexagon). The method, scenes
  and wording are all different, and nothing is copied. The "walk out and back" visual is new.

## Fixes
1. **MUST · Thumb (`Thumb`, Composition.tsx ~L818–826): text under 48 px.** The "?" badges use `fontSize: 38` (50 px circle) and the
   formula Tex uses `size={44}`.
   Fix: make each badge `width: 66, height: 66, right: -18, top: -30, fontSize: 52`. Split the formula into two rows at `size={56}`:
   row 1 `|a−b|+|b−c|`, row 2 `+|c−a|=20` (drop the separate `=20` row). That fits inside the 660 px column with `gap: 18`.
   Then check it at scale 0.25.
2. **MUST · traps L5–L6, card "6": the second "used?" label (`Label x={300} y={345}`) sits on top of the bottom of the amber chip row
   (y = 285, chips about 70 px tall), over the "3" and "4" chips.** The first "used?" (y = 200) also touches row 1.
   Fix: row 1 `y={120}`, first `used?` `y={205}`. Row 2 `y={265}`, second `used?` `x={290} y={350}`. Move `EqSplit` `3+3=6` to
   `y={430}`, `Strike` to `y={465}` and "separate picks: allowed" to `y={540}`. Keep all sizes at 48. Also give both of this card's
   `ChipRow`s `gap={14}`, because the −4/−1 and −1/0 chips touch.
3. **NICE · traps L8, card "12"**: the KaTeX is broken across lines, so "= 0" and "= 20" sit alone under their expressions and the card looks cramped.
   Fix: two rows, `|−6−(−6)|=0` at `y={195}` and `0+10+10=20` at `y={275}`, both at `size={52}`. The card is about 440 px wide, and
   `|−6−(−6)|=0` at 52 px is about 300 px, so it fits. Move the stamp down to about `y={360}`.
4. **NICE · sol1-walk L4 ("covered twice")**: the dashed orange box's left and right edges run through the "−6" and "4" tick labels.
   Fix: widen the box by 30 px on each side (x1 − 30, x2 + 30) so the edges sit clear of the labels.
5. **NICE · variant-answer L3**: the middle 5 is drawn as a solid amber dot, the same as the end 7. The other middles (−1, 1, 4) get the
   amber ring, so 5 looks like an end. Fix: give 5 the same ring style as −1, 1 and 4, and keep only −2 and 7 as amber ends.
6. **NICE · variant-answer L2–L5**: the "3 picks" and "4 picks" badges (top ≈ 310) sit on the ends of the amber bracket (y ≈ 400) and
   its "9" label, so they read as part of the bracket. Fix: move both badges below the tick labels, to top `y ≈ 680` (number line at
   560, labels end at about 650). Center "3 picks" under the teal span (x ≈ 740) and "4 picks" under the amber span (x ≈ 1400).
   That still ends above y = 860 and keeps clear of the `3+4=7` row at the top.

## Fixed
1. Thumb badges 66px/fontSize 52, formula split in two rows at size 56: done (checked on still).
2. Traps card 6 layout moved per list, chip gap 14: done; also shortened "separate picks: allowed" to "separate picks ✓" (it wrapped out of the card).
3. Card 12 two rows at size 48 (52 overflowed the card), stamp moved to top 360 (Stamp got a `top` prop): done.
4. Covered-twice box widened 30 px per side: done.
5. Variant-answer middle 5 now teal with amber ring: done.
6. Picks badges moved to y 680 under the tick labels: done; "7 ways" chip + confetti moved to x 1060 to clear them.
No narration changes, so no tts/words rerun. No text under 48 px found by grep.
