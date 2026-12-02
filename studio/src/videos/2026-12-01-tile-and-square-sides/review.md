# Review: 2026-12-01-tile-and-square-sides

Verdict: **FIXES 3 MUST + 5 NICE**. The math is correct. I solved it blind: sides 6a, 6b with gcd(a, b) = 1 and 6ab = 90, so ab = 15,
which gives (1, 15) → 6 × 90 (not allowed) or (3, 5) → 18 × 30, perimeter **96 (B)**. Variant: 4ab = 84, ab = 21, (3, 7) → 12 × 28,
perimeter **80**. `verify.py` passes. Every trap is true as spoken (C "doubling a second time" comes from the bank's choice_notes; D is worded "what you'd get if").
No answer leaks: the pre-pause figure is off-scale (nearest 192). 96 and the ✓ appear only on sol1-answer L2, and 80 only on variant-answer L5.
Intro 7.6 s, card + choices on screen at 7.6 s, length 5:33. Chapters are all ≥ 10 s and match the description, title is 55 chars, pinned_comment is present.
I checked the sol1-pairs "OUT!" chips at frames 3782 (18 by 90) and 4222 (30 by 30). Both pop on "out" at (760, 640), inside the card with no overlap, and
stay on for about 1 s and 2.2 s. The 30 by 90 chip is also fine. In sol2 L7, "30" in the green card lands on "thirty" (frame 6035).

## Fixes

1. **MUST — sol2 L6, where does 36 come from?** The voice jumps from "each side is six times a number" to "thirty-six times their product".
   The `(6 × ☐) × (6 × △)` step is never shown, but the variant does show it (`(4×☐)×(4×△) = 336`). Fix (visual only, no re-voice): at
   `at(sol2, 5)` show a new row `(6 \times ☐) \times (6 \times △) = 540` at x=100, y≈438 (the slot the 36 row uses now). Move the
   existing `36 \times (☐ \times △) = 540` row to the right of it in the same row (x≈1000, check that it ends before x 1880), with a small "→"
   between them, still timed on "thirty-six". Leave the `☐ × △ = 15` row and the pair cards where they are.
2. **MUST — recap L3 sign-off clashes with sibling videos.** "Happy tiling!" is also the sign-off of `biggest-tile-four` (a sibling tile video
   in this batch), `edge-tiles-tie` (this batch) and `zoe-red-blue-tiles`, and "Next time you see floor tiles…" mirrors edge-tiles-tie.
   New line: "Next time you stack boxes or blocks, look for the first square they make. Keep building!"
   Then `SignOff text="Keep building!"`, and update the hooks.txt row. Re-voice this one line.
3. **MUST — thumb hook clashes with a sibling.** "Which Rectangle?" is almost the same as biggest-tile-four's thumb "Which Rectangles
   Count?". Change the Thumb hook to **"Find Both Sides!"**. It shares no word with the title, and the hooks.txt row needs the same change.
4. **NICE — traps L3 (C card): the "6 by 90" chip is crammed.** The chip at (1030, 372), size 52, is about 90 px tall and sits between the
   `2×96=192` row (y 300) and the `2×(6+90)` row (y 462). It touches both, and the Strike (x 1020, w 310) runs past the pill. Fix: drop the chip
   and draw what the brief planned instead: a mini 6-by-90 rectangle (e.g. 30 × 150 px outline at x 1700, y 300) with its "6" side in red and
   struck on "no side". Or keep the chip but move it right of the 192 row (x≈1500, y 300) so the left column only holds the two equation rows.
5. **NICE — sol2 L5 rule isn't exactly true.** "share no factor" (on screen and spoken): every pair shares 1. On screen, change it to
   "☐ and △ share no factor except 1" (sixty-wide-tiles words it like this). If L5 is re-voiced anyway: "Those two numbers share no factor
   bigger than one, or the tile could grow."
6. **NICE — traps L1 (A card) mini rectangle is landscape (200 × 110 at x 700, y 195).** Everywhere else the 18 × 30 rectangle is upright
   (18 across, 30 down). Make it 110 wide × 180 tall (x 780, y 185 → bottom 365, clear of the 18+30 row, which ends near x 560). Keep the
   top edge orange on "eighteen" and the right edge on "thirty".
7. **NICE — thumbnail figure reads small at phone size.** At 0.25 scale the 6-tile is a dot and both panels are pale. Scale the two-panel
   figure about 1.3× (it can grow down to y≈600 and left toward x≈600), and make the tile and its "6" bigger (tile ≥ 40 px on the 1280 frame).
   Keep it off-scale, with no answer.
8. **NICE — variant L1 / try1 / try2 figure labels.** On variant L1 the pulsing "4" tile glow covers its own "4" label. In the pause cards
   (try1, try2) the shrunken figure's tile label sits on the rectangle's left edge, squeezed between the card and the countdown ring. Move
   the tile label outside the rectangle (to the left of the tile, or above it), at ≥ 48 px.

Not issues: every caption is ≤ 2 lines, nothing sits below y 860 except the captions, and no text is under 48 px apart from decoration.
narration.json's `title` ("…AMC 8-Style Level 5") is stale but unused (export and publishing read meta.json). Optional: sync it to the meta title.
The sibling check (biggest-tile-four, sixty-wide-tiles, twelve-wide-squares) found no copied scenes. Siblings use x/y letters where this video
uses ☐/△. Its two-panel tile/square figure, tile-grid mini cards and OUT! chips appear in none of them. The only shared items are those in items 2 and 3.

## Fixed
1. done: sol2 L5 shows `(6×☐)×(6×△)` row, then → and the 36 row on the right (timed on "thirty-six").
2. done: recap L3 re-voiced ("Next time you stack boxes or blocks... Keep building!"), SignOff text and hooks.txt row updated.
3. done: Thumb hook "Find Both Sides!" (hooks.txt row updated).
4. done: traps C chip replaced by a mini 6-by-90 rectangle with red 6 side, struck on "no side".
5. done: sol2 L5 re-voiced "Those two share no factor over one, or the tile grows."; screen says "share no factor over 1".
6. done: traps A mini rectangle upright 110x180.
7. done: thumbnail figure larger (k 0.78 in the 1280 frame, tile 48 px), off-scale, no answer.
8. done: tile glow reduced (no longer covers the "4"); pause-card tile label moved above the rectangle.
