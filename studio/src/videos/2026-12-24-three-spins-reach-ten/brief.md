# Build brief: 2026-12-24-three-spins-reach-ten

AMC 8-style, `amc_practice_amc8_mock_test_template:c2-362` (Level 4). Answer **5/32** (choice C, index 2; 10 of 64 results).
Variant (spinner 1 to 5, three spins, at least 13) answer **2/25** (10 of 125). NEAR: new scenes. Sibling to keep apart from when
publishing: `2026-12-24-half-spinner-sum-six` (unequal sections, sum exactly 6). Line numbers are 1-based within a scene.

Prompt (verbatim on the card): "A spinner has four equal sections numbered \(1\) to \(4\). It is spun three times. What is the probability that the sum of the three numbers is at least \(10\)?"
Choices: A \(\frac{3}{32}\), B \(\frac{1}{8}\), C \(\frac{5}{32}\), D \(\frac{3}{16}\), E \(\frac{1}{4}\) (draw with `\dfrac`).

## Rules
- The spinner is a circle with four equal quarter sections (true to the prompt; five equal 72° sections in the variant). No lengths.
  Never color exactly one of the four sections differently before the pause (it would picture choice E).
- Before the pause: no flipped spinner, no listed good result, no total number of results.
- 64 not before sol1-total L1. 10 as a count not before sol1-answer L1. 5/32 highlighted only on sol1-answer L3.
- Variant: 125, "5 or less", 2/25 only in variant-answer.
- Shown == said. Math at least 48 px. One equation per row. Traps red #ef4343, correct green #21c45d.
- Section colors: four soft tints, one per number, same tint used for that number's result tiles.

## Scenes
- intro: spinner at the left, arrow turning; three empty result tiles and a "ladder" with a flag at 10. No tile lands before the cut.
- question: card and choice row in by L2; L2 spinner highlighted; L3 three empty tiles, "sum ≥ 10"; chips A-C on L4, D-E on L5.
- asked: L1 "at least 10 = 10 or more". L2 the four sections pulse one by one. L3 tiles 1, 2 and tiles 2, 1 with "≠".
- try1: PauseCard + 5 s countdown.
- sol1-total: L1 `4 × 4 × 4 = 64`. L2 tiles 4, 4, 4 with `sum 12`; three row labels 12, 11, 10.
- sol1-list: result rows of three tiles. L1 4 4 4. L2 4 4 3 with the 3 stepping through first, second, third place (3 rows).
  L3 4 4 2, same stepping. L4 3 3 4, the 4 stepping. Way-counters 1, 3, 3, 3 at the right.
- sol1-answer: L1 `1 + 3 + 3 + 3 = 10`, then 10/64. L2 both ÷ 2. L3 big 5/32, chip C ✓, chime at the end of the line. The one strong beat.
- sol2: L1 old spinner and a second one, "new = 5 − old". L2 labels swap 1 ↔ 4, 2 ↔ 3. L3 `3 × 5 = 15`, `new sum = 15 − old sum`.
  L4 "10 or more → 5 or less". L5 1 1 1. L6 1 1 2 in three orders. L7 1 1 3 and 2 2 1 in three orders each. L8 `1 + 3 + 6 = 10`. L9 "when to use it" chip.
- traps: L1-L2 card A `3/32 = 6/64` with the rows of 11 and 12 greyed out. L3 card B `1/8 = 8/64`, only one of the three 4 4 3 rows lit.
  L4-L5 card D `3/16 = 12/64`, then 4 4 4 "one order". L6 card E `1/4 = 16/64`.
- variant / try2: five-section spinner, question only, no choices.
- variant-answer: L1 `5 × 5 × 5 = 125`, "new = 6 − old". L2 `new sum = 18 − old sum`, "13 or more → 5 or less". L3 the small-sum rows return,
  `1 + 3 + 6 = 10`. L4 10/125, both ÷ 5. L5 big 2/25.
- recap: L1 a bar pile of big sums flips over to small sums (no numbers). L2 a die with top and bottom faces, "add to 7", then SignOff "Catch you later!".

## Traps (one line each)
A 3/32 = 6/64, sums of exactly 10 (bank). B 1/8 = 8/64, sum 11 counted as one way. D 3/16 = 12/64, four patterns with three orders each.
E 1/4 = 16/64, six too many (no natural slip; shown against the list of ten).

## Thumb
Hook "Aim for 10+" (last word red). Figure: the four-section spinner mid-turn and three "?" tiles joined by plus signs. No 4 4 4, no fraction.
