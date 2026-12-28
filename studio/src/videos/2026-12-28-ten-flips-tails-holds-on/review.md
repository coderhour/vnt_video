# Review: 2026-12-28-ten-flips-tails-holds-on

Own solution: ballot count, 252/1024 = 63/256 (C); variant 7-step count 35/64. Both match; verify.py OK.

1. MUST variant-answer: the red band says "heads ahead", false in the variant (heads may lead by 1). Fix: "heads ahead by 2".
2. MUST variant-answer L0: the token sits at flip 0, lead 1, on top of the black start spot, a place this ladder doesn't have. Fix: token on the (flip 1, lead 1) spot, where the voice continues.
3. MUST variant-answer L2-L3: 35/64 and its slot touch "2^6 = 64". Fix: move the sums up.
4. MUST sol2 L5: "5 heads, 2 tails" stays under 1 s. Fix: show it on "swapped", keep it until the row slides.
5. MUST traps: fractions run to the edge of the red choice chips. Fix: more padding, smaller fraction.
6. MUST sol1-answer: the green box covers the bottom of the header "10". Fix: start it lower.
7. MUST recap L2: the text shows through the logo. Fix: end it before the sign-off.
8. NICE sol1-answer L1-L2: ghost ladder behind the equations and tiles. Fix: fade it out fully, answer badge on the right.
9. NICE sol2 L1-L2: 210, 120 ... without a "where from". Fix: "6 heads (6 of 10 flips): 210".
10. NICE sol2 L6-L8: the second-kind order never lands in its card, so the pairing isn't seen. Fix: slide it into card 2 on "back".
11. NICE sol2 card 1: the chip touches the card's top border. Fix: lower it.

## Fixed

1. Band reads "heads ahead by 2" in the variant.
2. Token sits on the flip 1, lead 1 spot.
3. Sums moved up; slot and 35/64 stand clear.
4. "5 heads, 2 tails" stays about 4 s.
5. Chips have more padding, fractions at 56 px.
6. Green box starts below the header "10".
7. Recap text ends before the logo.
8. Ladder fades out fully; 63/256 badge added.
9. Rows read "6 heads (6 of 10 flips): 210".
10. The original order slides into card 2.
11. Chip lowered inside card 1.
12. NICE meta.json: four chapter times were 1 s off; corrected.
