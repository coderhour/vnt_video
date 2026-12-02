# Review: 2026-12-01-doubles-refuse-partner

Verdict: **FIXES 0 MUST + 4 NICE**

Checked:
- **Math.** Re-solved blind: 7·5·3·1 = 105 pairings in all. 5·3·1 = 15 have Ann+Bo. 105 − 15 = 90 (C). Second way: 6·15 = 90.
  Variant: 945 − 105 = 840 = 8·105. `verify.py` prints OK. Every trap story is true as spoken (A = the bad set, E = no rule,
  B = 105 − 2·15, D is not a multiple of 15).
- **Leaks.** The answer first appears at sol1-bad L6. The sol2 slot is empty through L4, and 840 first appears at
  variant-answer L4. The pre-pause scenes show no counts or method. The hook makes no size claim and names no method. There is
  no figure, so there is no off-scale risk.
- **Packaging.** The intro is 6.1 s. The question card and the A–E row are up by 8.2 s. The title is 54 chars, puts the hook
  first and ends "| AMC 8 Counting". The thumb "Not Partners!" shares no key word with the title, reads at phone size and
  shows no answer. The description has the "(Level 5 of 5)" line. The chapters match timeline.json and each is ≥ 10 s (the
  shortest, "Recap", is 18 s). `pinned_comment` is present. The duration is 5:04. The "Ann" overlap with fence-speed-swap
  comes from the bank prompt, so it stays.
- **Visual.** Captions are ≤ 2 lines. Nothing sits below y ≈ 860 and nothing is clipped.

## Fixes

1. **NICE.** traps L4 (B, 75): the voice says "seventy-five", but the row stays `105 − 30 =` until L5, so 75 is only in the
   "B: 75" chip. Add `75` to the row's last part, keyed to `s('seventy', 3)` (the same word as the chip), so the row reads
   `105 − 30 = 75` before L5 strikes it. This matches the brief.
2. **NICE.** sol1-warmup L2: the 3 dashed arrows draw, but no "3 choices" tag appears (the brief asks for one). The only "3"
   on screen is in the caption. Add a `Chip` "3 choices" at about (560, 214), right of the arrow tips, from `s('three', 1)`
   until the two leftover shapes drop.
3. **NICE.** sol1-total L2: at the end of the line, Bo (the next waiting player) is displaced down and left (about x 560,
   y 460) while the yellow ▽ marker and the 5 arrows still start from Bo's old slot in the row. This reads as if the arrows
   come from an empty spot. Either keep Bo in the row until its box drop at L3, or move the marker and the arrow origin with
   Bo.
4. **NICE.** KaTeX rows built with `EqSplit` (`7× 5× 3× 1 =105`, `5× 3× 1 =15`, `15 ×2 =30`, `15× 6 =90`) have uneven
   spacing: each `×` hugs the number before it, and the gap before the result differs. Pad each part, e.g. `T\`7 \\times\\ \``,
   or give the parts the same gap, so the rows look like the one-piece `6 \times 15 =` row in sol2.

## Fixed
1. done: traps L4 row `75` now keyed to 'seventy five' (same word as the chip).
2. skipped: the "3 choices" Chip already exists in Warmup (650,700, from 'three' in L1 until 'then'); nothing to add.
3. done: Total L1 arcs from Bo now end when Bo starts to move (no arrows from an empty slot).
4. done: EqSplit parts padded and gap 12 -> 22 so the x and = spacing is even.
