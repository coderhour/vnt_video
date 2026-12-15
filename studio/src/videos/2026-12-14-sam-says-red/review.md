# Review: 2026-12-14-sam-says-red

Verdict: FIXES 1 MUST + 5 NICE. Math is correct.

Math check: re-solved blind. C(10,3) = 120; 0 red C(6,3) = 20, 1 red 4·15 = 60, 2 red 6·6 = 36, 3 red 4 (sum 120).
Given at least one red: 60/100 = 3/5 (C). Sol2: 6/10·5/9·4/8 = 1/6, 4/10·6/9·5/8 = 1/6, 3·1/6 = 1/2, (1/2)/(5/6) = 3/5.
Variant (2R + 4B, draw 3): 20 total, 0 red 4, 1 red 2·6 = 12, 2 red 4; 12/16 = 3/4. Traps: B 60/120, E 100/120,
A "equally likely" what-if, D (20+60)/120 = 2/3: all true as spoken. `verify.py`: all checks pass.
No leak before the pause (no counts, piles, ✓ or green before sol1-cross L3; sol2 lights no chip; variant answer only at
variant-answer L5). Question card + A–E chips up at 6.3 s (intro 6.3 s). Captions ≤ 2 lines everywhere, stage above y ≈ 860.
Duration 5:18; title 53 chars, hook first, ends "| AMC 8 Probability"; chapters all ≥ 15 s and match timeline;
"(Level 5 of 5)", skill-check line and pinned_comment present; meta.json valid.

1. **MUST** sol1-piles L5 (Composition.tsx line 414): the row reads `6 × 6 = 36 blues`. False: there are 6 blues;
   36 is the number of GROUPS. Change the suffix span from "blues" to "groups" (key `wf(scene, 4, "thirty-six")`, so it
   lands with the 36), i.e. on screen `6 × 6 = 36 groups`. Optionally put a small grey "6 blues" tag under the second 6
   (keyed to "six blues"). Keep the caption override as is ("6 × 6 blues = 36." is fine as speech).
2. NICE traps L3 (Choice E card): the 1/2/3-red bars are outlined in green, the "correct" colour, inside a trap card.
   Outline them in the trap red `#ef4343` (or the orange used for Choice D) instead.
3. NICE sol2 L5: the three small strips are each tagged 1/6 with no reason shown. Under each strip put its factors in
   the new order (`\dfrac{6}{10}·\dfrac{4}{9}·\dfrac{5}{8}`, `\dfrac{6}{10}·\dfrac{5}{9}·\dfrac{4}{8}`… as in the brief:
   "the factors in a new order, same product"), ≥ 48 px, or a grey note "same numbers, new order" under the strips.
4. NICE variant-answer L4: 16 = 12 + 4, but the silent "2 red" bar (4) is never labelled, so a kid can't see where the
   other 4 of the 16 are. Show its count label "4" above the 2-red bar when it fills (no new speech needed; it is
   the same 4 the kid just met in L2's "four groups"; or add "and four with two reds" only if the caption stays ≤ 2 lines).
5. NICE packaging / names: "Sam" is also the character in `2026-11-29-skipped-zero-counts`'s hook, and this batch's
   `2026-12-14-pairs-product-six` uses "Sami" with thumb "Sami Says 1/5?", close to this thumb "Trust Sam's Hint?".
   The name is in the bank prompt, so keep the card; if the user wants distinct hooks, the hook can drop the name:
   "One true sentence about three marbles, and the odds change." (re-voice intro only).
6. NICE thumb: "Trust Sam's Hint?" frames the sentence as maybe-false, but the problem (and the asked scene) says it is
   true; and the bubble "At least 1 red!" repeats the title's "At Least … Red". Consider hook "Does His Clue Help?" or
   "Clue Changes It?" (no title word) and keep the bubble (it is the figure).

## Fixed
1. done: sol1-piles L5 suffix now "groups" (keyed to "thirty-six"): `6 × 6 = 36 groups`.
2. done: Choice E bars outlined in trap red.
3. done: grey note "same numbers, new order" above the three strips (sol2 L5).
4. done: "4" label on the variant's 2-red bar.
5. skipped: name kept (in the bank prompt); no re-voice.
6. done: thumb hook "Clue Changes It?" (hooks.txt row appended; meta title unchanged).
