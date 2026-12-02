# Review: 2026-12-01-twelve-wide-squares

Verdict: FIXES 2 MUST + 7 NICE. Math is correct.

**Math.** I re-solved it blind with a Euclid square count over L = 13..499. Width 12 gives {16, 20, 30, 48}, so the answer is 4 (D). Width 10 gives {25, 40}, so the variant answer is 2. `verify.py` passes. Every trap story is true as spoken:
- E (6): adds 12×3 and 12×9.
- C (3): misses 20.
- B (2): finds only 16 and 20.
- A (1): finds only 48.

The sol2 tree is right: 5×3, 5×2, 4×3 and 4×1 are every coprime shape made of 4 greedy squares.

**Packaging.**
- Timing: the intro is 7.3 s and the card and choices are up by about 8 s. The video runs 5:52. Chapters match the timeline and each one is at least 10 s.
- Title: 59 characters, hook first, ends with "| AMC 8 Number Theory", and gives no answer.
- Thumb: "Snip, Snip, Snip…" shares no word with the title, reads at 320 px and shows no answer.
- Meta: pinned_comment is present and the description says "(Level 5 of 5)".
- Leaks: none found. Nothing shows 16/20/30/48, a ✓ on D or "4 lengths" before sol1. The variant's 25/40/2 stay hidden until variant-answer L3/L5. The off-scale figure (ratio about 2.1, reads as about 25) is not a ruler for any choice.

## Fixes

1. **MUST: sol1-two L2 has an unexplained jump.** The narration says "That only works with two equal squares, six on top of six" but gives no reason. The whole of sol1 (and the C trap) rests on this rule. Insert a line between L1 and L2. Spoken: "The first square is as wide as the strip. What's left must be a square of that same size." Caption: the same text. On screen, during this line, draw the first purple w×w square at the top of the strip. Put a short dashed outline of the same size under it with a label "same size?" (48 px, purple). Then keep L2 as it is, where it snaps to 6 and 6.

2. **MUST: sol1-one, between L2 and L3. The kid is never told why "three equal" and "one big + two equal small" are the only ways.** Insert the line: "Either all three squares are the same size, or one big square comes first, and then the last two must match, just like before." That is 2 caption lines, under 100 characters per line. On screen, show two small grey tags under the "exactly 3 squares" pill: "3 the same" and "1 big + 2 equal" (48 px). They become the "Option 1" and "Option 2" headers on L3 and L4.

3. **NICE: sol1-setup L3 leaves the case list unexplained.** The cases stop at 4, and the narration never says why there is no 5. Add this to the end of L3, or as its own short line: "Five or more is already too many." Show a faint fifth card under the "1 square of 12" card: "5 or more ✗" in red, 48 px.

4. **NICE: sol2 L10's claim "since the shapes just double each step" is not exactly true.** The count goes 1 → 1 → 2 → 4. Reword it to: "When would you pick this one? With only a few squares, since there are only a few shapes to build." The on-screen card stays as it is.

5. **NICE: sol2 L2 states a rule without its reason.** The line is "The square cut just before it was the same size." Add the reason: "…was the same size, or the piece left over wouldn't be a square."

6. **NICE: in the intro, question and variant figures (and the thumb), the dashed cut line runs down past the bottom edge, right onto the purple "?".** The "?" then reads as "where is the cut?", not "how long?". Make two changes:
   - stop the dashed line at the rectangle's bottom edge;
   - put a thin double-headed dimension arrow under the whole bottom edge, with the "?" at its midpoint.

   Apply this in the off-scale figure helper so the intro, question, try1, variant, try2 and the `Thumb` all pick it up.

7. **NICE: in the question, asked and try1 scenes, the scissors icon on the scaled-down figure touches the "AMC 8-style · Level 5" header.** This is at the top right, near x ≈ 1700 and y ≈ 70. Move the scaled figure down 50 px (y ≈ 170–350), or hide the scissors once the figure has shrunk.

8. **NICE: traps L2 shows the red "length < 12" stamp only under 12×3.** At the end of the line, 12×9 has no stamp. Add the same stamp under the 12×9 figure, at x ≈ 1340 and y ≈ 940 (full scale). Keep it above y ≈ 860 by moving both figures up about 60 px.

9. **NICE (siblings and batch):** "snip" is now a channel motif. The thumbs say "Two Snips. Odds?" (straw-two-snips) and "How Many Snips?" (confetti-strip-cuts). One hook already says "Priya snips her straw…". The sign-off is close to corner-cut-grid's "Snip a corner off some grid paper, and count your own rectangles." Change two things:
   - Sign-off (line and `SignOff` text): "Cut a paper strip into its biggest squares, and tally them yourself. See you soon!"
   - Thumb hook: "Keep Cutting…" (no "square": that word is in the title).

   The sibling tile videos have no shared scenes, wording or hooks. sixty-wide-tiles' thumb is also a plain rectangle with its width on the right side, but its hook and figure differ enough.

## Fixed
1. done: new sol1-two line "The first square is as wide as the strip..." with purple square, dashed "same size?" outline.
2. done: new sol1-one line (all same or big + 2 equal) with "3 the same" / "1 big + 2 equal" tags.
3. done: sol1-setup L3 ends "5 or more is already too many." with a faint red "5 or more ✗" card.
4. done: sol2 L10 reworded; pulses keyed to shapes/to/build.
5. done: sol2 L2 reason added.
6. done: OffFig and Thumb: dashed cut stops at the bottom edge, double-headed dimension arrow with "?" at the middle.
7. done: question and asked figures moved down (scissors clear of header; try1 was already clear).
8. done: both "length < 12" stamps shown in-line (12x3 at "of three", 12x9 at "three threes"), figures moved up 60.
9. done: sign-off and Thumb hook "Keep Cutting…"; hooks.txt row updated.
Meta chapters re-copied. Duration 6:13. No sizes under 48.
