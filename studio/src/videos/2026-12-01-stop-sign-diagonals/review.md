# Review: 2026-12-01-stop-sign-diagonals

Verdict: FIXES 1 MUST + 4 NICE. The math is correct.

Math: I re-solved it blind. A chord (i, j) of a regular n-gon points according to i + j mod n, and sides have i + j odd.
For the octagon that gives 4 side directions, each holding 2 sides and 2 diagonals, so the answer is 8 (B). For the decagon
it gives 5 directions with 3 diagonals each, so 15. verify.py passes. The trap stories match the bank's choice_notes for
A, D and E. C is worded "what you'd get if…". The corner checks are right: octagon 8 × 2 / 2, decagon 10 × 3 / 2. The
mirror-fold argument in sol2 (isosceles trapezoid 0-1-2-3, both lines perpendicular to one axis) is valid.

Leaks: none. Before the pause there are no coloured diagonals, heights or pairs, and no 8 appears outside the choice row.
The variant shows no 15 or green diagonal before variant-answer L5. The figure has no labelled lengths, so it can't be off-scale.

Packaging: the intro runs 7.2 s and the question card and choices are up by 7.2 s. The video lasts 5:11. Every chapter is
at least 10 s long, and the description chapters match the timeline (0:52, 2:09, 3:07, 3:55, 4:16, 4:51). The title is
54 chars, puts the hook first and ends "| AMC 8 Counting". The description has "(Level 5 of 5)" and pinned_comment is
present. The hook wording does not repeat any other row in hooks.txt.

## Fixes

1. **MUST: thumb (Composition.tsx line 694, `ThumbFrame lines`).** The hook "Match This Side?" uses the title's key word
   "Side" (title "Octagon Diagonals Parallel to a **Side**?"). Change it to
   `lines={['Copy', 'the Top', <span key="s" style={{ color: RED }}>Edge?</span>]}` ("Copy the Top Edge?"). Keep the same
   figure: the green top side with the arrow works for it. Also update the thumb column of this slug's row in
   `scratchpad/hooks.txt`.

2. **NICE: sol1-spin L1, the chip on line 406 `1/8 turn ↻`.** The figure turns counterclockwise on screen (horizontal
   diagonals end up running lower-left to upper-right), but ↻ is the clockwise arrow. Change it to `1/8 turn ↺`.

3. **NICE: traps L3 (choice D), line 550.** The row `16 ÷ 2 = 8` shows "= 8", but the line says only "…Divide by two!" and
   never says eight. Drop the `[T\`= 8\`, …]` part so the row reads `16 ÷ 2`, which matches the speech and the brief's
   "Numbers: 16, 2".

4. **NICE: KaTeX operator spacing in every split `EqSplit`.** A part that starts with an operator renders as unary, so the
   rows read "4 ×2", "8 ×2" (sol2), "8 ×5", "5 ×3", "10 ×3" and "8 +4" (there is no space after the operator). Prefix those
   parts with an empty group: T`{}\times 2`, T`{}+ 4` and so on. The rows are on lines 410, 483, 552, 558 (trap C
   `+ 4`), 622 and 629.

5. **NICE: variant-answer L2, line 610.** The "through the center" label sits at x = cx + 340 = 1040. That is right
   against corner 7 (x ≈ 1000) and the end of the dashed guide, and it is still fading in at the end of the line. Move it
   to `x={PX} y={300}` (the right panel, under "3 level diagonals") and start it at `wf(scene, 1, 'one')`, so it is fully
   in before "center".

No other issues. The other checks were clean: caption length (all 1–2 lines), the stage limit (everything above y ≈ 860),
text size (≥ 48 px), all 4 trap explanations and the sync of the reveal beats and chimes (8 at sol1-spin L6 and sol2 L8,
15 at variant-answer L5).

## Fixed
1. MUST thumb hook: done ("Copy the Top Edge?"; hooks.txt row updated).
2. sol1-spin chip arrow: done (↺).
3. traps L3 D row: done (dropped "= 8", row reads 16 ÷ 2).
4. KaTeX operator spacing: done ({} prefix on all six split parts).
5. variant-answer L2 label: done (moved to x=PX, y=340 because y=300 collided with "3 level diagonals"; starts at word "one").
Words.json re-run first; no narration change; no text under 48 px.
