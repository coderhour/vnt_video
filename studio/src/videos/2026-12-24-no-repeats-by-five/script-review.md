# Script review: 2026-12-24-no-repeats-by-five

Blind answer 136 (B) = bank and script; variant recoded: 88.

1. MUST traps L5: "let the middle digit be anything before a five" is heard as "a digit smaller than five" (0 to 4), which does not give 152. Fix: "forgot the middle digit's rule in the second case" (ends in five: 8 x 10).
2. NICE verify.py: trap products were not tied to the spoken text. Fix: assert.

## Fixed
- 1: line reworded; 80 + 72 = 152 still as in the next line.
- 2: asserts added.
