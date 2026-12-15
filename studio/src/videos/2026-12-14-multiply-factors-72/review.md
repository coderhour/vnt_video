# Review: 2026-12-14-multiply-factors-72 (Opus, independent)

Verdict: **FIXES 1 MUST + 4 NICE**. Math correct.

Math: re-solved blind. 72 = 2³·3², 12 factors, product 72⁶ = 2¹⁸·3¹², a + b = 30 (choice 4). Variant 48 = 2⁴·3, 10 factors,
48⁵ = 2²⁰·3⁵, 25. verify.py passes ("18 12 30 | variant: 20 5 25"). Column/row counts (0+1+2+3)×3 = 18, (0+1+2)×4 = 12 and
(0+…+4)×2 = 20 are right; every trap story (12 = count, 5 = 72 itself, 60 = 72¹², 15 = 72³) is worded "what you'd get if" and
its arithmetic is true. Recap rule "product = number to half the factor count" is exactly true (squares included).
Packaging: intro 7.4 s, card + chips up by ~7.5 s, no leak before the pause (no table, 12, 18, 30, 72⁶); title 57 chars,
hook first, ends "| AMC 8 Number Theory"; thumb "Only 2s and 3s?" shares no key word with the title, reads at phone size,
no answer; description chapters all ≥ 10 s (match timeline), "(Level 5 of 5)", pinned_comment present; 5:43.
Near-twins: no copied scenes. divisor-product-n6 pairs 12's divisors (arcs/list) and Pairing ex3 uses 144; this video's
table + in-cell partners is visually distinct. Shared recap idea ("number to half the count") is the bank's key_idea: fine.

## Fixes

1. **MUST, sol2 L1 (frames ≈ 5160–5215, ~1.8 s): the 180° ghost rotation animates through a jumble.**
   At 5160 the ghost copy sits offset over the table (every digit doubled: "1/1", "12/12"); from ~5175 to ~5208 twelve
   dashed ghost cells carrying the cell VALUES (72, 36, 24, …) slide across each other over the real cells: an
   overlapping mesh nobody can read (SKILL §5: never animate through invalid states). It also shows every partner value
   (×36, ×24, ×18, ×12, ×9 …) during L1, before L2/L3 say them.
   Fix in `Sol2` (Composition.tsx ~l.535): delete the rotating ghost (`theta`, the cos/sin x/y and `p` tween). Draw each
   cell's partner tag directly in its final place (the current `rev` state: centered on the cell, `y = cellCenter + 32`,
   `ww = g.cw - 14`, `hh = g.ch - 64`, solid border, text `×{partner}`), popping in per pair at `firstAt[k]` (both cells of
   pair k together; colour `PCOL[k]` from `glowAt[k]`, as now). On L1 show only the corner link: a thin curved arrow from
   cell 1 to cell 72 at `w(scene, 0, 'partners')` (no number other than 72). If the "rotate 180°" idea must stay, say it with a
   static small chip "opposite corners ↔" next to the table, not a tween.

2. **NICE, KaTeX rows built with `EqSplit` lose binary spacing**: "(0 +1 +2 +3) ×3", "(0 +1 +2) ×4", "18 +12", "20 +5",
   "10 ×2", "8× 9" read as unary signs (sol1-twos L3, sol1-threes L2–L3, variant-answer L3/L6, sol1-build L1). Each part is
   rendered alone, so a leading `+`/`\times` becomes unary. Fix: start each split part with `{}` (`T\`{}+1\``, `T\`{}\times 3\``)
   or end the previous part with `{}` so KaTeX keeps mbin spacing.

3. **NICE, variant-answer L5 caption** "…48⁵ = 2²⁰ × 3⁵": the "⁰" falls back to another font (taller, heavier than "²"),
   so it reads as "2²0". Fix: change the `captions` entry to "Check with pairs: 5 pairs make 48⁵, which is 2 to the 20th × 3⁵."
   (or render captions' superscripts with the KaTeX/`<sup>` path if the caption component has one).

4. **NICE, recap L2 mini table**: the teal arrow for "2s: column by column" points DOWN and the purple one for "3s: row by
   row" points ACROSS, the opposite of the sol1-build pills "2s go across →" / "3s go down ↓" still fresh from Solution 1.
   Fix: replace the two arrows with the Solution 1 scanner look: a teal outline around one column (label "2s: column by
   column") and a purple outline around one row (label "3s: row by row"), no arrows.

5. **NICE, intro**: the red zigzag "cracks" cross the display row "1 × 2 × 3 × 4 × 6 × … × 72" (over "2 × 3" and the
   ellipsis) and stay on the shrunk calculator through the question scene, so the product row stops being readable. Fix:
   put the cracks on the display frame's lower edge (below the KaTeX row, y ≥ row bottom + 10) or fade them out 10 frames after
   the tiles fall. Optional: the hook's "only twos and threes" is close to hooks.txt l.65 ("use only twos, threes and fives");
   distinct enough to keep.

## Fixed
1. MUST sol2 L1 ghost rotation: done (rotation deleted; partner tags pop in place per pair, L1 shows only a curved 1 to 72 link).
2. EqSplit binary spacing: done (EqSplit prefixes `{}` to parts starting with + / \times, suffixes after a trailing one).
3. variant-answer L5 caption: done ("which is 2 to the 20th × 3⁵"; timeline rebuilt via tts.py --check, all lines match).
4. recap L2 arrows: done (teal column outline and purple row outline, no arrows).
5. intro cracks: done (moved to the display frame's lower edge, below the product row).
