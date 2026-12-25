# Script review: 2026-12-24-square-tent-cloth

Blind answer (own code) agrees with the bank and the script.

1. MUST — brief recap: SignOff used at(scene, 3), but at() is 0-based and the recap has 3 lines, so the sign-off would never appear. Fix: at(scene, 2, 0.1).
2. NICE — traps L1: "it's longer" did not say what is longer. Fix: "But the slant height is longer."

## Fixed
1. at(scene, 2, 0.1).
2. "But the slant height is longer."
