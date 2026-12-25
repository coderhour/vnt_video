# Script review: 2026-12-24-five-bracket-chain

Blind answer (5¹⁶ − 1)/4 = C, agrees with the bank and the script. Variant coded from its wording: (3³² − 1)/2, agrees.
Checked: 99, the four folds, every power 0 to 15 once, 5S − S, 156, 624, 104, all four trap stories, the variant's five folds.

1. MUST: brief, Thumb. "Something's Missing" with an empty slot gives the method away (the missing helper) before the pause. New hook and figure.
2. MUST: question L2–L3 and variant L1–L2. "Five plus one, times five squared plus one" is heard as 5 + 1 × 5² + 1. Name the brackets.
3. NICE: question L4–L6. "Minus one, over four" can be heard as a quarter taken off. Say "all over", as the reveal does.
4. NICE: asked L1. The first bracket shows no power, so the "one" in the list has no source. Say that five is five to the first.
5. NICE: verify.py did not check the variant's folds one by one. Add them.
6. NICE: sol1-tool L1. The caption was 100 characters, and "one less than it by one more than it" is hard to follow by ear.

## Fixed
1. Hook is now "Four Brackets, One Answer"; no empty slot.
2. Both prompts now say how many brackets are multiplied; captions follow.
3. "all over" in the choices with a fraction.
4. Line reworded; brief changed to match.
5. Asserts added; verify.py passes.
6. Line reworded: the number just before, times the one just after.
