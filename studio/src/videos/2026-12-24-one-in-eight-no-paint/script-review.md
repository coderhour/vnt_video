# Script review: 2026-12-24-one-in-eight-no-paint
Blind answer 24 (A): agrees with the bank and the script. Variant 384 (was 216): checked.

1. MUST, variant: with chance 27/64 (edge 8) the cubes with NO paint are also 216 = 6 x 6 x 6, so answering the wrong question gives the right number. Use 64/125 (edge 10): one-face 384, no paint 512.

## Fixed
1. Variant is now 64/125, answer 384: narration, captions, brief and verify.py updated; verify.py asserts that no other kind of cube gives 384.
