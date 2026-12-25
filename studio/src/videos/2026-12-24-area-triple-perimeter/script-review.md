# Script review: 2026-12-24-area-triple-perimeter
Blind solve agrees with the bank, the script and the variant.

1. MUST variant:0 never says the sides are whole numbers; without that there is no largest perimeter. Fix: say it, and move the question to its own line variant:1 (brief updated).
2. MUST sol1-perims:2, sol1-perims:3, sol2:4, variant-answer:4: captions end a number with "!" (98!, 294!, a × b − 36!, 162!), read as factorials. Fix: caption overrides; voice unchanged.
3. NICE traps:4: the two products are given, but not the conclusion. Fix: add "Nothing fits between." (area only grows as the sides get closer; asserted in verify.py).
4. NICE sol2:0 and sol2-pairs:6: captions over 95 characters. Fix: shorter overrides; voice unchanged.

## Fixed
1. variant split into two lines, whole-number sides stated; brief updated
2. four caption overrides, no number ends with "!"
3. traps:4 ends "Nothing fits between."
4. two shorter caption overrides
