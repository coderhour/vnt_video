# Script review: 2026-12-24-three-dice-square

Blind solve agrees with correct_index, the script and the variant.

1. MUST sol1-reveal L3, variant-answer L6, sol1-none L3 captions: "19/108!", "5/18!", "6 times 6!" read as factorials. Fix: caption overrides without "!".
2. MUST sol1-faces L3: "never makes a square" is untrue as heard (1 times 4 is a square). Fix: "never changes whether you have a square".
3. NICE sol2 L10: "the last step can fix whatever came before it" is untrue for the six 5-with-2/3/6 boxes. Fix: "when you can work out exactly what the last step must be".
4. NICE sol1-cases L7 caption: "Three times 2 times 4" mixes words and digits. Fix: "3 times 2 times 4".

## Fixed
1-4. All applied; brief needed no change (no line moved).
