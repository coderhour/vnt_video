# Script review: 2026-12-24-plus-shape-grows

Blind solve: 52 (choice C), agrees with bank and script. Variant coded on its own: 86, agrees.

1. NICE sol1-notches L5: "works the same way every minute" gave no reason. Say the shape is a bigger diamond each minute.
2. NICE variant-answer L5: "add eight" was unexplained for two starting squares (the tip story differs: two tips lie side by side). Get the 8 from four more strips a minute.
3. NICE verify.py: no assert for the diamond shape or for the variant's four new strips a minute.

## Fixed
- 1: line and brief changed
- 2: line, caption and brief changed
- 3: both asserts added
