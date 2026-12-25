# Build brief: 2026-12-24-three-by-six-five-by-eight

AMC 8-style, `amc_practice_amc8_number_theory_template:c1-576`. Answer **12, choice C** (index 2). Variant answer **16**.
NEAR `2026-11-18-same-remainder-5-7-9` (cookie pile, SAME leftover). Here the leftovers differ (3 and 5) and 6, 8 share a factor. New drawing: muffin boxes. Siblings: rows 896, 901, 902 (other numbers).
No bank figure.

Prompt (verbatim): "How many whole numbers from \(1\) to \(300\) leave a remainder of \(3\) when divided by \(6\) and a remainder of \(5\) when divided by \(8\)?"
Choices A-E: 6, 11, 12, 13, 25.

## Colors and shared rules
Boxes of 6 = blue #3c83f6 (2 × 3); boxes of 8 = violet #7b61ff (2 × 4); extra muffins = amber #f59e0b; correct = green #21c45d; traps = red #ef4343. Badge "AMC 8-style · Level 4". Numbers >= 48 px, one equation per row, no chained "=".
Nothing here is a length or an angle, so there is no scale risk. No "mod", "lcm" or "≡" on screen: write "smallest common multiple".
Reveal lines: chime at the END of the line. Lines are 1-based inside each scene.

## Must not show early
- Before try1 ends: only the 9-muffin example. No 21, 24, 48, no "+3".
- Before sol1-step L7: a "12" count or a tick on C. L6 shows "11 steps + 1" without a result. (12 is a choice chip, that's fine.)
- Before variant-answer L5: 16 anywhere.

## Scenes
- intro: one heap of muffins between a stack of 6-boxes and a stack of 8-boxes, "extras?" Don't let the muffins be counted.
- question: L1 card + chips in. L2 mark "1 to 300". L3 mark "3 by 6" blue, "5 by 8" violet. L4 pulse chips.
- asked: L1 full boxes of 6 + 3 loose; full boxes of 8 + 5 loose. L2 "same pile". L3 9 muffins: 6 + 3 tick, 8 + 1 cross.
- try1: pause card, 5 s, question visible.
- sol1-first: L1 row starts 5, "+8". L2 5, 13, 21. L3 below each, leftovers by 6: 5, 1, 3; 21 turns green.
- sol1-step: L1 "add whole boxes of both". L2 8, 16 struck, 24 = 4 boxes of 6 = 3 boxes of 8. L3 21, 45, 69, ... L4 `11 × 24 = 264`, `264 + 21 = 285`. L5 309 struck beyond the 300 mark. L6 11 steps + 1. L7 "12 numbers", C ticks.
- sol2: L1 three muffins arrive. L2 they fill the open 6-box; the same three fill the open 8-box. L3 "multiple of 24". L4 300 + 3 = 303. L5 `12 × 24 = 288`, 312 struck. L6 the three muffins leave, 12 piles.
- traps: one card per choice, others dimmed.
- variant: card "1 to 500; 7 by 10; 12 by 15". No choices. try2: pause over it.
- variant-answer: boxes of 10 (2 × 5) and 15 (3 × 5). L1 +3 fills both. L2 multiple of 30. L3 `500 + 3 = 503`; 30, 60, 90, ..., 480. L4 510 struck, `480 ÷ 30`. L5 "16 numbers".
- recap: L1 matches repeating on a line. L2 the small number that fills both. L3 SignOff "See you soon!".

## Traps
- A 6: step 48 instead of 24 (bank note), skips 45. B 11: steps, not numbers. D 13: counts 309. E 25: 300 ÷ 12; 33 leaves 1 by 8.

## Thumb
Hook "Which Piles Work?" Figure: a 6-box and an 8-box, each with loose muffins and a "?". No 21, 24 or 12.
