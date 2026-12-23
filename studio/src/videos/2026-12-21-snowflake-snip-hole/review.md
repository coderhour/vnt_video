# Review: 2026-12-21-snowflake-snip-hole (c1-946, answer 24 D, variant 40)

Verdict: **FIXES 4 MUST + 7 NICE**. Math is correct. I re-solved it without looking at the solution: piece ½·3·2 = 3, 8 layers (also 144/18), 24. The octagon is convex and has area 24. Box 36 − 4·(2·1.5) = 24. Variant: ½·5·2 = 5, ×8 = 40. `verify.py` passes. Every trap is true as spoken.
Packaging is fine: the card and choices are up at 6.6 s, the intro is 6.5 s, the hook doesn't leak, the hook and the name Harvey are not used elsewhere in hooks.txt, and the title is 59 chars.
The title and thumb share no key word, and the thumb reads at phone size with no answer on it. The chapters fall at 0:00/1:09/2:21/3:12/3:46/4:24 (all ≥ 10 s). The description ends with "(Level 5 of 5)", pinned_comment is set, and the duration is 4:45.
Twin check: it does not copy visuals from `2026-12-14-stepped-cut-unfold`. Solution 1 has no grid-square counting and no 6×6 folded stack, and Solution 2 uses the diagonal unfold, the octagon and a box-minus-corners grid. Two lines sound a lot like other videos (see 9 and 10).

## MUST

1. **Pre-pause figure is only just off-scale** (`Fig` defaults `p0 = 0.64, r0 = 0.4`; same in `Thumb`, `verify.py`).
   I measured the drawn figure against the "6" labels: the piece is ½·3.84·2.4 = 4.6 a layer, so the hole is 36.9. That is only
   0.9 past the 24/48 midpoint. By eye it reads "about 36, between the two", not "near 48", so it doesn't push a guesser off 24.
   Fix: in `Fig` set the defaults to `p0 = 0.70, r0 = 0.46`. In `Thumb` set `P = [ox + 0.70 * s, oy]` and
   `R = [ox + 0.46 * s, oy - 0.46 * s]`. Update the off-scale constants in `verify.py` to match. The new drawing measures one layer = ½·4.2·2.76 ≈ 5.8
   (nearest 6) and hole ≈ 46 (nearest 48). PR is then about 72° to OK and about 27° off vertical, so it still doesn't look perpendicular to anything.
   This also gives the crowded R / "2" / P labels on the try1 card 20 % more room (see 11).
2. **Sign-off shows a literal "\n"** (recap L3, `Recap` → `SignOffW text="…three times,\nsnip…"`). The JSX string attribute
   does not unescape `\n`, so the card reads "…three times,\nsnip near the center…" across the whole frame width.
   Fix: `text={"Next snow day, fold a paper square three times,\nsnip near the center, and peek inside!"}` (a JS expression).
3. **Recap "8 layers" is on screen only 1.5 s** (recap L2). "eight" is said at scene frame 308, and `SignOffW` covers the
   screen at `at(scene, 2, 0.1)` ≈ 352, which is 44 frames. Fix: `<SignOffW start={at(scene, 2, 0.25)} …/>` (≈ 381, so 2.4 s).
4. **Overlap in sol1-piece L4**: the "one layer: 3" pill (y 600) sits on the denominator "2" of the `½ × 3 × 2 = 3` row
   (EqSplit y 450, size 64). Fix: `Pill` "one layer: 3" → `y={640}`, "how many layers?" → `y={740}` (bottom ≈ 810 < 860).

## NICE

5. **Variant star appears with no words** (variant-answer L4, `STAR` polygon at x 1410–1710). A kid sees a new shape that nobody
   names or explains. Fix: add `<Lbl x={1560} y={820} center start={L4 + 10} size={48} color={GRN} weight={800}>the hole</Lbl>`
   under it, or drop the polygon. Wording: `brief.md` (variant-answer L4) calls it a "concave **8-point** star". That is wrong. With vertices
   (±5,0), (0,±5) and reflex corners at (±2,±2), it is a **concave four-pointed star** (8 vertices, 4 points). The wrong wording is only in brief.md, not on
   screen, in narration or in meta. Correct it to "concave four-pointed star" if the brief is reused.
6. **Question scene, first ~0.9 s**: the figure starts big (s 480 at x 700) and slides into place while the prompt card
   fades in. At scene frame 6, K and the hypotenuse cross the card text ("The piece…"). Fix: `QCard start={24}`, `ChoiceRow start={28}`.
   The card is still up by ≈ 7.3 s.
7. **traps L2: "3" shows before it is said**. `\times 3 = 6` appears at "times" (152) but "three" is at 168. Fix: split it into
   `[T\`\times 3\`, w(1,'three')]`, `[T\`= 6\`, w(1,'three') + 6]` (6 was already said at the start of the line).
8. **sol2 L6 rows are tight**: the numerator of `½ × 3 × 1` (y 255) almost touches the `6 × 6 = 36` row (y 170). Fix: move the rows to
   y 275 / 445 ("two of them") / 550 ("each corner") / 655 (`4 × 3 = 12`).
9. **asked L1 wording is close to this batch's quarter-fold-cut** ("The cut goes through every layer of the folded stack
   at once"). The card text "The cut goes through every layer" is also close to its "every layer" label. Fix the line (it must not name the layer count):
   "Every layer gets snipped, so a piece at O drops out of each one." Card: "Every layer gets snipped".
10. **sol2 L2 wording echoes both paper-folding siblings** ("The cut gets mirrored each time" / "The cut flips over, like a
    mirror image"). Fix: "Undo the second fold, then the first. Each unfold copies the hole onto the other side."
11. **try1 card figure is small** (s 200): R, the "2" and P bunch up at the cut. After fix 1 this improves a little. Also set `s={230}`,
    `ox={880}`, `oy={810}`, and check that K stays below the QCard bottom (≈ y 580).

Re-voice only the lines changed in 9 and 10 (if taken). Fixes 1–8 and 11 are visual only.

## Fixed
1. done: Fig p0/r0 = 0.70/0.46, Thumb P/R, verify.py (implied hole 46.4 -> 48), verify passes.
2. done: SignOffW text as JS expression.
3. done: SignOffW start at(scene, 2, 0.25).
4. done: pills y 640 / 740.
5. done: "the hole" label under the star (brief.md wording not edited).
6. done: QCard start 24, ChoiceRow start 28.
7. done: "x 3" at "three", "= 6" 6 frames later.
8. done: sol2 L6 rows at 275/445/550/655.
9. done: asked L1 re-voiced "Every layer gets snipped, so the center piece drops out of each one." (card "Every layer gets snipped"); cues re-keyed.
10. done: sol2 L2 re-voiced "Undo the second fold, then the first. Each unfold copies the hole onto the other side."
11. done: try1 figure s 210 at ox 1130 / oy 800 (right of the card, clear of countdown and caption).
Words re-aligned; chapters in meta.json now 1:08 / 2:20.
