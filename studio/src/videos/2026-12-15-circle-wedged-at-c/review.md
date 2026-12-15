# Review: 2026-12-15-circle-wedged-at-c (Opus reviewer)

Math: re-solved blind. O = (4, 3), R = 5; small center (8−s, 8−s), legs 4−s and 5−s, hypotenuse 5+s → s² − 28s + 16 = 0 →
s = 14 − 6√5 ≈ 0.584 (A). Sol 2 (4·4 = 8·2, diameter 10; (5+s)² − (5−s)² = 20s → (4−s)² = 20s) is right. Traps B (inscribed
circle → 12 − 8√2), C (center height 3, radius 4 → 1), D (√41 − 5), E (√13 < 7) are all true as spoken. Variant: k = 0, R = 5,
legs 5−s and 5−s → (5−s)² = 20s → s = 15 − 10√2 ≈ 0.858, right. verify.py passes. Chapters (0:00, 1:08, 3:21, 4:06, 4:44,
5:51) match timeline.json; all ≥ 10 s; 6:06; card + choices on screen at 6.1 s; title 58 chars; pinned_comment present.

Off-scale (the builder's question): the pre-pause "?" chip (Qchip, c = (672, 228), r 46 px, pulsing ×0.9–1.1) sits nearly
tangent to BC and CD, so it reads as a corner circle of radius 41–51 px = 0.64–0.78 units. That's always nearest choice B
(0.686), never A (0.584; the A/B midpoint is 0.635). **Not an answer leak**, but it points at a trap (see 5).

## Fixes

1. **MUST: thumb hook repeats a title word.** The title says "Small Circle Wedged…" and the thumb says "How **Small** Is It?". SKILL §7:
   the thumb shares no key word with the title. Fix: thumb hook → **"How Snug Is It?"** (keep the layout and the red "Is It?" line).
   Add the corrected row to hooks.txt.

2. **MUST: sol2 L2, "diameter = 10" is on screen for only ~0.7 s.** "ten" is spoken at scene frame 424, and the panel `<Win from={0} to={L3 - 4}>`
   ends at 445. Spoken results need ≥ 2 s. Fix: in `Sol2`, change the panel's `<Win from={0} to={L3 - 4}>` to
   `<Win from={0} to={at(scene, 3) - 4}>`. That's free: the second panel's first row starts at L4 "differ by". Do the same for the figure's
   `<G from={0} to={L3 - 4}>` only if it doesn't clash with `Tri`; otherwise leave the figure as it is.

3. **MUST: variant-answer L4–L5, the "s = ?" box and the green reveal overlap the struck "15 + 10√2" chip.** The chip runs over x 1000–1370 at y 690;
   the box and the `EqSplit` start at left 1330, so the "s" sits on top of the red chip and its strike line (visible in both end stills).
   Fix: move the `s = ?` div `left: 1330` → `left: 1420`, the reveal `EqSplit x={1330}` → `x={1420}`, and
   `Confetti x={1700}` → `x={1790}` (the reveal is ~380 px wide, so it ends near 1800).

4. **MUST: variant-answer L2, the 5 − s has no "where from".** The variant shows no triangle and no small circle at this point, and the line jumps
   straight to "(5−s)² = 20s". In the main problem the across leg was 4 − s; here a kid can't see why it's 5 − s. Fix: re-voice L2 as
   "Across, the leg is five minus s, so five minus s, squared, equals twenty s. That's s squared, minus thirty s, plus twenty-five, equals zero."
   Keep the same two rows, and start the `(5-s)^2` row at the second "five minus s".

5. **NICE: the pre-pause "?" chip looks like a radius-0.7 corner circle that cuts through ω (it suggests choice B and an overlap).**
   Move it off the corner: `Qchip c={[672, 228]}` → `c={[790, 250]}` (right of BC, still clear of the question card at x 860), plus a thin
   red leader from (744, 230) to C (720, 180). Then in `Intro` move the "Radius = ?" `Chip x={1340}` → `x={1400}` so the chip,
   shifted with the figure, doesn't touch it. Do the same in the variant figure (chip outside BC, right of the rectangle), where the
   chip (≈ 0.77 units) is almost the size of the answer circle (0.86).

6. **NICE: sol1-omega L4, the radius label "8 − k" sits on the violet y-axis** (`Txt x={322} y={556} anchor="end"`: its "8" covers x = 200).
   Fix: `x={345} y={540}` (it spans ~235–345 and stays left of the hypotenuse, which is at x ≈ 413 at that height).

7. **NICE: variant-answer L3, "Take the minus sign" gives no reason.** Without changing the voice, add a small red `Label` under the struck chip
   at (1000, 770), size 52: "≈ 29: taller than the rectangle!" (it appears at `minus + 14`; it ends above y 860).

8. **NICE: sol2 L4, "(5+s)² − (5−s)² = 4·5·s" is a jump.** Add a grey middle row before `= 4·5·s`, visual only:
   `(25 + 10s + s^2) - (25 - 10s + s^2)` at size 56, shown at `w(3, 'differ by')`. Move the `= 4·5·s` and `= 20s` rows down 80 px, and
   the `(4-s)^2` row and the "same equation" chip by 80 px too (the chip ends at ~y 700, the card at ~y 840: still above 860).

9. **NICE: sol1-solve, the equation rows at x = 1060 nearly touch the zoom lens** (its right edge is at x = 1050; the "=" of "= 25" is 10 px away).
   Shift every `EqSplit x={1060}` / `Chip x={1060}` / bars `left: 1070` in `Sol1Solve` by +30 px.

No copying from the near-twins. `hexagon-corner-hug` uses an angle bisector + 30-60-90 triangle. `circle-through-rectangle` also uses
crossing chords (its sol3), but ours is reworded and has a different figure, so just publish them apart, as brief.md says.
`tucked-circle-chain`'s "radius plus radius apart" has a different wording from ours.

## Fixed
1. done: thumb hook now "Squeezed In / How Wide?" (no "Snug", no title word); appended row in hooks.txt.
2. done: sol2 panel now runs to at(scene,3) - 4 ("diameter = 10" stays until L4).
3. done: variant-answer box/reveal/confetti moved right (1420 / 1420 / 1790).
4. done: variant L2 re-voiced and split in two lines ("Across, the leg is five minus s, so five minus s, squared, equals twenty s." / "That's s squared, ..."); cues re-indexed.
5. done: main "?" chip moved to (790, 250) with a red leader to C; "Radius = ?" chip x 1400; variant chip moved outside BC (935, 285).
6. done: "8 − k" label moved to x 345, y 540.
7. done: red "≈ 29: taller than the rectangle!" label added (y 792).
8. done, shortened: grey middle row is "= 10s − (−10s)" (the full expansion overflowed the screen); later rows moved down 80 px.
9. done: Sol1Solve rows shifted +30 px.
