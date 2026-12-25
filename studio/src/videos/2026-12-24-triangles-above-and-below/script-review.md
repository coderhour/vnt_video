# Script review: 2026-12-24-triangles-above-and-below

Blind answer (own code) agrees with the bank and the script.

1. MUST — brief recap: SignOff used at(scene, 3), but at() is 0-based and the recap has 3 lines, so the sign-off would never appear. Fix: at(scene, 2, 0.1).
2. NICE — meta description: "a right triangle" alone does not fix AD. Fix: says "an isosceles right triangle".

## Fixed
1. at(scene, 2, 0.1).
2. says "an isosceles right triangle".
