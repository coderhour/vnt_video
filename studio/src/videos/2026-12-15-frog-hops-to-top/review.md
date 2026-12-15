# Review: 2026-12-15-frog-hops-to-top (Opus, independent)

Verdict: FIXES 1 MUST + 5 NICE. Math is correct.

Math: solved it blind and got x = 2/15 (y = 1/5, z = 7/15). The geometric series 2/27 / (5/9) = 2/15 checks out. Top-corner split E 7/15,
F = H = 1/5, G 2/15 adds to 1. Variant: y = 2x, y = 1/3 + y/3, so y = 1/2 and x = 1/4. verify.py: ALL CHECKS PASS (Monte Carlo 0.1334).
Each trap story is true as spoken. 1/5 = chance from B to G = chance from A to H = chance to F, by symmetry. 7/15 = z = chance to E.
Packaging: question card + faded choices at 6.6 s; intro 6.6 s; the hook leaks nothing. Hook, name (Ingrid) and thumb ("Hop, Hop, Up?") are
distinct in hooks.txt. Title is 56 chars, ends "| AMC 10 Probability" and shares no word with the thumb. Chapters match timeline.json
(1:07 / 2:27 / 3:34 / 4:20 / 4:50 / 5:37, each ≥ 10 s). Description has "(Level 5 of 5)"; pinned_comment is present; duration 5:56.
Thumb reads at phone size with no answer. Nothing leaks before the pauses. No figure lengths. Neither random-bug-far-corner nor
tesseract-bug-chase is copied: they use distance layers and expected time. This video uses a mirror plane and a stop-probability
split, and its wording differs.

## Fixes

1. **MUST**: variant-answer L6 (Composition.tsx l. 772–773). The green `x = 1/4` Badge (RX+700, y 740) lands on top of the
   "x = half of y" chip (RX+520, y 600), so the chip shows only as a clipped "x = half of y" strip above the badge. Fix: give
   the chip `end={fin}` so the badge replaces it on the reveal. Or move the Badge to `x={RX + 760} y={800}`, keeping its bottom
   edge above y ≈ 860 (measure it). Do not shrink the badge Tex below 64.
2. **NICE**: variant-answer L4. The green "wins" chip sits on top of the E label (E is hidden at the end of the line). Move the
   chip right/up to clear the E circle, e.g. P('E') + (110, −70).
3. **NICE**: sol1-eqs L1–L5 / sol1-setup L3. D's `y` / `1/5` tag (off [-116, -30]) sits right on edge AE, halfway between A
   and E, so it reads as a tag for the edge or for E. Move it to the inside back of D (e.g. off [60, -60], under H, clear of
   the dashed edges) or above-left of D but off the AE line.
4. **NICE**: sol1-eqs L6→L7. The choice row jumps from the right panel (y ≈ 345–420, under the x-row) to the bottom strip
   (x 450–830, y ≈ 900) at the reveal. Keep it in one place (the bottom strip from L6), so only the 2/15 chip changes.
5. **NICE**: sol2 L9. The `= 2/15` sits ~120 px to the right of `2/27 × 9/5`, and the confetti/"same answer" badge cover the
   `sum = …` row above. Close the gap so `= 2/15` follows the product directly. Move the Badge + Confetti to the right of
   the result on the same row (x ≈ 1700, y ≈ 790; keep the bottom above 860).
6. **NICE**: try1. The pause-card cube is tiny (~110 px wide) and its labels crowd each other (D on edge, A/B touching). Scale
   the cube to ≈ 0.5 and park it under the choice row on the left (e.g. A ≈ (120, 840)), or drop it and keep the card +
   choices only. The question does have a figure, so a bigger cube is preferred.

Checked and fine: variant L1 D/E/F labels pop exactly on "D E F" (frame 8060 = the word). "ends it" chip is 48 px. The
"When to use it" box is 48/50 px. The 1/4 trap strike + "not equally likely" come on "aren't". The traps L6 "= 1" appears.
The 2/15 chip turns green ✓ after the chime.

## Fixed
1. MUST variant-answer L6: done (x-half chip ends at the reveal, badge replaces it).
2. NICE variant-answer L4 "wins" chip: done (moved to E + (110, -72)).
3. NICE D tag: done (inside the cube, off [60, -62], in sol1-setup and sol1-eqs).
4. NICE choice row jump: skipped (already one ChoiceRow at a fixed place from L6, only the 2/15 chip changes).
5. NICE sol2 L9: done (= 2/15 follows the product, badge + confetti at x 1620, y 790, hidden when the "When to use it" card comes).
6. NICE try1 cube: done (scale 0.45, right of the card, countdown moved up).
