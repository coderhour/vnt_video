# Review: 2026-12-24-lucas-block-tower

Maths: `verify.py` passes (30 = B, variant 12); every number, chip, tower, arrow and bracket in the scenes matches the question and the voice. No parent leftovers.

1. **MUST** sol1-glue L3: "= 90" is on screen 55 frames (1.8 s). Fix: `hold` 0.5 → 0.8.
2. **MUST** sol1-fix L6: "= 6" is on screen 57 frames (1.9 s). Fix: `hold` 0.5 → 0.7.
3. **MUST** sol1-fix L2: the key idea, the second "−1" and "taken away twice!", fades 1.1 s after it is spoken. Fix: keep the chips until "glue two" (3.3 s), moved down to clear the "add them back" pill.
4. **NICE** sol1-glue L2 caption: "is 120. 2 loose pairs" reads like 120.2. Fix: "Two loose pairs".
5. **NICE** sol1-total L2 caption: the line breaks inside the product ("6 / × 5 × …"). Fix: no-break spaces in the product.
6. **NICE** variant-ans L5: confetti lands on "add back once". Fix: move it right.
7. **NICE** asked L3: the finished example tower (recalled in sol1-fix as "we already found a good tower") shows for only 1.7 s. Fix: `hold` 0.6 → 1.0.
8. **NICE** choice chips keep a violet outline after their pulse (sin π rounds to just above 0). Fix: `p > 0.01` in `ChRow`.

## Fixed
1. Done: "= 90" now stays 2.1 s.
2. Done: "= 6" now stays 2.1 s.
3. Done: chips, both "−1" and "taken away twice!" stay until "glue two" (3.2 s), at y 275 / 600; no overlap with the pill above.
4. Done: caption says "Two loose pairs".
5. Done: the product stays on one caption line.
6. Done: confetti moved to (1740, 440), clear of the text.
7. Done: the finished tower now stays 2.1 s. Chapter times in meta.json re-copied (354.6 s in total).
8. Done: outline goes back to grey after each choice is read.
