# Review: 2026-11-29-square-wedged-triangle

Reviewer: independent (Opus), 2026-11-29. Stills: every line at 90 %, plus the thumb.

**Math: OK.** I re-solved it without the script: h = 3√3, s + (√3/2)s = 3√3 gives s = 6√3/(2+√3) = 12√3 − 18 ≈ 2.785 (E).
Solution 2 (gap = s/√3, 6 = s + 2s/√3) is right. Variant: s(1 + √3/2) = 6 gives s = 24 − 12√3 ≈ 3.215. Right.
Every trap story checks out as arithmetic: B = s with side 3 = 6√3 − 9; C = 6/(1+√3) = 3√3 − 3 (the gap taken as (√3/2)s);
D: gap √3 gives 6 − 2√3 ≈ 2.54 < 3; A = 2√3/(2+√3) = 4√3 − 6 (inradius √3 used as the height). `verify.py` passes. The off-scale
pre-pause figure measures 2.60 against the labelled base, which is nearest D, so there is no leak.

**Packaging: OK.**
- The intro is 7.2 s. The full question card is up at 7.2 s and the choices at 9.7 s (question L2).
- The hook ("guess first") is distinct from every other hook in hooks.txt and leaks nothing.
- Title: 51 chars, hook first, ends "| AMC 8 Geometry". The thumb's "How Wide Is It?" shares no word with the title, reads at phone size and shows no answer.
- Description: has the chapters (each ≥ 10 s; the shortest is the variant chapter at 19 s), "(Level 5 of 5)" and the pinned comment.
- Duration is 5:35.

## Fix list

1. **MUST: sol2 L3–L4, false rule (wording + screen).** The lines say "short side" / "long side" for the legs. But the
   longest side of a 30-60-90 triangle is the hypotenuse (2s/√3 > s), so "Its long side is s" is false as spoken. Re-voice:
   - L3: "Each gap is the short leg of a thirty-sixty-ninety triangle. Its long leg is s, the side of the square."
   - L4: "The long leg is root three times the short leg, so each gap is s over root three."

   Update the `captions` keys to match ("30-60-90", "√3"). On screen (Composition.tsx l.497), change the row to
   `\text{long leg} = \sqrt3` / `\cdot\,\text{short leg}`, and re-key the `wd` phrases.
2. **MUST: sol2 L3, the "30°" label sits inside the green square** (`Tag x={X(F,886)} y={Y(F,530)}`). It reads as if it marks
   the square's corner, and the 30° corner has no arc. The 30° angle lies between the vertical leg and the slanted side,
   to the left of x = 820.8. Fix:
   - Add an arc at the top corner inside the `G from={wd(scene,2,'each')}` group:
     `<path d={`M ${gx} ${gt.sy + 40} A 40 40 0 0 1 ${gx - 20} ${gt.sy + 34.6}`} .../>`
   - Move the label outside, up and to the left of the vertex: `x={X(F,770)} y={Y(F,450)}`, size 48.
3. **MUST: math under 48 px (`\tfrac`).** Switch to `\dfrac` and re-space the rows:
   - sol1-solve L1 row `vc(T\`\tfrac{\sqrt3}{2}s\`)` (l.423): move the rows to y = 140 / 270 / 350, and the "×(2−√3)/(2−√3)" to y = 365.
   - variant-answer L1 row (l.629): add `\,` after `s+`, and move rows 2/3 to y = 300 / 400.
   - sol2 gap labels `\tfrac{s}{\sqrt3}` (l.492–493): use `\dfrac` at size 48, at `Y(F,832)`.
   - traps B / A `\tfrac12`, `\tfrac13` (l.545, l.576): use `\dfrac`.
4. **MUST: variant-answer L4, the confetti covers the revealed answer** (`Confetti x={1500} y={700}` lies on top of "12√3").
   Move it to empty space right of the row: `x={1790} y={600}`. The answer row spans about x 1010–1660, y 630–730.
5. **MUST: try1, the countdown ring runs under the caption box.** Its bottom is at about y 923, more than 860 (`Countdown x={1300} y={695}`), and
   it can't move up because the chip row ends at about y 440. Shrink it instead: wrap it in
   `<div style={{position:'absolute',inset:0,transform:'scale(0.82)',transformOrigin:'1300px 440px'}}>…</div>`.
   Its bottom then lands at about 836.
6. **MUST: traps B / D / A, the stories are stated as fact.** The bank has no `choice_notes`, and SKILL §6 says to word these as "what
   you'd get if". Re-voice and update the captions:
   - B (L2): "Choice B, six root three minus nine, is half the answer. You'd get it using side three, half the base, instead of six."
   - D (L5): "Choice D, six minus two root three, is what you'd get by guessing the square is three tall, so each gap is root three."
   - A (L8): "You'd get it by using root three, the distance from the center to the base, as the whole height."

   Check that the `wd()` cues still find 'half', 'took' (change it to 'using'), 'guessing', 'each', 'root' nth=1 and 'using'.
7. **NICE: traps A L8, a kid jump.** Nothing says why the center sits √3 above the base. Add one line after L8: "The center is
   one third of the way up, and one third of three root three is root three." On screen, show `\tfrac13 \cdot 3\sqrt3 = \sqrt3`
   as a `\dfrac` row at (CX+40, 660).
8. **NICE: sol1-solve L2 / variant-answer L2, a skipped row.** The voice says "Double everything" but the doubled row never
   shows. Add `2s + \sqrt3\,s = 6\sqrt3` (variant: `= 12`) as the first part at wd(…,'double'). Then `(2+\sqrt3)s` lands at 'pull'.
9. **NICE: sol2 L6, the "same!" claim has no working.** Make the Solution 2 row `\sqrt3\,s + 2s = (2+\sqrt3)\,s = 6\sqrt3`.
10. **NICE: sol2 L5, the gap labels vanish** exactly when "6 = s + 2s/√3" uses them (`to={end(4)}`, l.492–493). Change to `to={end(5)}`.
11. **NICE: shown before spoken (about 2.5 s).**
    - sol1-height L3: split `h^2 = 6^2 - 3^2` into `h^2 =` at 'height', `6^2` at 'six', `-3^2` at 'minus'.
    - sol1-top L3: split `\text{height } 3\sqrt3 = \dfrac{\sqrt3}{2}\cdot 6` into `height 3√3` at 'three' and `= √3/2·6` at wd(2,'root',1).
12. **NICE: the brace label "3√3" touches the brace tip** in sol1-solve and recap (`Tag x={X(F,1365)}`, tip at 1318). Use `X(F,1395)`.
13. **NICE: traps D, the red √3 gap labels sit on the dimension-line end ticks.** Move them to `Y(F,880)`. In traps A L8, the red √3 at
    `X(F,1160)` crosses the triangle's right side. Use `x={X(F,1015)} y={Y(F,673)}` with `bg`.
14. **NICE: question-card prose under 48 px.** It is 42 px in asked/try1 and 44 px in the try2 VCard. It's legible, but below the 48 px rule.
    If there's room, use 46–48 with w=1800.

## Fixed
1. done: sol2 L2-L3 re-voiced "short leg / long leg"; captions, on-screen row and wd phrases updated.
2. done: 30° arc added at the top corner; label moved outside up-left (X(F,770), Y(F,450)).
3. done: all \tfrac -> \dfrac (sol1-solve, variant-answer, sol2 gap labels at size 48, traps B/A); rows re-spaced (sol1-solve 110/290/375, ×-row 390, bottom rows 560/660; variant 150/345/440; B/A eq at 320).
4. done: variant-answer confetti moved to x=1790, y=600.
5. done: try1 countdown wrapped in scale(0.82); bottom now clears the caption.
6. done: traps B / D / A re-voiced as "what you'd get"; captions updated, 'took' cue -> 'using'.
7. done: new traps L8 ("The center is one third of the way up…"), dfrac row (1/3)·3√3 = √3 at (CX+40, 635) (not 660: it clipped the card).
8. done: "2s + √3 s" row shown at 'double', "(2+√3)s" at 'pull' (sol1-solve, variant-answer); those rows at size 50 to stay inside x 1880.
9. done: sol2 same-row is now √3 s + 2s = (2+√3) s = 6√3 (size 50).
10. done: gap labels now last to end(5).
11. done: h² = / 6² / − 3² split at height / six / minus; "height 3√3" at 'three', "= √3/2·6" at the 2nd 'root'.
12. done: brace label X(F,1385), size 52 (so it clears the brace tip and the RX rows).
13. done: red √3 gap labels at Y(F,880); traps-A red √3 at X(F,1015), Y(F,673) with bg.
14. done: question-card prose 46 px (asked / try1 / try2 VCard).
Voice: tts --check all match, name_check ok, words.json regenerated, meta.json chapters re-copied, verify.py passes; stills.mjs: no FAILED, all 13 sheets read.
