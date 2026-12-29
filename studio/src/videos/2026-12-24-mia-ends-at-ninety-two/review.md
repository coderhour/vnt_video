# Review: 2026-12-24-mia-ends-at-ninety-two
Blind solve: (pick + 6) x multiplier = 96, so pick + 6 is 8, 12, 16, 24, 32 or 48: 6 picks (C). Variant 7. verify.py passes.

1. MUST traps, all lines: the choice chips run under the caption box and lose their bottom edge. Fix: tighten the card and lift the chips.
2. MUST every chain: "Pick?", "Leo?" and "×?" lost their space (flex swallows it) and read as a question. Fix: wrap in one span.
3. NICE sol1-list L3: "from 10 on, the pairs repeat" has no reason. Fix: show 10 × 10 = 100, already past 96.
4. NICE sol1-fit: the pairs turn into an untitled row. Fix: title "factors of 96, in order".
5. NICE sol1-undo L3: "= 96" lands after the line ends. Fix: show it with "multiplier".
6. NICE variant-answer L4: 72 is struck without a reason on screen. Fix: "72 → multiplier 1".
7. NICE variant / try2 card: "gets 67." and "picked?" left alone on a line. Fix: keep the words together.
8. NICE variant-answer L3 caption: "8 and 9. 5" reads like 9.5. Fix: captions override.
9. MUST traps L1: "the multiplier must be more than 1" flashes for under half a second (cued on the last word). Fix: cue it on "multiplier must be".

## Fixed
1. Card 350-700, chips at y 724, clear of the caption.
2. Label and "?" in one span, on every chain.
3. "10 × 10 = 100, already past 96" added.
4. Row title added.
5. "= 96" cued on "multiplier".
6. "72 → multiplier 1" added.
7. Non-breaking spaces.
8. Caption override; voice step re-run, no clip re-recorded, times unchanged.
9. Cued on "multiplier must be".
