# Script review: coin-around-two-coins
Blind answer: 2 × (240 + 240) = 960, index 3, agrees. Variant 2 × 3 × 180 = 1080 agrees.

1. MUST variant-answer 0: "one is at each switch" is unclear (each fixed coin has TWO switches), so three triangles don't add up by ear. Fix: "the middle one, plus one at each of its two switches".
2. NICE sweep 0: "that cuts off" gives no reason. Fix: the neighbor coin blocks those angles.
3. NICE verify.py: trap C's "rolling 480, carrying 480" was only constants. Fix: compute both from the simulated sweeps.

No leaks found; figure coordinates, switch points and final arrow angle in the brief checked.

## Fixed
1. variant-answer 0 reworded + caption.
2. sweep 0 reworded ("its neighbor blocks sixty above and sixty below") + caption.
3. Asserts added, verify.py passes.
