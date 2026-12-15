# Review: 2026-12-14-twelve-gon-right-triangles (Opus, independent)

Verdict: **FIXES 2 MUST + 6 NICE**. Math is correct.

Checked:
- **Math**: re-solved blind. A corner is 90° exactly when the opposite side is a diameter. There are 6 diameters × 10 third corners = 60, and 12 square corners × 5 far sides = 60. A triangle can't have two right angles, so nothing is counted twice. Variant: 7 × 12 = 14 × 6 = 84. verify.py passes. Trap stories: 72 = 6 × 12 includes the two ends; 120 = 12 × 10 counts each diameter from both ends; 48 = 60 − 12 isosceles right triangles (diameter 0–6 with third corner 3 or 9, so 2 per diameter); 36 is framed as "what you'd get if". All are true as spoken. Demo triangle 1-3-7 has its square corner at 3 and side 1–7 is a diameter. The rectangle 1-3-7-9 is correct.
- **Spoken vs shown**: no leaks. 60 and the C ✓ first appear on sol1-count L6. "= 12" (traps L6) lands on "twelve" (frame 6538 checked). The sol2 "= 15" waits for "fifteen" (frame 4560 has no 15). 84 appears only on variant-answer L4. The figure has no lengths, so nothing on it can act as a ruler.
- **Packaging**: intro is 5.8 s; the card and choices are up at about 6 s. The name Xander and the hook wording are unique in hooks.txt. Title is 60 chars, ends "| AMC 8 Counting" and gives no answer. Chapters 0:00 / 0:56 / 2:15 / 3:00 / 3:49 / 4:25 are each ≥ 10 s and match timeline.json. "(Level 5 of 5)" is present, pinned_comment is present, meta.json is valid, duration is 4:47.
- **Thumb** "Xander Says 120?": 120 is choice E, which is wrong, and the thumb shows no 60 and no choice row. "?" marks it as doubtful, and nothing on the thumb points at 60 (no "half" or "double" word, no center dot). It shares no word with the title and reads well at phone size.
- **Recap L2 "both ends" ✗ chip**: viewed. It is in place, with no overlap.
- **Near-twins**: `octagon-right-triangles` has no video folder. `2026-12-14-hexagon-wide-corners` makes the same "equal diagonals that cut each other in half → rectangle" argument and has a "can't have two such angles, so none counts twice" line. Both are reworded here, not copied, and the visuals differ (12-gon, filled rectangles, square-corner-first). No action.

## Fixes

1. **MUST: traps L8 (Composition.tsx ~line 673), green "10" crosses the red card's border.** The "10" sits at `top: 74` under the struck 6, so it straddles the card's bottom edge (y ≈ 280–340 over the border at y ≈ 310). Fix: put it on the same baseline to the right of the struck 6 instead of under it. Change that span to `left: 70, top: 0` (fontSize 72), so the row reads "36 = 6 × ~~6~~ 10" inside the card (ends near x ≈ 1560, well inside the 1100–1860 card). Alternative: grow this one card to `h={210}`.
2. **MUST: try1 pause card (and try2 uses the same Countdown x=815), green "Comment your answer" pill overlaps the question card.** The pill spans x ≈ 526–1104 and the card starts at x = 1100. The ring's bottom (y ≈ 845) also touches the caption box (y ≈ 850). Fix in try1: move `<Countdown … x={815} y={620}>` to `x={790} y={600}`. If the pill is placed separately, also shift it left by 30 px so it ends before x ≈ 1070. Re-check the try2 frame afterwards (its card is on the right at x ≈ 550–940, so keep it clear there too).
3. **NICE: traps L6/L7 equation spacing.** Splitting the EqSplit parts breaks KaTeX's operator spacing, so the rows render as "6× 2" and "60 −12" (the minus is set as a unary sign). Fix: L6 parts `[T\`6\`, six]`, `[T\`\\times 2\`, two#1]`, `[T\`= 12\`, twelve]`. L7: `[T\`60\`]`, `[T\`{}-12\`]`, `[rc('= 48')]`; the leading `{}` restores binary spacing.
4. **NICE: sol1-angle L7, two filled triangles overlap.** The teal 1-3-7 and the orange 0-4-6 cross into a tangle. Fix: fade the 1-3-7 fill and edges to 0.25 opacity from `wd(scene, 6, 'backwards')`, so the second example reads alone. Keep its square mark faint.
5. **NICE: sol1-angle L4, row "corner angle = ½ × center angle".** It wraps to 2 lines and uses a "½" glyph, while the brief asks for `\dfrac`. Fix: split it into two KaTeX rows at 56 px: `\text{corner angle} =` and `\dfrac{1}{2} \times \text{center angle}`, at the same x = 1100.
6. **NICE: recap L1, the "⇔" between "right angle" and "diameter side" renders at about 24 px.** Fix: draw the arrow at ≥ 48 px (`fontSize: 56`), or replace it with the words "exactly when" at 48 px on the second row ("exactly when: diameter side").
7. **NICE (kid test): sol1-angle L4 states "half that arc's center angle" with no reason.** The rest of the solution hangs on this fact. Optional new line after L4, if a TTS pass happens anyway (no new numbers): "Why half? The center makes two equal-sided triangles with the corners." It would show the two radii from the center to corner 3 with equal ticks. Skip it if no re-voice is planned. The steps are otherwise sound.
8. **NICE (kid test): sol1-angle L3, "the arc between the other two corners" could mean either arc.** The visual highlights the correct far arc, so this is only a wording polish if lines are re-voiced anyway: "Each corner looks across the far arc between the other two corners."

## Fixed
1. done: traps L8 green "10" now beside the struck 6, inside the card.
2. done: try1/try2 Countdown to x=790 y=600, pill to x=785; clear of the question card.
3. done: EqSplit parts re-split ("6" + "\times 2", "60" + "{}-12").
4. done: first triangle fades to 0.25 from the L7 "triangle" word (FadeG).
5. done: two rows, "corner angle =" and dfrac, size 64; rows below moved down (400/500/610, label 730).
6. done: recap "⇔" replaced by two rows "exactly when:" / "diameter side" at 64.
7. skipped: no re-voice (narration unchanged).
8. skipped: no re-voice (narration unchanged).
