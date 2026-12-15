# Review: 2026-12-15-sticker-three-centers (Opus reviewer, fresh)

Verdict: **FIXES: 4 MUST + 6 NICE**. Math is correct: I re-solved it blind and `verify.py` passes. I = (6, 4), O = (7, 33/8),
H = (5, 15/4), area 1/16. HBD ~ CDA holds because angle HBD = 90° − C (BH ⟂ CA). G = (19/3, 4), IGO = 1/48, OH = 3·OG.
Variant: I (10, 6), O (14, 13/6) (|OA|² = |OB|² = 7225/36), H (8, 32/3), area 11/2. Every trap story is true as spoken.
1/48 is told as "what you'd get if…", and the other three wrong choices match the bank's notes. No answer leaks: the
bubble is fat (≈ 24 units² → 1/4, "not to scale"), no centers are drawn before the pause, and the variant card has no
answer. Packaging passes: intro 7.3 s; card + 5 chips at 7.3 s; title 52 chars, hook first, "| AMC 10 Geometry"; thumb
"Three Famous Centers" shares no key word with the title; description has "(Level 5 of 5)"; 7 chapters, each ≥ 10 s;
pinned_comment is present; length 5:58; "Jasmine" is unique in hooks.txt. No wording or scenes copied from
orthocenter-aoh-area, touch-point-triangle or incircle-cevians.

## MUST

1. **variant-answer, L5–L6 (the builder's unchecked beat): the 11/2 badge covers the "½ × 11 =" row and runs below
   y 860.** Frames 10260 and 10300 show `VarBadge` at (1700, 770) sitting on top of the grey `½ × 11 =` (y ≈ 575–690).
   The badge bottom is ≈ 895. The row also appears too late: `Win from={L6}` brings it in on "Eleven over two!", but it
   is spoken in L5 ("Half of that is…").
   Fix:
   - Show the row from L5 in ink, not MUT: `<Eq x={1480} y={570} start={l(4, 'half')} tex={T\`\dfrac{1}{2} \times 11 =\`} size={52} />`
     in place of the `Win from={L6}` block.
   - Move the badge into the empty area under the H row: `VarBadge` `left: 1250, top: 730`. It then spans about
     x 1140–1360, y 605–855.
   - Move `Confetti` to `x={1250} y={730}`.

2. **try1 (pause): the sticker's "14" label sits behind the caption box** (centre y ≈ 845, bottom ≈ 870). In `Pause`,
   change `<Sticker s={0.62} tx={40} ty={340} />` to `ty={300}`. The label centre is then ≈ 805.

3. **Inset labels collide (sol1-area L1 to the end of sol2):**
   - The "7" tick label at `IX(7)+38` (1638, 132) runs into the pinned "O (7, 33/8)" (x 1618+). The O pin already says 7,
     so in `Inset` draw tick labels for `[5, 6]` only and keep all three guide lines.
   - The I pin's ")" sits on the I–O segment at about (1385, 215). In `InsetPins`, move the I pin to
     `x={1230} y={172} center`. Its right edge is then ≈ 1320, clear of the I–O line, which is at y ≈ 243 there.

4. **sol2 L4–L5: the 1/8 bracket line runs through the letter "O".** The `Seg` at `IPO[0] + 26` (x 1626, y 138–250)
   crosses the O pin. Draw it on the x = 7 guide instead, `a={[IPO[0], IPI[1]]} b={[IPO[0], IPO[1]]}`, and leave the
   `1/8` Eq where it is (x 1690, below the level line).

## NICE

5. **sol2 L7–L8: the offset black segment reads as a second Euler line.** It is
   `Seg a={[IPH[0]-6, IPH[1]+50]} b={[IPO[0]-6, IPO[1]+50]}`, it crosses the "G" label, and it has no ends. Either drop
   it (the chip "base OH = 3 × OG" already says this), or make it a bracket with 16 px end ticks perpendicular to OH. If
   you keep it, move the G label to `IPG + (−30, −34)` (above-left of G).

6. **sol1-h L2: the kid isn't shown why angle HBD = 90° − C.** BH is drawn only from B to H. Extend it as a dashed
   orange line to its foot E on CA, at px (508, 491) (E = (8.96, 6.72) with `GY = 760 − 40y`). Add a small right-angle
   mark at E, from `l(1, 'angles')`. The spoken line stays the same.

7. **sol1-o L1–L2: the violet "2" sits right of "A" and reads as "A2".** Move the `Txt` to `x={x7 + 34} y={PA[1] - 10}`
   (right of the dashed corner).

8. **variant-answer L2: "Point I is at ten, six" never says where the 10 comes from.** The main solution showed
   (13 + 14 − 15)/2; here 10 = (17 + 28 − 25)/2 is skipped. Split L2 into two lines:
   - "The area is two hundred ten and half the perimeter is thirty-five, so the radius is six."
   - "The circle touches B C ten from B, so point I is at ten, six."

   Add the row `\dfrac{17 + 28 - 25}{2} = 10` at "ten". Re-run `tts.py --check` and re-copy the chapter times.

9. **Thumb: the dashed connector brushes the "15" label.** End the connector at the bubble's bottom-left corner
   (≈ 905, 285) instead of (975, 290). The line then passes x ≈ 880, clear of "15", which starts at x ≈ 940.

10. **recap L1: the three label pills don't line up under their icons.** The middle one, "circle touching sides", is
    dropped a row to avoid overlapping. Spread the icons and pills to x = 400 / 960 / 1520 and put all three pills on
    one row at y ≈ 690 (the current top row). The middle pill sits at y ≈ 780 now.

Not an issue: the builder's note that the "1/16 chip overlaps 'stretched ×3'". At the sol1-area answer beat (frame 5870)
the badge spans y 650–870 and the tag ends at y ≈ 610. Only confetti crosses the tag, briefly.

## Fixed
1. done (variant-answer: ½ × 11 row in ink from "half", badge + confetti to (1250, 730)).
2. done (try1 sticker ty 300).
3. done (inset ticks 5, 6 only; I pin at x 1230).
4. done (1/8 bracket on the x = 7 guide).
5. done (offset black segment dropped).
6. done (BH extended dashed to E with a right-angle mark).
7. done ("2" moved right of the dashed corner).
8. done (L2 split in two; new row (17 + 28 − 25)/2 = 10; cues shifted; tts check + words.json; chapters re-copied).
9. done (thumb connector ends at the bubble's bottom-left).
10. done (recap icons x 400/960/1520, pills on one row).
