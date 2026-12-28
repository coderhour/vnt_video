# Build brief: 2026-12-24-six-squares-ends-differ

Question `amc_practice_amc8_mock_test_template:c2-272` (Level 5). Answer **66** (choice C, index 2). Variant (5 squares, 5 colors) **1020**.
Parent: `2026-12-14-treehouse-lock-code` (4 slots, 4 letters). Same rules, but **6 squares, 3 colors**, so its two-case split is
gone; its "count, then take away" becomes a chain. Same count as `2026-12-01-round-table-hats` (keep: no table, no hats here).
`narration.json` + `verify.py` are the contract. Line numbers are 1-based in each scene.
Prompt (verbatim): "Six squares in a row are each colored red, blue or green. Squares next to each other must be different colors,
and the first and last squares must also be different colors. How many colorings are possible?"
Choices: A 30, B 64, C 66, D 90, E 96. **No bank figure, nothing measured** (no scale concern).

## Global
- Row = equal unit squares (cell ~150 px, 12 px gap), numbers 1–6 below. Red `#f2555a`, blue `#4a7cf6`, green `#2fb36b`; empty =
  white, grey outline. Parent's dashed "≠" arc joins the first and last square; small "≠" between neighbors.
- "Good row" tag = green outline (ends differ); "bad row" tag = red outline (ends match). Same look in every scene.
- Not on screen before: the counts 96, 30 (outside the choice chips), 24, 18, 48 before their sol1 line; 66 or a check on C before
  sol1-total L2; 60, 320, 260, 1280, 1020 before their variant-answer line. No running counter before the pause. Shown == said.
- One equation per row. Reveals (sol1-total L2, variant-answer L5): strong beat, chime at line end. Traps `#ef4343`, correct `#21c45d`.

## Scenes
- **intro**: row R B G R B R from frame 0, squares pop one by one; on "Can you" the row shrinks up and card + chips come in (up by frame 240); on "spot" a "?" floats over the row (don't point at
  which square, no arc yet).
- **question**: prompt card + chips (parent layout). L2 six empty squares, three color dots. L3 "≠" marks, then the arc. L4 chips pulse.
- **asked** (row on top, card + chips stay): L1 row R B G R B G, green check, arc glows. L2 last square flips to red; arc turns red "=", chip "✗ breaks it". Squares carry their color's letter (R B G Y P) in every scene.
- **try1**: PauseCard, 5 s, prompt + chips.
- **sol1-rows** (NEW): L1 arc fades to 30%. L2 counters 3, 2, 2, 2, 2, 2 under the squares. L3 `3 × 2 × 2 × 2 × 2 × 2 = 96`.
- **sol1-bad** (NEW, the key scene): sample bad row R B G B G R. L1 arc back in red, ends glow. L2 copy arrow 1 → 6, then a card
  covers square 6. L3 "≠" between 5 and the covered copy, then "≠" arc 5 → 1. L4 the five left (R B G B G) get the green "good row of 5"
  outline. L5 reverse: the cover lifts, copy lands, arrow pair "good row of 5 ⇄ bad row of 6". L6 word row
  "good(6) = 96 − good(5)".
- **sol1-climb** (NEW): a ladder table, one row per line: squares | all rows | bad | good. L2 row 3: R B G drawn, `3 × 2 × 1 = 6` good
  only (leave its other cells blank). L3 row 4: 24, 6, 18 (`3 × 2 × 2 × 2 = 24`, `24 − 6 = 18`). L4 row 5: 48, 18, 30. An arrow goes
  from each "good" cell to the next row's "bad" cell.
- **sol1-total**: L1 row 6: 96, 30, empty box. L2 box **66**, chip C green.
- **sol2** (NEW): L1 first square locked red; two columns "ends in red" / "doesn't". L2 row ending in red → two children (blue, green).
  L3 row ending in blue → children red and green. L4 the two rules as arrows: "red ← not red", "not red ← 2 × red + not red". L5–L7
  table rows: 2 squares 0 | 2; 3: 2 | 2; 4: 2 | 6; 5: 6 | 10; 6: 10 | 22, with the working under the table (6 × 2 + 10 = 22). L8 22 circled, rows starting R, B, G with 22 each, `22 × 3 = 66`. L9 "when?" pill.
- **traps** (red cards): L1 **96** `3 × 2 × 2 × 2 × 2 × 2`, arc missing. L2 **30**, sample bad row, "thrown away". L3 **64**
  `2 × 2 × 2 × 2 × 2 × 2`. L4 counter 3 on square 1; row R B R G B _ : square 6 dodges blue and red, only green. L5 **90**:
  `96 − 6 = 90` struck by "30 bad rows, not 6".
- **variant** / **try2**: five empty squares, five color dots (add yellow `#f5b82e`, purple `#7b61ff`), "≠" marks, arc. No choices, no ladder.
- **variant-answer**: the sol1-climb ladder again (squares | all rows | bad | good). L1 copy + cover on the last square, green outline on the
  rest. L2 row 3: `5 × 4 × 3 = 60` good only. L3 row 4: 320, 60, 260 (`5 × 4 × 4 × 4 = 320`, `320 − 60 = 260`). L4 row 5:
  `4 × 320 = 1280`, bad 260, `1280 − 260 =` + box. L5 **1020**.
- **recap**: L1 card "Count without the tricky rule, then take away" (reuse). L2 ladder icon "start small, climb".
  L3 `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Thumb
Chip "AMC 8 Practice". Hook: **"Color This Row!"** Figure: six squares: red, ?, ?, ?, ?, blue, dashed "≠" arc over the ends.
No numbers, no choices, and not the intro's row (it is one of the 96-trap rows).
