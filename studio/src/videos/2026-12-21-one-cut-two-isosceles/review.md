# Review: 2026-12-21-one-cut-two-isosceles (independent, Opus)

Verdict: **FIXES 5 MUST + 7 NICE**. The math is right: re-solved blind, x = 36 and BAC = 3x = 108 (D). Variant: 3x = 105, x = 35,
C = 40, ADC triangle 40/70/70. verify.py: ALL CHECKS PASS. Every trap story is true as spoken (120: ADC = x gives 60 + 60; 90: AD ⊥ BC
gives a 45-45-90 ADC, so CD = AD < CA; 100: base 40, 3 × 40 = 120).
Off-scale check: the drawn top is 96° (nearest choice 100, a wrong choice) and the drawn CAD is 63°. Nothing on screen before the pause
works as a ruler that lands near 108. The ticks are knowingly dishonest (BD/AD 0.81, CD/CA 0.92), so the "not to scale" note matters (see 1).
Packaging: question + choices are on screen at 6.7 s, intro 6.7 s, title is 50 chars with no answer, thumb "Stuck at 72°?" shares no word
with the title, the description has chapters (each ≥ 10 s) and "(Level 5 of 5)", pinned_comment is present, duration is 5:32.
The hook and the character (Irene) differ from every other row in hooks.txt.

## Fixes

1. **MUST**: try1 (pause card, `Pause1`). The "Figure not drawn to scale" note is missing while the viewer solves. The ticks on this
   figure are visibly unequal on purpose, so the note has to be there during the pause. Add the same `Note` as in question/asked under the
   small figure at x = 60, y = 830 (or right of the figure at x = 640, y = 700), `start={-999}`.

2. **MUST**: sol1-close L2 → L5, the B tag `x = 36°` (`Fan id="B"`, `off: [150, 52]`, line 612). It sits on the base line and runs into the
   point label D ("x = 36°D"). Move it above the base inside angle B: `off: [165, -48]`, size 52. The drawn B is 42°, so the inside height at
   +165 is about 150 px. Check with one still at frame 3895.

3. **MUST**: traps L6, the inset 45° tags (lines 902–903). Both "45°" labels end up stacked next to the right-angle box at the foot of AD,
   so they read as angles at D, not at B and at BAD. Move the B tag to `x={ib.x + 78} y={ib.y - 24}` and the BAD tag to
   `x={ia.x - 46} y={ia.y + 92}` (just under the apex, left of AD). Re-render frame 7286 and check that neither touches a line.

4. **MUST**: variant L2 and try2, the "105°" tag (`Tag x={g.A.x + 190} y={g.A.y + 6}`). There is no arc (the brief asks for one) and the
   label floats outside the triangle, right of side AC, where it reads as an outside angle. Draw a 70 px arc inside angle BAC (AB → AC,
   ink or purple, 5 px) starting at `a105`. Put the label inside the angle under the arc at `x={g.A.x + 40} y={g.A.y + 125}`, size 56.
   Use the same placement in `Pause2`.

5. **MUST**: asked L1 → sol1-adc, the triangle "outline glows" (`tri()` in `Figure`, line 242: `fillOpacity={0.1 * o}`). They paint
   teal and violet fills on ABD and ADC. These are the same #0cc281 / #7b61ff fills that the near-twin `2026-12-21-four-equal-links` uses for
   BED / DEC, and the brief says "told apart by an outline glow, not by fills". Set `fillOpacity={0}` and keep only the stroke.

6. NICE: variant-answer L1 → L4, the B tag (`off: [120, -125]`). "x", then the green "35°", float above side AB, far from the thin
   B wedge, so they look like a label for side AB. Use `off: [175, -38]` (inside the 28° drawn angle, clear of the BD double tick).

7. NICE: variant-answer L4. The ADC "70°" tag and the last "+ 70° = 180° ✓" both start on the last word "seventy", so they get only
   about 2.3 s before the cut, the bare minimum. Raise the scene `hold` from 1.0 to 1.5.

8. NICE: sol1-close, the "?" and the "108°" at A (`qx = g.A.x + 190`). Both float outside the triangle, right of AC, and are detached
   from the fans at A. Put the "?" over the A fan, `x={g.A.x}` `y={g.A.y - 100}` (above the point label A), and the reveal "108°" at the
   same spot, size 72.

9. NICE: captions with a stray space (caption_digits output). sol1-adc L2 "2 x" → "2x", sol1-close L1 "5 x is 180" → "5x is 180",
   sol2 L1 "x plus 2 x at A" → "x plus 2x at A", variant-answer L2 "3 x is 105" → "3x is 105". Set these captions explicitly.

10. NICE: copied wording from `2026-12-21-four-equal-links`.
    - asked L3 is almost the same sentence as the twin's asked L2 ("Our goal is the angle at B. And the picture is not drawn to
      scale!"). Reword: "We want the whole top angle, at A. Careful: this picture isn't to scale!"
    - The traps L8 tip shares "the moment you…" with the twin's tip. Reword: "Tip: spot two equal sides, then mark their matching angles right away."
    - Both recaps start with "The big idea: name the unknown angle…". Reword recap L1: "Remember: give one unknown angle a letter, and let the equal sides copy it around."

11. NICE: variant / try2. The variant figure (`G_VAR`, scale 0.7) fills only the left third of the frame (B ≈ 110 to C ≈ 700) and leaves
    the right half empty. variant-answer then switches to a different scale (`G_VANS`, 0.8), so the figure jumps. Use one placement for
    both, scale 0.85, and move the "AB ≠ AC" note and VarCard right to match.

12. NICE: sol2 L4/L5, the row `108° = 3 × 36° ✓` (y = 275) sits just above the point label A (the gap is under 10 px). Move the row and
    the "top = 3 × base" label up 20 px, or shift the figure down 20 px in sol2.

Checked and fine: no 108 / 36 / 5x = 180 before its line; 72 stays in Irene's pill only until the traps (sol1-famous L1 is the first
72 on a figure); the variant answer 35 doesn't appear before variant-answer L3; the reveal "108° Choice D" has the chime at the line end
plus the chip ✓; the thumb shows no answer and reads at phone size; the slice fans and the half-disc are this video's own visual
language (no ladder chips, no "test a choice" card).

## Fixed
1. done: Pause1 gets the "Figure not drawn to scale" note (right of the figure).
2. done: sol1-close B tag moved inside angle B (off 165,-48).
3. done: traps inset 45° tags moved (B tag at ib+78,-24; BAD tag under the apex, left of AD, y +120 so it clears AB).
4. done: variant / try2 105° arc (new Arc105) with the label inside the angle.
5. done: triangle outline glow is stroke only (fillOpacity 0).
6. done: variant-answer B tag off [175,-38].
7. done: variant-answer hold 1.0 -> 1.5.
8. done: "?" and 108° sit above A.
9. done: explicit captions for the four stray-space lines ("captions" in narration.json).
10. done: asked L3, traps L8 and recap L1 reworded; GoalBox / Note cues re-keyed to 'we' / 'careful' / 'to'.
11. done: one placement for variant and variant-answer (scale 0.85); VarCard / Note moved right (card left 900, w 540, clear of the countdown).
12. done: sol2 row up 20 and the "top = 3 × base" label up 10 (gap to the sum row is tight but readable).
