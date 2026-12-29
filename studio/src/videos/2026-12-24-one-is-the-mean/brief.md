# Build brief: 2026-12-24-one-is-the-mean

AMC 8-style, `amc_practice_amc8_mock_test_template:c2-324` (Level 4). Answer **4/21** (choice B, index 1; 16 of 84 sets).
Variant (same question, 1 to 7) answer **9/35**. NEAR: only two lines of `2026-11-19-cards-sum-multiple-3` (the 84 count) are reused.
Line numbers are 1-based within a scene.

Prompt (verbatim on the card): "Three different numbers are chosen at random from \(1, 2, 3, \ldots, 9\). What is the probability that one of the three numbers is the mean of the other two?"
Choices: A \(\frac{1}{7}\), B \(\frac{4}{21}\), C \(\frac{2}{9}\), D \(\frac{1}{3}\), E \(\frac{8}{21}\) (draw with `\dfrac`).

## Rules
- The number line is evenly spaced (true to scale) and labels no lengths; nothing on it can be used as a ruler for the answer.
- Before the pause: no gap arcs, no "halfway", no "middle", no good set except the example 2, 5, 8.
- 84 not before sol1-total L3. 16 not before sol1-answer L1. 4/21 highlighted only on sol1-answer L3.
- Variant: 210, 35, 9, 9/35 only in variant-answer.
- Shown == said. Math at least 48 px. One equation per row. Traps red #ef4343, correct green #21c45d.
- Gap colors: 1 green #0cc281, 2 purple #7b61ff, 3 amber #f5a524, 4 sky #3aa0ff.

## Shared visual: the hopping trio
A number line with nine evenly spaced dots, 1 to 9. A set = three lit dots joined by two arcs; a good set has two equal arcs. The trio slides
one step right at a time with ghosts left behind and a counter.

## Scenes
- intro: number line big, three blank "?" balls above it, tag "average?". No dot lit.
- question: line shrinks to the top, card and choice row in by L2; highlights on L2, L3; chips A-C on L4, D-E on L5.
- asked: L1 `mean = sum ÷ 2`. L2 dots 2, 5, 8 lit (no arcs), rows `2 + 8 = 10`, `10 ÷ 2 = 5` ✓.
- try1: PauseCard + 5 s countdown.
- sol1-total: L1 three empty slots. L2 9, 8, 7 drop in, `9 × 8 × 7 = 504`. L3 `3 × 2 × 1 = 6`, `504 ÷ 6 = 84`, pill "84 sets" parks top right.
- sol1-gap: L1 two dots with a mean marker between them, unlabeled. L2 two equal arcs drawn, tag "gap = gap".
- sol1-count: L1 green trio slides from 1-2-3 to 7-8-9, counter 7. L2 purple trio 1-3-5 to 5-7-9, counter 5. L3 amber trio, three sets.
  L4 sky trio 1-5-9, counter 1; then 1-6-"11" with the last arc running off the line, red ✗. A tally column 7, 5, 3, 1 builds at the right.
- sol1-answer: L1 `7 + 5 + 3 + 1 = 16`, then 16/84. L2 both ÷ 4. L3 big 4/21, chip B ✓, chime at the end of the line. The one strong beat.
- sol2: L1 two end dots lit, middle one pops in halfway. L2 "odd + odd" and "even + even" cards. L3 odd dots, `5 × 4 ÷ 2 = 10`. L4 even dots,
  `4 × 3 ÷ 2 = 6`. L5 `10 + 6 = 16`. L6 "when to use it" chip.
- traps: L1-L2 card E `8/21 = 32/84`, chips {1, 2, 3} = {3, 2, 1}. L3 card A `1/7 = 12/84` with tally 7, 5 lit and 3, 1 dim. L4-L5 card D
  `1/3 = 28/84` with tally 7, 7, 7, 7 fading into 7, 5, 3, 1. L6 card C `2/9 = 16/72`, `9 × 8 = 72` "only two picks".
- variant / try2: number line 1 to 7, question only, no choices.
- variant-answer: L1 `7 × 6 × 5 = 210`, `210 ÷ 6 = 35`. L2 trios slide, tally 5, 3, 1 (1-4-7 lit). L3 `5 + 3 + 1 = 9`. L4 big 9/35.
- recap: L1 one trio with two equal arcs. L2 tally shrinking 7, 5, 3, 1. L3 three birthday cakes with blank numbers, then SignOff "Bye for now!".

## Traps (one line each)
A 1/7 = 12/84, gaps 1 and 2 only. C 2/9 = 16/72, total taken as 9 × 8. D 1/3 = 28/84, seven sets for each of four gaps.
E 8/21 = 32/84, each good set counted in both orders (bank).

## Thumb
Hook "Balanced Trio?" (last word red). Figure: number line 1 to 9 with three "?" balls floating above it. No arcs, no lit trio, no fraction.

## As built (differences from the plan above)
- sol1-count / variant-answer: the gap tally ("gap 1: 7 sets") is a chip column on the LEFT (not right), because the off-line "11" / "9" ghost needs the right side. Ghost marks under the line = one coloured tick per counted set.
- sol1-gap: a "mean" chip slides up under dot 5 (no "middle" label). sol1-answer: 16/84 = (16÷4)/(84÷4) on L2; big 4/21 + B ✓ only on L3.
- traps: cards E (left), A (right), D (replaces E), C (replaces A); A shows 7, 5 lit and 3, 1 dim; D shows 7, 7, 7, 7 turning into 7, 5, 3, 1.
- variant-answer: a "35 sets" pill stays top right while the figure shows; recap L2 = bars 7, 5, 3, 1.
- Thumb: "Balanced Trio?", number line 1-9 with three "?" balls.
- After review: trios hop from number to number (never between two); the off-line "11" / "9" is dashed red with a cross beside it and "too big! / not on the list"; in the variant it leaves before "= 9".
