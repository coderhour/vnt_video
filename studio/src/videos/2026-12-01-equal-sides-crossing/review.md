# Review: 2026-12-01-equal-sides-crossing

Verdict: **FIXES 3 MUST + 5 NICE**. The math is correct. I re-solved it blind: triangle ABC is isosceles, so 180 − 76 = 104 and 104 ÷ 2 = 52 = ∠BCA. Triangle BCD is isosceles, so 180 − 148 = 32 and 32 ÷ 2 = 16 = ∠CBD. That gives ∠BPC = 180 − 68 = 112 (E). The shortcut checks out: 76/2 + 148/2 = 112. The variant gives 58 + 22 = 80, so 180 − 80 = 100, and 32 + 68 = 100 agrees. `verify.py` passes all checks. Every trap story is true as spoken: ∠APB = 68 is real, and 104 = 52 + 52. No answer leaks: the drawn pre-pause ∠BPC is 100, which is nearest 104, not 112. The drawn variant angle is 110 against an answer of 100. Chip E turns green only at the end of sol1-bpc L4, and 100 first appears at variant-answer L4. Timing: the intro is 6.7 s, the question card and chips are up at 6.7 s, the video runs 5:31, all chapters are ≥ 20 s and they match the description. The title is 60 chars.

1. **MUST: hook and thumb reuse "how wide".** The hook (intro L1, "…how wide is the angle? Take a guess!") and the thumb "How Wide at P?" repeat 2026-11-29-square-wedged-triangle ("Guess first: how wide is it?" with thumb "How Wide Is It?"). 2026-11-29-inner-circle-knows also has the thumb "How Wide Around?".
   - Intro L1: "Three equal sides, two diagonals, one crossing at P. What angle forms there?" Keep it under 8 s. Change the "Take a guess!" pill to "What angle?" and keep the "?" bubble at P.
   - Thumb hook: **"What's at the X?"**. It shares no word with the title, and "X" can be amber.
   - Update the hooks.txt row and description line 1 ("…two diagonals crossing at P. What angle do they make there?").

2. **MUST: the 148° arc and label crowd P (Given, Composition.tsx ~l.285–286; intro, question, asked, try1, sol1 views and thumb).**
   - The arc at C (`R = 110*z`) has a larger radius than CP (129 drawn pre-pause, 89 in the true shape). So it runs through the "P" label.
   - The label at `fracAt(C,B,D,0.75,168z)` lands right on diagonal BD, just above P. It reads like an angle at P, the exact angle the kid must not guess from the picture.
   - Fix: use `R = 55*z` for the C arc only, and put the label in the A-C-D wedge near C, e.g. `fracAt(Q.C,Q.B,Q.D,0.7,95*z)`.
   - Re-check with stills of intro, asked L2, sol1-abc L1 and the thumb. The label must touch neither BD nor P's label. If it doesn't fit, use a short leader line from the arc to a label placed right of C.

3. **MUST: the 52° label at C sits beside P (sol1-abc L4 l.439, traps L1 l.629, and the same for 58° at variant-answer l.749).**
   - `bisAt(C,B,A,132/140)` has a larger radius than CP (89), so "52°" lands on line BP, about 60 px left of P.
   - Traps L1 says "it sits at corner C, not at P" while the red 52° is drawn next to P.
   - Fix: radius 60–65 (about (797,729) in figure coords, inside triangle BPC just above BC). Or put it below BC, left of the C label, with a short leader to the arc. Use the same radius for the green 52° in sol1-abc L4 and traps L6/L7, and for 58° in the variant.

4. **NICE: "top angle" doesn't match the screen (sol1-abc L3).** B is drawn bottom-left. New line: "Take away the angle at B, between the equal sides: one hundred eighty minus seventy-six is one hundred four." Caption: "Take away the angle at B, between the equal sides: 180 minus 76 is 104." Sol2's "top" is fine, because its generic triangle is drawn apex-up.

5. **NICE: the 112° label sits under side BC in the unzoomed views (sol2 L6/L7 l.562, traps L3–L5 l.634).**
   - `bisAt(P,B,C,112)` is farther out than P's height above BC (≈70). So "112°" sits below BC, where it reads like a length of BC.
   - Fix: add a thin green leader from the label to the arc at P, or move the label just under P (radius ≈ 40, smaller arc).
   - In the zoomed sol1-bpc, "112°" and "52°" sit side by side near P. Move "52°" (l.500) to `bisAt(Q.C,Q.B,Q.P,60)` or below-left of C.

6. **NICE: the "where from" for the C corner is missing (sol1-bpc L2).** The kid isn't told why triangle BPC's corner at C equals ∠BCA (P lies on CA). Briefly glow segment CA through P when "Its corner at C is fifty-two" is said. On screen only; no narration change needed.

7. **NICE: the confetti lands on chip D (sol1-bpc, l.509 `Confetti x={1560} y={680}`).** At the end of L4 it covers chip D's badge, and chip E has wrapped to row 2. Move it to chip E (≈ x 1010, y 760), or widen `Opts` w to ≈ 1000 so all five chips fit on one row.

8. **NICE: the variant card wraps "AB = BC =" / "CD," (variant L1 and try2, VCard).** Keep `AB = BC = CD` on one line, e.g. with a `nowrap` span around the Tex, or put "In quadrilateral ABCD," on its own line.

## Fixed
1. done: intro L1 reworded ("Three equal sides, two diagonals, one crossing at P. What angle forms there?"), pill "What angle?", thumb "What's at the X?" (X amber), description line 1 and hooks.txt row updated.
2. done: 148 arc at C now r=55z, label moved outside the figure right of C with a short leader (all views and thumb).
3. done: 52/58 labels at C placed below BC, left of the C letter, with a leader (sol1-abc, sol1-bpc, traps, variant); C arcs shrunk to r=42.
4. done: sol1-abc L3 reworded to "angle at B, between the equal sides" (caption follows).
5. done: unzoomed 112 label gets a green leader to the arc at P; zoomed 52 label moved below C.
6. done: segment CP glows green when "Its corner at C is fifty-two" is said.
7. done: Opts widened (x=820, w=1100) so all five chips stay on one row; confetti moved to chip E.
8. done: AB = BC = CD (and angle ABC = 64) nowrap in QCard and VCard.
Voice: 2 lines re-voiced, name_check ok, words.json rerun, chapters re-copied (total 5:34.6). No mp4 render.
