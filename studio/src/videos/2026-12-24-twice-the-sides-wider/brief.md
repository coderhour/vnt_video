# Build brief: 2026-12-24-twice-the-sides-wider

AMC 8-style explainer, `amc_practice_amc8_mixed_template:c1-661` (Level 4). Answer **\(12\)** (choice D, index 3). Variant answer **5 sides**.
Prompt (verbatim): "Regular polygon \(Q\) has twice as many sides as regular polygon \(R\). Each interior angle of \(Q\) is \(15^\circ\) larger than each interior angle of \(R\). How many sides does \(R\) have?"
Choices A–E: \(6\), \(8\), \(10\), \(12\), \(24\). No bank figure.
Sources: Same maths as `2026-12-24-double-sides-lose-fifteen` (c1-112), asked with interior angles: sol1-half L1–6 and four trap lines are word for word its lines, so reuse its scenes. The outside-walk lines are from `2026-12-01-extra-side-corners`.
`narration.json` + `verify.py` are the contract. Line numbers are 1-based within each scene.

## Rules
Inside angles green #0cc281, outside angles purple #7b61ff. Rows >= 56 px, `\dfrac`, one equation per row. Show only numbers the line says.
Question card and all five choice slots on screen by about 8 s. try1 / try2 = PauseCard with the question, countdown 5.
Must NOT be on screen early:
- 30, 150°, 165°, a 12-gon or 24-gon, R = 12 before sol1-half L4 / L6 / L7 (chips excepted)
- 24, 72, 5, pentagon in the variant before variant-answer L2 / L4 (sol1's pentagon is gone by then)

## Scenes
- intro / question / asked: Fragment pair (reuse `2026-12-01-extra-side-corners` intro/question/asked): two polygon fragments, 3 solid sides + dashed arc with '…' so nothing can be counted. Drawn OFF-SCALE: corners 126° (left) and 133° (right), i.e. about 6.7 and 7.7 sides, 7° apart (asserted in verify.py). Never label those degrees. Left fragment "R", right "Q: twice as many sides"; mark the INSIDE wedges green, "?" and "? + 15°". Chips on question L4. asked L1 tick marks on equal sides.
- sol1-turns (= extra-side-corners sol1-turns L1–3 + sol1-flip): L1 regular PENTAGON centre-left; L2 a dot walks one edge, dashed extension ray, purple turn wedge 'turn = outside angle'; L3 lap ends, the 5 turn wedges slide into one full circle, row `all turns = 360°`. No turn size on the pentagon. L4 one corner, green inside + purple outside on a straight line, `inside + outside = 180°`; L5 inside +15° ⇔ outside −15°.
- sol1-half (= double-sides sol1-half): split purple bar; L6 big `R = 12`, chip D green + tick, chime at line end. L7 instead: a 12-gon corner labelled 150° and a 24-gon corner 165° (`180 − 30`, `180 − 15`).
- sol2: table "sides of R | turn of R | turn of Q | gap". L1–2 row 10 | 36° | 18° | 18° (red); L3 arrow down "more sides → smaller gap"; L4 row 12 | 30° | 15° | 15° (green tick); L5 "when to use it" pill.
- traps: E on L1–2 (L2 row `360 ÷ 15 = 24`), A on L3–4 (`60°`, `30°`, gap 30°), B on L5 (`45°`, "gap > 22°"), C on L6 (the sol2 row 10 again).
- variant / try2: fragments "R" and "Q: 3 times as many sides", "? + 48°".
- variant-answer: purple bar cut into THREE equal parts: one stays, two are lost. L2 two lost parts = 48°, each 24°, whole 72°; L3 `360 ÷ 72`; L4 `R = 5` chime; L5 regular pentagon corner 108°, 15-gon corner 156°.
- recap: L1 flip picture + "360°"; L2 split bar beside a growing green wedge; L3 square and octagon, then sign-off.

## Traps
- E 24: Q's side count (or 360 ÷ 15)
- A 6: halves 12 once more; gap 30°
- B 8: gap more than 22°
- C 10: gap 18°, near miss

## Thumb
Chip 'AMC 8 Practice'; hook **"What Shape Is R?"**; figure: off-scale fragments R and Q with green inside wedges "?" and "? + 15°". No answer, no choices.
