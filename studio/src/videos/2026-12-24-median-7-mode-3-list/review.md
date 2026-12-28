# Review: 2026-12-24-median-7-mode-3-list
Fresh check of scenes against question, narration and `verify.py` (passes: 17 = D, variant 18). No parent leftovers, no answer leaks.

1. **MUST** sol2 L2–L4: seat 9 still shows 16 while a 3 becomes 1 and a 7 becomes 8, so the list adds up to 55, then 56, under "total 57". Fix: seat 9 shows `?` from the first trade until "gains".
2. **NICE** sol1-cases L9: 14, 16 and 17 are all green at the reveal, so the winner doesn't stand out. Fix: fade the two losing rows when 17 is spoken (same for the variant's 17 row at 18).
3. **NICE** sol1-total L6, sol2 L7: "just one 3 ✗" / "✗ one 3 alone" give no reason. Fix: say that it ties.
4. **NICE** variant-answer L2: skips one 2 without saying why. Fix: red chip "just one 2 ties ✗".
5. **NICE** orange text (#f59e0b) on white is weak at phone size. Fix: dark orange #b45309 for orange text, border stays.
6. **NICE** captions "the original 9 add up to 57" / "the original 7 add up to 43" read the count as a value (7 is also the median). Fix: caption overrides with nine / seven; audio unchanged.

## Fixed
1. Done: seat 9 is `?` from the first trade until "gains", then 17.
2. Done: losing rows fade to 40% at 17, and at 18 in the variant.
3. Done: chips now read "just one 3 ties ✗" and "✗ one 3 alone would tie".
4. Done: "just one 2 ties ✗" added; the two case chips moved right to make room.
5. Done: orange text uses #b45309 on chips and labels.
6. Done: two caption overrides; voice check ok, timings and chapters unchanged.
