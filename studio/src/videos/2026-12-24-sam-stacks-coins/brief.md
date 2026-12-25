# Build brief: 2026-12-24-sam-stacks-coins

Question `amc_practice_amc8_number_theory_template:c1-596` (AMC 8, level 4). TWIN of `2026-11-16-three-remainders`.
Answer **427 = D (index 3)**. Variant answer **186 (under 300; by 4 leaves 2, by 5 leaves 1, by 7 leaves 4)**. `narration.json` and `verify.py` are the contract.
Lines are 0-based (L0 = first line of the scene). Stage above y ≈ 860, maths ≥ 48 px, badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals. The bank has no figure.

Prompt (verbatim): "Sam has fewer than \(500\) coins. Stacks of \(8\) leave \(3\) coins over, stacks of \(5\) leave \(2\) over, and stacks of \(9\) leave \(4\) over. What is the largest number of coins Sam could have?"
Choices: A 67, B 247, C 387, D 427, E 467

## Reuse from the parent `2026-11-16-three-remainders`
Same scene order without its `down` scene. Badges `÷8 → 3` (blue slot), `÷5 → 2` (violet slot), `÷9 → 4` (amber slot). Step 252 becomes 360. Coins are new: gold discs in stacks, leftovers loose beside them.

## Scenes
- **intro**: a coin pile splits into stacks three ways, loose coins each time, no counts.
- **question** (parent question card): L1 "fewer than 500". L2 the three badges, one per rule. L3 "largest = ?". L4 choices one by one.
- **asked** (parent asked): L0 `11 = 8 + 3` as one stack of 8 and 3 loose coins. L1 badges and "LARGEST below 500".
- **try1**: pause card, question and choices visible.
- **first** (parent list and test columns): L1 4, 13, 22, 31 with `+9`. L2 ÷5 column: 4 → 4 ✗, 13 → 3 ✗, 22 → 2 ✓. L3 ÷8: `22 = 16 + 6` ✗. L4 `5 \times 9 = 45`, `22 + 45 = 67`. L5 `67 = 64 + 3`, three ✓, "smallest".
- **step** (parent step): L1 three rows "multiple of 8 / 5 / 9". L2 `8 \times 5 \times 9`. L3 `8 \times 5 = 40`, `40 \times 9 = 360`.
- **climb** (parent ladder, axis 0 to 800, band below 500): L0 dot 67, ghost second jump past the 500 tick (no number on it), arc `+360`, `67 + 360 = ?`. L1 427. L2 badge D.
- **plus5** (parent plus5): L0 "our number + 5". L1 `3 + 5 = 8` ✓. L2 `4 + 5 = 9` ✓. L3 `8 \times 9 = 72`. L4 `\le 499`, `\le 504`. L5 `7 \times 72 = 504`, `504 - 5 = 499`, ÷5 → 4 ✗. L6 `6 \times 72 = 432`, `432 - 5 = ?`. L7 `427 = 425 + 2` ✓.
- **traps** (red cards, badges per choice): L0 A 67 ✓✓✓, "smallest". L1 B `247 = 240 + 7`, ÷8 ✗. L2 E 467, ÷9 leaves 8 ✗. L3 C `387 = 9 \times 43`, ÷9 leaves 0 ✗. L4 "every rule + the range".
- **variant / try2**: "fewer than 300", badges `÷4 → 2`, `÷5 → 1`, `÷7 → 4`. **variant-answer**: L0 4, 11, 18, `11 = 10 + 1` ✓. L1 11 ÷4 leaves 3 ✗; `5 \times 7 = 35`, `11 + 35 = 46` ✓✓✓. L2 `4 \times 5 \times 7 = 140`, second jump passes 300. L3 `46 + 140 = ?`. L4 186.
- **recap** (parent recap): cards "1. smallest that passes" and "2. step by the smallest common jump"; SignOff "Happy puzzling!".

## Not on screen early
427 (except in the choices) before climb L1, and hidden again in plus5 until L7; 67 as a solution before first L5; 186 before variant-answer L4.

## Traps in one line each
A 67 fits but is the smallest · B 247 fails ÷8 (leaves 7) · C 387 fails ÷9 (leaves 0) · E 467 fails ÷9 (leaves 8).

## Thumb
Hook **"Three Rules, One Pile"**. Figure: three coin stacks 8, 5, 9 with 3, 2, 4 loose coins, tag "under 500". No 67, 360 or 427.
