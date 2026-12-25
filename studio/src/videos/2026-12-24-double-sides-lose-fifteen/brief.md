# Build brief: 2026-12-24-double-sides-lose-fifteen

AMC 8-style explainer, `amc_practice_amc8_geometry_template:c1-112` (Level 4). Answer **\(12\)** (choice C, index 2). Variant answer **n = 9**.
Prompt (verbatim): "A regular polygon has \(n\) sides. Each of its exterior angles is \(15^\circ\) larger than each exterior angle of a regular polygon with \(2n\) sides. What is \(n\)?"
Choices A–E: \(6\), \(8\), \(12\), \(15\), \(24\). No bank figure.
Sources: NEAR `2026-12-01-extra-side-corners` ("the parent"): bug walk = its scene sol1-turns.
`narration.json` + `verify.py` are the contract. Line numbers are 1-based within each scene.

## Rules
Inside angles green #0cc281, outside angles purple #7b61ff. Rows >= 56 px, `\dfrac`, one equation per row. Show only numbers the line says.
Question card and all five choice slots on screen by about 8 s. try1 / try2 = PauseCard with the question, countdown 5.
Must NOT be on screen early:
- the number 30, 24-gon, 12-gon or n = 12 before sol1-half L4 / L6 (chips excepted)
- 40, 18 or 9 before variant-answer L2 / L3 / L4

## Scenes
- intro / question: Fragment pair (reuse `2026-12-01-extra-side-corners` intro/question/asked): two polygon fragments, 3 solid sides + dashed arc with '…' so nothing can be counted. Drawn OFF-SCALE: corners 126° (left) and 133° (right), i.e. about 6.7 and 7.7 sides, 7° apart (asserted in verify.py). Never label those degrees. Labels "n sides", "2n sides"; mark the OUTSIDE wedge (purple) on both. On intro "loses 15°" the right wedge shrinks a little. Question card on L2, highlight "15° larger" on L3, choice chips on L4.
- asked: L1 one corner big, one side stretched (dashed), purple wedge = exterior angle. L2 row "2n = twice as many sides", "find n".
- sol1-walk (= parent sol1-turns): L1 regular PENTAGON centre-left; L2 a dot walks one edge, dashed extension ray, purple turn wedge 'turn = outside angle'; L3 lap ends, the 5 turn wedges slide into one full circle, row `all turns = 360°`. No turn size on the pentagon. L4 row `each outside angle = \dfrac{360°}{n}`.
- sol1-half: L1 full circle cut into equal turns, each cut in two (generic 5 → 10 slices). L2 square with a 90° outside wedge, octagon with 45°, to scale. L3 one purple bar "outside angle for n sides" splits into two halves: left half stays "2n sides", right half "gap 15°". L4 both halves show 15°, whole bar 30°. L5 row `360 ÷ 30`. L6 big `n = 12`, chip C green + tick, chime at line end. L7 `360 ÷ 24 = 15`, `30 − 15 = 15`; optional regular 12-gon.
- sol2: rows per line: L1 `\dfrac{360}{n}`, `\dfrac{360}{2n}`; L2 `\dfrac{360}{2n} = \dfrac{180}{n}`; L3 `\dfrac{360}{n} - \dfrac{180}{n} = \dfrac{180}{n}`; L4 `\dfrac{180}{n} = 15`, `180 ÷ 15 = 12`; L5 "when to use it" pill.
- traps: one red card per choice, the voiced one bright. Cards change with lines: E on L1–2 (L2 row `360 ÷ 15 = 24`, 15 tagged "gap"), D on L3, A on L4–5 (rows `6 sides: 60°`, `12 sides: 30°`, `gap 30°`), B on L6 (`45°`, half of it, "gap > 22°", no decimals).
- variant / try2: fragment pair, labels n / 2n, "20° larger".
- variant-answer: the split bar again: L1 one half = 20°; L2 whole = 40°, `360 ÷ 40`; L3 `n = 9` chime; L4 `360 ÷ 18 = 20`, `40 − 20 = 20`.
- recap: L1 full circle "360°"; L2 the split bar without numbers; L3 sign-off.

## Traps
- E 24: gives 2n (or 360 ÷ 15, using the gap as the angle)
- D 15: the gap itself
- A 6: halves 12 once more; 6 and 12 sides are 30° apart
- B 8: 45° − 22½°, more than 22°, too big

## Thumb
Chip 'AMC 8 Practice'; hook **"Who Turns More?"**; figure: the off-scale fragment pair with purple outside wedges, labels n and 2n, no degree numbers. No answer, no choices.
