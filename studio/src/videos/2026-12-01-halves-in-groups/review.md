# Review: 2026-12-01-halves-in-groups

Verdict: **FIXES 0 MUST + 5 NICE**

What I checked and found fine:
- **Math.** I solved it blind first. Group n holds a/b with a + b = n + 1, and the spot is a. The half k/2k sits at spot k of group 3k − 1. 5/10 is spot 5 of group 14, after 91 fractions, so it is at place 96 (choice B). The variant 4/12 is spot 4 of group 15, after 105 fractions, so place 109. `verify.py` passes.
- **Trap stories, as spoken.** 59 = 55 + 4 (the 4th half). 142 = 136 + 6 (the 6th half). 101 = 91 + 10. 110 = 91 + 14 + 5. All are true.
- **Solution 2.** The hops are 9k + 1 = 10, 19, 28, 37, landing on places 2, 12, 31, 59, 96. The claim "skips groups 2, 3, 4: 9 fractions" is right.
- **No answer leak.** 96 appears only as a choice chip until sol1-count L5. "91 + 5" has no result before then. 109, 105 and 4/12 appear only in variant-answer. Nothing is drawn to scale, so there is no off-scale issue.
- **Packaging.**
  - Intro is 6.1 s, and the question card and choices are up at 6.1 s.
  - Total length is 5:57.
  - Every chapter is at least 18 s, and the meta chapter times match timeline.json.
  - The title is 60 characters, puts the hook first, ends with "| AMC 8 Sequences" and does not give the answer.
  - The thumb hook "Which Place?" shares no key word with the title and shows no answer.
  - The description has "(Level 5 of 5)" and the pinned comment is present.
  - The hook is distinct in hooks.txt and makes no size claim.
  - "Vantee" is said only in the name line.
- **Captions and timing.** Every caption is 2 lines or fewer. Visuals are timed to words with `wd()`. Items that looked "late" in the 90%-of-line stills, such as "= 59" or "place 12", appear on the word that says them.

## Fixes

1. **NICE: asked L2 (Composition.tsx, the reading-order arrow).** The orange path is drawn straight through the tile numerals of 1/1, 1/2 and 1/3, which hides the fractions it is meant to point at. Route it through the gaps instead. Run it down the 10 px column gap left of the tiles, then right along the row gaps between rows. Alternatively, keep the current path at `opacity 0.35` and `strokeWidth 5`, which is the "faint arrow" the brief asks for.

2. **NICE: sol1-halves, the "half" column (COLS.half = 920, ROWY step 128).** The five stacked `\dfrac`s (1/2, 2/4, 3/6, 4/8, 5/10) nearly touch top to bottom. With no row lines, the column reads as a ladder of digits "1 2 2 4 3 6 4 8 5 10". Fix it with thin grey row separators, for example a 2 px `#e2e5ee` line at y = ROWY[i] + 118 spanning x 895–1860. Moving to ROWY = [200, 335, 470, 605, 740] also works, and the green card would then sit at y = 732, h = 128, still above 860.

3. **NICE: traps L1 and L2 (cards 59 and 142), the counts' "where from".** 55 and 136 appear with no source. Add a small grey label under each sum row (48 px, `C.muted`), with no narration change. Put "groups 1 to 10" under `55 + 4 = 59` at (cx(0), CardY + 395). Put "groups 1 to 16" under `136 + 6 = 142` at (cx(1), CardY + 395). Move the "need the 5th" and "one too far" pills down to CardY + 470.

4. **NICE: traps L6 (the green line in the 110 rebuttal card).** "fifteen means group 14, not group 15" mixes a spelled-out number with digits. Change it to "15 means group 14, not group 15".

5. **NICE: Thumb.** The orange "1/2 ?" chip touches or overlaps the top-right corner of the 2/1 tile in row 2. At phone size they merge into one shape. Move the chip about 70 px right and 20 px up so it floats clear of the staircase, for example right of the 1/1 tile, centred over the gap above 2/1. Also check that its `\dfrac` keeps a visible fraction bar.

(Optional, not counted: in variant-answer, the L2 row "4/12, 4 + 12 = 16, group 15, spot 4" fades out at L3. L4 says "4 steps into group 15", so keeping a small "group 15 · spot 4" pill visible through L3 and L4 would help the kid follow. It is safe: the pill shows no result.)

## Fixed
1. asked arrow: done (strokeWidth 5, opacity 0.35).
2. sol1-halves row separators: done (2 px grey lines between rows).
3. traps "groups 1 to 10 / 16" labels: done; pills moved to CardY + 470.
4. traps L6 "15 means group 14": done.
5. Thumb chip: done (moved right/up, clear of staircase, fraction bar visible).
Optional variant-answer pill: skipped (not counted).
