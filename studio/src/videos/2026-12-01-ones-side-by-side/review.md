# Review: 2026-12-01-ones-side-by-side

Math re-solved blind: 2^7 = 128 strings; safe (no "11") counts 2, 3, 5, 8, 13, 21, 34; 128 − 34 = 94 (C). Bricks:
1 + 7 + 15 + 10 + 1 = 34. Variant: 256 − 55 = 201. `verify.py` passes. All trap stories are true as spoken
("what you'd get if…" wording for 107 / 120 / 64). No answer leak: 94 and the ✓ first appear on sol1-reveal L2, 201 on
variant-answer L4, chimes at line end. Intro 7.9 s, question card + choices at 7.9 s, chapters all ≥ 10 s, total 5:32.
Title 55 chars, ends "| AMC 8 Counting", no answer; description has "(Level 5 of 5)" and matching chapters; pinned_comment present.
Captions all ≤ 2 lines; stage stays above y ≈ 860; digits ≥ 48 px.

## Fixes

1. **MUST — traps L7 (64 card), Composition.tsx line 666.** The row reads "half of 128 ÷ 2 = 64", i.e. half of 64 = 64:
   a false statement on screen. Fix: change `W('half of')` to `W('half:')` so the row reads "half: 128 ÷ 2 = 64"
   (keep its start at `wd(scene, 6, 'half')`). No narration change.

2. **MUST — sol1-grow L6, kid jump.** "New one endings equal the total from two lengths back" skips its reason. The rule
   shown on L2 is "+1 only after a 0", so new one endings = last row's zero endings; that those equal the total two rows
   back is a second step the kid isn't given (and on screen both candidate sources are "2", so the arrow can't show which).
   Split L6 into two lines (re-voice only these):
   - L6a: "New zero endings equal the last total. New one endings equal the last zero endings."
   - L6b: "And those zero endings were the total one more row back. So it's two lengths back."
   Screen: on L6a keep the green arrow (row-2 total 3 → row-3 "ends in 0" 3) and draw the purple arrow from row-2
   "ends in 0" (2) → row-3 "ends in 1" (2); purple box text "new 1 endings = last 0 endings". On L6b add a dashed purple
   arrow row-1 total (2) → row-2 "ends in 0" (2) and a second line in the purple box "= total 2 lengths back"
   (the existing "2 lengths back" text, 48 px+). No new numbers.

3. **MUST — thumb hook clash.** "Side by Side?" nearly repeats two sibling counting thumbs in hooks.txt:
   `2026-11-29-lea-shelf-books` "Never Side by Side?" (a named near-twin) and `2026-12-01-round-table-committee`
   "Nobody Side by Side!". Change the Thumb (Composition.tsx line ~766) to `lines={['Ones', <span key="u" style={{ color: RED }}>Collide?</span>]}`
   ("Ones Collide?"; shares no word with the title) and update the hooks.txt row 119 thumb field to match.

4. **NICE — sol2-count L2/L3, "over two" has no reason.** An AMC 8 kid may not know why 6 × 5 is halved. Add a small
   violet tag under the "pick 2 for bricks" text on L2: "÷2: same pair either order" (48 px), and say it: change L2 to
   "Two bricks and four zeros: six pieces. Pick two for bricks: six times five, over two for order. Fifteen."
   (If re-voicing is unwanted, skip; the math is right.)

5. **NICE — thumb figure is small.** The 7-tile strip fills only ~45 % of the right half at 1280×720. Scale tiles ~1.3×
   (keep the green 1-1 outline) so the pair reads at phone size (scale 0.25).

6. **NICE — sol2-count row "1 brick + 6 zeros".** The 35 %-opacity dashed ghost outlines sit exactly on top of the zero
   tiles, so the finished row reads as a dashed mesh over every zero. Draw the ghosts 12 px below the row (top +
   TS2 + 6, height 8: a dashed "visited" tick under each place) or drop ghost opacity to 0.18.

## Fixed

1. done: traps 64 row now reads "half: 128 ÷ 2 = 64".
2. done: sol1-grow L6 split into two re-voiced lines (zero endings = last total; one endings = last zero endings / those were the total one row earlier, so two lengths back); purple row2-zero -> row3-one arrow, dashed purple row1-total -> row2-zero arrow, box text updated; scene lines re-indexed (old L7 is now index 7).
3. done: thumb now "Ones Collide?"; hooks.txt row 119 updated.
4. done: L2 re-voiced ("six times five, over two for order. Fifteen.") and violet tag "÷2: same pair either order" added.
5. done: thumb strip scaled ~1.1x (limited by the 660 px right panel of ThumbFrame; the 1.3x did not fit the 1280 px canvas).
6. done: ghost outlines moved to a dashed tick under each place (opacity 0.5).
Voice check passes, name_check ok, words.json regenerated, meta.json chapters re-copied (total 5:39).
