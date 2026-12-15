# Review: 2026-12-15-three-corner-incircles (Opus, independent)

Verdict: **FIXES 2 MUST + 4 NICE**. The math is right. I re-solved it blind: s = 27, pieces 6/7/14, area √15876 = 126,
r = 14/3, the corner scales (s−a)/s add to 1, so the sum is 14/3 (E). Variant: s = 21, pieces 14/6/1, area 42, sum 2. `verify.py` passes.
sol2 works: h = 12, 12 − 28/3 = 8/3, 8/3 ÷ 12 = 2/9 = 6/27. Every trap is right as spoken: B = 14/3 ÷ 3, C = 126/54, A = 7/3 ÷ 3,
D = 3 × (2/9 × 14/3).
Nothing leaks before the main pause. Measuring the off-scale main figure gives r = 3.25 / 3.3 / 2.31 against the labels, so it never lands
nearest 14/3. 14/3 first appears on sol1-radius L4, and E gets its ✓ and the chime at the end of the line.
Packaging is fine: the question card and choices are up at 7.4 s, the intro is 7.4 s and the video runs 5:31. The title is 59 characters
with the hook first. The thumb ("Tiny + Tiny + Tiny?") shares no word with the title and reads at phone size. All chapters run 10 s or
longer, "(Level 5 of 5)" is in the description and the pinned comment is there. Ophelia and the hook wording are unique in hooks.txt.
Builder's slash fractions (traps / sol2 / variant rows): acceptable. They stay ≥ 48 px, match the captions, and keep the rows short. No change needed.
Near-twins: touch-point-triangle shares only the stock fact "from any corner, the two tangent pieces are equal". sticker-three-centers,
trapezoid-hugs-circle and two-centers-one-apart share no scenes or wording, only the batch boilerplate (pause and trap-line openers). OK.

1. **MUST: variant / try2, the variant figure is drawn TRUE scale and leaks the variant answer to a ruler.** `VAR_U = [[5.6, 4.2], [0, 0], [20, 0]]`
   (Composition.tsx line 94) is the real 7-15-20 triangle at 50 px/unit. The drawn incircle is 100 px against the 1000 px side labelled 20,
   so a ruler gives r = 2.00 against every label (7, 15 and 20). That is exactly the answer, on screen before the try2 pause.
   Fix: add `const VAR_OFF: P[] = [[5.6, 3.0], [0, 0], [20, 0]];` and use it for `VV` (Variant + Pause2): `const VV = unitV(VAR_OFF, 50, 160, 770);`.
   Measured against the labels this gives r ≈ 1.61 / 1.49 / 1.46, the apex angle stays obtuse (≈ 140°), and the shape is flatter, so it
   clears the question card. Keep `VAV` (variant-answer, after the pause) on `VAR_U` or switch it to `VAR_OFF`; either is fine.
   Re-check that the "?" marks and the 7 / 15 labels don't collide on the flatter shape. Nudge `qOff` if they do.

2. **MUST: variant-answer L1, 42 and the Heron factors 14, 6, 1 come out of nowhere** (kid test: every number needs its "where from").
   The main solution derived 6, 7, 14 on screen. Here "forty-two" and "fourteen times six times one" are never derived.
   Fix: split L1 into three lines (variant-answer goes from 4 to 6 lines, ≈ +6 s):
   - "Seven plus fifteen plus twenty is forty-two, so half the perimeter is twenty-one." Rows: `7 + 15 + 20 = 42`, then `42/2 = 21`.
   - "Each corner's piece is twenty-one minus the side across: fourteen, six and one." Rows: `21 − 7 = 14`, `21 − 15 = 6`, `21 − 20 = 1`,
     in a column at x ≈ 560, y 500–700, left of the right-hand column (x = 1000). Keep the text ≥ 56 px.
   - "Heron gives the square root of twenty-one times fourteen times six times one." Row: the existing `Prog` radical.
   None of these rows shows 2. Keep "= 2" on the final "Two!" line.

3. **NICE: try1, the top-corner "?" is hidden.** The mini figure moves to `offV(0.5, 70, 150)`, and the green "?" with `qOff [0, −40]`
   lands at y ≈ 110 under the "The question" chapter chip (frame 1900). Fix: end the lerp at y 200 instead of 150 (`lerp(400, 200, k)`),
   or use `qOff [[40, −20], …]` in `Pause`.

4. **NICE: sol2 L2–L3, why the cut line sits 28/3 above side 21 is never said.** The kid hears "the diameter is 28/3", then "12 minus 28/3".
   Fix the L2 text: "Its height is two times one hundred twenty-six, over twenty-one: twelve. The cut line sits one diameter up:
   twenty-eight over three." On screen: a small "diameter" label beside the orange vertical (48 px, at x ≈ 1200 px / y ≈ 560 on the 36 px/unit figure).

5. **NICE: question / asked, the off-scale top corner triangle is a sliver.** With the 128° apex, the green top triangle is only a few px tall
   and its "?" floats above the apex, outside the triangle. That is weak for "each corner gets its own little triangle". Fix: in asked L1,
   give the top corner a short green leader line from the "?" to the sliver, or flash a green stroke along the top cut line while the
   corners are highlighted. Don't change the off-scale vertices; verify.py's ruler check depends on them.

6. **NICE: sol1-scale L3, the row `12 + 14 + 28 \; = 54` has a stray gap before "=".** Remove the extra `\;` / split spacing in that `EqSplit` so it reads `12 + 14 + 28 = 54`.

## Fixed
1. MUST variant/try2 leak: done (VAR_OFF [5.6, 3.0] for VV; VAV stays true-scale).
2. MUST variant-answer 42 / 14, 6, 1: done (3 new lines, rows 7+15+20=42, 42/2=21, 21-7/15/20 = 14/6/1, Heron; 2 stays on "Two!").
3. NICE try1 "?" vs chip: done (mini figure smaller, moved right, ends at y 150).
4. NICE sol2 diameter: done (split into two lines, "one diameter above side 21", "diameter" label on the figure).
5. NICE top corner sliver: done by raising the off-scale apex to (800, 450) (taller top triangle; verify.py OFF updated, ruler 3.59/3.77/2.70, none nearest 14/3); no leader line added.
6. NICE stray gap in 12 + 14 + 28 = 54: done.
