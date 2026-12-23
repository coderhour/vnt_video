# Review: 2026-12-21-only-one-triangle

Math: re-solved blind. Counts by perimeter 1–11: 0,0,1,0,1,1,2,1,3,2,4, and the +1-ladder covers 9–20, so the answer is **4 (C)**.
Variant (all sides different, 1–12): 9, 11, 12, so the answer is **3**. verify.py: ALL OK. Every trap story is true as spoken (D 5: 3,4,5,6,8;
B 3: 3,4,5; A 2: 5,8; E 6). Sol 2 recipes are right (8 and 5 collide; 7 and every perimeter from 9 on give two).
Packaging is OK: the question and choices are up at 7.5 s, the intro is 7.5 s, the hook leaks nothing (Jules is a new name and the wording is distinct in hooks.txt),
the title is 58 chars, the thumb "Bigger Loop, Fewer?" shares no word with the title and has no answer, the chapters match timeline.json (all ≥ 10 s),
"(Level 5 of 5)" and pinned_comment are present, and the length is 5:49. Before the pause, nothing shows a 4 except the strip cell label and the C chip. Intro sides: 1,3,3 / 2,2,3 / 2,3,3 are correct.
No copied visuals from perimeter-thirty-obtuse (its strip is a longest-side range strip, with different wording).

## Fixes

1. **MUST: sol1-rule L1–L2, wording copied from near-twin `2026-10-30-perimeter-24-triangles`** (its `rule` lines: "The two shorter
   sides must add up to MORE than the longest side…" / "If they only tie, the triangle squashes flat into a line."). Re-voice:
   - L1: "Welcome back! The test: short side plus short side must beat the longest."
   - L2: "Just equal? Then there's no corner, it lies flat. One, one and two do that."
   (The visuals stay the same: the rule card text "short + short > longest" still matches.)

2. **MUST: sol1-list L1, the stale label.** "too small for a triangle" (Label at x 960, y 450, start "can't") stays on screen above Tri(1,1,1)
   while "Perimeter three: one, one, one. That's one!" is said, so it reads as if 1,1,1 is too small. Add
   `end={wf(scene, 0, 'perimeter three')}` to that Label.

3. **MUST: asked L1, "2 → no" is on screen < 1 s.** "two" is the last word (223 of 234 frames) and the chips end at `L2`. In `Asked`,
   change `ex`'s Chip `end={L2}` to `end={w[0]}`. The chips then stay until the first 2,2,3 triangle starts (~3 s after "two").

4. **MUST: sol1-list L7, perimeter 10's triangles are on screen ~0.5 s.** "three, three, four" ends at frame 265 of 270, and `win(6)`
   ends at `Ls[7]`. Split the window: keep `PC n={10}` plus the a10/b10 triangles and labels until `Ls[7] + 60`. The perimeter-9 parts still end at `Ls[7]`.
   This doesn't collide with L8: PC 11 replaces PC 9 top-left, the 1,5,5 / 3,4,4 triangles sit left, and the "at least two" chip starts at the end of the line.

5. **MUST: traps L4, cell 8's badge is false.** If flat ones count, perimeter 8 has THREE (2,3,3, plus flat 2,2,4 and flat 1,3,4).
   The badge shows "2". In `Traps` marks, change `{ n: 8, k: '2', at: w4b[2] + 8, … }` to `k: '2+'`. Narration ("eight gains two, two, four")
   stays, since it's true as said.

6. **MUST: traps L5, cell 6's ✗ is on screen ~0.6 s.** "two, two, two" ends 8 frames before the line ends, and the mark has `until: L[5]`. Change both
   x-marks to `until: L[5] + 45` (`{ n: 3, k: 'x', … }`, `{ n: 6, k: 'x', … }`), to match the greyed triangles' `end`.

7. **MUST: variant-answer L2, the row "2 + 3 + 4 = 9" is complete for only ~0.8 s.** "nine" is the line's last word (253 of 267), and
   `Win from={L[1]} to={L[2]}` cuts it. Move the two `EqSplit` rows (longest ≤ 4, 2 + 3 + 4 = 9) out of that Win, into
   `<Win from={L[1]} to={L[2] + 50}>`. The L3 triangles only start at "two" (+36 f, x 560) and "twelve" (+103 f), and PC 11 is at x 340, so nothing overlaps.

8. **MUST: sol2 L1–L2, the card headers contradict L3.** The cards say "Recipe 1: odd" / "Recipe 2: even", but L3's chips
   "● Recipe 1" (teal) / "● Recipe 2" (purple) mean the two triangles of one perimeter ((1,k,k)-type and "move a unit"). A kid
   can't tell which is the recipe. Change the Chip texts at x 90 / 1020, y 345 to "Odd perimeter" / "Even perimeter".

9. NICE: traps L4→L5. At ~8040 the card shows the red "A" chip over B's perimeter-6/8 bars (B content lives to `L[4] + 60`).
   Start A's header late: `hdr('A', '2', L[4] + 60, L[4] + 60, L[5])`. Shown after spoken is fine.

10. NICE: intro. At ~5 s (f150) the loop already reads "8 inches" with 8 ticks, while the 7-loop's 1,3,3 / 2,2,3 and the purple "2" are still
    shown. End those three at `wf(intro, 0, 'add')` so 8 never sits beside two triangles.

11. NICE: sol1-ladder L1. Two of the three "+1" bubbles sit on the apex of the thin 1,3,3 triangle and overlap it (x≈1200–1290,
    y≈760). Place each bubble 60 px outward from the midpoint of its own side.

12. NICE: sol1-rule L3, a kid-test jump. "So the longest side must be less than half the perimeter" skips the reason, and its wording is also close to perimeter-24's.
    Re-voice: "The short sides make up the rest, so the longest stays under half."

## Fixed
1. done: sol1-rule L1-L2 re-voiced (and cues retargeted: test/short/plus/beat/flat).
2. done: "too small" label ends at "perimeter three".
3. done: asked chips end at w[0].
4. done: perimeter-10 parts split into their own Win to Ls[7] + 60.
5. done: cell 8 badge now "2+".
6. done: both x-marks until L[5] + 45.
7. done: variant-answer L2 equations in Win to L[2] + 50.
8. done: cards say "Odd perimeter" / "Even perimeter".
9. done: A header starts at L[4] + 60.
10. done: intro triangles and the "2" end at "add".
11. done: ladder +1 bubbles moved clear of the thin triangle (130 px outward).
12. done: sol1-rule L3 re-voiced ("The short sides make up the rest, so the longest stays under half.").
