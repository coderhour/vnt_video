# Review: 2026-12-15-two-circles-most-area (Opus reviewer)

Math re-solved blind: k = x + y from (3-k)^2 + (2-k)^2 = k^2 gives k = 5 - 2√3; the height caps a radius at 1, so the max is at x = 1,
y = 4 - 2√3, and the total is (1 + 28 - 16√3)π = (29 - 16√3)π ≈ 4.04 (choice 3). Every trap is true as spoken: equal radii give
(37-20√3)π/2 (the minimum); radius 3/2 gives (53-28√3)π/2; all of k to one circle gives (37-20√3)π; both are > 6; half the answer is
the average. Variant: k^2 - 34k + 145 = (k-5)(k-29), k = 5, radii 4 and 1, total 17π. `verify.py` re-run: ALL OK (drawn pre-pause
total 3.748 is nearest choice 2, not the answer). The builder's change "5 + 2√3 > 2" is better than the brief's "> 8": it matches the spoken "k is at most 2".
No answer leak: the line 9 end still of sol1-split shows no total and no ✓; 17π shows only on variant-answer L5; the pause cards show the figure.
Packaging: intro 7.1 s; card and chips by ~7.4 s; duration 6:09; chapters 0:00/1:18/2:26/3:31/4:15/4:58/5:53 match timeline.json (all ≥ 10 s);
title 60 chars; the thumb hook "Grow One, Shrink One?" shares no word with the title and leaks nothing; "(Level 5 of 5)", the pinned comment and valid JSON are all present.
Hook and the name "Hugo" are distinct in hooks.txt. Near-twin coins-jammed-box: nothing copied (only the shared helpers and the stock
"Hi, I'm Vantee." and "Comment your answer…" lines are the same; the "centers one radius in" wording is reworded, not copied).

## Fixes

1. NICE: sol1-split L8 caption reads "Add one² for the big circle". Caption digits turned "one squared" into "one²". Add a caption
   override for that line: "Add 1² for the big circle, and multiply by pi. The largest total area is". The same "one" vs digit
   mismatch appears in "9 and one give 82" (sol1-split L2), "k minus one" (L6), "16 plus one" (variant-answer L5) and
   "the other is one" (variant-answer L3). Override those captions to use "1".
2. NICE: sol1-split L8 row `(4 - 2\sqrt{3})^2 = 16 -16\sqrt{3} +12` renders with unary-minus spacing ("16 −16√3 +12") because
   the parts are split into separate KaTeX pieces (Composition.tsx ~l.523). Give each piece a leading `{}` (e.g. T`{} - 16\sqrt{3}`,
   T`{} + 12`) so the − and + get binary-operator spacing.
3. NICE: sol1-sum L4: the orange box around `x + y` in the row `x + y = k` runs into the "=" ("x + y= k"). Add ~12 px of right
   padding to the box, or move the `= k` part 16 px right.
4. NICE: traps L3/L4: the red "can't fit" label sits on the red-tinted overflow cap, so it has low contrast. Give it a white pill
   (background rgba(255,255,255,0.92), radius 14, padding 0 14px, like the "across"/"up" tags), same position and size.
5. NICE: variant-answer L2 "since 29 is far too big" gives no reason. Without changing the audio, add a small row under the struck
   `k = 29`: `k \le 4 + 4 = 8` (each radius ≤ half the width) at the word "big". This is after the try2 pause, so it leaks nothing.
   Optionally also show `(8 - k)^2 + (9 - k)^2 = k^2` before the quadratic in L1 (on "so"), so the step matches the main solution.
6. NICE: variant-answer L5: the confetti burst covers the "17" of the big `17\pi` at the end still. Start the burst at the right edge
   of the 17π text (x + 140 px) or put it behind the text (z-order).

## Fixed
1. done: caption overrides in narration.json ("1²", "9 and 1", "k minus 1", "the other is 1", "16 plus 1"); audio unchanged.
2. done: `{}` before the - and + pieces in the sol1-split L7 row.
3. done: `= k` pushed right (thin spaces) so the orange box no longer touches the "=".
4. done: "can't fit" now sits on a white pill (SVG rect behind the text).
5. done: added `k <= 4 + 4 = 8` beside the struck k = 29 at "big" (optional (8-k)^2 row skipped).
6. done: confetti moved to x = 1640, clear of "17π".
