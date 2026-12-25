# Script review: 2026-12-24-ant-box-6-5-3
Blind answer 10 (B), variant 15: both agree with the script.
1. MUST traps:4: twelve was only "close to" what the story gives (end-face diagonal √34 ≈ 5.83, then 6 = 11.83). A sweep of edge walks, face diagonals plus an edge,
   two- and three-face unfoldings and wrong Pythagoras found no natural mistake giving exactly 12 (only 5 × 6 − 6 × 3); rounding does. Fix: "cut across the end face, call it six, then add the six edge" = 6 + 6 = 12 exactly; the next line says why it isn't really 6.
2. MUST sol1-others:5 and variant-answer:4 captions "10!" and "15!" read as factorials. Fix: overrides "10. …", "15. …".
3. NICE sol2:4: "a three square, a five square" is unclear by ear. Fix: "a three by three, a five by five".

## Fixed
1. traps:4 and :5 reworded; verify.py asserts the rounded story; brief L4 shows `≈ 6`, `6 + 6 = 12`.
2. Caption overrides added; spoken lines unchanged.
3. Line and its caption reworded.
