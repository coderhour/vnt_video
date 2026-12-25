# Script review: 2026-12-24-swap-24-and-42
Blind solve (own code) agrees with correct_index, the script and the variant.

1. NICE sol2 L8 caption: "48. 4 times" puts two numbers side by side and reads badly.
2. NICE verify.py: why the list stops, 4N = 7 × reverse and the variant rule were not computed.

## Fixed
1. Caption now "Four times each N…" (voice unchanged).
2. Asserts added.
