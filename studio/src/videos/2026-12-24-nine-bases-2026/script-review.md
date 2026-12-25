# Script review: 2026-12-24-nine-bases-2026

Blind answer agrees with the bank, the script and the coded variant.

1. MUST — sol1-cycle L7, traps L2, variant-answer L2: "its square" / "its fourth power" of a term means the square of the giant power, which is wrong. Fix: say it about the number itself ("that number squared", "nine squared").
2. MUST — sol1-add L4, variant-answer L5: the answer has no short line of its own. Fix: split off "Five. Choice D!" and "Two.".
3. MUST — traps L5: "adding one to nine" is heard as 1 + 9, which is not 45. Fix: "adding the numbers from one to nine".
4. MUST — traps L6: "With fourth powers, the same sum ends in three" puts the variant one subtraction away (3 − 1 = 2). Fix: "With some other powers, that shortcut gives the wrong digit.".
5. NICE — brief: says four stock lines, five are reused; cues for the split lines. Fix: corrected.
6. NICE — verify.py: no leak assert; choice letters typed. Fix: both parsed from the lines.

## Fixed
- 1. sol1-cycle L7, traps L2, variant-answer L2: say it about the number itself ("that number squared", "nine squared").
- 2. sol1-add L4, variant-answer L5: split off "Five. Choice D!" and "Two.".
- 3. traps L5: "adding the numbers from one to nine".
- 4. traps L6: "With some other powers, that shortcut gives the wrong digit.".
- 5. brief: corrected.
- 6. verify.py: both parsed from the lines.
- lint.py and verify.py: OK
