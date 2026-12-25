# Script review: 2026-12-24-seven-run-eight-run

Blind solve (own code) agrees with the bank, the script and the variant answer.

1. MUST sol2 L3: shows only that a shared total must be 28 times an odd number, not that each one works. Fix: one line saying why it does.
2. MUST variant-answer L2: "fifteen times an odd number" has no reason. Fix: the odd number must be a multiple of five; 75 gets its own line.

## Fixed

- 1: new sol2 L4; verify.py builds both runs for every 28 times odd; brief lines moved on by one.
- 2: line split in two; brief line numbers and "not before" limits updated.
