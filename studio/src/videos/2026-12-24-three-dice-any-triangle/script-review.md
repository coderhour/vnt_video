# Script review: 2026-12-24-three-dice-any-triangle
Blind solve: 111/216 = 37/72 (C), agrees. Variant coded from its wording: 34/64 = 17/32, agrees. 0 MUST, 5 NICE.
1. NICE captions, sol1-weights:7 and variant-answer:4: "37/72!" / "17/32!" can read as a factorial. Fix: caption without "!".
2. NICE captions, sol2:0 and sol2:2: "the other 2" looks like a die showing 2. Fix: caption "the other two".
3. NICE sol2:6: a big one is never mentioned, so the list looks cut off. Fix on screen (big 1 → 0), assert it.
4. NICE sol1-shapes:6-7: "twenty shapes" and "seven work" have no spoken where-from. Fix on screen: 1 + 3 + 6 + 10, and the seven listed.
5. NICE verify.py: choices were typed in, not compared with the bank. Fix: read the bank.

## Fixed
1. Two caption overrides changed (voice unchanged).
2. Two caption overrides added (voice unchanged).
3. brief.md sol2 line 6 + assert in verify.py.
4. brief.md sol1-shapes lines 6 and 7.
5. verify.py asserts choices and correct_index from the bank.
