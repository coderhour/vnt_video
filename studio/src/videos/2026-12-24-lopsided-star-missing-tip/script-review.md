# Script review
Blind answer agrees with the bank, the script and verify.py. Variant recomputed from its spoken wording: agrees.

1. NICE: verify.py never checked which tip carries which label, though sol1 depends on it (35 + 35 and 30 + 40)
2. NICE: reveal caption "Forty" while the chips show 40

## Fixed
1. labels are now read from the bank figure and asserted
2. caption "40. Choice B!"
