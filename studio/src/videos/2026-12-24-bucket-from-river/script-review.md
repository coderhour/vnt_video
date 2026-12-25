# Script review: 2026-12-24-bucket-from-river
Blind solve (own code, before opening the script) agrees with the bank, the script and the variant.

1. **MUST** variant L1: "Its barn is seven meters from it" can be heard as seven meters from the horse. Fix: "from the bank".
2. **MUST** recap L1: the flip is only needed when both ends are on the same side; the rule was stated without that. Fix: add the condition.
3. **MUST** intro: nearly the hook of `2026-12-24-two-houses-one-river` ("Sam must touch the river on his way. Where should he stop?"). Fix: a new hook.
4. **NICE** question L3: the prompt's "the river bank is a straight line" was never spoken. Fix: say it.
5. **NICE** verify.py: did not compare the trap walks with the shortest one. Fix: assert it.

## Fixed
1. line reworded.
2. the recorded parent lines L1 and L2 stay; the condition is a new L3 (sign-off is now L4).
3. new hook about the bucket.
4. line reworded.
5. assert added.
