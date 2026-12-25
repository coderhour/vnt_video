# Build brief: 2026-12-24-fives-with-one-left-over

AMC 8-style, `amc_practice_amc8_number_theory_template:c1-590`. Answer **8, choice B** (index 1). Variant answer **5**.
NEAR `2026-11-15-exactly-two-of-2-3-5` (not reused) and `2026-11-18-same-remainder-5-7-9`. New drawing: coin stacks. Sibling `2026-12-24-three-by-six-five-by-eight` uses muffins and an "add three" trick; here we take one off.
No bank figure.

Prompt (verbatim): "How many whole numbers from \(1\) to \(500\) are multiples of \(5\) and leave a remainder of \(1\) when divided by \(3\) and also when divided by \(4\)?"
Choices A-E: 7, 8, 9, 41, 42.

## Colors and shared rules
Stacks of 3 = blue #3c83f6; stacks of 4 = violet #7b61ff; stacks of 5 = green #0cc281; the loose coin = gold #f59e0b; correct = green #21c45d; traps = red #ef4343. Badge "AMC 8-style · Level 4". Numbers >= 48 px, one equation per row, no chained "=".
Nothing here is a length or an angle, so there is no scale risk. No "mod", "lcm" or "≡" on screen: write "smallest common multiple".
Reveal lines: chime at the END of the line. Lines are 1-based inside each scene.

## Must not show early
- Before try1 ends: only the 10-coin example. No 12, 25 or 60, no "take one off".
- Before sol1-fives L7: a count 8 or a tick on B. L6 shows "7 steps + 1" without a result.
- Before variant-answer L6: 5 as the count.

## Scenes
- intro: one heap of coins; neat stacks of 5; stacks of 3 and stacks of 4, each with one loose gold coin. Don't let the heap be counted.
- question: L1 card + chips in. L2 mark "1 to 500". L3 mark the three rules in their colors. L4 pulse chips.
- asked: L1 the three stackings side by side. L2 10 coins: 5 + 5 tick; 3 × 3 + 1 tick; 4 × 2 + 2 cross.
- try1: pause card, 5 s, question visible.
- sol1-merge: L1 the rules for 3 and 4 slide together. L2 the gold coin lifts off. L3 "rest = multiple of 12". L4 the coin returns: 1, 13, 25, 37, ...
- sol1-fives: L1 1, 13 grey, 25 green. L2 "add twelves AND a multiple of 5". L3 60; 25, 85, ... L4 `7 × 60 = 420`, `420 + 25 = 445`. L5 505 struck beyond the 500 mark. L6 7 steps + 1. L7 "8 numbers", B ticks.
- sol2: L1 last-digit tiles 0 and 5. L2 0 struck (even), 5 stays. L3 coin off: 5 → 4. L4 last digit doubled: `2 × 2 = 4`, `2 × 7 = 14`, the 4s lit. L5 the other eight digits grey; multiplier row 2, 7, 12, 17, 22, 27, 32, 37. L6 `12 × 42 = 504` struck, "8 multipliers".
- traps: one card per choice, others dimmed. L4: the list 1, 13, 25, ..., 493 with every fifth one green.
- variant: card "1 to 600; multiple of 7; 2 by 3; 2 by 5". No choices. try2: pause over it.
- variant-answer: L1 two coins off, multiple of 15. L2 2, 17, 32, 47, 62, 77, last one green. L3 `15 × 7 = 105`. L4 77, 182, 287, 392, 497. L5 602 struck. L6 "5 numbers".
- recap: L1 merge. L2 find the first, then step. L3 SignOff "See you soon!".

## Traps
- A 7: leaves out 445 (bank note). C 9: counts 505 (bank note). E 42: the fives rule forgotten, the whole list 1, 13, ..., 493.
- D 41: the same, and the first number, 1, forgotten too.

## Thumb
Hook "One Coin Left" Figure: stacks of 3 and of 4 with one gold coin beside each, stacks of 5 with none, "?" on the heap. No 25, 60 or 8.
