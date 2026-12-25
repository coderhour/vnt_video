# Builder brief: 2026-12-25-number-pyramid-edges

Question id: `amc_practice_amc10_mock_test_template:c2-015` (AMC 10, level 4)

Prompt: For how many integers k with 1 ≤ k ≤ 2000 is k divisible by ⌊√k⌋? (Here ⌊t⌋ is the greatest integer that is not larger than t.)
Choices: A 129 · B 130 · C 131 · D 132 · E 133. Answer **C = 131**.

Core trick: group k by the value m of ⌊√k⌋; each full row from m² to m² + 2m holds exactly 3 multiples of m (left end, middle, right end); the last row (1936 to 2000) is cut off.

`verify.py` asserts everything (brute force, both solutions, traps, variant = 64). No scene or audio made yet.
Hook pattern: **trap-first** (132), paid off in traps L1. Sign-off: "Keep exploring!".
Chapters: The question / Solution 1: Sort into Rows / Solution 2: Follow the Edges / Common traps / Your turn: a variant / Recap. (L1 = the first line of a scene.)

Title: "Divisible by Its Own Rounded Root? | AMC 10 Number Theory" · **Thumb hook: "Think it's 132?"**
Pairs considered: "Divide 2000 Numbers by Their Roots"/"How many work?"; "Divisible by Its Own Square Root?"/"10 no, 12 yes"; "The Number Pyramid Puzzle"/"Spot the Pattern?"; "Round the Root, Then Divide"/"Think it's 132?"; "Divisible by Its Own Rounded Root?"/"Think it's 132?".
The last one wins over "Divisible by Its Own Square Root?" because it states the real rule (rounded), keeps the search words, and the thumb adds the trap.

## Global rules
- Never show the pyramid, or any grouping into rows, before sol1-rows. Never colour hits before sol1-hits, and never state "3 per row" before sol1-hits L3.
- Never show 131 as a result (or highlight C) before sol1-last L6. The choice row may show the plain choices. In the variant never show 484, 506, 22 or 64 before variant-answer.
- Colours: hits = green; row number m and the steps of m = purple #7b61ff; cut line, numbers past the end and wrong things = red; everything else neutral ink.
- In sol2 the three paths need their own colours: left = green, middle = purple, right = amber. Same three colours for their products and counts.
- `⌊√k⌋` always with real floor brackets (KaTeX `\lfloor\sqrt{k}\rfloor`). `√10 ≈ 3.16`, never `=`.
- KaTeX and digits >= 48 px, one idea per row, rows end before x = 1880. Stage above y = 860. Captions come from the `captions` map in narration.json: reword a line, change its key too.

## Shared figure A: the number pyramid (sol1-rows to sol1-why, sol2, recap)
Centred rows, row m holds m² … m² + 2m (2m + 1 tiles). Tile 88 × 84, horizontal pitch 96, vertical pitch 104, digits 48 px.
Row m: y centre = 220 + 104(m − 1). Tile j (j = 0 … 2m): x centre = 720 + 96(j − m). So the middle tile is always at x = 720, the ends at 720 ± 96m.
Row 1: 1 2 3 · Row 2: 4–8 · Row 3: 9–15 · Row 4: 16–24 · Row 5: 25–35 (x 192 to 1248). Row labels in a column at x = 90: "m = 1" … "m = 5" (purple).
Hits: (1, 2, 3), (4, 6, 8), (9, 12, 15), (16, 20, 24), (25, 30, 35). Below row 5 a "⋮" at x = 720. Working goes on the right panel, x 1310 to 1860.

## Shared figure B: the last row as a long bar (sol1-last, traps, variant-answer)
Bar x 260 to 1660, y 560, height 90, to scale. Row 44: 1936 at x 260, 1980 at x 960, 2000 at x 1278 (red dashed cut line), 2024 at x 1660. The part right of the cut is hatched grey.
Two purple arcs above it, each `+44`. Label "row 44" on the left. Next square 2025 = one small tile just after the bar (x 1690).
Variant, row 22: 484 at x 260, 506 at x 960, 528 at x 1660, cut line 500 at x 769, arc `+22`; next square 529.

## Scenes
**intro** (<= 8 s): frame 0 already shows `k ÷ ⌊√k⌋`, huge, above a plain number strip `1, 2, 3, …, 2000`. L1: "132?" stamps in, then a red cross. L2: the strip's right end (2000) pulses. No rows, no colours for hits.

**question**: full question card on L1 (whole prompt with the floor note). L1 highlight "1 ≤ k ≤ 2000". L2 highlight "divisible by ⌊√k⌋". L3 hold. L4 highlight the bracket note, with `⌊3.16⌋ = 3` beside it. L5 choices A, B, C pop in as read; L6 D, E.
**asked**: two columns. L1 `k = 10`: `√10 ≈ 3.16`, `⌊√10⌋ = 3`. L2 `10 = 3 × 3 + 1`, red cross; `k = 12`: `√12 ≈ 3.46`, `⌊√12⌋ = 3`, `12 = 3 × 4`, green check. Goal pill: "Count every k that passes".
**try1**: pause card, countdown 5 (= hold), question and choices visible.

**sol1-rows** (chapter): L1 loose strip 1, 2, 3, … starts to break up; panel "rounded root = row number". L2 tiles 1, 2, 3 drop into row 1; panel `√3 ≈ 1.73 → 1`. L3 panel `2² = 4`, `3² = 9`; row 2 fills 4 to 8, a ghost 9 waits at the start of row 3. L4 rows 3 and 4 fill (`3² = 9`, `4² = 16`, `5² = 25` on the panel). All neutral.
**sol1-hits**: L1 row 1 turns green, panel "hit = k divisible by m". L2 4, 6, 8 green, panel `4 = 2·2, 6 = 2·3, 8 = 2·4`. L3 9, 12, 15 green, panel `3·3, 3·4, 3·5`. L4 16, 20, 24 turn green too; then three light vertical/slanted guides run through left ends, middles, right ends.
**sol1-why**: pyramid shrinks to the left (scale 0.55, anchored top left), figure on the right: L1 one general row as a bar, left end `m²`, label "row m". L2 a square of side m (360 px, use m = 6 cells of 60 px but label the sides "m"), then a strip `m` on the right, a strip `m` on top, and one corner cell; `(m + 1)² = m² + m + m + 1`.
L3 the corner cell detaches: "next row starts here"; the bar's right end gets `m² + 2m`. L4 purple step arcs of length m on the bar; `m² = m × m`. L5 three green marks `m²`, `m² + m`, `m² + 2m`; badge "3 hits in every full row". (The bar's middle mark must be exactly at its centre.)
**sol1-last**: rows above figure B. L1 `44² = 1936`. L2 `45² = 2025 > 2000`; bar B appears with only its left end 1936 and the cut line 2000. L3 stack "rows 1 to 43: full", `43 × 3 = 129`. L4 1936 green, first arc `+44` starts.
L5 lands on 1980, green; second arc lands on 2024, red, "past the end". L6 `129 + 2 = 131`; choice C green, chime at the line end.

**sol2-paths** (chapter): L1 full-size pyramid, an arrow pointing down. L2 left ends, middles, right ends light up in the three path colours. L3 panel for the left path `m × m` (1·1, 2·2, 3·3, …), then the middle `m² + m = m × (m + 1)` (1·2, 2·3, 3·4, …). L4 right `m² + 2m = m × (m + 2)` (1·3, 2·4, 3·5, …).
**sol2-count**: three-column table, one column per path. L1 `44 × 44 = 1936` check, `45 × 45 = 2025` cross → 44. L2 `44 × 45 = 1980` check, `45 × 46 = 2070` cross (silent row) → 44. L3 `44 × 46 = 2024` cross. L4 `43 × 45 = 1935` check → 43.
L5 `44 + 44 + 43 = 131`, C green, soft chime. L6 two small cards "Rows: show why" / "Edges: quick count".

**traps** (chapter): four cards, red headers, figure B small in each (order D, A, B, E as spoken). L1 D `44 × 3 = 132`, 2024 struck, "2024 > 2000". L2 A `43 × 3 = 129`, the whole row 44 forgotten. L3 B `129 + 1 = 130`, 1936 counted, 1980 circled "missed". L4 E `131 + 2 = 133`, the extra hits 2024 and 2025 struck, "both past 2000".

**variant** (chapter): card "For how many integers k with 1 ≤ k ≤ 500 is k divisible by ⌊√k⌋?" L1 highlight 500. L2 highlight "divisible by ⌊√k⌋"; small pill "Watch the last row!".
**try2**: pause, countdown 5, variant card visible.
**variant-answer**: L1 `22² = 484`, `23² = 529 > 500`. L2 "rows 1 to 21: full", `21 × 3 = 63`. L3 row-22 bar: 484 green, arc `+22` to 506, red, past the cut line 500. L4 `63 + 1 = 64`, green, chime; small check "edges: 22 + 21 + 21 = 64".
**recap**: L1 pyramid with the three green paths, "3 per full row". L2 a last row with a red cut line across it. L3 `<SignOff text="Keep exploring!" />`.

## Voice watch
"m" and "k" are single letters; if `--check` flags one, write "the row number m". "m times one more than m" is always on screen as `m × (m + 1)`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think / it's / 132?" ("132?" in red, 96 px or more). Figure, right half: `k ÷ ⌊√k⌋` at about 130 px, below it two big tiles, `10` with a red cross and `12` with a green check. No pyramid, no 131, no choice row.
