# Script review: wheel-b-around-a
Blind answer: (4 + 6) / 6 × 360 = 600, index 3, agrees. Variant (5 + 2) / 2 × 360 = 1260 agrees.

1. NICE captions center 5 and variant-answer 4 showed "20 pi" / "14 pi" while every other line shows π. Fix: overrides.
2. NICE verify.py: tie the rolling part to the no-slip simulation (total minus the carried turn).

No MUST. No leaks found; off-scale drawing (about 530, nearest 540) and arrow angles in the brief checked.

## Fixed
1. Caption overrides added (spoken text unchanged).
2. Asserts added, verify.py passes.
