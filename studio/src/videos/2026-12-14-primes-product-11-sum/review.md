# Review: 2026-12-14-primes-product-11-sum (Opus, independent)

Verdict: FIXES 1 MUST + 2 NICE. Math correct.

## Checked, no issue
- Math: re-solved blind (11 must be a factor, so xy = x + y + 11, (x-1)(y-1) = 12, giving {2,13} and {3,7}, so 26 (C)). verify.py passes.
  Variant: (x-1)(y-1) = 24 gives {3,13} and {5,7} (25, 4, 9 not prime), so 39. Trap stories (A 3,7,11 / B 1+12+11 / D, E too big)
  are true as spoken and use "what you'd get if" wording.
- No leak: before try1 only 3, 21, 11 and the choices show (Delia's cards stay face-down). 13 first appears at sol1-list L2,
  26 at L9 with ✓ on C and the chime at line end. Variant/try2 show no 39, no pairs. Recap 21→26 comes after the reveal.
- Spoken vs shown: every equation part is word-synced (words.json). The 0.93 line-end stills sometimes show a row unfinished
  because the last word comes later. Frames 4762 (sol1-list end: `11 × 26 = 286` ✓) and 2040 confirm the rows complete.
- Layout: nothing below y ≈ 860 except captions. Captions ≤ 2 lines. Math ≥ 48 px (smallest label "3 and 7 again" is 48).
  Pause cards show the question/choices (try1) and the variant card (try2).
- Packaging: intro 6.3 s; card + choices at about 6.5 s; length 5:25. Chapters match the timeline (0:56, 2:39, 3:18, 3:55, 4:13, 5:06),
  and every chapter is ≥ 18 s. Title is 57 chars, hook first, ends "| AMC 8 Number Theory", no answer. Thumb "Don't Stop at 21!" shares
  no key word with the title and reads at phone size. It shows no 26. Description has "(Level 5 of 5)". pinned_comment is present, meta.json
  is valid. The hook and "Delia" are unique in hooks.txt.
- Near-twin 2026-11-19-digit-product-equals-sum: different visuals (prime cards / table, no digit tiles) and no copied wording.

## Fixes
1. **MUST** sol1-eleven L3 caption: "Call the other 2 x and y, …" reads as "2x and y" (caption_digits turned "two" into a digit
   next to a variable). Add a `captions` override in narration.json:
   `"Call the other two x and y, with x the smaller. Primes can't repeat, so neither is eleven.": "Call the other two x and y, with x the smaller. Primes can't repeat, so neither is 11."`
   Then re-run the caption/timeline step. Audio is unchanged.
2. **NICE** sol1-eleven L2 (frames ≈ 2030–2050): the magnifier ring sits over card 1 as it flips to **11**, so the rim cuts
   through the number. Once the flip starts, fade the magnifier: multiply `mo` by `1 - ease(f, flip1 + 6, 8)`. You could also slide it
   right, to `mx = rx + 260`, so it stops beside the card.
3. **NICE** Thumb: the tail `= 11 × ( + + )` with empty brackets reads as broken at feed size. Use `= 11 × (\text{sum})`, the same tail
   the video uses, at the same size.

## Fixed
1. MUST caption "other two x and y": done (captions override, "neither is 11"; voice check all match, audio unchanged).
2. NICE magnifier: done (fades out before the card flips, `mo` ends at flip1+6).
3. NICE Thumb tail: done (`= 11 × (sum)`, viewed OK).
