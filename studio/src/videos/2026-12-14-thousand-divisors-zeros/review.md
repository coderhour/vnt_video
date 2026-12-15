# Review: 2026-12-14-thousand-divisors-zeros (Opus, independent)

Verdict: **FIXES 1 MUST + 5 NICE**. Math is correct (re-solved blind: 16 divisors, 8 pairs of 1000, 1000^8 = 10^24, 24 zeros = D;
variant 100: 4 pairs + middle 10, 100^4 × 10 = 10^9, 9 zeros). verify.py passes. Every trap story is true as spoken.
No answer leak: 24 / D ✓ first at sol1-zeros L4, 9 first at variant-answer L5; the pre-pause scenes show no list, count, pairing or grid.
Packaging passes: question card + choices on screen at 8.0 s (frame 240), intro 6.1 s, title 59 chars, thumb "One Giant Product"
shares no key word with the title and shows no answer, chapters match timeline.json (shortest 17 s), "(Level 5 of 5)",
pinned_comment present, duration 5:28. Text sizes ≥ 48 px, nothing past y ≈ 860, captions ≤ 2 lines.
(The line-end stills at 0.93 miss the last spoken cell, e.g. "25" in sol1-list L2: that word starts at frame 289 of 297, so it is not a sync bug.)

1. **MUST** sol2-grid L6 ("The rows work the same way…"): column 2⁰ (1, 5, 25, 125) stays dimmed to 0.35 from L3 ("none"),
   but in L6 its cells get the fives badges 5 / 55 / 555, drawn faded. Faded badges read as "not counted", which suggests
   18 fives. The cells with no fives are row 5⁰ (1, 2, 4, 8). Fix in `Grid`:
   `const dim = (a === 0 && f >= noneAt && f < twosOff) || (b === 0 && f >= twosOff && f < at(scene, 7)) ? 0.35 : 1;`
   so the twos phase dims column 2⁰ and the fives phase dims row 5⁰.
2. **NICE** sol1-fold L5 and recap L1 repeat the near-twins' wording ("That's no accident… partner is … divided by it",
   n6 / divisor-product-fourth; "The big idea: divisors pair up…", divisor-product-fourth). Re-voice:
   sol1-fold L5 → "It always works: eight goes into one thousand one hundred twenty-five times, so eight and one hundred twenty-five are partners."
   (matches the existing 8 ↔ 125 highlight; keep the `partner = 1000 ÷ divisor` row).
   recap L1 → "Remember the fold: the two ends of the divisor list always multiply back to the number."
3. **NICE** intro hook: "dares" is also in two hooks from this batch (ones-twos-by-twelve "Yusuf dares you", triangle-grid-dots
   "Dmitri dares you"), and "multiply them all" echoes eighteen-brackets-product's thumb "Multiply Them All?". New hook (no size
   claim, no method): "Marisol writes every divisor of one thousand on a paper strip, then multiplies the whole strip."
   Update hooks.txt line 191 to match.
4. **NICE** sol1-fold L1 caption reads "so the 2 ends meet" (caption_digits). Reword the line to "Now fold the list in half, so both ends meet."
5. **NICE** sol2-tens L3: the three `2 × 5 = 10` groups start on "twos" (frame 169 of 192) and the brackets fade in during the
   0.5 s hold, so they are on screen for only about 1 s. Nothing ties them to 8 and 125 either. Start the green 2s at `hide`, the ×5s at
   `twos`, and the brackets at `fives`. Put `2·2·2` (green, 56 px) under the 8 and `5·5·5` (violet) under the 125 of the
   `8 × 125 = 1000` row at y ≈ 420, before the groups. Raise the scene `hold` to 1.0.
6. **NICE** asked L2: the faint `\text{product} = ?\ldots 000` renders as "product =?…000". Use
   `\text{product} = \;?\,\ldots\,000` so the "?" sits apart from "=".

## Fixed
1. MUST sol2-grid dim: done (column 2^0 dims in the twos phase, row 5^0 in the fives phase; checked on stills).
2. NICE sol1-fold L5 + recap L1 re-voiced: done (recap says "both ends" so the caption keeps no digit; cues moved to 'so' / 'eight' / 'ends').
3. NICE hook: done (hooks.txt row updated; intro cue 'all' -> 'multiplies').
4. NICE sol1-fold L1 "both ends meet": done.
5. NICE sol2-tens: done (2s at hide, x5 at twos, brackets at fives; 2·2·2 / 5·5·5 under 8 / 125; groups moved down 40 px; hold 1.0).
6. NICE asked L2 product spacing: done (TeX spacing in the intro-side "product = ?...000" at line 295).
Duration ~5:29 (chapters in meta.json updated), voice check + name_check pass, words.json rebuilt, all sheets re-read.
