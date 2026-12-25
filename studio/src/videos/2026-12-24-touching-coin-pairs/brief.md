# Build brief: 2026-12-24-touching-coin-pairs
Question `amc_practice_amc8_mock_test_template:c2-755` (AMC 8, Level 4), NEAR (nearest by topic: `2026-12-15-fountain-flower-ring (unrelated counting around a ring)`). Answer **135 (choice C, index 2)**. Variant answer **63**.

Contract: `narration.json` + `verify.py`. Line numbers are 1-based per scene. Shown = said: each new number appears with its line.
try1 / try2: standard pause card, `<Countdown seconds={5}>`, question (try1: with choices) still visible. Never write "mod" on screen.
Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d. New scenes; the nearest video is only the same topic.

Prompt (verbatim): "Equal coins are laid flat in a triangle with 4 coins on each side, as shown, so that neighboring coins touch. A bigger triangle like this has 10 coins on each side. How many pairs of touching coins does it have?"
Choices A–E: 55, 90, 135, 150, 165

## Figure
Bank SVG: 10 coins, 4 per side, row k has k coins, centres one diameter apart (row height = diameter × √3/2). The 10-per-side triangle is the same
drawing with 55 coins (diameter ~62 px fits the stage). Before the pause show the big one only as a faint outline labelled "10 coins on each side".
A touching pair = a short bar joining two centres. Flat bars green, "/" bars violet, "\\" bars amber.

## Scenes
- intro: coins slide into the 4-per-side triangle. question: SVG left, prompt card right, choices on L5.
- asked: L2 the one inside coin (row 3, middle) with six bars, counter "6 others". Remove the bars afterwards.
- sol1-small: L2 row labels 1, 2, 3, 4 coins. L3 bars on the bottom row. L4 per-row pair labels 0, 1, 2, 3, then "6 flat pairs". L5 the triangle turns a third of a turn, twice; new bars are flat after each turn.
  L6 all 18 bars in three colours, `3 \times 6 = 18`.
- sol1-big: 55 coins. L1 rows 1 … 10. L2 row pairs `1 + 2 + … + 9`. L3 1+9, 2+8, 3+7, 4+6 join as tens, 5 left: 45. L4 `3 \times 45 = ?`. L5 "135 pairs", choice C ✓.
- sol2: same triangle, coins coloured by kind. L2 3 corners × 2 = 6. L3 3 × 8 = 24 edge coins, `24 \times 4 = 96`. L4 `55 - 3 - 24 = 28` inside. L5 `28 \times 6 = 168`.
  L6 `6 + 96 + 168 = 270`. L7 one bar flashes from both ends, `270 \div 2 = 135`. L8 tip card.
- traps: A 55 coins glow, no bars. B two colours of bars, third missing: 2 × 45. D 3 × 50 against 3 × 45. E 3 × 55, a row with 10 coins and 9 bars.
- variant: outline triangle "7 coins on each side". variant-answer: L1 rows 1 … 7 and last row 6 bars; L2 `1 + 2 + … + 6 = 21`; L3 `3 \times 21 = ?`; L4 "63 pairs".
- recap: three coloured direction arrows on the small triangle. SignOff text "Build one and count!".

## Not before
Row pair counts or three colours before sol1-small; 45 before sol1-big L3; 135 before L5; the coin total 55 (except as choice A) before sol2 L4. Variant 21 before answer L2, 63 before L4.

## Thumb
Hook "Who Touches Whom?". The 4-per-side triangle, two touching coins glowing with "?". No bars, no count.
