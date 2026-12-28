# Build brief: 2026-12-28-ten-binary-digits-five-ones

Question `amc_practice_amc10_mock_test_template:c4-140` (AMC 10, level 4). Answer **C = 25** (index 2). Variant (nine digits, still five 1s) answer **17**.
Parent: `2026-12-21-four-binary-ones` (reuse its `weights.tsx` weight row, `parts.tsx`, colours and layouts).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.
`caption_digits: true`. The bank has no figure. Meta: replace the `CHAPTERS` line with the chapter lines from `tts.py`.

Prompt (verbatim): "How many \(10\)-digit numbers in base \(2\), with first digit \(1\), have exactly five digits equal to \(1\) and are divisible by \(3\)?"
Choices: A \(5\), B \(20\), C \(25\), D \(42\), E \(50\).

## What differs from the parent (don't leave any of this behind)
- FIVE weights, not four, and **512 is always picked** (parent: any four, "up to 1000"). No 960, no 1024 weight, no "up to 1000", no 896, no 150.
- TWO good cases (4 green + 1 purple, 1 green + 4 purple), scores 3 and -3. Parent's good case was 2 + 2 with score 0; here 0 is impossible.
- No green-pair list and no 10 x 10 grid. Choices, traps and variant are all new (parent values 70, 90, 100, 105, 210 and 20-as-variant must not appear; 20 here is choice B).

## Global
- Weight row: 512, 256, 128, 64, 32, 16, 8, 4, 2, 1 LEFT to RIGHT, equal-size blocks, binary digit under each (picked = lifted ~40 px + outline = 1, else 0).
  Ten weights at a 170 px pitch, centres x = 195, 365, ..., 1725. The variant row has nine (no 512), centres x = 280, 450, ..., 1640.
- **Lock** icon on 512 from asked L2 on: it is lifted in every example of the main question. In the variant the lock is on 256.
- Neutral grey until sol1-rem L4. Then green `#0cc281` = 1, 4, 16, 64, 256 and purple `#7b61ff` = 2, 8, 32, 128, 512.

## Not on screen too early
- Green/purple colours and remainders: not before sol1-rem. On the thumb, never.
- "Two cases": not before sol1-split L6. 5 as a count not before sol1-count L1; 20 and 25 (outside the choices) not before sol1-count L5; tick on C only there.
- 17 and 16 (as a count): 16 not before variant-sol L3, 17 not before L5. No running counters.

## Scenes
- **intro**: grey weight row from frame 0. L0 512, 32, 8, 2, 1 lift on "Grab five". L1 three friend icons and a pill "÷ 3 ?". Don't show the total.
- **question**: card with the prompt. L1 highlights "10-digit", "base 2", "first digit 1". L2 highlights "exactly five digits equal to 1", "divisible by 3". L3 choices light up as read. L4 no new visual.
- **asked**: L0 place values pop in from the right (1, 2, 4, 8, ...). L1 digits under the row `1 0 0 0 1 0 1 0 1 1`, the five weights lifted, chip "five 1s = five weights". L2 the lock on 512, first digit boxed. L3 goal pill "total = multiple of 3".
- **try1**: pause card with question and choices.
- **sol1-rem**: as the parent. L1 `1 -> r 1`, `2 -> r 2`, `4 -> r 1`, `8 -> r 2` in sync. L2 arrow x2 `r 1 -> r 2`. L3 `r 2 -> 4 -> r 1`. L4 the five greens colour in, "remainder 1". L5 the five purples, "remainder 2".
- **sol1-split**: table, columns purples | greens | remainder sum | ÷ 3?. L1 legend "green +1, purple +2". L2 lock on 512, "purples ≥ 1" (no 0-purple row).
  L3 row `1 | 4 | 2 + 4 = 6` tick. L4 row `4 | 1 | 8 + 1 = 9` tick. L5 rows `2 | 3 | 4 + 3 = 7`, `3 | 2 | 6 + 2 = 8`, `5 | 0 | 10`, each a red cross as read.
  Final order top to bottom: 1, 2, 3, 4, 5 purples (leave the slots empty until filled). L6 the two ticked rows glow, tags "Case 1", "Case 2".
- **sol1-count**: left panel Case 1, right panel Case 2, each with 5 green blocks and 5 purple blocks.
  L0 Case 1: 512 locked, other purples greyed. L1 a "left out" marker steps through 1, 4, 16, 64, 256; "5 ways". L2 Case 2: 512 locked, 128, 32, 8, 2 active, "pick 3 of 4".
  L3 the "left out" marker steps through 128, 32, 8, 2, "4 ways"; then one green highlighted at a time, "5 ways".
  L4 `512 + 32 + 8 + 2 + 1 = 555 = 3 x 185` (a case 2 pick: 128 left out, green 1). L5 `4 x 5 = 20`, then `5 + 20 = 25`, Answer badge "C · 25", chime at the end.
- **sol2-sign**: L0 `2 = 3 - 1`. L1 `8 = 9 - 1`, `32 = 33 - 1`. L2 tags +1 on greens, -1 on purples. L3 scores `3, 1, -1, -3, -5` with labels "4 green, 1 purple" ... "5 purple".
  L4 3 and -3 circled, others dim, tags "Case 1", "Case 2". L5 `5 + 20 = 25`. L6 `555 = 1000101011` (base 2), signs `- + - + - + - + - +` left to right (+ on the last digit);
  1s in the places 512, 32, 8, 2 (minus) and 1 (plus): `1 - 4 = -3`, a multiple of 3.
  L7 side card "10 = 11 - 1", `121: 1 - 2 + 1 = 0`, `121 = 11 x 11`. L8 card "base = divisor - 1 -> add and subtract every other digit".
- **traps**: one card per choice. L0 A: `5`, "Case 1 only". L1 B: `4 x 5 = 20`, "Case 2 only". L2 D: 512 locked, "4 more from 9", `\dfrac{9·8·7·6}{4·3·2·1} = 126`.
  L3 `126 ÷ 3 = 42`, "guess: one in three"; green "real count: 25". L4 E: the lock comes off 512; `5 x 5 + 5 x 5 = 50` (four of five greens x one of five purples, and the reverse).
  L5 a number `0 1 ...` with its leading 0 struck, "only 9 digits"; the lock returns to 512.
- **variant**: 512 slides away, nine weights left. Card: "How many 9-digit numbers in base 2, with first digit 1, have exactly five digits equal to 1 and are divisible by 3?" No colours or lock yet. **try2**: pause card, same card visible.
- **variant-sol**: L0 256 green and locked. L1 greens 64, 16, 4, 1 and purples 128, 32, 8, 2 as two groups of four, then a small row `5 green, 0 purple: 5` with a red cross (new here: 256 is green, so zero purples is possible). L2 "4 green + 1 purple", the "left out" marker over the four greens, "4 ways".
  L3 the four purples one at a time, "4 ways", `4 x 4 = 16`. L4 "1 green + 4 purple": `256 + 128 + 32 + 8 + 2`, "1 way". L5 `16 + 1 = 17`, Answer badge "17", chime at the end.
- **recap**: L0 the ten-weight row with `2 1 2 1 2 1 2 1 2 1` under it (reads 1, 2, 1, 2 from the right; sweep right to left). L1 card with the sentence. L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 5: four-green case only · B 20: four-purple case only · D 42: a third of the 126 picks · E 50: first digit 0 allowed too, 25 + 25.

## Packaging
Title `Ten Binary Digits, Divisible by 3? | AMC 10 Number Theory` (57 characters): it holds the search words, and leaves the picture to the thumb.
Pairs considered: "Five 1s in Binary, Divisible by 3?" (too close to the parent's title) / "Ten Weights"; "10 Digits, All 0s and 1s: How Many?" (no "binary") / "Pick Five Weights".

## Thumb
Chip "AMC 10 Practice", hook **"Pick Five Weights"** ("Weights" red). Figure: the grey weight row with 512, 32, 8, 2, 1 lifted and outlined.
No green/purple, no remainders, no lock, no total, no 25.

## As built (differences from the plan above)
- `asked` and both pause cards show the question card, the choices and the weight row (asked: compact card on top, row at y 470).
- `sol1-count`: two panels (Case 1 / Case 2, each 5 green + 5 purple blocks, "left out" marker steps through the picks); the 555 check and `4 x 5`, `5 + 20` sit below the panels; badge "C · 25" to the right of the sums. One "left out" weight stays marked in each panel to the end.
- `sol1-split`: rows are filled in spoken order (1, 4 purples first, then 2, 3, 5); row sums appear when said.
- `sol2-sign`: score tiles labelled "4G + 1P" ... "0G + 5P" (G = greens, P = purples, explained on a line).
- Badge reads "AMC 10-style · Level 4". Thumb: "Pick Five Weights", grey row with 512, 32, 8, 2, 1 lifted (amber outline).
