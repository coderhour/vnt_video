# Review: 2026-12-24-marked-teeth-hundred-turns

Re-solved blind: LCM(18, 42) = 126 teeth = 7 small turns, 100 = 14 × 7 + 2, answer 14 (B). Variant: every 5 small turns, 48 = 9 × 5 + 3, answer 9. verify.py passes.

1. MUST, question L1-L5: the voice says the marked teeth are touching "right now", but the gears stood turned apart and the red ring circled a spot with no red tooth. Turn them back to touching.
2. MUST, thumb and all gears: teeth too flat, marked teeth look like red blobs. Real tooth height, red tooth in the tooth's own shape.
3. MUST, asked: the "small gear" and "big gear" tags touch each other and nearly touch the choice chips.
4. NICE, intro: three overlapping red circles on the contact point. Keep one ring.
5. NICE, question: the card's text changes weight and re-wraps from 4 to 5 lines while it is read. Constant weight.
6. NICE, sol1-repeat: "same teeth pass both gears" is untrue; "the smallest one?" flashes at the very end; 126 is missing from the list of multiples of 42.
7. NICE, sol1-total: choice row almost touches a two-line caption; "100 ×18" and "+2" badly spaced.
8. NICE, sol2: first line almost empty; rows cramped; the 21-six bars don't show which sixes make one turn.
9. NICE, traps L4, L6: 42 and 126 have no "where from".
10. NICE, recap L2: "The start doesn't count" shows for half a second; "multiple of the teeth" is vague.
11. NICE, variant-answer L3: tag sits tight under the row above.
12. MUST question, sol1-repeat, variant-answer: gears ran at up to 1.45 teeth a frame, so the rims would shimmer or seem to turn backwards. Fix: at most 1/5 tooth a frame everywhere.

## Fixed
1. Gears turn back to touching in the first second and stay there; the ring is on the red teeth.
2. Taller meshing teeth everywhere; the thumb's red teeth have exactly the shape of their neighbours, nothing clipped.
3. Tags 48 px with even gaps, choices moved up; the final layout was rendered and checked.
4. One ring.
5. No re-wrap any more, always 4 lines.
6. "same number of teeth pass by"; the question shows from "Let's"; 126 joins the list in green when spoken.
7. Rows tightened, chips clear of the caption, spacing fixed.
8. Turning gears beside lines 1-2, rows spread out, sixes shaded turn by turn.
9. "1800 ÷ 42 → 42 full big turns" and "18 × 7 = 126 turns".
10. Shows from "don't"; "multiple of the tooth counts".
11. Row moved up.
12. Done, peak 0.197: question turns back over 40 frames; sol1-repeat rolls evenly to 18 and 42, then "skip to 126 teeth" rolls the 7th small turn, marks together on "meet"; variant-answer skips to small turn 5, home on "teeth". verify.py replays every scene frame by frame from Composition.tsx and asserts the limit and the meeting frames.
