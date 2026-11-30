# Review: 2026-11-29-zigzag-bend-bisectors (independent, SKILL §8)

Verdict: **FIXES 5 MUST + 5 NICE**. The math is correct.

## Checked and OK
- **Math**: I solved it blind (helper line through P gives top + bottom = 84, the Z angles at Q give x = 42). On the bank figure
  the top angle is ≈ 30° and the bottom ≈ 54°, so AQ makes 15° and BQ makes 27°, and 15 + 27 = 42. `verify.py` passes everything.
  Sol 2 is right: E is on ray BD, angle AEB = top (Z), angle BPE = 96, and the outside angle 84 = bottom + top. Variant: 105 / 3 = 35.
  Every trap story is true as spoken (84 = no halving, 96 = 180 − 84, 21 = halving twice, 48 = (180 − 84) / 2).
- **Leaks**: none. The ✓ and green 42 appear on "Forty-two" and the 35 badge appears at the line end. The figure is off-scale: x is drawn 51°,
  which is nearest 48 (a wrong choice), and the variant x is drawn 45°. So nothing measured points at 42 or 35.
- **Packaging**: the intro is 6.3 s, and the card and all five choices are up at ≈ 6.6 s. The title is 53 chars, hook first, ends "| AMC 8 Parallel Lines",
  and has no answer. The thumb hook "84° at P. At Q?" shares no key word with the title. The description has line 1, the skill-check link,
  "(Level 5 of 5)", and 7 chapters, each ≥ 10 s. `pinned_comment` is present. Duration is 4:57.
- Captions are ≤ 2 lines, and spoken numbers match what is shown in every other scene.

## Fix list

1. **MUST: sol1-halve, last two EqSplit rows collide with the rows around them.**
   The `\dfrac{1}{2}` fractions are taller than the 135 px row pitch. The "2" of "AQ keeps ½ top" touches the "1" of the BQ row.
   The "2" of the `x = ½ × 84° = 42°` row (y 630) is half hidden behind the choice row (y 766), right at the reveal.
   Fix: set `HALF = T`\tfrac{1}{2}`` (line 76) so every row is one text line high, and keep the y values.
   If you keep `\dfrac`, use rows at y = 220 / 330 / 440 / 560 at size 52, and move `ChoiceRow` to y = 800.
   (The builder's last edits to this scene were never re-stilled. This is the result.)

2. **MUST: sol2, the "When to use it" label is clipped by the caption.**
   "You'd rather spot a triangle than draw a new line." wraps to 2 lines at y 752, size 50. Its second line ("draw a new line")
   runs under the caption box (past y ≈ 860).
   Fix: move the `When to use it` chip to y = 650 and the Label to y = 725, at size 48. The text should also match the voice (item 3).

3. **MUST: sol2 L6, the pill words ≠ the spoken words.** The voice says "…spot a triangle, instead of drawing a new line."
   The Label says "…than draw a new line." Fix the Label text: `You'd rather spot a triangle, instead of drawing a new line.`

4. **MUST: sol1-split / sol1-halve / variant-answer, the dashed helper line runs through the "84°" (and "105°") label.**
   The label sits on the bisector of angle APB, which is almost exactly the horizontal through P, so the line strikes it out.
   Fix: in `Bends`, add a `dy` prop and pass `dy={48}` (label moved just under the helper line, still left of the arc). Use it in `Split`
   (or only from `wf(scene,1,'helper')` on) and in `Halve`. Do the same for the 105° `Txt` in `VarFig` when it is used in `VarAnswer`.
   Alternative: give these `Txt` a background-coloured halo (`paintOrder: 'stroke'`, stroke = page bg, width 12).

5. **MUST: sol1-split L1 onward and sol1-halve, the "top" / "bottom" labels sit at P, not at the angles they name.**
   `bis(V1, A, Rm, P, 205, 0.75)` puts "top" right beside P, just above the 84° arc, and "bottom" just below P. The green and purple wedges
   are far away at A and B. Before the Z step, a kid reads "top" / "bottom" as names of the two pieces of the bend at P. That is exactly
   the claim the scene is about to prove.
   Fix: put each label next to its own wedge, outside the segments, so AQ and BQ never cross them.
   "top" just above line m, right of A's arc: screen ≈ (300, 172). "bottom" just below line n, right of B's arc: screen ≈ (335, 632).
   Same coordinates in both scenes, and the red "?" follows each label (+66 / +110 px x).

6. **NICE: thumb, the hook names P and Q, but the thumb figure has no P / Q labels.**
   Add `P` (next to the P dot, left of the arc is taken, so put it above-right) and `Q` labels at about 60 px. Or change the hook to
   "84° here. There?". Keep the labels: they match the hook in the video.

7. **NICE: sol2 L5 → "→ halve it, as before" chip is never spoken, and Solution 2 never says it lands on 42.**
   Either re-voice L5 as "An outside angle equals the two far inside angles added: the bottom angle plus the top angle. Halve that, as before."
   or remove the chip.

8. **NICE: sol2 L3, "why 180?" is unexplained.** "Its inside angle at P is one hundred eighty minus eighty-four" relies on A, P, E being
   one straight line, and nothing says so. Re-voice: "Now look at triangle P B E. A, P and E make a straight line, so its inside angle at P is one hundred eighty minus eighty-four, ninety-six."
   Add a small "A–P–E straight" tick or a highlighted A…E line at that moment.

9. **NICE: near-twin overlap with `2026-11-29-exterior-half-lines` (same batch).** Its sign-off is "Keep chasing angles!", and this one's is
   "Happy angle chasing!". Its title opens "Exterior Angles Halved:", and this one opens "Two Angles Cut in Half:". Viewers who see both get two
   look-alike cards. Fix: change recap L3 / `SignOff text` to "…sketch a zigzag between them. Happy zigzagging!" (and re-voice that line).
   Change the title to `Zigzag Cut in Half: Find x | AMC 8 Parallel Lines` (49 chars, no shared word with the thumb).
   (`2026-10-31-bisector-parallel` is a different problem and packaging, so no overlap there.)

10. **NICE: kid wording, "bend".** In everyday speech, "the path bends 84°" means it *turns* 84°, which would make angle APB 96°.
    That reading is exactly the 96 trap. The asked scene does define it ("x is the bend at Q", with "bend at P = 84°"). Still, consider
    asked L1 "So the corner at P is eighty-four degrees, and x is the corner at Q." (and `\text{corner at } P`), while the hook stays as is.
    Optional.

## Fixed
1. done: HALF is now `\tfrac`, the last rows of sol1-halve no longer collide (also `\tfrac` in the variant's last row).
2. done: sol2 "When to use it" chip / label moved up (y 640 / 714, size 48, halve chip y 552); clear of the caption.
3. done: Label text now matches the voice ("…spot a triangle, instead of drawing a new line.").
4. done: `dy={48}` on the 84° label in Split / Halve and on the 105° label in VarAnswer.
5. done: top / bottom labels (and the red "?") sit next to A's and B's wedges (TOPXY / BOTXY).
6. done: P and Q labels added to the thumb.
7. done: sol2 L5 re-voiced ("Halve that, as before."); the chip is keyed to "halve".
8. done: sol2 L3 re-voiced ("A, P and E make a straight line, so…"), A-P-E highlighted on "straight".
9. done: recap L3 / SignOff "Happy zigzagging!", title "Zigzag Cut in Half: Find x | AMC 8 Parallel Lines" (narration.json, meta.json, hooks.txt row).
10. done: asked L1 "So the corner at P is eighty-four degrees, and x is the corner at Q." (card text: corner at P / Q).
Duration 5:03; chapters re-copied into meta.json. mp4 still pending.
