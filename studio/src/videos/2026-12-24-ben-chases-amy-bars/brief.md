# Build brief: 2026-12-24-ben-chases-amy-bars

`amc_practice_amc8_mixed_template:c1-256` (Level 4). Answer **9** = choice C (correct_index 2). Variant answer **5** weeks.
NEAR (no real parent; `2026-12-01-halves-in-groups` is unrelated). `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "The double bar graph shows how far Amy and Ben ran in weeks 1 to 5. Starting in week 6, Amy runs \(13\) km every week, and Ben runs \(2\) km more each week than the week before. In which week will Ben's total distance since week 1 first be greater than Amy's?"
Choices, in order: (A) \(7\) (B) \(8\) (C) \(9\) (D) \(10\) (E) \(11\)

## Global rules
- Badge "AMC 8-style · Level 4". Question card + the five choice chips on screen from the question scene. Numbers ≥ 48 px.
- Numbers appear when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- All drawings are new (no parent scene to copy). Line numbers are 1-based within a scene.
- Never before sol1-gap L7: week 9 marked. 112 and 114 only in sol2 L6–7. Before the pause show no totals (60, 46) and no gap 14. Variant: no 31 or 5 before variant-answer.

## Figure
- Double bar graph from the bank SVG (km axis 0–16, grid every 2). It is data, so it stays TO SCALE. Amy gray #d0d0d0, Ben white, black outline, legend.
  Amy 10, 12, 11, 14, 13; Ben 6, 8, 9, 11, 12.
- Gap bar: horizontal bar "Amy ahead by __ km", amber; after the flip green "Ben ahead by 2 km".

## Scenes
- intro: the graph; two runner dots, Amy's ahead, "?" flag. No numbers beyond the axis.
- question: L2 graph full. L3 chip "Amy: 13 km every week from week 6". L4 chip "Ben: +2 km each week". L5 "total since week 1" highlighted. L6 choice chips.
- asked: Amy's five bars stack into one tall column, Ben's into another, both with "?" (off-scale, no numbers).
- try1 / try2: pause card, 5 s countdown, question visible.
- sol1-read: L1 values pop on Amy's bars, sum 60. L2 Ben's, sum 46. L3 60 − 46 = 14, gap bar at 14.
- sol1-gap: table, columns week | Ben | Amy | Ben gains | gap. L1–2 row 6: 14, 13, +1, 13. L3 row 7: 16, 13, +3, 10. L4 row 8: 18, 13, +5, 5.
  L5 row "next": 20, 13, +7. L6 gap bar slides through zero to "Ben ahead by 2". L7 reveal: the row gets its label "week 9", chip C green.
- sol2: L1 gains 1, 3, 5, 7 as L-shaped layers of dots. L2 layers nest into squares 1, 4, 9, 16. L3 2 × 2, 3 × 3 squares. L4 3 × 3 = 9 red, 4 × 4 = 16 green against "more than 14".
  L5 weeks 6, 7, 8, 9 under the layers. L6 60 + 4 × 13 = 112. L7 46 + 14 + 16 + 18 + 20 = 114.
- traps: one red card per choice, order A, B, D, E; D shows Ben's row 12, 14, 16, 18, 20 crossed at the first 12.
- variant: two piggy banks, Mia $50 (+10 each week), Leo $19 (+12, then 3 more each week).
- variant-answer: L1 50 − 19 = 31. L2 12, 15, 18 minus 10 → 2, 5, 8. L3 15, then +11 = 26. L4 +14 = 40 > 31. L5 reveal "5 weeks".
- recap: L1–2 gap bar shrinking 14, 13, 10, 5, flip. L3 SignOff "Keep chasing!".

## Traps
A 7: Ben still 10 behind. B 8: still 5 behind (gained 9 of 14). D 10: Ben runs 12 again in week 6 (our story). E 11: ahead, but not the first week.

## Thumb
Hook "Catch her when?". The bar graph with "?" on week 6 and later; no totals, no 9.
