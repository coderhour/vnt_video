# Review

Blind solve: 9 factors, four pairs of 36 and a lone 6, so 36^4 x 6 = 6^9 (D). Variant: 7 factors of 64, 64^3 x 8 = 8^7. Both match; `verify.py` passes.

1. MUST captions (question L3, sol1-sixes L4, sol2 L1 and L7, traps L1/L2/L4/L5, variant-answer L4): superscripts are tiny and the 4, 7, 8, 9 come from a fallback font; 6⁸ and 6⁹ can't be told apart on a phone. Fix: spell the power out ("6 to the 9th").
2. MUST choice chips in asked / try1 / sol1-sixes and the trap chips: KaTeX at 48-52 px leaves exponents at about 41-44 px. Fix: 60-64 px, so every exponent is at least 50 px.
3. MUST traps: the strike runs through the exponent of the chip, the one thing to read. Fix: strike the base line only.
4. MUST traps L2: "36^9 = 6^18" is on screen for about 0.7 s. Fix: hold it through L3.
5. MUST traps L3: "counted twice" shows for 1 s, and the two factors have already merged away. Fix: keep 2 x 18 = 36 on screen, label from "so".
6. MUST traps L4: "lone 6 lost" shows for 0.9 s. Fix: label from "and", the 6 drops on "lone".
7. MUST sol2 L1: "36 = 4 x 9 = 2^2" stands as a false equation for over 1 s, and the finished row shows for 1.3 s. Fix: the "=" comes with the last factor; the row moves right and stays until L4.
8. MUST sol2 L6: "9 threes" shows for 1.2 s. Fix: hold both counts into L7 until "nine".
9. MUST sol1-sixes L5: chip D shrinks to nothing when it turns green. Fix: pulse from full size.
10. NICE sol1-sixes L1: "36 = 6" stands alone for a moment; "2 sixes" shows for 1.5 s. Fix: "=" with the second 6, label held until "eight".
11. NICE sol1-pairs L1: factor x partner = 36 is complete for 1.1 s. Fix: keep it beside the list through L2.
12. NICE split equations: no space beside "=". Fix: pad it in EqSplit.
13. NICE sol1-sixes L1 caption breaks inside "6 x 6"; try2 card leaves "it?" alone on a line. Fix: no-break spaces, balanced wrap.
14. NICE sol2: the 0/1/2 column tags stay after the row tags go; the tip card sits close to the caption. Fix: end them together, card higher.
15. NICE asked: "6^?" is off centre over its label; "both count" is late. Fix: centre it, show it with 36.
16. NICE thumb: the machine reads "x 36". Fix: "factors of 36".

## Fixed

1. All power captions spelled out; the voice lines are unchanged. `verify.py` looks for the new wording.
2. Choice chips 60-64 px, trap chips 64 px; smallest exponent on screen is about 51 px.
3. Strike lowered to the base line; every exponent stays readable.
4. 36^9 = 6^18 stays until the end of L3.
5. 2 x 18 = 36 stays on screen; label and strike from "so" (2 s).
6. Label from "and" (2.1 s); strike and falling 6 on "lone".
7. "=" comes with the last factor; the row slides to the right panel and stays until L4.
8. "9 twos" and "9 threes" stay until "nine" in L7.
9. Chip D pulses from full size.
10. "=" with the second 6; "2 sixes" held until "eight".
11. factor x partner = 36 stays through L2.
12. "=" padded in EqSplit.
13. No-break spaces in captions; variant card wraps evenly.
14. Column tags end with the row tags; tip card moved up.
15. 6^? centred over its label; "both count" comes with 36.
16. Thumb machine says "factors of 36".
