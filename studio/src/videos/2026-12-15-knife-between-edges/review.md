# Review: 2026-12-15-knife-between-edges (Opus, independent)

Math: re-solved blind. The faces through CD cut parallel to CD and the faces through AB cut parallel to AB. AB ⟂ CD, so the slice is a rectangle with sides x and 6 − x. x(6 − x) = 8 gives sides 2 and 4, and the diagonal is √20 = 2√5 (choice 3). verify.py passes. The variant (edge 8, area 15) gives sides 3 and 5, so √34. Sol 2 (36 − 16 = 20) is correct. Every trap line is true as spoken: the square of area 8 has diagonal 4, the middle square is 3 by 3 with diagonal 3√2, the height is 6√(2/3) = 2√6, and 2 + 4 = 6 is more than the diagonal.
Leaks: none. "rectangle", the right-angle marks, x / 6 − x, 2 and 4, 20 and 2√5 all appear on their own lines. The variant shows no 3, 5 or 34 before its answer. Packaging: the intro is 7.5 s (192 + 9 frames), and the card and choices are up by about 8 s. The chapters are 0:00 / 0:49 / 2:50 / 3:24 / 3:48 / 4:27, each at least 10 s. The title is 56 chars. The thumb hook shares no word with the title, has no answer and reads at phone size. Length is 4:47. The pinned comment is there, meta.json is valid, and the description has "(Level 5 of 5)".

## Fixes

1. **MUST: sol1-shape L3–L4 (`∥ CD` tag on PQ).** The upper `∥ CD` chip covers the orange **Q** label (in the full frame at 2035, the chip spans about x 600–770, y 395–480, and Q sits at about (585, 440)). Move that chip so its left edge is at least 40 px right of the Q label and it stays left of edge AC: centre ≈ (720, 420) in this view. Re-check it against AB and dashed AD, which run above it.
2. **MUST: hook wording (intro L1).** "Alistair slices a wooden tetrahedron, keeping his knife level with two opposite edges." is very close to `cheese-cube-cut` ("Kenji slices a cheese cube through two opposite corners"). It also echoes `octahedron-level-slice` ("Slice this octahedron level, between two triangle faces"). Re-voice it as:
   "Alistair saws a wooden tetrahedron, his blade matching two opposite edges." (11 words, no size claim, no method)
   Change the intro chip "Knife level with" to "Blade matches" and keep the AB / CD chips. Update the hooks.txt row.
3. **MUST: variant-answer L1 (shown == said).** "add to eight" (frame 30) and "multiply to fifteen" (frame 81) are spoken while the left side is still empty. Both rows only fade in at "three" / "five" (frames 145+). Add `x+y=8` at `wf(scene,0,'eight')` and `xy=15` at `wf(scene,0,'fifteen')` (y 200 / 300). Then put `3+5=8` and `3\times5=15` below them at three+2 / five+2 (y 400 / 500), or morph x → 3 and y → 5 in place. No 3 or 5 may show before "three".
4. **NICE: sol1-solve L1.** The line opens with "Area eight", but no 8 is on screen until "equals eight" at the end. Put a small amber "area 8" label inside the rectangle (centre 1400, 330, 52 px) from frame 0 of the scene, removed at `four`.
5. **NICE: sol1-solve L2.** `2\times4=8` starts at four + 16, which is after the line ends (frame 162 > 159), so it lands during L3. Start `2+4=6` at `four` and `2\times4=8` at `four + 6`.
6. **NICE: traps strikes.** The "4" chip's strike starts at 'area eight' + 20, which falls after the card is gone (line 111 frames), so 4 is never struck. Use `t(0,'square with')`. The 3√2 strike is also late (not on at 93 % of L2): use `t(1,'gives')`. `Strike` width uses `tex.length > 6 ? 230 : 100`, so on `3\sqrt{2}` / `2\sqrt{6}` the red bar runs about 110 px past the chip on the left. Size it to the chip (about 130 px).
7. **NICE: traps L4 card.** All the content sits in the top half (y 340–570) and the lower half of the card is empty. Move the whole group down 130 px (chips to y 470 / 610, rectangle to 1070–1430 × 520–700, labels with it). The green "4" label sits on the red dashed top side: raise it 24 px.
8. **NICE: off-scale margin before the pause.** PR is safe against every ruler. The drawn long sides PQ / RS, measured against AD, read about 4.68–4.69, and the midpoint between 2√5 and 2√6 is 4.686, so it is a coin-flip. Move the pre-pause slice to CP = 0.7: P (1133, 654), Q (812, 562), R (787, 583), S (1108, 676). This puts PQ at about 4.86 against AD, and no drawn side or PR reads nearest 2√5 against any edge (checked). Update `sliceAt(0.9)` in intro, question, asked, try1, the variant figure and Thumb, plus `sliceFor` (start 0.7, +1.3), `X_PRE` in verify.py and brief.md.
9. **NICE: sol1-shape L3, the lower `∥ CD` tag** sits on edge CD itself, so it reads as a label for CD rather than RS. Move it to just below CD (centre ≈ (640, 740) in that view, still above y 860).
10. **NICE: kid test, sol1-shape L3.** It says "the cut runs parallel to C D" but not why. If L3 is re-voiced anyway, use: "Faces A C D and B C D contain C D, so the cut there runs parallel to C D." Keep "In the other two, parallel to A B." as its own line, or leave the line as it is.
11. **NICE: sol1-sides, the S label** (dx 34, dy 34) sits across edge BC near CD. Use dx 44, dy 0 so it sits right of the S dot, clear of BC and CD.

## Fixed
1. done: sol1-shape upper `∥ CD` chip moved to (725, 385), clear of Q.
2. done: hook re-voiced ("Alistair saws a wooden tetrahedron, his blade matching two opposite edges."), chip "Blade matches", script.md and hooks.txt row appended; intro 7.5 s kept.
3. done: variant-answer shows x+y=8 at "eight", xy=15 at "fifteen", 3+5=8 / 3×5=15 below at three/five +2; lower rows shifted.
4. done: amber "area 8" label in the rectangle until "four".
5. done: 2+4=6 at four, 2×4=8 at four+6.
6. done: strikes at 'square with' / 'gives', bar width 130 for long chips.
7. done: traps "6" card group moved down 130 px, "4" label raised 24 px.
8. done: pre-pause slice CP 0.7 everywhere (intro, question, asked, try1, variant, Thumb, sliceFor), verify.py X_PRE, brief.md.
9. done: lower `∥ CD` tag at (640, 740).
10. skipped: L3 re-voice (not needed; would shift line cues).
11. done: S label dx 44, dy 0 in sol1-sides.
