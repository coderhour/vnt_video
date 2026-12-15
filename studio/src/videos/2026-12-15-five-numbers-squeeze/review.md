# Review: 2026-12-15-five-numbers-squeeze (Opus reviewer)

Verdict: FIXES 3 MUST + 4 NICE. Math is correct: re-solved blind (most squares in a fixed spread come from a k / 5−k split at the ends, k(5−k)/5, best 6/5, so min D² = 30 ÷ 6/5 = 25, choice C; the variant gives 12 ÷ 12/7 = 7). verify.py passes. Sandwich bound, trap stories and chapter times (0:00 / 1:01 / 2:44 / 3:59 / 4:40 / 5:01 / 5:29, each ≥ 10 s) all check out. Length 5:50. Intro 6.6 s. Card and choices are on screen by 6.6 s. Nothing leaks before either pause. The hook names no method, makes no size claim and doesn't leak. The thumb reads at phone size and shares no word with the title. No scenes or wording are copied from either near-twin or from the other 2026-12-15 videos.

1. **MUST: sol1-push L2, the "9" barely shows.** In `Composition.tsx` (~l.377–380), "nine" is spoken at frame 2789. The `1²+2²=5` / `0²+3²=9` rows and the "grows!" chip all end at `l2` (2818) and fade from 2811, so the 9 is visible for about 0.7 s. The line-end still shows `0² + 3² =` with no 9.
   Fix: give the "sum stays 0 ✓" chip, both EqSplits and the "grows!" chip `end={wf(scene, 2, 'one number stays')}` instead of `end={l2}`. That holds them about 3 s into L3. The "at most 1 inside" chip (y 330) starts on that same word, so the two don't overlap.
2. **MUST: sol2 L6, the "24" barely shows.** At ~l.491, "twenty-four" is spoken at frame 6382. The `4 × 6 = 24` EqSplit ends at `L7` (6405), so the 24 is on screen for under 1 s, then disappears. Only the stale `D² ≥ 4 × 6` stays.
   Fix: change that EqSplit's `end={L7}` to `end={L8}`. Then end the `D² ≥ 4 × 6` Eq (l.490) at `end={L9}`, because the `24 < D² ≤ 25` row replaces it. That also clears the leftover row under the L10 "When to use it" card. Check that the "5 is odd" chip at y 700 doesn't overlap the y 725 rows; with `end={L8}` it can't.
3. **MUST: sol1-push L5 is not true as spoken.** "Shifting all five keeps D the same, and the squares don't drop." A shift that brings the sum back to zero always LOWERS the squares. What stays true is that the end result is no lower than the start.
   New line: "Shifting keeps D the same, and we end with no fewer squares than we started. So every number sits at an end!" Re-voice that line only. The on-screen "squares: not lower" can stay.
4. NICE: traps L1–L2 (B, 24) leaves the left half of the card empty, as the builder noted, and the voice never shows why ±√6 gives 24. At `w(1, 'root six')`, add on the left (x ≈ 150, y ≈ 520, size 60): `5 \times 6 = 30`, and below it (y ≈ 610) `D^2 = (2\sqrt{6})^2 = 24`. The stamp (y 420) stays above them.
5. NICE: traps L3 (D, 30) also leaves the left half empty until L4. Add the Label "2 + 1 + 2" (size 56, x ≈ 150, y ≈ 420) at `w(2, 'two numbers')`. When the L4 rows appear, either keep it above them or end it at `L4`.
6. NICE: trap wording. Per §6, wrong-choice stories should read as "what you'd get if…". Use these lines instead:
   - traps L1: "Choice B, twenty-four, is what you'd get splitting five numbers evenly: two and a half at each end."
   - traps L3: "Choice D, thirty, is what you'd get with two numbers at each end and one at zero."
7. NICE: the hook "X…, yet … still …!" has the same build as gift-swap ("Honor's gift swap has two strict rules, yet over a thousand ways still work!"). Optional distinct hook (9 words): "Add Cedric's five numbers: zero. Add their squares: thirty!" The visuals already match this beat order: sum chip first, then squares chip.

## Fixed
1. done: sol1-push L2 chips/EqSplits now end at the "one number stays" word of L3.
2. done: sol2 "4 × 6 = 24" EqSplit and the "D² ≥ 4 × 6" row both end at L8 (not L9, which would collide with the "5 is odd" chip at y 700).
3. done: sol1-push L5 re-voiced: "Shifting keeps D the same, and the squares end no lower. So every number sits at an end!"
4. done: trap B card shows 5 × 6 = 30 and D² = (2√6)² = 24 on the left.
5. done: trap D card shows "2 + 1 + 2" at "two numbers", ends at L4 start.
6. done: "what you'd get" wording for traps L1 and L3.
7. done: new hook "Add Cedric's five numbers: zero. Add their squares: thirty!" (intro 6.5 s; hooks.txt row appended; sum chip now keyed to "add").
Duration 5:51; chapters shifted ~1 s (4:41 / 5:02 / 5:30 in meta description).
