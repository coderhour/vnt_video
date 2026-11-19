# Builder brief: 2026-11-17-subsets-no-neighbors

Question `amc_practice_amc8_mock_test_template:c2-797` (no bank figure). Answer **C = 144**. Variant answer **123**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 56 lines.

Choices (letters fixed): A 89, B 128, C 144, D 233, E 1024.
Prompt on screen: "How many subsets of \(\{1, 2, 3, \ldots, 10\}\), including the empty set, contain no two consecutive whole numbers?"

## Global rules
- Never show 144 before `table` L3 (the word "one hundred forty-four"). The table's last cell stays "?" until then.
  Never show 123 (or the circle sum's result) before `variant-answer` L3. Don't show 233 anywhere before `traps` L4.
- **Number row** (central object): rounded square tiles 1…10, number ≥ 56 px inside. Unpicked = white with grey outline;
  **picked = primary green `#0cc281` fill, white number**. A banned neighbor pair is shown with a red `#ef4343` link bar
  between the two tiles + small ✗. Red = "not allowed / trap" everywhere in this video.
- **Count table** (reused in `small`, `split`, `table`, `traps`, `variant-answer`): two rows, header "numbers 1 to n" with
  n = 1…10, and "count" under it. Cells ≥ 48 px. Each new cell gets a small "+" bracket from the two cells before it
  (purple `#7b61ff` arcs) when it is filled. Keep this table at the top of the stage once it exists.
- **Domino strip** (`tiles`, `choose`, `sizes`): 11 cells in a row, cells 1–10 labelled, cell 11 dashed outline labelled "11"
  (extra). Domino = two cells merged into one rounded rect in secondary purple `#7b61ff` (light tint, number of the picked
  cell bold); single squares = plain white cells.
- Stage above y ≈ 860. Maths ≥ 48 px; use `\dfrac` for any fraction. No running counter that sweeps through choice values.
- No "!" factorial, no "C(n,k)" / binomial notation on screen: write the products, e.g. `\dfrac{8\times7\times6}{3\times2\times1}`.

## intro (1 line, chapter "The question")
- L0: the number row 1…10 from frame 0. A few picked subsets flash in turn (deterministic): {2, 5, 9} ok (green check),
  {4, 5} picked with red link bar ✗, {1, 3, 7, 10} ok. On "pinecone", a simple flat pinecone/spiral icon pops in at the
  side with two spiral arrows labelled **8** and **13** on "eight and thirteen". Shown numbers: tiles 1…10, 8, 13.

## question (3 lines) — the full prompt + choices on screen by ~8 s
- L0: prompt card text + the set `\{1, 2, 3, \ldots, 10\}` (Mark-sweep the set).
- L1: Mark-sweep "no two consecutive whole numbers" and "including the empty set".
- L2: Choices row A–E: 89, 128, 144, 233, 1024. Poster fallback: ~1 s into L2.

## asked (3 lines)
- L0: name line (shared clip). Nothing new; keep the question card visible, slightly shrunk to the top.
- L1: number row; tiles 2, 5, 9 turn green with label "a subset: {2, 5, 9}".
- L2: tiles 4 and 5 picked with the red link bar ✗ "neighbors: not allowed". Then an empty pair of braces `\{\ \}`
  chip "picking nothing = 1 subset".

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## small — Solution 1: start small (5 lines). Key visual: lists of subsets per small case, building the count table.
- L0: tag "start small"; empty count table appears (n = 1…10, all counts blank).
- L1: mini row "1": list `\{\ \}`, `\{1\}` → table cell n=1: **2**.
- L2: mini row "1 2": `\{\ \}`, `\{1\}`, `\{2\}`, and `\{1,2\}` struck through in red (with the red link bar) → cell n=2: **3**.
- L3: mini row "1 2 3": `\{\ \}`, `\{1\}`, `\{2\}`, `\{3\}`, `\{1,3\}` → cell n=3: **5**. (Optionally show the banned
  {1,2}, {2,3}, {1,2,3} struck faintly; strike the whole set, no counts on them.)
- L4: highlight cells 2, 3, 5 with a "?" in cell n=4.

## split (5 lines). Key visual: the 8 subsets of 1…4 sorted into two columns.
- L0: big question chip "Is 4 in it?" with two columns: left "4 out", right "4 in".
- L1: left column lists the 5 subsets of 1…3 (same as `small` L3): `\{\ \}, \{1\}, \{2\}, \{3\}, \{1,3\}`; badge **5**
  linked by an arrow to table cell n=3.
- L2: right column: tile 3 greyed with a red ✗ ("3 must be out"), then lists `\{4\}, \{1,4\}, \{2,4\}` (each = a subset of
  {1,2} plus 4, show the "+4" in green); badge **3** linked to table cell n=2.
- L3: `5 + 3 = 8`; table cell n=4 fills **8** with the purple "+" bracket from cells n=2 and n=3.
- L4: rule card: "count(n) = count(n−1) + count(n−2)" written in words: "each count = the two before it added".

## table (6 lines). Key visual: the count table filling, each cell with its sum.
- L0: `5 + 8 = 13` → cell n=5; `8 + 13 = 21` → cell n=6.
- L1: `13 + 21 = 34` → n=7; `21 + 34 = 55` → n=8.
- L2: `34 + 55 = 89` → n=9 (label "1 to 9").
- L3: `55 + 89 = 144` → cell n=10. The "= 144" and cell value appear on the word "one hundred forty-four" (after the pause);
  then answer badge **C · 144**, chime at the END of the line. Strong motion beat #1.
- L4: tag "Fibonacci numbers" over the table row 2, 3, 5, 8, 13, …, 144.
- L5: pinecone icon from the intro returns, with two spiral arrows labelled **8** and **13**; table cells 8 and 13 glow.

## tiles — Solution 2: count by size (6 lines)
- L0: tag "sort by size". Number row 1…10.
- L1: domino strip: the row becomes 10 cells; cell 11 slides in dashed at the right end, labelled "11 (extra)".
- L2: example {2, 5, 9}: tiles 2, 5, 9 picked; each glues with the next cell (3, 6, 10) into a purple domino. Note under
  cell 3 / 6 / 10: "never picked: free". (Using 10 → 11 shows why the extra cell is needed.)
- L3: the strip now reads: square 1, domino 2–3, square 4, domino 5–6, squares 7, 8, domino 9–10, square 11.
  Label "11 squares long".
- L4: count chips under it: "3 dominoes" + "5 squares".
- L5: each domino merges 2 squares into 1 piece: `11 - 3 = 8` pieces (chip "8 pieces").

## choose (3 lines)
- L0: the 8 pieces shown as 8 equal blank slots in a row; three of them light up purple (dominoes) in two or three
  different deterministic arrangements (e.g. slots 2,4,7 = {2,5,9}; slots 1,2,3 = {1,3,5}; slots 6,7,8 = {6,8,10}),
  each with its subset label. Text "every choice → a good subset".
- L1: `8 \times 7 \times 6 = 336`, with "1st, 2nd, 3rd domino" under the 8, 7, 6.
- L2: `\dfrac{336}{3\times2\times1} = \dfrac{336}{6} = 56` and note "each group counted 6 times (orders)".
  Badge "3 numbers: **56**".

## sizes (6 lines). Key visual: a size table, left: size 0…5, then pieces, then count.
Columns: "numbers picked" | "dominoes" | "pieces" | "ways". Row for 3 is already filled from `choose` (3 | 3 | 8 | 56).
- L0: row 0: 0 | 0 | 11 | **1** (all squares). Row 1: 1 | 1 | 10 | **10**.
- L1: row 2: 2 | 2 | 9 | `\dfrac{9\times 8}{2} = 36`.
- L2: row 4: 4 | 4 | 7 | `\dfrac{7\times6\times5}{6} = 35` with note "choose the 3 squares".
- L3: row 5: 5 | 5 | 6 | **6** (note "choose the 1 square"). Row 6 greyed + red ✗: "6 dominoes = 12 squares > 11".
- L4: `1 + 10 + 36 + 56 + 35 + 6 = 144` (sum appears on "One hundred forty-four") under the "ways" column; "144 again" with a green check.
- L5: tag "use it when: one exact size".

## traps (7 lines, chapter "Common traps"). One red-bordered card per wrong choice, with the count table small at the top.
- L0: card A **89**: table cell n=9 highlighted, "1 to 9: one step early".
- L1: same card, second note: "forgot subsets using 10" — show the `split` idea for 10: "10 out: 89" filled, "10 in: ?" left
  empty and struck. (Don't show 55 here; the screen numbers are 89 and 10 only.)
- L2: card B **128**: `128 = 2^7`, tag "a power of two".
- L3: same card: table cells 89 and 144 side by side with a jump arrow; "128 not in the table" ✗.
- L4: card D **233**: `89 + 144 = 233`, "1 to 11: one step too far" (the extra cell n=11 appears greyed after the table).
- L5: card E **1024**: `2^{10} = 1024`, "2 choices per number: in or out", show `2\times2\times\cdots\times2` with "ten 2s".
- L6: habit card: "Too big to list? Split on the last number, build up."

## variant (2 lines, chapter "Your turn: numbers in a circle")
- L0: tiles 1…10 arranged on a circle (clockwise from the top: 1 at top). Red-link-style neighbor bar between 10 and 1
  pulses, label "10 and 1 are neighbors too".
- L1: prompt card: "How many subsets have no two neighbors around the circle?" No choices. No 123.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the circle + prompt visible.

## variant-answer (4 lines, chapter "The circle: the answer")
- L0: chip "Is 1 in it?". Case "1 out": tile 1 greyed; the circle opens into a row 2 … 10, label "9 in a row".
- L1: table cell n=9 (89) highlighted → case badge **89**.
- L2: case "1 in": tile 1 green, tiles 2 and 10 greyed with ✗ ("neighbors of 1"); the rest opens into row 3 … 9,
  label "7 in a row".
- L3: table cell n=7 (34) highlighted ("7 in a row") → case badge **34**; then `89 + 34 = 123`, the "= 123" on the word
  "one hundred twenty-three" (after the pause); answer badge **123**, chime at the END of the line. Strong beat #2.

## recap (3 lines, chapter "Recap")
- L0: mini "is the last number in?" split icon (two arrows: "out → n−1", "in → n−2").
- L1: the table row 2, 3, 5, 8, 13, 21, 34, 55, 89, 144 with purple "+" brackets; label "no-neighbor subsets of a row".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"No neighbors allowed!"** ("neighbors" in red).
- Figure: the number row 1…10 big, with 2, 5, 9 picked green, and 4–5 picked with the red link bar ✗ (or show {3, 4}
  in a second row struck). A big "How many?" or "?" badge. Never 144, no choices, no captions.

## meta.json
- title (70 chars): `AMC 8 Practice: Subsets with No Consecutive Numbers — A Hidden Pattern`
- description:
  ```
  AMC 8 practice problem on counting subsets with no two consecutive numbers, solved by starting small and by counting with dominoes. (Level 5 of 5)
  How many subsets of 1 to 10 have no two neighbors? Vantee starts with tiny cases, finds a split that builds every count from the ones before, then checks it a second way with dominoes.
  Then try the twist: the same numbers arranged in a circle.

  <chapter lines from tts.py>
  ```
- pinned_comment: `How many subsets of {1, 2, 3, …, 10}, including the empty set, contain no two consecutive whole numbers? Comment your answer before you watch the solution!`
- created `2026-11-17`, question_id `amc_practice_amc8_mock_test_template:c2-797`, posts `[]`.
