# Review: 2026-11-29-shaded-corner-parallelogram

Verdict: **FIXES: 4 MUST + 7 NICE**. The math is correct.

Checked:
- Re-solved blind: AE : CD = 2 : 3, so AF = 2/5 AC and [AEF] = 1/2 · 2/3 · 2/5 = 2/15 of ABCD. That gives **45**.
- `verify.py` passes (answer 45, choice C; variant 56).
- Variant re-solved: AF = 3/7 AC, so [AEF] = 3/7 · 3/8 = 9/56 of the whole. That gives **56**.
- Every trap story is true as spoken: 36 (1/6), 27 (2/9), 54 (1/9), 90 (1/15).
- No answer leaks: 45 appears at whole-L5 + 4 frames and 56 at L5 + 2; the 45 chip turns green only on the reveal; the variant cards show no choices.
- Off-scale: rulers land at 61.5 / 50.7 / 54.5 (none nearest 45) and at 80 / 64 / 70 for the variant.
- Packaging:
  - Intro is 6.6 s. The question card and choices are up by about 7 s.
  - Title is 56 chars, starts with the hook and ends "| AMC 8 Geometry".
  - The thumb hook "Whole Shape = ?" shares no key word with the title, reads at phone size and shows no answer.
  - Description follows §7 and ends the search line with "(Level 5 of 5)". All chapters are ≥ 10 s ("Your turn" is 21.8 s). The chapter times match the timeline (sol1 starts at frame 1889, so 1:02 is right).
  - pinned_comment is present. Duration is 6:19.
- Text size: every on-screen text in the video is ≥ 48 px. The only size below 48 is the Thumb's point labels (`size={44}`, line ~820). They are on the 1280×720 thumb, so they are not a video text-size violation (see 11).

Builder notes:
- I rendered the current source, the thumb included.
- The thumb has a clipped "A" (item 3).
- The fraction-row spacing in variant-answer L4 is still tight (item 8).

## MUST

1. **traps L5 (the 27 card), Composition.tsx ~L632–634: rows overlap.** The `\dfrac12 \times \dfrac23 \times \dfrac23 = \dfrac29` row (y=445) runs into the `\dfrac19 = 3` row (y=580): the "2" under 1/2 touches the "1" of 1/9. The card also reaches y=850, right onto the caption box.
   - Fix: move the chain row to `y={425}`, the 1/9 row to `y={610}` and the `9 \times 3 = 27` row to `y={750}`.
   - The AF : FC row at 335 ends around 405, so 425 is clear.
   - Keep the Card `h={700}` (bottom at 850). Check that the `9 × 3` row ends by about 830. If it doesn't, put `\dfrac19 = 3` and `9 \times 3 = 27` on one row at y=610 (the second at `x={X + 300}`) and set the Card `h={600}`.

2. **variant L1–L2, `VP = (ex) => mkP(0.9, 520, 780, ex)` (~L678): the E label is cut by the caption.** With the 2-line caption on L1, the E label (y ≈ 836 + glyph) sits under the caption box, and the figure goes past y ≈ 860.
   - Fix: `mkP(0.8, 560, 740, ex)`. A lands at y=740, the E label at about 796, and D at about 516, which stays below the card's bottom (about 465).
   - The "?" badge is placed from `p.B` / `p.C`, so it follows. Re-check the "9" tag inside AEF.

3. **Thumb (`Thumb`, ~L811–823): the "A" label is clipped at the svg's left edge** (it shows as a half "A" at x ≈ 600 of the 1280 frame).
   - Fix: `const p = mkP(0.6, 74, 300);` or change the group to `<g transform="translate(30 40)">`. Then re-check that C's label still fits inside the 700-wide viewBox. If it doesn't, use `mkP(0.56, 74, 300)`.

4. **recap L1 + L3: the wording copies the near-twin and another video in this batch.**
   - recap L1 "Here's the big idea: when a line crosses a diagonal, the bowtie tells you how the diagonal is split." nearly matches midpoint-lines-diagonal's recap "The big idea: a bowtie on the diagonal tells you how the diagonal splits."
   - L3 "Next time a line crosses a diagonal, hunt for the bowtie. Catch you later!" has the same shape and sign-off as skipped-zero-counts ("Next time you meet a factorial, go hunting for fives. Catch you later!"). It also repeats L1's "a line crosses a diagonal".
   - Fix: re-voice two lines.
     - L1: "Here's the big idea: compare the bowtie's parallel sides, and you know where F cuts the diagonal." (caption 96 chars)
     - L3: "Draw your own parallelogram, slide point E around, and watch the bowtie change. Happy shading!"
   - On screen:
     - recap Label (~L789): "Compare the bowtie's parallel sides → you know where F cuts the diagonal."
     - `wf(scene, 0, 'big idea')` still matches.
     - `SignOff text="Slide E, watch the bowtie. Happy shading!"`
     - Update the `hooks.txt` row.

## NICE

5. **sol1-bowtie L1–L2 echo the twin's sol1-p L1–L2.**
   - The twin says "Look at the two triangles that meet there… which is parallel to A D. So the two triangles have the same angles."; this video says "…meet at F… so the two triangles have matching angles."
   - If you re-voice anyway, use this L1: "Welcome back! Triangles A E F and C D F touch tip to tip at F. Together they make a bowtie."
   - Keep the `wf` phrases 'a e f', 'c d f' and 'bowtie'.

6. **KaTeX spacing around split operators** (EqSplit parts that end or start with a binary operator render lopsided: "6+ 9", "3× 15", "9+ 12", "\dfrac43 ×9", "15 =  45").
   - Fix: end such parts with an empty group and start a part that begins with an operator with one.
   - Examples: T`6 +{}`, T`3 \times{}`, T`9 +{}`, T`{}\times 9`, T`{}\times \dfrac23`; in sol1-whole L528 use T`={}` instead of T`= \;`.
   - Lines: ~501, 528, 524–526, 570, 624, 790–791 (variant-answer `\times 9`, `9 +`).

7. **sol2 L4 (~L560 area) and traps L3 (~L617): "2 / 2/5" labels read as if they label AE.**
   - In sol2, the green "2" part-chip for AF sits below AF, on segment AB between A and E. After the "AE: 2" bars, a kid reads it as AE = 2.
   - In traps L3, "2/5 from A" sits under AB between A and E.
   - Fix: put both on the other side of AC, above AF. Use the chip at `mid(p.A, p.F)` offset along the left normal by −40 px (the same side as in sol1-bowtie L5, where the "2" sits above AF). Put the label at `x = mid(p.A, p.F)[0] - 20, y = mid(p.A, p.F)[1] - 60`.

8. **variant-answer L4 (~L794–796): the right column of fraction rows is still tight.** The "8" of 3/8 touches the "1" of 1/8.
   - Fix: y 200 / 365 / 530 → 180 / 385 / 570.
   - The Badge's top is at about 670, so it stays clear.

9. **variant-answer L2: "9 plus 12" is spoken, but the figure has no "9" in AEF in this scene.**
   - Add `<STxt x={cenAEF[0]} y={cenAEF[1] + 6} size={56} weight={900} halo>9</STxt>` from scene start until L3 (the AEF centroid of `PF2`).

10. **sol1-bowtie L4 / L5: "2 : 3" appears only on "three", about 0.8 s after "two" is spoken** (still at 90 % of L4 shows "AE : CD =" with nothing after it).
    - Fix: `wf(scene, 3, 'compare two to three', 1)` (start at "two"). Do the same for the two L5 rows (`skip` 2 → 0).

11. **Thumb polish.** The "84 px 6" is taller than the thin AEF triangle and crosses the base line AB. The six point labels are noise at feed size.
    - Make the 6 `size={64}` at `cen[1] + 4`, or drop the labels (the hook carries it) and let the figure grow: `mkP(0.66, 74, 300)` with the group at `translate(0 30)`.

(Optional, no item number: asked/try1 put the off-scale figure, with E at 0.55 of AB, beside a bar of three equal parts. A small grey "not to scale" label at 48 px under the figure in question / asked / try1 would head off "but E isn't at two thirds". The recap L2 screen is mostly empty once the bowtie leaves; you could keep the bowtie graphic up through L2.)

## Fixed

1. done: traps 27 card rows moved to y 425 / 610 / 750 (checked on stills, no overlap, 9 x 3 row clear of the card edge).
2. done: `VP = mkP(0.8, 560, 740, ex)`; E label clear of the caption.
3. done: Thumb figure `mkP(0.64, 40, 300)`, A no longer clipped (checked on the thumb still).
4. done: recap L1 and L3 re-voiced (voice check: all lines match), recap Label, SignOff text ("Slide E, watch the bowtie. Happy shading!") and the hooks.txt row updated; recap cue now `wf(scene, 0, "bowtie's")`.
5. done: sol1-bowtie L1 re-voiced ("Triangles A E F and C D F touch tip to tip at F. Together they make a bowtie."); words.json regenerated; chapter times unchanged.
6. done: empty `{}` groups around split operators in all listed EqSplit rows.
7. done: sol2 chips for AF / FC moved to the other side of AC (above AF); traps L3 label moved above AF with a halo and shortened to "2/5 of AC" (the long "2/5 from A" ran into the F label; this last text change not re-stilled).
8. done: variant-answer L4 rows at y 180 / 385 / 570.
9. done: "9" in AEF from scene start until "twenty one" appears.
10. done: "2 : 3" / "AF : FC" / "EF : FD" values keyed to the word "two".
11. done: thumb labels dropped, figure grown, 6 at size 64.
Optional "not to scale" labels and the recap L2 bowtie: skipped (not cheap / not needed).
