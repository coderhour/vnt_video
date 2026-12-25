# Script review: 2026-12-24-yes-six-no-twelve
Blind solve (own code, before opening the files): agrees with the bank, the script and the variant answer.

1. MUST sol1-rules L4: "It needs" points at 12 itself, not at multiples of 12, and the caption differs from the voice.
2. MUST variant-answer L2: "exactly one five" comes with no reason.

## Fixed
1. Now "a multiple of twelve needs", caption the same.
2. Reason added; verify.py asserts both rules.
