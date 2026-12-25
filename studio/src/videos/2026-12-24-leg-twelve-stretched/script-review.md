# Script review: 2026-12-24-leg-twelve-stretched

Blind solve (own code, before opening the script): agrees with the bank and the script; variant agrees too.

1. MUST sol2 L5: "b has to be smaller, and so does c" does not follow: c is b plus the step, and the step just grew. This line carries the word "largest". Give the reason: the first leg stays 12, so a smaller b makes a smaller c.
2. MUST meta description "The triangles you know by heart are only the start of the list" rules out 13, 15 and 20 before the video starts. Replace.
3. MUST answer L5: 1225 has no "where from", and the caption ends "37²!". Say thirty-five squared; no "!".
4. NICE sol1-setup L4: the difference of squares is only announced. One line to multiply it out.
5. NICE sol1-pairs L2: why the sum is even is left out (it is 2c).
6. NICE sol2 L2: "No good!" leaves out that 144 is even. Say it can't be 144.
7. NICE verify.py: assert that along the whole-number steps c falls as b falls, and the step-one parity against 144.

## Fixed
1. sol2 L5 split into L5 and L6 with the reason; brief shifted (tip card is L7).
2. meta description line replaced.
3. answer L5 reworded, caption without "!".
4. sol1-setup has a new L5 that multiplies it out; brief shifted.
5. sol1-pairs L2 gives the reason.
6. sol2 L2 says it can't be 144.
7. verify.py asserts added.
