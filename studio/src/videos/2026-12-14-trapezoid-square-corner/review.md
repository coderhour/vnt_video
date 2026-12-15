# Review: 2026-12-14-trapezoid-square-corner

The math is correct. Re-solved blind: PAB ~ CDP gives AP·PD = 4·9 = 36 with AP + PD = 12, so AP = PD = 6. The corners are 12 and 27, the trapezoid is 78, and BPC = 39. In the variant, 2·8 = 16 with a sum of 8 gives 4 and 4, PM = 5, the two pieces are 10 + 10 = 20, and the trapezoid is 40. verify.py passes, and every ruler on F1 and VF1 lands nearest 36 or 13–17. Every trap story is true as spoken (42 is worded as "what you'd get if"). The sol2 rule "triangle = half the trapezoid when P is the midpoint of a leg" is true in general.
Packaging is OK: the card and chips are up at 7.1 s, the intro is 6 s, the title is 58 chars, the thumb "Middle or Corners?" shares no word with the title and shows no answer, every chapter is 10 s or longer, "(Level 5 of 5)" and pinned_comment are present, and the total is 5:25. The name Hester is unique in hooks.txt. Nothing leaks before sol1. Near-twins: none of the near-twins' scenes or wording is copied (no rectangle, no square-of-sum, no Pythagoras).

## Fixes

1. **MUST — sol2 L5, Composition.tsx lines 556–557: the two piece rows overlap.** Row 1 is at y=420 and row 2 at y=560. Each `\dfrac` row is about 150 px tall, so the "1" and "13" of row 2 run into the "2" denominators of row 1 (see the end still of sol2 L5).
   Fix: put the two pieces side by side on one row. Keep row 1 at `x={900} y={420}` and move row 2 (`#7a68e0`) to `x={1350} y={420}`. Then move the "two pieces: 39" row (line 558) from y=705 to `y={600}`.

2. **MUST — sol1-solve L1, line 448: the colors pair the wrong sides.** Right now AB and DC are amber, and PD and AP are blue, which tells the kid that AB matches DC. The matching pairs are actually AB↔PD (the legs next to the equal amber angles) and AP↔DC.
   Fix: `\dfrac{col(AMB,'AB')}{col(AMB,'PD')} = \dfrac{col(BLU,'AP')}{col(BLU,'DC')}`. Also stroke segments AB and PD amber, and AP and DC blue, on F1 during L1 (width 10, the same way sol2 highlights AB and DC). That way "matching sides" has a picture.

3. **MUST — variant-answer L2–L6, lines 666–668: two "4" labels overlap.** The green AP "4" sits at x = A+36 = 336, and the purple top-height "4" at B[0]−52 = 348, both at y ≈ 311. They print on top of each other, and the line PB also cuts through them (visible in every variant-answer still from L3 on).
   Fix: move both green AP/PD "4" labels left of AD to `x={VF2.A[0] - 62}`, between the bracket at 192 and the ticks. Move the purple top height label to the right of its dashed line, at `x={B[0] + 18}`; it fits between the dashed line (x=400) and BC (x≈475 at that height).

4. **MUST — sol2 L3: "M is also halfway between four and nine across" has no picture.** Only AB and DC glow, so the reason PM = (4+9)/2 is never shown (the brief planned across-arrows).
   Fix: on "four", drop a dashed vertical from B (440,150) to the PM line at (440,450) and draw an amber bracket "4" from P to (440,450) just above the line. On "nine", drop a dashed vertical from C (690,750) up to (690,450) and draw an amber bracket "9" from P to (690,450) just below the line. Pulse M (565,450), which sits halfway between the two feet. Fade all of this out at L4 so the height arrows stay clear. Every label must be at least 48 px.

5. **NICE — sol1-area L1–L4, the rows at y=80 / 237: they almost touch.** About 16 px separates the first row's "2" denominator from the second row's "1".
   Fix: move row 2 to y=250 and move the rows below it down by the same amount. The last row, `78 − 12 − 27 =`, plus the chip row must stay above y=860. If they don't fit, shrink the chip row from y≈800 (keep 52 px chips) or put the chips at x=1400 on the same row.

6. **NICE — intro L1: the hook question has no comparison word.** "Middle one, or both corners?" doesn't say what to compare.
   Fix (12 words): "Hester slices this trapezoid into three triangles. Bigger: middle, or both corners?" (re-voice it; keep the "Guess first!" pill).

7. **NICE — recap L3: the sign-off nearly repeats a same-day video.** "hunt for the square corner" is very close to 2026-12-14-twelve-gon-right-triangles ("hunt for its square corners") and close to trapezoid-diagonal-corner ("go hunting for its height").
   Fix: "Draw a trapezoid of your own and find where its square corner hides. Happy sketching!"

8. **NICE — variant-answer L6: "five times eight" doesn't say where it comes from.** A kid may not see why that is the trapezoid's area.
   Fix: show `5 × 8 = 40` with a small grey tag "halfway line × height" under it at (900, 480), and move `40 ÷ 2 = 20` and "tie again!" down by 60 px.

## Fixed
1. done: sol2 L5 pieces side by side (x=1350), "two pieces" row at y=600.
2. done: ratio colors AB/PD amber, AP/DC blue, plus matching segments stroked on F1.
3. done: variant-answer 4 labels moved (green left of AD, purple right of the dashed line).
4. done: sol2 L3 across-brackets 4 and 9 with dashed feet and M pulse, faded at L4.
5. done: sol1-area rows shifted down (250/405/490/645, chips 760).
6. done: intro line now "Bigger: middle, or both corners?" (re-voiced, cue 'middle').
7. done: recap sign-off reworded.
8. done: 5 x 8 = 40 with "halfway line x height" tag; rows below moved down.
