# Script review: 2026-12-24-thirty-squares-over-cube

Blind answer (own code) agrees with the bank, the script and the variant.

1. MUST sol2 L6: "between 0.25 and 0.43, only choice C fits" does not prove "closest": 0.43 is nearer to 0.5 than to 0.35 (halfway is 0.425). The true upper bound is 11,375/27,000 = 0.4213, so say 0.42 and "closest to choice C".
2. MUST traps L3: 900/27,000 is 0.0333…, not exactly 0.03. Say "about what you'd get".
3. NICE variant-answer L2: "There are one plus two, up to ten, so fifty-five spots" is hard to follow by ear.

## Fixed

1. Line, caption and brief band changed; verify.py asserts the band lies between the halfway points 0.225 and 0.425.
2. Reworded, caption too.
3. Reworded, caption too.
