# Review: 2026-11-29-eight-dot-right-triangles (independent, SKILL §8)

Verdict: **FIXES: 2 MUST + 6 NICE**. No math errors.

## Checks that passed
- **Math**: I solved it blind. A right angle at a paired dot forces the third dot straight across: 8 × 3 = 24. A right angle at
  the single dot P = (x, 1) with (a, 0) and (b, 0) needs (a−x)(b−x) = −1, so a = x ± 1. Only the 2 middle dots of each row
  work: 4. Total 28 (D). Variant: 14 × 6 = 84, plus 5 × 2 = 10 slanted, total 94. `verify.py` passes ("answer 28 (choice D),
  variant 94"). The claims in case 2 are exactly true: one leg vertical gives an acute angle at P; legs leaning the same way
  give an acute angle; 1 + 1 steps gives 45° + 45°; any leg 2 or more steps over makes the angle > 90°. The rectangle count
  (6 × 4) and the stories for traps B, E and A (A: 3 × 4 tiny + 4 slanted = 16) are all true.
- **No leak**: 28, the ✓ on D and "24 + 4" first appear in sol1-count. 94, 84 and 10 first appear in variant-answer. The
  reveal numbers are their own lines ("28! That's choice D.", "94!"), and the chime plays at the end of each. Before the pause
  the screen shows one flat-and-upright triangle and no counts. Off-scale: nothing is labelled. The grid uses square cells
  everywhere, including the thumbnail.
- **Packaging**: the intro is 6.8 s. The question card and choice chips fade in at about 7.3 s (question scene, frame 14). The
  title is 56 chars, puts the hook first and ends "| AMC 8 Geometry". The thumb hook "Find Them All?" shares no key word with
  the title, reads at phone size and shows no answer. The description has a hook, a link, a search line with "(Level 5 of 5)"
  and 7 chapters, each ≥ 10 s (the shortest, "Your turn", is 17.4 s). pinned_comment is present. The video runs 5:16. The hook
  wording differs from every hook in hooks.txt.
- **Visual**: every caption fits on 2 lines or fewer. No text is under 48 px and nothing sits below y ≈ 860. I found no
  clipping or overlap.

## Fixes

1. **MUST — variant-answer L2, "5" is shown before it is spoken.** The label `2nd to 6th dot: 5 per row` appears at `t2nd`
   (L2: "…second through sixth dots"), but "five" is first said on L3. Fix: split the label in two. Keep
   `<Label x={100} y={680} start={t2nd} …>2nd to 6th dot</Label>`. Add a second violet label for `: 5 per row`, placed right
   after it on the same baseline (x ≈ 100 + width of "2nd to 6th dot", about x = 420), with
   `start={wf(scene, 2, 'five per')}`.

2. **MUST — traps L3 (choice C) states a wrong-choice story as fact.** "Choice C, 26, is 24 plus 2: slanted ones on one row
   only." The bank has no note for C, and SKILL §6 (batch-2 lessons) says such stories must be worded "what you'd get if…".
   Fix: split it into two lines:
   - "Choice C, twenty-six, is what you'd get counting the slanted ones on one row only."
   - "That's twenty-four plus two. Flip them over for two more!"

   Re-voice both lines, then re-run `tts.py --check`. In `Traps`, every scene line index after 2 moves up by 1: `starts`,
   `ends`, the `wf(scene, 3|4|5|6, …)` calls and the at() calls. `tC` = `wf(scene, 3, 'twenty four plus two')`, and
   `tFlip` = `wf(scene, 3, 'flip')`. Leave the visuals as they are.

3. **NICE — sol1-case2 L9, and the 4-slanted views in sol2 L5, traps B L2, C and E: the four slanted triangles overlap into an
   X lattice.** All four drawn together read as a mesh of many small triangles, so a kid can't easily count "4" in it (SKILL
   §5: no overlapping copies that turn into a mesh). Fix for case2 L9: drop the ghost of the top pair from 0.25 to 0.1, and
   fade the first bottom triangle to a 0.1 ghost when the second one enters, so only one triangle is ever at full strength.
   Then, at `t_four`, add a row of 4 small purple triangle icons (64 px each, like `RecapIcon` 'slant') at x ≈ 1000–1400,
   y ≈ 520, next to `2 + 2 = 4`. In sol2 L5 and traps B L2 / E L4, show the same 4-icon row by the text and keep the
   triangles on the grid at fill 0.05 / stroke 4.

4. **NICE — sol2 L3: the 6 rectangles flash past too fast.** They play at frames 81–157 of the line, each fully visible for
   about 0.6 s, and their ghosts pile into a 3-square outline. A kid can't see 6 different rectangles. Fix: start the first
   group at `wf(scene, 2, 'columns')` instead of at "three", give each rectangle 22 frames (`s = base + k * 22`, `e = s + 20`),
   and lower `ghost` to 0.12. Put a small step counter next to the `3 + 2 + 1` row ("1…6", 48 px, teal) so each flash has a
   number.

5. **NICE — the same triangles have two names.** "flat-and-upright" is used everywhere except sol2 L2 ("Every straight-sided
   right triangle…") and variant-answer L1 ("Straight-sided first…"). A kid may think these are a third kind. Fix: re-voice
   those two lines as "Every flat-and-upright triangle is a rectangle with one corner dropped." and "Flat-and-upright first:
   fourteen dots, six others in its row each. Fourteen times six is eighty-four."

6. **NICE — sol1-case2 L7 and sol2 L3: some spoken numbers never appear on screen.** "2 steps over" (case2 L7) and "2 of the 4
   columns" (sol2 L3) are said, but no "2" is shown. Fix: case2 L7, put a small grey bracket labelled "2" under the
   bottom-row span from (460, 480) to (860, 480) at y ≈ 530, shown with `start={wide}`. Sol2 L3, change the label to
   `pick 2 of 4 columns` (same slot, x = 560, y = 560).

7. **NICE — traps L4 (choice E): the picture doesn't show the mistake.** The line says "giving all 8 dots a slanted triangle",
   but the screen shows only the 4 real slanted triangles plus amber rings. Fix: at `tE + 40`, draw a dashed red would-be
   triangle at each end dot, for example top-left `[g(0,0), [g(0,0)[0]-200, 600], g(1,1)]`, mirrored for the others, with
   `dash`, fill 0.04 and stroke 4. One leg of each runs off the grid, which also sets up L5.

8. **NICE — sign-off line repeats another video.** "…See you soon!" is also the sign-off of `2026-11-29-mirror-domino-board`
   (hooks.txt). Fix: recap L3 → "Draw a dot grid of your own and test every corner. Happy dot hunting!" (re-voice, captions
   follow).

Minor, no action needed: on sol1-case1 the violet ring (r = 34) on the corner dot hides most of its square-corner mark (size 30).
Moving the mark out (size 40) or the ring in (r = 28) would make it readable.

## Fixed
1. done: variant-answer "5 per row" is its own label, shown at "five per".
2. done: traps C split into two lines (what you'd get / 24 plus 2, flip), re-voiced, indices shifted; "26 = 24 + 2" now shows in order.
3. done: case2 L9 ghosts 0.1 with one full-strength triangle at a time; 4-icon slanted row in case2, sol2 L5, traps B and E (RX moved to 1160 so the E dashed triangles clear the text).
4. done: sol2 L3 rectangles start at "columns", 22 frames each, ghost 0.12, "rectangle k" counter.
5. done: "flat-and-upright" wording in sol2 L2 and variant-answer L1.
6. done: case2 L7 bracket "2" under the span (y 640, under the chip); sol2 label "pick 2 of 4 columns".
7. done: traps E dashed red would-be triangles at the 4 end dots.
8. done: recap sign-off "Happy dot hunting!".
Minor: done (case1 ring r 24, mark size 40). meta.json chapters re-copied; words.json regenerated; verify.py passes; duration 321.7 s.
