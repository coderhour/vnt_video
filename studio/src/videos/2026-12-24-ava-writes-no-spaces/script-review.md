# Script review: 2026-12-24-ava-writes-no-spaces
Blind answer 7 (D), variant 0: agrees with the bank and the script.

1. recap L3, MUST: "The remainder points into the next number" is untrue for remainder 0. Fix: add "No remainder? Take the last digit you reached.".
2. hundreds L6, NICE: the caption "712. 7 again!" is hard to read. Fix: "Seven again!".
3. verify.py, NICE: spoken numbers were typed constants only. Fix: derive and match them to the narration.
4. brief, NICE: the line-number example names a scene that is not here. Fix: blocks.

## Fixed
1. Done: add "No remainder? Take the last digit you reached.".
2. Done: "Seven again!".
3. Done: derive and match them to the narration.
4. Done: blocks.
