# Review: 2026-12-01-fence-speed-swap

Math: CORRECT. Re-solved blind: a + b = 1/12, 2a + b/2 = 1/8 → a = 1/18 (Ann 18, choice A), Bob 36. Hour trade
16A + 4B = 12A + 12B → 4A = 8B → 12B = 6A → 18A. Boards: 2/h, 3/h, 3a = 4, 24 ÷ 4/3 = 18. Variant: 18M + 3L = 12M + 12L
→ 6M = 9L → 12L = 8M → 20 (Lily 30; 2/20 + 1/90 = 1/9 ✓). Traps true as spoken (36 = Bob alone; equal speeds give 2.5 ≠ 3;
27/30 make Ann's 12-hour share < 1/2; true split 2/3 vs 1/3). verify.py passes.
No answer leak found: no 18 / ✓ before sol1-answer L4; no time bars or rulers before try1 (10-picket fence, equal-width plan
cards); 20 only on variant-answer L5. Question card + choices at 7.5 s; intro 7.5 s; total 5:12; chapters match timeline
(recap 13.5 s); title 58 chars, thumb "Double vs Half?" shares no word with title, no answer; description has
"(Level 5 of 5)"; pinned_comment present. Hook distinct from hooks.txt (nearest: faster-slower-trip "1 Hour Sooner" title,
different wording/situation; OK). Text sizes ≥ 48 px; nothing below y ≈ 860 besides the legend/captions.

## Fixes

1. **MUST — variant-answer L4 (kid test: unexplained jump).** "6 Milo hours = 9 Lily hours" → "12 Lily hours = 8 Milo hours"
   with only a down arrow and no spoken reason; the brief's 6→8 / 9→12 scaling is never explained. Also "12 + 8" appears but
   the "Milo's own twelve hours" is never said in this line.
   New L4 text: "Divide both by three: two of Milo's hours equal three of Lily's. Four times that: twelve of Lily's hours
   equal eight of Milo's."
   New L5 (insert before the reveal): "So the shed is twelve of Milo's own hours, plus eight more. Painting alone, Milo
   needs <short pause>"  (the "Twenty hours!" reveal stays the last line, chime at its end).
   Visual: between the two rows add a middle row `2 Milo hours = 3 Lily hours` (green/purple, same KaTeX size) with a "÷ 3"
   amber tag on the first arrow and "× 4" on the second; the 12 + 8 green block pile and row `12 + 8` appear on the new L5.
   Captions in digits ("Divide both by 3: 2 of Milo's hours equal 3 of Lily's. 4 times that: 12 of Lily's hours equal 8 of
   Milo's." / "So the shed is 12 of Milo's own hours, plus 8 more. Painting alone, Milo needs…"). Shift the 5-scene timings.

2. **MUST — sol2 L8: Solution 2 never lands its result.** Line ends "six times three hours." and the row shows `6 × 3` with
   no total, so the second method stops one step short (the brief's contract row is `6 × 3 = 18`).
   New L8 text: "So Ann paints four boards every three hours. Twenty-four boards is six groups of four: six times three is
   eighteen hours again." Caption: "… 24 boards is 6 groups of 4: 6 times 3 is 18 hours again." Complete the row to
   `6 × 3 = 18` (18 in success green) on "eighteen". (Answer already revealed in sol1, so no leak.)

3. **NICE — sol2 L8 bundle colours.** The six "4 boards" groups alternate green / purple, but purple is Bob's colour
   everywhere else; here every board is Ann's. Colour all six groups Ann green (alternate the tint, e.g. `#0cc281` and a
   lighter `#7fe0b8`) and keep the "4 boards" labels green.

4. **NICE — traps L7 bar label.** The bar is labelled "12 h" but its segments are shares of the fence. Change the label to
   "fence painted in 12 h" (48 px, muted) so the "< half / > half" split reads as fence, not time. Optionally add the reason
   to L7's visual: small tag "27, 30 > 2 × 12" next to the bar (both numbers already spoken on L6; 2 × 12 = 24 is not an
   answer pointer since 24 was ruled out on L3–L5).

5. **NICE — confetti over the reveal rows** (sol1-answer L4 `12 + 6 = 18`, variant-answer `12 + 8 = 20`): confetti dashes
   cross the equation glyphs. Move the confetti origin to the badge centre (y of the "18 hours"/"20 hours" pill) or start
   the burst below the row (y ≥ row bottom + 40).

## Fixed
1. done: variant-answer L4 split into "Divide both by three..." + new L5 "So the shed is twelve of Milo's own hours, plus eight more..."; middle row `2 Milo hours = 3 Lily hours` with "÷ 3" / "× 4" tags; 12 + 8 pile on new line.
2. done: sol2 L8 reworded to end "six times three is eighteen hours again"; row now `6 × 3 = 18` on "eighteen".
3. done: sol2 board groups all Ann green (#0cc281 / #7fe0b8), labels green.
4. done: traps L7/L8 bar label "fence painted in 12 h" (optional 27, 30 > 2 × 12 tag skipped).
5. done: confetti origin moved below the equation rows (sol1-answer y 900, variant y 990); variant badge moved to y 815.
