# Build brief: 2026-12-24-third-of-the-turn

AMC 8-style explainer, `amc_practice_amc8_mixed_template:c1-671` (Level 4). Answer **\(160\)** (choice D, index 3). Variant answer **162°**.
Prompt (verbatim): "Regular polygon \(B\) has \(12\) more sides than regular polygon \(A\). Each exterior angle of \(A\) is \(3\) times each exterior angle of \(B\). What is the measure, in degrees, of each interior angle of \(B\)?"
Choices A–E: \(120\), \(150\), \(156\), \(160\), \(165\). No bank figure.
Sources: NEAR: new script. Bug walk: `2026-12-01-extra-side-corners` sol1-turns; exterior-angle line shared with `2026-12-24-double-sides-lose-fifteen` asked L1.
`narration.json` + `verify.py` are the contract. Line numbers are 1-based within each scene.

## Rules
Inside angles green #0cc281, outside angles purple #7b61ff. Rows >= 56 px, `\dfrac`, one equation per row. Show only numbers the line says.
Question card and all five choice slots on screen by about 8 s. try1 / try2 = PauseCard with the question, countdown 5.
Must NOT be on screen early:
- 6, 18, 20°, hexagon or 18-gon before sol1-blocks L2 / L3 / L4; 160 before sol1-blocks L6 (chips excepted)
- 5, 20, 18°, 162 before variant-answer L2 / L2 / L3 / L4

## Scenes
- intro / question: Fragment pair (reuse `2026-12-01-extra-side-corners` intro/question/asked): two polygon fragments, 3 solid sides + dashed arc with '…' so nothing can be counted. Drawn OFF-SCALE: corners 126° (left) and 133° (right), i.e. about 6.7 and 7.7 sides, 7° apart (asserted in verify.py). Never label those degrees. Left "A", right "B: 12 more sides", purple outside wedges on both. L3 tag "A's turn = 3 × B's turn". L4 green "?" in B's inside corner. L5 chips.
- asked: L1 stretched side + purple exterior wedge; L2 green inside wedge "?" on B.
- sol1-turns: L1 regular PENTAGON centre-left; L2 a dot walks one edge, dashed extension ray, purple turn wedge 'turn = outside angle'; L3 lap ends, the 5 turn wedges slide into one full circle, row `all turns = 360°`. No turn size on the pentagon. L4 two equal full circles "A" and "B", both 360°. L5 the A circle in big slices, the B circle with each slice cut in three (generic, 4 → 12 slices, no counts written), row "B sides = 3 × A sides".
- sol1-blocks: L1 one block for A; three equal blocks under it for B. L2 the two extra blocks bracketed "12", then 6 in every block. L3 `A = 6`, `B = 3 × 6 = 18`. L4 `360 ÷ 18 = 20°`. L5 B's corner on a straight line, purple 20°, green "?", `180 − 20`. L6 big `160°`, chip D green + tick, chime at line end. L7 `360 ÷ 6 = 60°`, `60 = 3 × 20`; to-scale hexagon and 18-gon.
- sol2: one row per line: L1 `A: n`, `B: n + 12`; L2 `\dfrac{360}{n} = 3 × \dfrac{360}{n+12}`; L3 `\dfrac{1}{n} = \dfrac{3}{n+12}`; L4 `n + 12 = 3n`, `2n = 12`, `n = 6`; L5 18-gon with all diagonals from one corner, "16 triangles"; L6 `16 × 180 ÷ 18 = 160`; L7 pill.
- traps: A on L1 (hexagon corner 120°); B on L2 (`360 ÷ 12 = 30`, `180 − 30 = 150`); C on L3–4 (15 sides / triangle, turns 24° and 120°, "5 times"); E on L5–6 (24 sides / 12 sides, 15° and 30°, "2 times").
- variant / try2: fragments A and "B: 15 more sides", tag "4 ×".
- variant-answer: L1 one block over four; L2 three extra blocks = 15, each 5, `B = 20`; L3 `360 ÷ 20 = 18`, `180 − 18`; L4 big `162°` chime.
- recap: L1 full circle; L2 one block over three; L3 plain octagon stop sign (no angle numbers), sign-off.

## Traps
- A 120: interior angle of A
- B 150: gives B twelve sides, reads '12 more' as '12'
- C 156: 15 sides, then A is a triangle, 5 times not 3
- E 165: 24 sides, then A has 12, 2 times not 3

## Thumb
Chip 'AMC 8 Practice'; hook **"Find B's Corner!"**; figure: the off-scale fragments A and B, big purple wedge on A, small on B, green "?" inside B. No blocks, no numbers. No answer, no choices.
