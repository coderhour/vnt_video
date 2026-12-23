# Review: 2026-12-21-circle-over-corner-arcs

Verdict: **FIXES 2 MUST + 4 NICE**. Math correct.

Checked:
- **Math.** Re-solved without looking: 36 + (12 − r)² = (6 + r)² gives r = 4, and 144 − 18π − 16π = 144 − 34π (B).
  - Variant: 144 + (12 − r)² = (12 + r)² gives r = 3, and 288 − 72π − 9π = 288 − 81π.
  - verify.py passes.
  - Every trap story is true as spoken: E = 16π only; D = 9π + 16π; C uses r = 3 (18π + 9π) and the real circle bottoms out at height 12 − 4 − 4 = 4; A = 36π.
- **Off-scale.** The intro figure measures 265 × 295 px (ratio 1.11) with a drawn r of about 4.64 against the "12" top ruler and the "6"/"6" bottom labels. That reads as 5, not 4. No vertical label. No radius segment before the pause ("?" / "r = ?" only).
  - The variant's drawn r is about 3.65, which reads as 4, not 3. The variant's arcs stop short of the top, as the brief intends.
- **Packaging.**
  - The intro is 5.2 s.
  - The card and choices are up at 5.2 s.
  - The title is 60 chars and has no shared word with the thumb ("What's Left Gray?").
  - The thumb shows no answer.
  - Chapters are 0:00 / 1:10 / 2:49 / 3:33 / 4:20 / 4:43 / 5:23, each at least 10 s.
  - "(Level 5 of 5)" is present.
  - pinned_comment is present and meta.json is valid.
  - The video runs 5:36.
- **Results on screen ≥ 2 s.** `= 144 − 34π` row 3.3 s, `= 288 − 81π` row 3.1 s, `r = 4` row + chip 2.1 s, `r = 3` stays to the end of the scene.

## Fixes

1. **MUST – sol1-area L3 (Composition.tsx `Choices`, green state).** When chip B turns green, its content `144 − 34π ✓` is wider
   than `CW = 316`. The chip overflows both sides: the letter **"B" disappears** (you see a green sliver) and the ✓ is clipped at the
   right edge (frame 5082). Fix: drop `T\`\;\checkmark\`` from the Tex and draw the ✓ as its own element in the green state.
   Use a 56 px white-on-`OK` circle, `position:absolute; right:-22px; top:-26px`, inside the chip div, with the chip div `overflow:visible`.
   Also reduce `gap` to 8 in the green state. Then check that "B" and the ✓ are both visible at frame 5082.

2. **MUST – traps L4 ("…dips down to height four", `Composition.tsx` ~line 661).** The `height 4` pill starts at `dips` (frame 7304),
   which is about 1 s before "four" is spoken (7335). The number is shown before it is spoken. Fix:
   - start the pill at `wf(scene, 3, 'four')`;
   - change its `end` from `L[4]` to `wf(scene, 4, 'one hundred forty-four')` (7398), so it stays about 2.1 s;
   - extend the green bottom dot to the same frame (`f < L[4]` → `f < wf(scene, 4, 'one hundred forty-four')`).

   It sits on the figure, not in the card, so it doesn't clash with the A header. The red A circle comes at `whole`, later.

3. **NICE – traps L2 (D card).** `= 25π` in the row `9π + 16π = 25π` appears at the last "pi" (6875) and is gone at `L[2]` (6900).
   That is 0.8 s. (25π itself is already on screen in `144 − 25π`.) Fix: start `= 25π` at `wf(scene, 1, 'plus')` (25π was already
   spoken on this line).

4. **NICE – variant-answer L6 and sol1-area L3 strong beats.** The green `288 − 81π` chip appears at the line end and is up for only
   48 frames (1.6 s). The green B chip is up for 59 frames (2.0 s).
   - Start the variant `Chip` at `wf(scene, 5, 'pi')`.
   - Start `greenAt` for B at `wf(scene, 2, 'pi')`.
   - Keep `Chime` and `Confetti` at `end`, so the chime still lands after the spoken number.

   Both chips then stay up about 2.6 s.

5. **NICE – intro hook wording.** "How big is …?" repeats today's `lionel-uphill-numbers` hook ("How big is his haul?") in hooks.txt.
   It also repeats the near-twin `2026-11-29-circle-in-the-gap` ("How big is the marble?"), which has the same key idea.
   Suggested line (10 words, no size claim, no method): **"Kurt's top circle hugs two corner arcs. Lock in its radius!"**
   If you take it, update hooks.txt and re-voice only intro L1.

6. **NICE – try1 pause figure.** The figure is drawn at 15 px/unit (about 180 × 200 px), so it is small next to the 5-s countdown.
   Fix: in `Pause`, use `mkG(1470, 22)` with `oy` set so the figure's bottom is at least 30 px above the countdown ring's top.
   Keep it off-scale (h = 13.4) and keep the purple "?".

## Fixed
1. done: green B chip no longer includes the check in the Tex; separate 56 px circle check (right -22, top -26), gap 8, overflow visible; B and check both visible.
2. done: "height 4" pill and green dot start at the spoken "four", end at "one hundred forty-four" (line 4).
3. done: `= 25π` starts at "plus" in line 1.
4. done: green B chip starts at "pi" (sol1-area L3); variant `Chip` at "pi" (L6); Chime/Confetti stay at end.
5. done: intro now "Kurt's top circle hugs two corner arcs. Lock in its radius!" (tts check, name_check, words.py run; hooks.txt row appended, script.md and meta chapter 3:34 updated).
6. done: try1 figure moved up and set to mkG(1492, 16) at oy 326 (kept off-scale, purple "?"); a larger figure collided with the "Pause & try it!" label and header, so only slightly larger.
