# Build brief: 2026-12-24-marching-line-messenger

App-only AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c2-147` (Level 4). NEAR: new script and new scenes; nearest video by topic `2026-11-18-pool-swimmers-meet` (style only, none of its numbers).
Answer **100** (choice D, index 3). Variant answer **64**. `narration.json` + `verify.py` are the contract.
Lines per scene: intro 1 / question 6 / asked 2 / try1 1 / sol1-forward 5 / sol1-back 6 / sol2 8 / traps 5 / variant 3 / try2 1 / variant-answer 5 / recap 3. L1 = first line of a scene.

Prompt (verbatim on the question card): "A line of marchers \(210\) meters long moves forward at \(2\) meters per second. A messenger starts at the back of the line, runs to the front, and at once runs back to the back. The messenger runs at \(5\) meters per second. All speeds are measured on the ground. How many seconds does the whole trip take?"
Choices: A 60, B 70, C 84, D 100, E 140.

## Global
- Question card and the 5 choices on screen from question L1. Shown == said. Numbers at least 48 px, one equation per row, no chained false equations.
- The answer number appears only on its reveal line (with the chime), except in the choice row; the line before it ends in an empty box. Same for the variant.
- No "Vantee" wordmark except `<SignOff>` on the last recap line. Traps red #ef4343, correct green #21c45d.
- try1 / try2: `<PauseCard>`, countdown 5, question (or variant card) still visible.

## Figure
Side view: ground bar, a row of marchers (purple #7b61ff) as one long block, back on the left, front on the right; messenger (green #0cc281) at the back.
OFF-scale before the pause: marcher block about 1100 px wide; the two speed arrows have the SAME length and carry labels "2 m/s", "5 m/s"; no ruler, no clock.
In the solutions the motion is exact: front = 210 + 2t, back = 2t, messenger 5t until t = 70, then 350 - 5(t - 70).

## Not on screen before
3 m/s before sol1-forward L4; 70 s (outside the choices) before sol1-forward L5; 7 m/s before sol1-back L3; 30 s before L4; 100 before L6; variant 64 before variant-answer L5.

## Scenes
- intro: line marching slowly, messenger starts running; a "?" stopwatch. No numbers.
- question: L2 label 210 m and 2 m/s; L3 messenger's path as two arrows (out, back); L4 5 m/s + chip "speeds on the ground"; L5 "seconds = ?"; L6 choices pulse.
- asked: L1 two leg chips "back to front", "front to back"; L2 both ends get a small forward arrow.
- sol1-forward: gap bar from messenger to the FRONT. L2 gap = 210 m; L3 one second played: +5 and +2 arrows; L4 row 5 - 2 = 3; L5 row 210 / 3 = 70, gap bar shrinks to nothing, badge "leg 1: 70 s".
- sol1-back: gap bar from messenger to the BACK. L1 210 m; L2 back end arrow points at the messenger; L3 row 5 + 2 = 7; L4 row 210 / 7 = 30, badge "leg 2: 30 s"; L5 "70 + 30 = [ ]"; L6 fills 100, choice D ticks.
- sol2: ground ruler with marks (0, 140, 200, 210, 350), each mark only when said. L2 rows "messenger: 5t", "front: 210 + 2t"; L3 5t = 210 + 2t, then 3t = 210, then t = 70; L4 5 x 70 = 350 (mark, messenger) and 2 x 70 = 140 (mark, back of line); L5 row "messenger: 350 - 5n"; L6 rows "back: 140 + 2n", 350 - 5n = 140 + 2n, then 7n = 210; L7 n = 30, both markers land on 200 (mark), then 70 + 30 = 100. L8 "When to use it" pill.
- traps: L1-L2 A: 210/7 twice, 30 + 30 = 60, first leg struck; L3 B: only leg 1 badge; L4 C: still line, 420 / 5 = 84; L5 E: 70 + 70 = 140, second 70 struck.
- variant: new line, 120 m, 1 m/s, messenger 4 m/s. variant-answer: L1 4 - 1 = 3; L2 120 / 3 = 40; L3 4 + 1 = 5, 24 s (120 / 5); L4 "40 + 24 = [ ]"; L5 64.
- recap: L1 two mini pictures "chase: subtract", "head on: add"; L2 two leg chips; L3 SignOff "See you at the next one!".

## Traps (one line each)
A 60: closing speed on both legs. B 70: first leg only. C 84: line stood still. E 140: second leg copied from the first. (All four are bank notes.)

## Thumb
Hook "How Many Seconds?". Figure: marching block with the messenger behind it and a there-and-back arrow; no times, no 3 or 7 m/s, no answer.

## As built (Composition.tsx)
- One `Road` figure (4.1 px per metre; 8 px per metre in the variant) driven by an exact simulation (`state`): back = 2T, front = 210 + 2T, messenger 5T, then 350 - 5(T - 70). Every run plays at the one `PACE` (0.5 s of story per frame), so both legs keep the 5 : 2 (4 : 1) speeds.
- question / asked / try1 share the card + choices; the asked chips ("back to front", "front to back") sit right of the choices; speed labels and "210 m" are under the ground bar.
- sol1-forward: a "one second" inset (+5 and +2 bars, then the 3) instead of moving the road one second; the gap bar shrinks during L5 and closes on "seventy seconds".
- sol2: ground ruler marks 0 / 210 / 350 / 140 / 200 (210 hidden when 200 appears); rows at the left (5 x 70 and 2 x 70 at the right until L8), "when to use it" + "where they meet" chips at L8.
- traps: one red card with the road playing each trap's story at the bottom, each trap's own rows (A: leg 1 struck, B: leg 2 missing, C: 2 x 210 = 420, 420 / 5 = 84, E: leg 2 struck).
- recap: two mini pictures (chase / head on), two leg chips, SignOff on L3. Thumb hook "How Many Seconds?".
