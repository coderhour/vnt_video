# Script review: 2026-12-24-reverse-sum-square
Blind solve: 484 → 3, 625 → 4, 1089 → 8, total 15 (D), agrees. Variant coded from its wording: 122 and 221, so 2, agrees. 2 MUST, 5 NICE.
1. MUST sol1-test:1: "The only square with remainder four is 484" is false as spoken (64, 144, 1024 also leave 4). Fix: "The only square in reach with remainder four".
2. MUST sol2:0: caption 101 chars, lint fails. Fix: caption "0" for "zero" (98; under 95 would need a new recording).
3. NICE caption sol1-count:3: "15!" can read as a factorial. Fix: "15."
4. NICE captions variant-answer:1-2: "3. 13" and "3, 303. 40" run together. Fix: "3. Thirteen", "(303). Forty".
5. NICE sol1-twenty:2: "five, then back down to zero" skips that 16 comes after 5. Fix on screen: light the ten remainders one by one.
6. NICE verify.py: choices not compared with the bank; "only square in reach" and the last-digit rule not asserted. Fix: add.
7. NICE narration.json title differs from meta.json. Fix: use the meta title.

## Fixed
1. Line reworded: it needs one new recording. brief.md says to draw the range first.
2. Caption override added (voice unchanged).
3. Caption override added (voice unchanged).
4. Two caption overrides added (voice unchanged).
5. brief.md sol1-twenty L3; the voiced line is kept.
6. Asserts added, verify.py passes.
7. Title aligned.
