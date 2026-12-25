# Script review
Blind answer: 11 (D); variant 29, all recomputed; agrees with the script and correct_index.

1. MUST sol1-shape: only "n must be a square or twice a square" is argued, not that all of those work, so counting them all is not justified. Add the converse.
2. MUST traps:2: "if you skipped one" is heard as skipping any one number. Say "n equals one".
3. MUST sol2:8: odd number of terms to even exponent is a jump. Say that there is one more term than the exponent.

## Fixed
1. New line sol1-shape:4; brief.md follows.
2. Reworded.
3. Reworded; verify.py now asserts terms = exponent + 1.
