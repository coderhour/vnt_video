# Review: 2026-12-14-triangle-grid-dots (Opus, fresh)

Math: OK. Re-solved blind: interior points satisfy x, y >= 1 and 21x + 20y < 420, so column x holds 20 - x dots, and
19 + 18 + ... + 1 = 190. Pick's rule cross-check: 210 - 42/2 + 1 = 190. Variant (12, 9): 11 x 8 = 88, 2 dots on the slant,
(88 - 2)/2 = 43 (Pick's: 54 - 24/2 + 1 = 43). verify.py prints "answer 190 variant 43 OK". All four trap stories are true
as spoken (210 = area, 209 = 190 + 19 upper-row dots outside, 200 = 20 x 20 / 2, 180 = (380 - 20)/2). The sandwich
argument is exact: at whole x the upper row is x/20 above the side and the lower row is 1 - x/20 below it.
Packaging is OK: the question card and choices are up at 6.2 s, the intro is 6.2 s, the video runs 5:17, every chapter
lasts at least 10 s, the title is 57 chars, the thumb shows no answer and reads at 320 px, and pinned_comment is present.
Dmitri never gives a count, so the thumb hints at no choice, and no answer leaks before a pause.

## Fixes

1. **MUST — hook wording clashes with a same-day video** (`intro` L1 + `hooks.txt`). "Dmitri dares you: count every grid dot
   inside his triangle before he does." has the same "<Name> dares you:" opening as `2026-12-14-ones-twos-by-twelve`
   ("Yusuf dares you: build…"). It is also the same "race a rival" idea as `2026-12-14-tile-square-frame` ("Can you beat Dina?").
   New line (11 words, story setup, no size claim, no method, no choice ruled out):
   **"Dmitri drew a triangle on graph paper. How many dots hide inside?"** Change the intro pill "Dmitri's dare" to
   "Dmitri's triangle" and drop the stopwatch. The recap sign-off can stay.
2. **MUST — thumb repeats a same-day "beat the rival" thumb** (`Thumb`, Composition.tsx line 825). "Beat Dmitri's Count"
   sits next to tile-square-frame's "Can You Beat Dina?". Dmitri also never counts anything in the video, so the thumb promises
   a rival count that never appears. Replace it with **"How Many Hide?"**, with "Hide" in red. It shares no word with
   the title and echoes the new hook. Drop the stopwatch.
3. **MUST — overlapping KaTeX rows** (`sol1-slant` L4, Composition.tsx lines 441–442). The `20 - \dfrac{1}{20}` denominator
   collides with the "2" numerator of the next row. Move the second `Eq` from y=370 to y=430, and move the "just above the
   side = outside" label from y=540 to y=600. Check that the label still sits above y 860.
4. **MUST — the figure contradicts the line "it slips just under every dot in this row"** (`sol1-slant` L3–L4). In the zoom, the
   red upper-row dots (r 6 + 3 px stroke) look as if they sit ON the purple side at x = 1..5, because the gap is only x/20 of a unit.
   The brief's "tiny gap arrows" are missing. Fix: during L4, shrink the upper-row dots to r 4 with no stroke. Then zoom further
   (about 5x) onto x 0..2, y 18..21, so the 1/20 and 2/20 gaps are visible, and draw a short red vertical tick from each dot
   down to the side, labelled with nothing new. Zoom back out at `sol1-sandwich` L1 as now.
5. **NICE — "1" not shown when spoken** (`sol1-count` L1, "down to one"). The column-19 label "1" appears only on L2. Show it on
   L1 at the word "one", together with 19 and 18.
6. **NICE — "2" not shown** (`variant-answer` L3, "lands right on two dots"). Add a small tag "2 dots on the edge" beside
   (8, 3). Also keep the "12 and 9 share a factor of 3" row on L3 (right now it vanishes and leaves a hole between `11 × 8 = 88`
   and the "drops 3 for every 4 across" row), or move that row up into the gap.
7. **NICE — wording copied from a near-twin** (`traps` L2). "But area counts unit squares, not dots." almost repeats
   `2026-12-01-slanted-parallelogram-dots` ("But area counts squares, not dots."). New: **"Area measures space. We need dots,
   and that's a different count."**
8. **NICE — odd pill wording** (`sol1-sandwich` L4). "2 rows: upper outside" → **"upper row: outside"**, in red, so it mirrors
   "lower row: inside ✓".
9. **NICE — query test** ("AMC 8 lattice points triangle"): "lattice" appears only on description line 4. Start line 3 of the
   description with "AMC 8 lattice points practice problem: dots inside a right triangle, …" so it lands in the first 3 lines.

## Fixed
1. done: intro line now "Dmitri drew a triangle on graph paper. How many dots hide inside it?" (added "it": TTS heard "Dimitri" on the exact wording), pill "Dmitri's triangle", stopwatch removed; hooks.txt row appended.
2. done: thumb "How Many / Hide?" (Hide in red), stopwatch removed; checked at 1280x720.
3. done: second Eq moved to y=430, label to y=600 (clear of captions).
4. done: upper-row dots shrink to small solid red (no stroke), camera zooms ~5.7x onto x 0..2, y 18..21 during L4 (mapper z>1 second stage), red ticks to the side kept; sandwich zooms back out from the zoomed state.
5. done: "1" label already appears on the word "one" (L1); verified on a late-line still.
6. done: "2 dots on the edge" chip at the word "two"; "12 and 9 share a factor of 3" row now stays through L3.
7. done: traps L2 = "Area measures space. We need dots, and that's a different count." (cues re-keyed to 'measures').
8. done: pill "upper row: outside".
9. done: description line 3 starts "AMC 8 lattice points practice problem: ..."; chapter 4:01 corrected.
