# Review: 2026-11-29-painted-cube-staircase (independent, SKILL §8)

Verdict: **FIXES 1 MUST + 7 NICE**. The math is correct. There is no answer leak, and the packaging passes.

## What I checked

- **Math.** I re-solved it blind using side-view open counts. Middle slice: (1,1)=3, (2,1)=1, (3,1)=1, (4,1)=2, (2,2)=2, (3,2)=0, (4,2)=1, (3,3)=2, (4,3)=1, (4,4)=3. That gives three 2s in the middle slice and four 1s in each outer slice: 3 + 4 + 4 = 11 (D). `verify.py` gives OK: 11 (D), variant 16.
  - Variant: the middle slice has (2,2), (3,3), (4,4) and (5,1), so 4. Each outer slice has (2..4,1) and (5,2..4), so 6. Total 4 + 6 + 6 = 16. ✓
  - Traps as spoken:
    - "9 if the bottom stayed dry" is true: the middle slice gets 3 (col 1, (2,2), (3,3)) and each outer slice gets 3 ((4,1..3)), so 9.
    - 3, 8 and 12 match the bank's `choice_notes`.
  - Solution 2's neighbour counts (1,3,3,2 / 2,4,3 / 2,3 / 1) are right: three squares have 2, four have 3.
- **Leaks.** "makes…" and then "Eleven!" are separate lines. ChoiceRow D turns green on the word "eleven". The variant has no "= 16" before its own line. The pause cards show no answers.
- **Packaging.**
  - Intro is 7.6 s. The question card and choices fade in at 7.6–7.9 s.
  - Chapters fall at 0:00 / 1:02 / 3:18 / 4:03 / 4:34 / 5:02 / 5:32, and every chapter is at least 20 s.
  - Duration 5:53. Title is 58 chars: hook first, ends "| AMC 8 Geometry", no answer. The description follows §7 and includes "(Level 5 of 5)". `pinned_comment` is present.
  - The thumb "Pull It Apart?" shares no word with the title and reads at phone size.
- **Captions.** Every caption is 2 lines or fewer, and nothing falls below y ≈ 860.

## Fixes

1. **MUST: sol1-slices, the "front / middle / back" arrows point at the wrong slices.**
   - **Problem.** `anchor(s)` aims each arrow at `P(4, s+0.5+(s-1)*gap*ex, 0.5)`, the bottom-right of slice s. With `gap = 2`, that point is hidden behind the slice in front of it:
     - the "back" arrow tip, about (803, 505), lands on the **blue middle** slice's front face (x 597–937, y 326–666);
     - the "middle" arrow tip, about (916, 607), lands on the **purple front** slice (x 725–1065, y 428–768).
   - Viewers see "back" pointing at the middle slice and "middle" pointing at the front one. The three slices also overlap into a tangle, and this is Solution 1's key picture.
   - **Fix.** Spread the slices so they no longer overlap, then aim each arrow at a cube you can see in its own slice:
     - In `Slices`, use `EXF = { u: 70, x0: 760, y0: 820 }` and `gap = 5`. Each slice then shifts (−210, −168) px, so its tall column clears the next one.
     - Set the arrow and label target to the top cube of the slice's tall column on its own front plane: `const anchor = (s) => P(4, s + (s-1)*gap*ex, 3.5)`.
     - Move the "front/middle/back" labels and "10 cubes" to x ≥ anchor.x + 40 at the same y.
     - Re-render a still at the end of sol1-slices line 0. Check that every arrow tip touches its own colour (front purple, middle blue, back purple) and that the back slice stays below y ≈ 120.
   - `Middle` reuses `gap = 2` with `MF`. Apply the same gap there too (see item 2).

2. **NICE: sol1-middle and sol1-total, the 3-D middle slice is mostly hidden behind the pale front slice.**
   - The green "bottom cube of the tall column" (key `'3,0'`, turned green at "Two!" in line 5) can't be seen at all in 3-D. Only the map shows it.
   - **Fix.** In `midStyle`, give the y=0 slice `{ c: 'pale', o: 0.3 }` and the y=2 slice `{ c: 'pale', o: 0.6 }`, or reuse the larger gap from item 1. In `Total`, pass `o: 0.35` for non-green cubes of the y=0 slice so all 11 greens show.

3. **NICE: intro, the "Noah" chip (x 160, y 200) is an orphan.**
   - It's a name in a pill that never comes back and that the question doesn't use.
   - **Fix.** Delete `<Chip … >Noah</Chip>` from `Intro`. The spoken hook is fine as is.

4. **NICE: sol1-slices line 1, the "front = back" chip pops on the very last word ("twins").**
   - It is visible for only about 1 s before the scene cuts.
   - **Fix.** Start it at `wf(scene, 1, 'front and back')`.

5. **NICE: sol2 lines 0–2, the right half of the screen is empty for about 22 s.**
   - The side-view map appears only at line 3, and lines 1–2 ("needs two more neighbors in the side view") talk about it before it is there.
   - **Fix.** Start the `SideMap` at `L(1)` with no values. Keep the values sweeping in at "write", as now.
   - Also align `1 + 3 = 4` with `2 + 2 = 4`: EqSplit x 490 → 420, and move it to y 470 next to its label, matching the middle-cube row.

6. **NICE: traps line 3, "11 + 1" appears about 20 frames before the line starts (`wf(scene,3,'twelve') - 20`).**
   - It is visible during card C's tail, and "eleven plus one" is never spoken.
   - **Fix.** Start both parts at `wf(scene, 3, 'twelve')`. Optionally extend line 4 to "But that cube shows its left, its top and its right. Three faces, not two. That's eleven plus one." This only works if it stays within 2 caption lines. Otherwise drop "11 + 1" and show only "= 12".

7. **NICE: variant-answer line 0, the variant skips column 1 and the column-5 top.**
   - A kid may wonder why "the tops of columns two, three and four" leaves out column 1 and the top of column 5. The map leaves those squares blank.
   - **Fix.** Give squares `'1,1'` and `'5,5'` `val: '3'` (no green) at `c2`. Change line 0 to: "Middle slice first. The tops of columns two, three and four each show left and top. Three cubes." (unchanged), and append to line 1: "Column one and the very top still show three." Caption check: split it into its own line if it passes 2 lines.

8. **NICE: packaging bookkeeping.**
   - `hooks.txt` lists the thumb hook as "Just Two Sides?", but `Thumb` renders "Pull It Apart?". Update the log. "Pull It Apart?" is the better pick: it shares no word with "2-Face" in the title.
   - The thumb's pulled-out cube floats over a staircase with no gap, so it reads as an extra cube. Optionally drop the top cube of column 2 from the drawn Stair (a `style` with `o: 0` for x=1, y=0, z=1) so the "?" cube visibly came from somewhere.
   - `narration.json` `title` and the `script.md` heading still say "AMC 8-Style Level 5". Sync them with `meta.json` `title` (not published, cosmetic only).

## Fixed

1. done: slices spread (EXF u70/x0 760/y0 690, gap 5), arrows and labels aimed at each slice's own tall column; "front = back" chip moved clear of the labels.
2. done: middle/total 3-D slices made translucent (y0 0.3, y2 0.6; Total y0 0.35), so the green bottom cube shows.
3. done: Noah chip removed.
4. done: "front = back" chip now starts at "front and back".
5. done: Sol2 side map starts at line 1; 1 + 3 = 4 aligned with 2 + 2 = 4 (both x 540, wider than the review's 420 so the label no longer collides).
6. done: "11 + 1" starts at "twelve".
7. partly done: squares 1,1 and 5,5 now show 3 (open edges) in the variant map at "three cubes"; narration not changed (no voice re-roll), so the line-1 sentence was skipped.
8. done: hooks.txt thumb hook "Pull It Apart?"; thumb Stair drops the column-2 top cube; narration.json title and script.md heading synced to meta.json. poster.jpg not re-exported.
