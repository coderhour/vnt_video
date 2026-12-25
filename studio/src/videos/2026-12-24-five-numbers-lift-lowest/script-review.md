# Script review: 2026-12-24-five-numbers-lift-lowest

Blind answer: 3 (C, index 2), agrees. Variant coded from its spoken wording: 5, agrees.

1. MUST, intro L1: "Three clues guard five numbers" opens the video with the answer number, three. New hook without it (also different from the sibling "Five secret numbers, three facts").
2. NICE, sol2 L5: the caption said "The list 3, 4, 7, 8, 8 adds to", the voice said something else. Say the caption's wording.
3. NICE, verify.py: nothing checked that the answer word is not heard before the reveal.

All other lines, the four traps, brief and meta.json checked.

## Fixed
1. Hook is now "The lowest number wants to climb. How high will the clues let it?"; brief intro adjusted.
2. Line changed to match its caption.
3. Assert added; verify.py passes.
