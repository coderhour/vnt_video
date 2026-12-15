# Review: 2026-12-15-crease-touches-diameter (Opus, fresh)

Verdict: **FIXES 4 MUST + 6 NICE**. Math is correct.

Math: re-solved blind. P = (−3, 0), O′ = (−3, 5), OO′² = 34, crease = 2√(25 − 34/4) = √66 (B). Trap D: OP = 2 gives OO′² = 29 and 100 − 29 = 71. Trap E: distance 2.5 gives 2√18.75 = √75 = 5√3. Trap C: 25 − 8 = 17, 2√17 = √68. Variant: OP = 3, OO′ = 5, 4·16 − 25 = 39. verify.py: ALL CHECKS PASSED. Pre-pause rulers land nearest D, A and E. The variant chord reads 7.0 and 3.5, never near 6.24. Every trap story is true as spoken.
Packaging: intro 6.5 s; card and choices are up at 6.5 s. Chapters 0:00 / 1:06 / 2:37 / 3:33 / 4:13 / 5:07, each at least 10 s. Duration 5:28. Title 54 chars. The description has "(Level 5 of 5)". pinned_comment is present. "Olive" is unique in hooks.txt. The hook has no leak.

## Fixes

1. **MUST: title / thumb share a key word.** The title says "…to **Touch** One Point" and the thumb says "**Touches** Only Here?". Change the thumb hook (`Thumb` in Composition.tsx and meta/brief) to **"Meets Only Here?"**: same promise, no shared word ("Only" and "Here" are not in the title). Keep the arrow to P. The thumb otherwise reads well at 0.25 scale and leaks nothing.

2. **MUST: question card (and variant card) show stray bars that read as underlines.** The `\overline{AB}` / `\overline{AP}` bars render about one text line too high. They sit under "dis**k**", "**is**" and "fol**ded**" on the line above, and the real AB has no bar at all (full-size frame 795). The variant card has the same problem: a bar under "4," before AP. Fix: in the prompt card and variant card only, render segment names as `<V>AB</V>` with a CSS overline (`textDecoration: 'overline'`, `textDecorationThickness: 3`) instead of KaTeX `\overline`. Or give the KaTeX span `display: inline-block; line-height: 1`. Re-check frames 795 and the variant scene.

3. **MUST: sol1-crease L3–L8: the on-figure `√34/2` label covers the triangle.** From L3 on, the OM fraction label (on its white backing box) sits on top of radius OY, the right-angle mark at M, the lower tick mark, and the green "5" (full-size frame 3880). The right triangle the kid must see at L4 ("That radius, half the crease, and the distance from O") is hidden. Fix: fade the on-figure OM fraction out at the start of sol1-crease L3 (`end = wf(scene, 2, 'now')`). The right-hand row `OM = √34/2` keeps the value on screen. Alternatively move it to the left of OM, centred near (500, 420), but check it against the flap arc.

4. **MUST: sign-off copied.** "See you at the next fold!" (recap L5 and `SignOff text`) is word for word the sign-off of the named twin `2026-12-01-corners-meet-crease`, and of `2026-11-18-strip-folded-thrice` / `2026-12-14-corner-on-pencil-dot` ("Until the next fold!"). Replace it with a new line, e.g. **"Now go find a mirror in your next fold!"**, or something not used elsewhere, in both narration and `SignOff`. Re-TTS that one line.

5. **NICE: recap L4 copies the twin's template.** "Next time you fold a napkin, look for the mirror hiding in the crease." has the same frame as corners-meet-crease's "Next time you fold a letter, look for the square corner." Reword, e.g. "Try it with a coffee filter: fold its edge down to just touch a pencil line." (≤ 15 words; not "paper plate", which folded-disk-three-layers uses).

6. **NICE: the hero mirror circle is clipped at the top and runs under the chapter chip** in sol1-*, sol2 and recap (its top is at y ≈ −80). Fix: in the to-scale scenes use unit 48 px with O at (600, 590). The disk bottom then sits at 830 and the mirror-circle top at 110. Or apply `place(…, 0.82)` with O shifted down 70 px. Labels stay ≥ 48 px.

7. **NICE: kid jump at sol1-crease L6.** The screen goes `crease² = 4 × (half)²` → `= 100 − 34`, so 4 × (25 − 34/4) is never shown. Add an in-between row `= 4 \times 25 - 4 \times \dfrac{34}{4}` (or `= 4\left(25 - \dfrac{34}{4}\right)`) at "multiplies its square by four", then `= 100 − 34` on "one hundred". Keep the row end before x ≈ 1880.

8. **NICE: variant-answer L3: "four times sixteen": where does 16 come from?** The kid has to guess that 16 = 4², the side squared. Show `\text{crease}^2 = 4 \times 4^2 - 25` with the `4^2` turning into `16` as it's spoken, or put a small "side 4 → 4² = 16" chip (≥ 48 px) beside the row.

9. **NICE: caption glitches.** sol2 L7's caption reads "the crease² is **a 100** minus 34" (from TTS "a hundred"). Set the caption to "the crease² is 100 minus 34", or reword the line to "one hundred minus thirty-four" and re-TTS. variant L1's caption ends "A P is **one**." while every other number is a digit and the card says AP = 1. Make the caption "A P is 1."

10. **NICE: the trap E "edge onto O" beat is weak.** Only a red dot slides along the grey radius to O, and nothing folds. Replace it with a 36-frame ghost flap: the small cap beyond the red dashed line reflects across it (pale red), and its arc ends passing through O. That shows "the edge lands on the center", not "touching at P".

Note only (not a video fix): the bank concept tag `geometry_area` is wrong for this question (it is a reflection / perpendicular-bisector length problem).
Twins: folded-disk-three-layers shares no scenes or wording. Its mirror arcs are lens-shaded, while this video uses a purple outline + rhombus, as briefed. corners-meet-crease's sol2 "diamond" has the same rhombus idea in a rectangle. The visuals and wording differ, so that is fine. Only items 4 and 5 are copied text.

## Fixed
1. Thumb hook now "Meets Only Here?" (done; hooks.txt row appended).
2. Segment bars: `Ov` is now inline-block with a border-top bar (done; checked on question, chip and variant cards).
3. On-figure OM label fades at sol1-crease L2 "now" (done).
4. Sign-off now "Keep folding, and keep an eye out for mirrors!" in narration and SignOff (done, re-TTS'd).
5. Recap L4 now "Try it with a coffee filter: fold its edge down to just touch a pencil line." (done).
6. Mirror circle clipping: skipped (not requested).
7. sol1-crease: added row `= 4 x 25 - 4 x 34/4` before `= 100 - 34` (done).
8. variant-answer: `4 x 4^2 - 25` then `= 4 x 16 - 25` (done).
9. sol2 L7 reworded "a hundred" to "one hundred" (done); variant "A P is one" caption skipped.
10. Trap E ghost flap: skipped (not requested).
Duration 5:29; chapters 0:00 / 1:06 / 2:37 / 3:31 / 4:11 / 5:05 copied to meta.json.
