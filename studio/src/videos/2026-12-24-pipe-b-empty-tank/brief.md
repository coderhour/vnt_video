# Build brief: 2026-12-24-pipe-b-empty-tank

App-only AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c2-184` (Level 4). NEAR: new script and new scenes; nearest video by topic `2026-11-18-tank-drain-twice` (style only, none of its numbers).
Answer **10** (choice C, index 2). Variant answer **16**. `narration.json` + `verify.py` are the contract.
Lines per scene: intro 1 / question 5 / asked 2 / try1 1 / sol1-rates 3 / sol1-answer 4 / sol2 8 / traps 6 / variant 3 / try2 1 / variant-answer 4 / recap 3. L1 = first line of a scene.

Prompt (verbatim on the question card): "A tank is \(\frac{2}{5}\) full. Pipe A alone fills the rest of the tank in \(3\) hours. Pipe A and pipe B together fill the rest in \(2\) hours. Both pipes run at steady rates. How many hours would pipe B alone need to fill an empty tank?"
Choices: A 5, B 6, C 10, D 15, E 30.

## Global
- Question card and the 5 choices on screen from question L1. Shown == said. Numbers at least 48 px, one equation per row, no chained false equations.
- The answer number appears only on its reveal line (with the chime), except in the choice row; the line before it ends in an empty box. Same for the variant.
- No "Vantee" wordmark except `<SignOff>` on the last recap line. Traps red #ef4343, correct green #21c45d.
- try1 / try2: `<PauseCard>`, countdown 5, question (or variant card) still visible.

## Figure
Tank (rounded rectangle) with 5 equal level marks, water to the 2nd mark (true to the prompt); pipe A (green #0cc281) and pipe B (purple #7b61ff) at the top. No hour marks before the pause; both pipes drawn the same width, so the picture gives no hint about the rates.

## Not on screen before
3/5 before sol1-rates L1; 1/5 per hour before sol1-rates L2; 1/10 before sol1-answer L2; 10 before sol1-answer L4 (choices aside); variant 1/16 before variant-answer L3, 16 hours before L4.

## Scenes
- intro: tank with some water, pipes A and B, "?" by pipe B. No numbers.
- question: L2 "2/5 full", chip "A alone: 3 hours for the rest"; L3 chip "A + B: 2 hours for the rest"; L4 a second, EMPTY tank with only pipe B, "? hours"; L5 choices pulse.
- asked: L1 left tank, the unfilled part outlined "the rest"; L2 right tank empty, whole tank outlined "whole tank, B only".
- sol1-rates: L1 3/5 bracket on the empty part; L2 it fills in 3 equal steps of 1/5 (A); row 3/5 / 3 = 1/5 per hour; L3 reset, fills in 2 steps of 3/10 (A + B); row 3/5 / 2 = 3/10 per hour.
- sol1-answer: L1 bar 3/10 with A's 1/5 cut off; L2 3/10 - 2/10 = 1/10 per hour; L3 empty tank, "1/10 each hour, [ ] hours"; L4 the tank fills in ten steps, 10, choice C ticks.
- sol2: L1 tank "60 L"; L2 24 L full, 36 L rest; L3 36 / 3 = 12 L/h; L4 36 / 2 = 18 L/h; L5 18 - 12 = 6 L/h; L6 60 / 6 = 10; L7 tank and all rates get "x 2", hours unchanged; L8 "When to use it" pill.
- traps: L1 A: pipe A, 1/5 per hour, 5 hours; L2 B: 1/2 - 1/3 = 1/6; L3 B fills 3/5 in 6 hours; L4 D: 2/5 used in place of 3/5 (2/5 struck); L5 E: 60 L / 30 h = 2 L/h; L6 12 + 2 = 14, 14 x 2 = 28, 28 < 36.
- variant: tank 1/4 full, "A alone: 6 h", "A + B: 4 h", second empty tank with pipe B. variant-answer: L1 rest 3/4, A 1/8 per hour; L2 A + B 3/16 per hour; L3 3/16 - 2/16 = 1/16, "[ ] hours"; L4 16.
- recap: L1 "the rest" bracket and "part per hour"; L2 (A + B) - A = B; L3 SignOff "Keep exploring!".

## Traps (one line each)
A 5: pipe A alone for a whole tank. B 6: tank treated as empty (bank note), also B's time for just the rest. D 15: used the full part 2/5 as the filled part. E 30: too slow, checked in liters.

## Thumb
Hook "Only B Is Open?". Figure: empty tank with pipe B dripping, pipe A shut; no rates, no hours.

## As built (Composition.tsx)
- One `Tank` SVG (5 level marks, pipes A green / B violet of equal width, dashed streams drawn behind labels); water level, hour bands ("hour 1…") and dashed "rest" / "whole tank" outlines are props.
- question / asked / variant: card + choices on top, big tank (A + B) with the two chips, small right tank (pipe B, "? hours"); pause cards: compact tanks under the choices.
- sol1-rates: tank with 2/5 and 3/5 braces, hour bands (3 steps of 1/5; 2 steps of 3/10), rows "3/5 ÷ 3 = 1/5", "3/5 ÷ 2 = 3/10". sol1-answer: A/B bar (A's 1/5 cut off), rows, then an empty tank that fills in ten bands, choice C ticks.
- sol2: 60 L tank, braces 24 L / 36 L, rows per pipe, "× 2" scene (120 L), "When to use it" pill. traps: one struck choice chip per trap (A, B, D, E). recap: tank + "(A+B)−A=B" + SignOff.
- Thumb: empty tank (level 0), pipe A shut (grey), pipe B running, hook "Only B Is Open?".
- After review: water levels come from `run()` (open pipes x rate x hours); a shut pipe is grey with a dark letter; before each pause no pipe runs. Variant tanks have quarter marks.
