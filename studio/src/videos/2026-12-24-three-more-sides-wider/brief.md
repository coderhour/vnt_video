# Build brief: 2026-12-24-three-more-sides-wider

AMC 8-style explainer, `amc_practice_amc8_mock_test_template:c2-399` (Level 4). Answer **\(12\)** (choice C, index 2). Variant answer **6 sides**.
Prompt (verbatim): "A regular polygon \(Q\) has \(3\) more sides than a regular polygon \(P\). Each interior angle of \(Q\) is \(6^\circ\) larger than each interior angle of \(P\). How many sides does \(P\) have?"
Choices A–E: \(9\), \(10\), \(12\), \(15\), \(18\). No bank figure.
Sources: TWIN of `2026-12-01-extra-side-corners` (n vs n + 1, 4°): walk, flip, equation and recap lines are partly word for word. Its choices, table and traps do not apply here.
`narration.json` + `verify.py` are the contract. Line numbers are 1-based within each scene.

## Rules
Inside angles green #0cc281, outside angles purple #7b61ff. Rows >= 56 px, `\dfrac`, one equation per row. Show only numbers the line says.
Question card and all five choice slots on screen by about 8 s. try1 / try2 = PauseCard with the question, countdown 5.
Must NOT be on screen early:
- the counts 12 and 15 in the table, P = 12 and the green chip before sol1-table L6 (chips excepted)
- 6, 10, a hexagon before variant-answer L5 / L6

## Scenes
- intro / question / asked: Fragment pair (reuse `2026-12-01-extra-side-corners` intro/question/asked): two polygon fragments, 3 solid sides + dashed arc with '…' so nothing can be counted. Drawn OFF-SCALE: corners 126° (left) and 133° (right), i.e. about 6.7 and 7.7 sides, 7° apart (asserted in verify.py). Never label those degrees. Labels "P", "Q: 3 more sides"; inside corners "?" and "? + 6°". Chips on question L4.
- sol1-turns (= parent, all 4 lines): L1 regular PENTAGON centre-left; L2 a dot walks one edge, dashed extension ray, purple turn wedge 'turn = outside angle'; L3 lap ends, the 5 turn wedges slide into one full circle, row `all turns = 360°`. No turn size on the pentagon. L4 row `\dfrac{360°}{n}`.
- sol1-flip (= parent, 4° → 6°).
- sol1-table: table "sides of P | turn | sides of Q | turn | gap". L1 row 9 | 40° | 9 + 3 | 30°; L2 gap 10° red; L3 arrow "more sides → smaller gap"; L4 row 10 | 36° | 13 | "under 28°" | "> 8°" red; L5 row ? | 30° | ? + 3 | 24° | 6° green; L6 the ? becomes 12 (and ? + 3 becomes 15), big `P = 12`, chip C green + tick, chime at line end; L7 to-scale 12-gon and 15-gon corners 150°, 156°.
- sol2: L1 header; L2 `\dfrac{360}{n} - \dfrac{360}{n+3} = 6`; L3 common bottom `n(n+3)`; L4 `360(n+3) - 360n = 360 × 3 = 1080`; L5 `\dfrac{1080}{n(n+3)} = 6`, `1080 ÷ 6 = 180`, `n(n+3) = 180`; L6 "? × (? + 3) = 180"; L7 `10 × 18` red "8 apart", `12 × 15` green, `n = 12`; L8 pill.
- traps: D on L1; E on L2–3 (`6 × 3 = 18`; rows `18 sides: 20°`, `21 sides: ≈ 17°`, `gap ≈ 3°`); A + B together on L4 (`9: gap 10°`, `10: gap > 8°`); L5 bars of the gap for 9, 10, 12, 15, 18 shrinking, only the 12 bar labelled 6°.
- variant / try2: fragments redrawn with corners 140° and 147° (about 9 and 11 sides, not near 6), labels "P", "Q: 4 more sides", "? + 24°".
- variant-answer: L1 `\dfrac{360}{n} - \dfrac{360}{n+4} = 24`; L2 bottom `n(n+4)`, top `360 × 4 = 1440`; L3 `1440 ÷ 24 = 60`, "? × (? + 4) = 60"; L4 `5 × 9 = 45` too small; L5 `P = 6` chime; L6 `6 × 10 = 60`, 60° and 36°.
- recap: L1 flip card with `\dfrac{360°}{n}`; L2 mini table + fraction; L3 a hexagon with one side stretched, sign-off.

## Traps
- D 15: Q's side count
- E 18: 6° × 3 sides; its real gap is about 3°
- A 9: gap 10° (bank: no step gives it)
- B 10: gap just over 8° (bank: no step gives it)

## Thumb
Chip 'AMC 8 Practice'; hook **"Who Is P?"**; figure: off-scale fragments P and Q, "?" and "? + 6°". Not the parent's "Corners Widen?". No answer, no choices.
