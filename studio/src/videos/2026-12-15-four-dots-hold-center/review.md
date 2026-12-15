# Review: 2026-12-15-four-dots-hold-center (Opus, independent)

Verdict: FIXES 0 MUST + 3 NICE.

Math: re-solved blind. Gaps g1..g4 >= 2, sum 12; centre strictly inside <=> every gap < 6 (a gap of 6 = diameter side; a gap >= 7
is impossible since the other three use >= 6). Patterns 5322 (12), 4422 (6), 4332 (12), 3333 (1) = 31 lists; 12 x 31 / 4 = 93 (C).
Sol 2: 6222 adds 4 -> 35 lists -> 105 no-neighbour sets; bad = 6 diameters x 2 sides = 12; 105 - 12 = 93. Variant: 552 (3) + 543 (6)
+ 444 (1) = 10; 10 x 12 / 3 = 40. verify.py prints OK. All four trap stories are true as spoken (31 = lists, 105 = keeps the 12 on-a-side
sets, 99 = 105 - 6, 81 = 105 - 24).

Checked and fine: no answer leak (no 93/✓/372 before sol1-start, no 40 or variant lists before variant-answer, Example A gaps 3,2,4,3
in the intro are not a ruler: equally spaced points, no lengths); every spoken number appears on or just after its word (spot frames
3320, 4605, 5072, 8735 confirm "12", "= 1", "= 372", "= 1 order" arrive with the voice; the line-end contact sheets catch them a few
frames early); the slide in sol2 L5 steps dot to dot through 12 valid bad sets, ×12 lands with "twelve" (the ×1–×11 tally is the
SKILL §5 counter, not a spoken claim: no fix); question card + choices by 6.4 s, intro 5.3 s; captions ≤ 2 lines; nothing below y 860;
pause cards show the figure; trap ✗ on header chips; title 59 chars, thumb "Hold the Middle?" shares no key word, no answer, reads at
phone size; chapters match timeline (0:57, 3:04, 3:49, 4:17, 4:37, 5:00), recap 18.8 s, total 5:20; pinned_comment present; hook
unique in hooks.txt.

## Fixes

1. NICE (kid test, "where from"): sol1-orders L2, "Four, four, two, two: six ways" has no visual reason for 6. In `Orders`, beside the
   "= 6" label (x 1420, y 305) add a 3-row × 2-column mini grid of the six orders `4422 4242 / 4224 2442 / 2424 2244` (PERMS tile
   style, font 48, tiles 150×64, left = 1560 + col·165, top = 290 + row·80; it clears the "= 12" label, which ends near x 1530),
   tiles stepping in from wf(scene,1,'six') at 5 frames each, end = wf(scene,1,'twelve') so the grid is gone before 4,3,3,2's count.
   For 4,3,3,2 a word suffices: reword L2 to "Four, four, two, two: six ways. Four, three, three, two: twelve, like before. All threes: just one."
   (re-voice that line only).
2. NICE (near-twin wording): asked L1 "Careful: it's a circle, so the twelfth point and the first are neighbors too." copies the
   structure of 2026-12-01-round-table-committee asked L1 ("Careful: the table is a circle, so seat ten and seat one are neighbors too!").
   New line: "The circle wraps around: point twelve sits right next to point one." Labels 12 / 1 and the red arc stay as they are
   (start the "12" label at 'twelve', the "1" at 'one', the arc + "neighbors too" at 'next').
3. NICE (near-twin wording): sol1-center L2 "A shorter gap keeps the center on the inside of its side." echoes 2026-10-30-polygon-center
   ("the center stays on the inside of that side"). New line: "Half the circle is six steps. With a shorter gap, that side passes the center by."
   Keep the "center stays inside" label and the ✓ (retime both to 'shorter').

## Fixed
1. done: sol1-orders L2 re-voiced ("twelve, like before"); six-orders mini grid (4422 ... 2244) steps in from 'six' to 'twelve'.
2. done: asked L1 -> "The circle wraps around: point twelve sits right next to point one."; labels/arc retimed to 'twelve' / 'one' / 'next'.
3. done: sol1-center L2 -> "...With a shorter gap, that side passes the center by."; label + check retimed to 'shorter'.
Voice check all match, name_check ok, words.json rewritten, chapter 0:56 in meta.json, all sheets read, no FAILED, no text under 48.
