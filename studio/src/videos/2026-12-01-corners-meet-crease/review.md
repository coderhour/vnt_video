# Review: 2026-12-01-corners-meet-crease

Reviewer: independent Opus pass (fresh context). verify.py: ALL CHECKS PASS (crease 15, variant 45; pre-pause
820x400 sheet reads 8.7 / 13.4 → nearest 10 / 12, variant 800x380 reads 25.2 / 39.9 → never nearest 45).
Blind re-solve: P=(0,0), Q=(16,12), crease = perpendicular bisector through M=(8,6), direction (−3,4); from M it
meets y=12 at x=3.5 and y=0 at x=12.5 (both inside 0–16) → length 2·√(4.5²+6²) = 15. Diamond: x=12.5, area 150,
½·20·RS=150 → RS=15. Variant 48×36 = 3× → 45. All steps valid.

Packaging OK: intro 6.6 s, card + choices from 6.6 s; duration 5:43; chapters 0:00 / 0:50 / 2:12 / 3:56 / 4:36 /
4:57 / 5:27, each ≥ 10 s and matching timeline; title 57 chars, hook first, ends "| AMC 8 Geometry", no answer;
thumb "Corner Meets Corner" shares no word with the title, readable at phone size, off-scale crease (reads ≈10/≈16),
no answer; description has "(Level 5 of 5)"; pinned_comment present. No answer leak found before any reveal.

## Fixes

1. **MUST — name rename (batch clash): Ravi → Lionel.** intro L1 → "Lionel folds his paper so two far corners touch.
   How long is the crease?" Re-voice that line (tts.py), update the caption, and the hooks.txt row for this slug.
   (Ravi is not in the bank prompt, so rename, don't drop.) meta/thumb don't contain the name.

2. **MUST — traps L5/L6 story is backwards as spoken.** "folded the top edge onto the bottom … then P lands on the
   top left corner": P is ON the bottom edge, so folding the top edge down leaves P where it is (the top-left corner
   lands on P). Fix by folding the other way:
   - L5 → "Sixteen is what you'd get if you folded the bottom edge onto the top. That crease is sixteen long."
     (caption "16 is what you'd get if you folded the bottom edge onto the top. That crease is 16 long.")
   - card 4 tag "top edge onto bottom" → "bottom edge onto top". L6 stays as is (now true). Check P's flip arc on
     card 4 goes from bottom-left up to top-left (it should already).

3. **MUST — sol2-area L2–L4: the "4 steps × 5" chip covers the denominator 2 of `½`** in
   `area = ½ × 20 × RS` (row y=340; chip `<Chip x={960} y={470}>` sits on the dfrac's "2", visible in every still
   from L2 on). Fix: move the chip right of the fraction: `x={1320} y={470}` (the "2" spans about x 1210–1250).

4. **MUST — sol2-area L5: the "When to use it" Note (y=730, 2 lines) runs to y ≈ 880, under the caption box**
   (its 2nd line is cut). Fix: shift the right-panel rows up: area-1 row y=210, area-2 row y=310, chip (after #3)
   `x={1320} y={440}`, `10 × RS = 150` y=530, `RS = 15` y=620, Note y=700 (ends ≈ 850). Confirm with a full-scale
   still at the end of L5 that the Note ends above 860 and nothing touches the ½.

5. **MUST (kid test) — sol1-turn L3/L4: two numbers without their "where from".** "climbs six" (why 6?), "four and a
   half across" (why 4.5?), and "M is eight from each side, so the crease ends on the top and bottom" (the 4.5 < 8
   comparison is never said). Reword (no new answer info, 7.5 / "9 across" still never appear):
   - L3 → "M is halfway up, so half the crease climbs six. Six up is one and a half steps: four and a half across."
     (caption "M is halfway up, so half the crease climbs 6. 6 up is 1.5 steps: 4.5 across."; show "1.5 steps"
     under the "6 up" label on the word "half"; it is ~95 chars, keep to 2 lines)
   - L4 → "M is eight from each side, more than four and a half. So the crease ends on the top and bottom edges."
     (caption "M is 8 from each side, more than 4.5. So the crease ends on the top and bottom edges."); add
     "4.5 < 8" to the green Note on "more".

6. **NICE — sol2-diamond L2: say why crease points are equidistant.** → "Every point on the crease stays put in
   the fold, so it's as far from P as from Q. So P R equals R Q. Call that length x." (caption ≈ 100 chars; if it
   wraps to 3 lines, split after "from Q.").

7. **NICE — KaTeX spacing.** `3 \text{ steps} \times` renders "3 steps× 5"; `3 \times 15 = 45` renders "3× 15= 45";
   the split row `256 −32x +x² +144` has uneven operator spacing (each EqSplit part starting with "−"/"+" is typeset
   as a unary sign). Use `\text{ steps } \times` / `{} - 32x` / `{} + x^2` (empty group before the operator) in
   sol1-answer, sol2-x row 2 and variant-answer rows.

8. **NICE — near-twin wording (2026-11-17-fold-rectangle-a-to-c).** Visual routes differ (staircase, diamond area), but
   three trap phrasings are near-copies of the twin's: "Fold along it, and P doesn't move", "runs across the crease,
   not along it", "fold the left edge onto the right". Vary: e.g. traps L1 → "Twenty is the diagonal P Q itself.
   Fold along that line, and P just stays where it is."; L2 → "Ten is half the diagonal, P to M. That piece crosses
   the crease at a square corner; it isn't the crease." (sol2-x's Pythagoras equation is inherent to the problem; fine.)

9. **NICE — thumb hook close to another batch thumb.** "Corner Meets Corner" vs 2026-11-29-grid-whole-diagonals
   "Corner to Corner?". Consider "Where's the Fold?" or "Find the Fold Line?" (no shared word with the title).

## Fixed
1. done: Ravi -> Lionel (intro L1 re-voiced; hooks.txt row updated).
2. done: traps L5 "bottom edge onto the top", card 4 tag + cues updated.
3. done: "4 steps x 5" chip moved to x=1320.
4. done: sol2-area rows shifted up (210/310/chip 440/530/620, Note 700); Note ends above the caption.
5. done: sol1-turn L3/L4 reworded, "1.5 steps" label and "4.5 < 8" note added.
6. done: sol2-diamond L2 reworded (shortened to keep the caption at 2 lines): "Crease points stay put in the fold, so each is as far from P as from Q. ... Call it x."
7. done: KaTeX spacing (`{}` before leading operators, `\mathrel{\times}` for trailing x).
8. done: traps L1/L2 reworded away from the twin's phrasing.
9. done: thumb hook now "Where's the Fold?" (Thumb + hooks.txt).
Description chapters re-copied (5:35 recap); duration 350.7 s; verify.py passes; all stills read.
