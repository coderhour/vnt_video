# Script review: 2026-12-24-three-cards-cancel

Blind solve: 8 (C), variant 13. Agrees with the bank and the script.

1. MUST traps L3: "let one card repeat" also allows 0, 0, 0, which gives 13, not 12. Fix: "could use a card twice".
2. NICE sol1-nozero L6: the lone positive card case was never named. Fix: "If the lone card is positive, just flip every sign".
3. NICE sol2 L5: a biggest card below zero was not ruled out. Fix: "zero or less" (brief too).
4. NICE sol1-nozero L1: "All three can't" is unclear by ear. Fix: "The three can't all".

## Fixed

1. Done: "could use a card twice".
2. Done: "If the lone card is positive, just flip every sign".
3. Done: "zero or less" (brief too).
4. Done: "The three can't all".
