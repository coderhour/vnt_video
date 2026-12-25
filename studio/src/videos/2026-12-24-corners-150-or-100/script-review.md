# Script review: 2026-12-24-corners-150-or-100
Blind solve (own code, before opening the files): 7 (C), four 150s and three 100s; variant 9. Agrees with correct_index, the script and the variant.

1. MUST sol2: tests choices 5, 6 and 7 only; 8 and 12 are not excluded, so the choice test is incomplete. Fix: new L8 excludes 8 and 12; verify.py checks both, brief renumbered (tip card is L9).

## Fixed
1. new L8 excludes 8 and 12; verify.py checks both, brief renumbered (tip card is L9).
