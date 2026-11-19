# Builder brief: 2026-11-18-ones-and-twos-list

Question: `amc_practice_amc8_mixed_template:c2-003` (no figure in the bank). Answer **211212, choice B**.
`narration.json` + `verify.py` are the contract (`python3 verify.py` passes). Hook pattern: surprise.
Captions: `caption_digits: true` plus a `captions` map that shows digit strings as numbers (211212, not "two one one…").
Keep those overrides if you reword a line (the key is the exact line text).

Visual language: digits 1 = primary green `#0cc281` tiles, digits 2 = secondary purple `#7b61ff` tiles is a nice touch for
every list number (each digit in its own rounded square, monospace-like spacing) so the eye can read 211212 digit by digit.
Positions ("#95") as small grey labels to the left of each number. Math ≥ 48 px. Stage above y ≈ 860.

## Scenes (line index from 0)

### intro (chapter "The question")
- L0: from frame 0, the list `1, 2, 11, 12, 21, 22, 111, 112, …` across the top in digit tiles, and a big "#100 = ?" tag.
  The hook names "six digits" and "one hundred": show a small "6 digits" chip near "#100". Do NOT show any six-digit number.

### question
- L0: question card: "The list 1, 2, 11, 12, 21, 22, 111, 112, … contains, in increasing order, every positive whole number
  whose digits are all 1s and 2s. What is the 100th number in the list?" (bank prompt, up by ~8 s, i.e. on L0).
- L1: highlight the listed terms 1, 2, 11, 12, 21, 22, 111 one by one as spoken.
- L2: choices row: A 211211, B 211212, C 211221, D 211222, E 2211211 (`Choices`). Keep on screen through `asked` and `try1`.

### asked
- L0: name line (no extra visual).
- L1: Mark "100th" in the question; a faint "1, 2, 11, … ×100?" crossed out, then a "count in chunks" pill.

### try1 (pause, hold 5)
- Pause card, `<Countdown seconds={5}>`, question + choices visible. Nothing beyond 112 drawn.

### sol1-lengths (chapter "Solution 1: count by length")
Build a stacked table / bar column, one row per length, each row = "N digits: count" with the count as a bar (widths ∝ count,
off-scale is fine — they are post-pause):
- L0: empty table header "digits | how many".
- L1: row "1 digit: 1, 2 → 2".
- L2: row "2 digits: 2 × 2 = 4" and show 11, 12, 21, 22 as tiles (first digit 2 choices, second 2 choices).
- L3: row "3 digits: 2 × 2 × 2 = 8"; then "×2" arrows down to rows "4 digits: 16", "5 digits: 32".
- L4: sum row `2 + 4 + 8 + 16 + 32 = 62`, label "up to 5 digits". Keep "62" on screen for the next scene.

### sol1-six
A number line / ruler of positions: segment "#1–#62" (grey, "up to 5 digits"), then the six-digit block.
- L0: block starts at "#63" (label the boundary 62 | 63); a "starts with 1" sub-block appears first.
- L1: show `1 _ _ _ _ _` with 5 blanks each "1 or 2", "2⁵ = 32" (write "2×2×2×2×2 = 32" — no exponent jargon needed, but 32 must show).
- L2: `62 + 32 = 94`; label end of the starts-with-1 sub-block "#94".
- L3: next tick "#95" → tile number 211111 (first "starts with 2" number).

### sol1-list
- L0: bracket "#95 … #100 = 6 numbers".
- L1: list 211111, 211112, 211121, 211122 appearing one per spoken number, each with position label #95–#98.
- L2: labels #95–#98 emphasised; then 211211 with "#99".
- L3: 211212 with "#100", answer reveal (`Answer`, chime at END of line) "B: 211212". Strong motion beat here.

### sol2 (chapter "Solution 2: the binary trick")
Right panel: a place-value strip `64 | 32 | 16 | 8 | 4 | 2 | 1`. Left: a 3-column table "list number → swap → put 1 in front → binary value".
- L0: title "binary: only 0s and 1s".
- L1: place-value strip appears value by value: 1, 2, 4, 8, 16, 32, 64 (spoken in that order; reveal from the right).
- L2: rule card: "1 → 0, 2 → 1, then put a 1 in front".
- L3: row: position #1: `1 → 0 → 10` = 2 (show "10 = 2" with the strip).
- L4: row: position #4: `12 → 01 → 101` = 5 ("101 = 4 + 1 = 5").
- L5: highlight "#1 → 2", "#4 → 5": "code = position + 1".
- L6 ("march in step … every number from two up"): show a few more rows faintly to back the claim:
  #2: 2 → 1 → 11 = 3; #3: 11 → 00 → 100 = 4; #5: 21 → 10 → 110 = 6; then "2, 3, 4, 5, 6, … no gaps".
  (These extra rows are not spoken; keep them small/faint. Only "2" is spoken on this line besides the earlier 2 and 5.)
- L7: `#100 → 100 + 1 = 101`, then `101 = 64 + 32 + 4 + 1`, lighting those cells of the strip.
- L8: `1100101` in strip cells (row "101 = 1100101"); then a NEW row below: "drop the front 1 → `100101`"; then
  swap 0→1, 1→2 digit by digit → `211212`. Never strike the 1 inside the "101 = 1100101" row (that would leave a false
  equation); if you do strike anything in an equality, strike the "= value" too.
- L9: `211212 ✓` with "same answer"; pill "huge positions, like #1,000".

### traps (chapter "Common traps")
Trap cards in red (`#ef4343`), one per choice, each showing the numbers said:
- L0–L1: card A "211211 = #99 (one too early)"; then `1 + 2 + 4 + 8 + 16 + 32 = 63` with "63 ≠ 62" in red.
  (Story: 63 + 32 = 95, so the 2-group would start at #96 and #100 would be its 5th number = 211211. You may show
  "63 + 32 = 95" small; it is implied, not spoken — optional.)
- L2–L3: card C "211221 = #101 (one too late)"; then "2s group starts at #94? ✗ — #94 is 122222" (show 122222 tile).
- L4: card D "211222: skipped 1 and 2 (the one-digit numbers)". Show the one-digit row "1, 2" greyed out/struck.
- L5: "2 numbers missing → 2 steps late → #102". (Optional small "60 + 32 = 92", not spoken.)
- L6: card E: `100 = 64 + 32 + 4` → `1100100` (strip cells lit).
- L7: swap → `2211211` = choice E; red notes "no + 1", "front 1 kept".
- L8: "six-digit: 32 × 2 = 64 numbers", "62 + 64 = 126", so "#100 has 6 digits"; E has 7 digits ✗ (all spoken).

### variant (chapter "Your turn: fours and sevens")
- L0: new list in tiles: `4, 7, 44, 47, 74, …` (use other tile colors, e.g. 4 = green, 7 = purple again).
- L1: "50th number = ?" Do NOT show anything past 74. No answer anywhere before try2 ends.

### try2 (pause, hold 5)
- Pause card, countdown 5, the variant question visible.

### variant-answer (chapter "Fours and sevens: the answer")
- L0: rows "2, 4, 8, 16" → `2 + 4 + 8 + 16 = 30` "up to 4 digits".
- L1: `4 _ _ _ _` → 16; `30 + 16 = 46`.
- L2: 74444 "#47", 74447 "#48", 74474 "#49".
- L3: 74477 "#50" answer reveal (chime at end of line).
- L4: `50 + 1 = 51 = 32 + 16 + 2 + 1` → `110011`.
- L5: new row "drop the front 1 → `10011`" (don't strike inside "51 = 110011") → 0→4, 1→7 → `74477 ✓`.

### recap (chapter "Recap")
- L0: card "Count in chunks: each extra place doubles (two digits to choose from)" with 2, 4, 8, 16, 32 mini bars.
- L1: "Split by first digit → jump close → list the last few".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />`.

## TTS notes
- Digit strings are written as digit words ("two one one two one two"). The four-number line in sol1-list (24 digit
  words) and the other six-digit readouts are the likeliest `--check` mismatches. Fallbacks: hyphenate
  ("two-one-one-two-one-two") or split the line in two. The `captions` map keys are the exact line text: any reword
  must update its key (edit both, or captions fall back to auto digits like "2 1 1 2 1 2").
- List every reworded line in your report.

## Thumb (`Thumb` export, ThumbFrame, chip "AMC 8 Practice")
- Hook (96 px): **"Only 1s and 2s. #100?"** (or "The 100th Number?" if it doesn't fit).
- Figure: the list `1, 2, 11, 12, 21, 22, 111, …` in big green/purple digit tiles, ending in a big "?" tile.
- Never show 211212 or any choice; no captions, no choice row.

## meta.json (write after render; leave `status` unset)
- title: `Only 1s and 2s: What's Number 100? | AMC 8 Number Patterns` (58 chars)
- description:
```
Every number made only of 1s and 2s, in order: 1, 2, 11, 12, 21, 22, 111, … What's the 100th one?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on number patterns and sequences, solved by counting numbers by length and with a binary shortcut. (Level 5 of 5)
Count the list in chunks instead of writing out a hundred numbers.
Then see the binary trick, every trap answer, and a variant to try yourself.

<chapter lines from tts.py>
```
- pinned_comment: `The list 1, 2, 11, 12, 21, 22, 111, 112, … has every whole number made only of 1s and 2s, in order. What is the 100th number? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_mixed_template:c2-003`, posts `[]`.
