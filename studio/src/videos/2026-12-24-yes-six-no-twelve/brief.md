# Build brief: 2026-12-24-yes-six-no-twelve
Question `amc_practice_amc8_mixed_template:c1-388`, AMC 8-style, level 4. Relation NEAR; nearest: 2026-12-01-square-factors-not-36 (same bank topic, different problem; its number chips and card style can be reused).
Answer **12 (choice B, index 1): 6, 18, 54, 162, each times 1, 5 or 25**. Variant answer **18 (factors of 2⁶ · 3² · 5³ that are multiples of 10, not of 50)**.
Prompt (verbatim): How many positive factors of \(2^5 \cdot 3^4 \cdot 5^2\) are multiples of \(6\) but not multiples of \(12\)?
Choices A to E: 9, 12, 15, 48, 60.
The numbers in `narration.json` are checked by `verify.py`. Numbers appear when spoken, not earlier.
## Look
Prime tiles: 2 teal, 3 purple, 5 amber. A "factor tray" with three columns (2s, 3s, 5s) that gets filled. Two gates: "÷ 6: yes" green, "÷ 12: no" red. Tray and gates are new.
## Scenes (line numbers are 1-based)
- intro: the two gates, a "?" tile waiting in front.
- question: prompt card and choices A 9, B 12, C 15, D 48, E 60 from L1. L3 `2⁵ × 3⁴ × 5²`; L4 underline "multiples of 6", "not multiples of 12".
- asked: L1 gate 1 lights. L2 18 goes through both; 24 stops at gate 2 with `24 = 2 × 12`.
- try1: PauseCard, Countdown 5.
- sol1-rules: L1 empty tray. L2 stock shelf: five 2s, four 3s, two 5s. L3 `6 = 2 × 3`. L4 `12 = 2 × 2 × 3`. L5 tray holds one 2 and one 3; a second 2 bounces off.
- sol1-count: L1 2s column "exactly one: 1 way". L2 3s column 1, 2, 3, 4: "4 ways". L3 5s column 0, 1, 2: "3 ways". L4 `1 × 4 × 3 = ?`. L5 big 12 factors. L6 choice B tick. L7 table 4 by 3: 6, 18, 54, 162 | × 5: 30, 90, 270, 810 | × 25: 150, 450, 1350, 4050.
- sol2: L1 a big box "multiples of 6" with a box "multiples of 12" inside. L2 `5 × 4 × 3 = 60`. L3 `4 × 4 × 3 = 48`. L4 `60 − 48 = 12`, the ring between the boxes glows. L5 pill. Boxes are not to scale.
- traps: E 60 (whole big box). D 48 (only the inner box). A 9 (3s column 2, 3, 4: `1 × 3 × 3`). C 15 (3s column 0 to 4: `1 × 5 × 3`); next line `10 = 2 × 5`, no 3, stopped at gate 1.
- variant: `2⁶ × 3² × 5³`, gates "÷ 10: yes", "÷ 50: no".
- try2: PauseCard, Countdown 5.
- variant-answer: L1 `10 = 2 × 5`, `50 = 2 × 5 × 5`. L2 pills "2s: at least one", "5s: exactly one". L3 6 ways, 1 way. L4 3s 0, 1, 2: 3 ways. L5 `6 × 1 × 3 = ?`. L6 big 18 factors.
- recap: L1 the tray; L2 "yes = fewest", "no = most"; L3 SignOff "Happy solving!".
## Traps
E 60: ignores the rule on 12 (bank note). D 48: counts the multiples of 12. A 9: at least two 3s (bank note). C 15: allows zero 3s.
## Not before
No prime tray, no `6 = 2 × 3` before sol1-rules. 12 as a count and the tick on B only from sol1-count L5 (12 as the divisor may show). 60 and 48 as counts only from sol2. 18 as the variant's count only on variant-answer L6.
## Thumb
Chip "AMC 8 Practice". Hook "Who Gets Through?" (last word red). Figure: the two gates "6 yes", "12 no" with a "?" tile. No sample number, no count.
