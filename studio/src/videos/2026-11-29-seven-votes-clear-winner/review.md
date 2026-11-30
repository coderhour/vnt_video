# Review: 2026-11-29-seven-votes-clear-winner

Verdict: **FIXES: 2 MUST + 4 NICE.** The math is correct.

Math: I re-solved it without looking at the builder's work. There are C(9,2) = 36 ordered results. The only shared top is (3,3,1),
in 3 orders, so 36 − 3 = **33 (B)**. Solution 2 gives Maya 1+2+3+4+1 = 11 wins, and 11 × 3 = 33. Variant: 55 results, minus
(4,4,1) ×3 and (3,3,3), leaves **51**. `verify.py` passes. Each trap story is true as spoken (36 = no cross-out, 35 = one
order, 34 = two orders, 30 = "4 or more" → 10 × 3). No answer leaks: the slots stay empty until the reveal lines, the ✓ comes
on "Thirty-three!", the variant's 51 shows only after its pause, and the reveal captions hold no answer. There's no figure, so
the off-scale check doesn't apply.
Packaging: the question and choices are on screen at 7.6 s, and the intro is 7.6 s. The hook is a real-world setup and doesn't leak.
The title is 57 chars and follows the format. The thumb "Who's on Top?" shares no key word with the title and reads at phone size.
The description has its chapters, each ≥ 10 s, and "(Level 5 of 5)". `pinned_comment` is there, and the video runs 5:45.

1. **MUST** – sol2 L1: the caption is 101 chars and wraps to 3 lines. Split it into two lines:
   - "Here's another way: count the winning results directly."
   - "Say Maya wins. How many votes could she have?"
   Hang `hdr` (`wf(scene, 0, 'count the winning')`) on the new line 0 and the crown (`'maya wins'`) on the new line 1, and
   shift every later `w(i, …)` index in `Sol2` by +1. In `L(7)`, `L(8)`, `m`, `el` and `fn`, 7 becomes 8 and 8 becomes 9.
2. **MUST** – sol2, all lines: the crown on the mini Maya card (`Ballot cx={1680} y={110} scale={0.4}`) sits on top of the
   "AMC 8-style · Level 5" badge. Change it to `y={150}`. The table header is at y = 228 and its right edge stays at x ≈ 1390,
   so the cards at x ≈ 1460+ stay clear. Re-check the frame at the sol2 L1 end.
3. **NICE** – sol2 L5: the struck chips (1, 3), (3, 1) and the label "3 isn't < 3" are shown but never said (shown ≠ said).
   The list also leaves out (0, 4) and (4, 0) without a word. Re-voice the line as two lines:
   - "With three, they split four, each getting less than three."
   - "A three or a four is too many, so only two and two works: one way."
   Change the label text to "3 or 4: too many" and time it to `'too many'`. Keep the "each < 4" label on L4, because it is spoken.
4. **NICE** – sol2 L6: the line skips Maya getting 0 or 1 votes. Change it to "With two or fewer, she can't win:
   two plus two plus two is only six." On screen, the red row pill "2" becomes "≤2". The chip `"can't win"` stays.
5. **NICE** – variant-answer L3: the "3-way tie" tag on the mini ballot (scale 0.6) renders at about 34 px, under the 48 px
   minimum. Either put `<Label x={100} y={420} size={52} color={RED} weight={900}>3-way tie</Label>` in the left column
   (above the `3, 3, 3` chip) and drop the `tags` entry, or raise the Ballot scale to ≥ 0.86 for that line. The same applies to the
   traps L6 mini-ballot counts (scale 0.45 → about 38 px). Those counts repeat the `Maya 3 / Sam 2 / Theo 2` row, so drop the
   `phases` on that Ballot and keep only the crown.
6. **NICE** – publishing: `2026-11-29-ann-gets-most` (same batch) is nearly the same problem: "more than anyone else", count
   ordered splits. Space the two apart in the publish schedule.

## Fixed
1. done: sol2 L1 split into two lines, cues re-indexed.
2. done: crown card moved to y=150.
3. done: sol2 L5 re-voiced as two lines; label "3 or 4: too many" timed to 'too many'.
4. done: sol2 old L6 now "With two or fewer, she can't win..."; row pill "≤2".
5. done: "3-way tie" is a 52 px left-column label; traps L6 mini-ballot keeps only the crown.
6. skipped: publish scheduling, not a code fix (space apart from 2026-11-29-ann-gets-most).
