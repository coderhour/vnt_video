# Build brief: 2026-12-24-same-shortfall-3-4-5

Question `amc_practice_amc8_mock_test_template:c3-147` (Level 4). Answer **176 (index 4, E)**. Variant answer **88**. Parent: none to copy (NEAR; nearest by wording: 2026-11-16-three-remainders: other divisors, no shared shortfall).

Prompt (verbatim): Positive integers that leave remainder \(1\) when divided by \(3\), remainder \(2\) when divided by \(4\), and remainder \(3\) when divided by \(5\) are listed from smallest to largest. What is the sum of the first two numbers in the list?
Choices (in order): 58, 60, 118, 120, 176

## Global rules
- Badge "AMC 8-style · Level 4". Numbers >= 48 px, one idea per row. Shown = said. Traps red #ef4343, correct green #21c45d. Stage above y ~ 860 (captions below).
- Line numbers are 1-based within a scene. `narration.json` and `verify.py` are the contract.
- Must not be on screen early: "2 missing" / "+2" before sol1-missing L2; 58 and 118 (except on chips) before sol1-sum L3; 176 before sol1-sum L6; "1 missing" before variant-answer L1; 88 before variant-answer L4.

## Scenes
### Shared figure
Three test cards: `÷ 3 → remainder 1`, `÷ 4 → remainder 2`, `÷ 5 → remainder 3`, and an empty list strip `__, __, …` with "first + second = ?".
### intro / question / asked / try1
- intro: dots packed in groups with a few left over beside them (no numbers). question L2: list strip. L3: test cards one by one. L4: first two blanks glow, `? + ? =`. L5: five chips.
- asked L1: 13 dots as two 5s and 3 left. L2: three ticks needed, then the list strip. try1: Countdown 5.
### sol1-missing (chapter)
- The key visual: a tray per divisor holding the LAST, unfinished group. L2: tray of 3 with 1 dot, 2 dashed holes. L3: tray of 4 with 2 dots, 2 holes. L4: tray of 5 with 3 dots, 2 holes; all the holes pulse. L5: two dots drop into each tray, all full; `number + 2` is a multiple of 3, 4 and 5.
### sol1-sum
- L1: 3, 4, 5 side by side. L2: `3 × 4 × 5 = 60`, then 120 on a number line. L3: arrows back 2 to 58 and 118. L4: `57 + 1`, `56 + 2`, `55 + 3`, three ticks. L5: `58 + 118 =` EMPTY. L6: 176, chip E green (chime).
### sol2 (chapter)
- L1: row 3, 8, 13, 18, …. L2: odd ones fade; 8, 18, 28, 38, 48, 58 stay. L3: 18, 38, 58 stay. L4: tags `÷ 3` → 0, 2, 1; 58 green. L5: jump of 60 on the number line. L6: `58 + 60 = 118`, 176. L7: "When?" pill.
### traps (one red card per wrong choice)
- 58 and 118 (L1-L2): list strip "first" / "second", the word SUM underlined in the prompt.
- 60 (L3) and 120 (L4): the multiples on the number line with no step back. L5: 60 and 120 each `÷ 3, ÷ 4, ÷ 5 → 0, 0, 0`, crossed off the list.
### variant, try2 (Countdown 5), variant-answer
- Test cards `÷ 3 → 2`, `÷ 5 → 4`, `÷ 6 → 5`. L1: trays with one hole each, one dot drops in. L2: `5 × 6 = 30`, then 60; 6 shown as 2 × 3. L3: 29 and 59, `29 + 59 =` EMPTY. L4: 88 (chime).
### recap
- L1: trays fill. L2: step back, prompt's last sentence glows. L3: `<SignOff … text="Happy number hunting!" />`.

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook **"The First Two"** (last word red). The three test cards with leftover dots beside full groups. No trays with holes (that is the key idea), no 60.
