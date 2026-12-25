# Script review: 2026-12-24-same-remainder-5-6
Blind solve: 339 (C) agrees; variant 50 agrees.

1. MUST sol1-list:3, sol1-count:8, traps:2: captions "31 leaves 1!", "339!", "That's 4!" read as factorials. Use a period in the caption.
2. NICE sol1-count:3: "Zero thirties up to sixty-seven makes sixty-eight numbers" is hard to follow by ear. Say what runs from zero to sixty-seven.
3. NICE verify.py: only the end of the leftover 4 list was checked. Assert all five lists in full.

## Fixed
1. Done.
2. Done.
3. Done.
