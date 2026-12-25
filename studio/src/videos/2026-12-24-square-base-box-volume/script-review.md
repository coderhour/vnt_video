# Script review: 2026-12-24-square-base-box-volume
Blind solve agrees with the bank, the script and the variant.

1. MUST sol1-try:9: "a bigger b needs a smaller h" is stated without a reason, so solution 1 doesn't prove the list stops. Fix: past b = 12, even h = 3 makes bh too big (3b > 2b + 12).

## Fixed
1. sol1-try:9 rewritten with a caption override; brief row and verify.py assert added
