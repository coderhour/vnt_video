# Review: 2026-11-29-exterior-half-lines (5:26, app-first)

Verdict: **FIXES: 3 MUST + 7 NICE**. The math is correct.

Math: I solved it blind. The big corners are 90 − ½·(opposite angle) = 70 / 60 / 50, so the answer is 70 (B). The variant gives 75 / 65 / 40, so its answer is 75. `verify.py` passes.
Every trap story is true as spoken: 80 = the old triangle's angle; 60 = a real corner, but the middle one; 100 = 180 − 80, the exterior angle not halved;
110 = 180 − 30 − 40, where the inside bisectors meet. 30 + 40 = 140 ÷ 2 and the cancelling 90s are valid.
Off-scale: the drawn big corners are 64 / 61 / 55. The largest drawn corner (the bottom one, 64) is nearest A 60, not 70. The drawn half angles are 61 / 55. No pre-pause
ruler lands nearest 70. The original's "80°" corner is drawn at 70, but it is labelled 80 and is not the asked angle (the brief accepts this).
Packaging: intro 7.1 s; question card + choices at 7.07 s; title 59 chars, hook first, no answer; thumb "Which Corner Wins?" shares no
word with the title and reads at phone size (no answer). The chapters match the timeline and each lasts ≥ 10 s. "(Level 5 of 5)" is there, and so is pinned_comment.
Spoken/shown sync: the late-looking stills (sol1-corner L3 "50", sol2 L5 "= 70", variant-answer L2 "= 80") are only the still
landing a few frames before the word. They are fine.
Near-twin (zigzag-bend-bisectors, bisector-parallel): the titles and hooks are distinct. Both 11-29 hooks end "Guess …!", so space the two apart when publishing.

## Fixes

1. **MUST: traps L6, the `110°` label is on the wrong side of the meeting point** (Composition.tsx l.687:
   `<Tx x={INC[0]} y={INC[1] - 50}>`). The 110° angle between the two inside half lines opens DOWN, toward the side joining
   the 60 and 80 corners. Above the point (where the label now sits, right under "40°") the angle is the reflex 250°. Move it to
   `y={INC[1] + 55}` (inside the small red triangle under the dot), and add a small red arc at INC between the two dashed
   segments (r ≈ 34) so it clearly marks that angle.

2. **MUST: sol1-others L3 kid jump. The angles used in the two top small triangles are never justified.** We only computed the
   half angles on the LOWER side of the 60 and 80 corners (sol1-outside), and the lower-right 70 at the 40 corner. The top
   triangles use 60 and 50 on the UPPER side of those corners, plus the 70 on the left of the 40 corner. Each is the vertical-angle copy across
   the straight half line, and nothing says so. Add one line to sol1-others before the current L3:
   `"Each half line is straight, so the same half angle shows up on its other side too."`
   Visual on that line: at the 60 corner, copy the lower 60° half-arc and rotate it 180° about the corner into the upper-right
   small triangle (label 60°). Do the same for the 50° at the 80 corner into the upper-left triangle, and for the upper-right 70° at the 40 corner
   into the left 70°. Then the existing L3 row-by-row chase follows. Adds about 5 s.

3. **MUST: variant-answer L3, the `65°` sits outside the small triangle it is subtracted from.** At the 50 corner the drawn
   exterior angle uses the extension of side 100→50 (l.323 `VE50`), so it lies BELOW the base, and its 65° half (l.763) is
   labelled below the base. The row `180 − 65 − 40` is about the small triangle 100-corner / 50-corner / VX, which lies above the base.
   Fix: extend the base instead, `VE50 = polar(V50, 110, deg(V30, V50))` (30→50 continued to the right). Set
   `VA50 = [deg(V50, VE50), deg(V50, V100)]` and put the 65° label in the half between the half line toward VX and side 50→100,
   which lies inside the small triangle. Keep `tail50` as the half line's other end. Re-check that the 130° label stays clear of the 50° label.

4. NICE: asked (35–54 s), the question card and choices vanish for 19 s. Keep the choice row visible: `<ChoiceRow x={1020}
   y={740} />` (ends about y 810, clear of the chips at 500/600 and of the captions). The try1 card is fine: the full prompt is at 48 px and the
   choices are in a column.

5. NICE: sol1-corner L1, the orange highlight circle at the bottom corner (479, 840) runs under the caption box (its lower third is
   hidden). Centre it at (479, 800) with r ≈ 45, or swap it for a glow dot on the corner.

6. NICE: sol2 L1–L2, the rule "half exterior = 90° − half the inside angle" is stated without its reason. Write the L2 rows as
   `(180 − 60) ÷ 2 = 90 − 30` and `(180 − 80) ÷ 2 = 90 − 40`; no new spoken numbers needed, since 180 is already said in L3.
   Also, in L4 the new rows `30 + 40 = 140 ÷ 2` / `140 = 180 − 40` are placed ABOVE the derivation row, which moves down. Keep
   `180 − (90 − 30) − (90 − 40) = 30 + 40` on top and add the L4 rows below it.

7. NICE: sol2 L5, "Ninety minus twenty" never says where 20 comes from. Reword: `"So each big corner is ninety minus half the
   angle across from it. Ninety minus half of forty: seventy."` and show `90 − 40 ÷ 2 = 70` (as variant-answer L4 does).

8. NICE: traps L7, the rule card wraps as "big corner = 90° −" / "something < 90°", which reads as "something < 90°". Use two rows:
   `big corner = 90° − something` and `so big corner < 90°`.

9. NICE: traps L5–L6, the red dashed inside half lines run straight through the "80°" and "60°" corner labels, and in L6 the
   "40°" / "30°" labels sit on the dashes. Nudge the 40°/30° labels about 25 px further into the triangle, off the dashed line, or give
   them a white halo.

10. NICE: thumb, the "80°" and "60°" labels touch the triangle's sides at feed size. Move each about 10 px toward the triangle's centre.

## Fixed
1. done: 110° label moved under the meeting point (INC+55), red 110° arc added; dashes now drawn under the labels (new `under` slot).
2. done: new sol1-others L3 "Each half line is straight, so the same half angle shows up on its other side too." (re-voiced, words.json re-run, chapters re-copied, line indices after it shifted); lower green half arcs at the 60/80 corners plus the violet copies in the upper triangles (60, 50, 70). Video now 5:32.
3. done: VE50 = base extension, VA50 uses side 50-100, VX recomputed, tail50 flipped; 65 now inside the small triangle; "largest corner" label moved off the 130 label.
4. done: ChoiceRow kept on the asked scene (y 740).
5. done: highlight ring moved to (479, 800), r 45.
6. done: sol2 L2 rows `(180 - 60) / 2 = 90 - 30` etc. (rows at x 1170, size 52, chips "60°"/"80°"); L4 rows now below the derivation (y 660/745).
7. done: reworded "Ninety minus half of forty: seventy." with row `90 - 40 / 2 = 70`.
8. done: traps L7 two rows (`big corner = 90° - something`, `so big corner < 90°`).
9. done: 40°/30° labels nudged off the dashes and dashes drawn beneath white-halo labels.
10. done: thumb 60°/80° labels moved ~10 px toward the centre.
Also raised Chip/Label default size 46/44 to 48.
