# Script review: 2026-12-24-nines-adding-to-eighteen

Blind answer 54 = choice C, agrees with the bank and the script. Variant recomputed: 28, agrees.

1. MUST verify.py: spoken pairs and the trap B numbers were not checked. Fix: verify.py now reads the spoken lists back from the captions and compares them with the computed ones.

## Fixed
1. verify.py: done.
