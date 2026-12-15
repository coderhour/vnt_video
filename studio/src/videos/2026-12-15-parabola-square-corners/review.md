# Review: 2026-12-15-parabola-square-corners (Opus, independent)

Math: re-solved blind (points (2a, a²), slope (a+b)/2, right angle at c ⇔ (a+c)(b+c) = −4, splits {1,−4}, {−1,4}, {2,−2},
15 + 15 + 15 = 45; variant 11 × 3 = 33). `verify.py` passes. Every trap story is true as spoken (E = ordered pairs = 90, checked).
Packaging: intro 6.9 s, card + choices at 6.9 s, duration 5:41, chapters match timeline.json (all ≥ 10 s, recap 17 s), title 57 chars,
thumb hook shares no word with the title, no answer on the thumb, pinned_comment present, "(Level 5 of 5)" present. No copied
wording from `radius-65-right-triangles` beyond the shared template lines (pause prompt, "when would you pick", "what you'd get if").

Verdict: FIXES 2 MUST + 5 NICE

1. **MUST: sol1-right L2–L4, the "right angle at c" figure is not a right angle.** `Right` draws c = −1, a = −5, b = 3:
   (a+c)(b+c) = (−6)(2) = −12, not −4, and on the not-to-scale F1 the angle at c looks clearly obtuse (~150°) while the voice
   says "for a right angle at label c". A kid sees an obtuse corner called a right angle. Fix: in `Right`, replace the F1 chords
   with a small TO-SCALE view (F2 style, equal axes) on the left: map (x, y) → (400 + 22·x, 820 − 22·y), dots a = −5…5 only,
   and draw a real triple that is NOT the sol1-splits example: c = −1 → (−2, 1) at (356, 798), a = −3 → (−6, 9) at (268, 622),
   b = 2 → (4, 4) at (488, 732) ((−4)(1) = −4, a true right angle at equal scale). Keep the L1 "no vertical sides" dashed line on
   F1 (it is fine there), switch to the to-scale view at `at(scene, 1)`. Labels c/a/b as now (violet / green, ≥ 48 px). No
   right-angle mark here (it first pops on sol1-splits L3, keep that).
2. **MUST: hook repeats the batch's "Your guess?" opener** (hooks.txt: tetrahedron-corner-balls "Your volume guess?",
   two-floor-rules "Your guess: …", plus 6 more "Guess …!" endings). Fix intro L1 (12 words, no method, no size claim):
   "Yannick hunts square corners among twenty-one dots on a curve. Beat him!" and change the on-screen "Your guess?" pill
   to "Beat Yannick?" at ≥ 48 px (it is ~28 px now, see 3). Re-voice intro only; re-check intro ≤ 8 s.
3. NICE: intro, the green "Your guess?" pill (~28 px) is under 48 px; whatever replaces it, set `size` ≥ 48.
4. NICE: traps L1 shows `15 × 1` but nothing says "times one"; show just `15` (shown = said).
5. NICE: captions mix "negative one" / "one" (sol1-right L2, L3; sol1-count L1 "For one and negative 4"; sol1-count2 L3
   "at c equal to one and negative one") with digits elsewhere ("negative 4", "16 minus one"). Add `captions` overrides so
   every number shows as a digit: "…multiply to −1.", "…equals −1.", "For 1 and −4, a is 1 minus c…", "…at c equal to 1 and −1.",
   "16 minus 1 leaves 15…". Also "over 2 b minus 2a" (sol1-slope L2) has a stray space: override to "over 2b minus 2a".
6. NICE: sol1-total L3 / variant-answer L3: the "45" / "33" numerals overflow the dashed answer slot to the right; widen the
   slot box by ~40 px (or shrink the numeral to ~110 px, still ≥ 48).
7. NICE: sol1-slope L4, the ✓ after `\dfrac{1+3}{2} = 2` renders ~30 px; give the `W('✓')` span fontSize 56.
   (Also optional: variant-answer's 17-label strip stays empty; one gap-5 bracket sliding across it on L1 would tie the rows
   to the picture.) Sign-off "keep hunting" also ends even-friend-party's sign-off; consider "Until then, happy corner hunting!".

## Fixed
1. MUST sol1-right to-scale c/a/b figure (c=-1 -> (-2,1), a=-3, b=2, true right angle): done; verify.py covers it.
2. MUST hook: "Yannick hunts square corners among twenty-one dots on a curve. Beat him!" + pill "Beat Yannick?" (60 px), intro 6.1 s; hooks.txt row appended: done.
3. NICE pill >= 48 px: done (60).
4. NICE traps `15 × 1` -> `15`: done.
5. NICE digit captions (-1, 1 and -4, 1 and -1, 16 minus 1, 2b): done via captions overrides.
6. NICE 45 / 33 slots widened to 300 px: done.
7. NICE sol1-slope check mark 56 px: done. Optional bracket strip and sign-off reword: skipped (optional).
