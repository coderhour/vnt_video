# Builder brief: 2026-11-18-same-remainder-5-7-9

Question `amc_practice_amc8_number_theory_template:c1-594` (no bank figure). Answer **D = 16**. Variant (1 to 500, by 3, 4, 5) answer **18**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: real-world setup (cookies packed in boxes).

Choices (letters fixed): A `4`, B `12`, C `15`, D `16`, E `19`.
Prompt on screen (bank text): "How many whole numbers from 1 to 999 leave the same remainder when divided by 5, by 7 and by 9,
where that remainder is not 0?"

## Global rules
- Never show 16 or "D" as the answer before `sol1-count` L4 (after the short pause). Never show 18 for the variant before
  `variant-answer` L5. No counters that tick through choice values (4, 12, 15, 16, 19), e.g. a "numbers found" tally must not
  run 1…16 before the reveal; in `sol1-count` show the 4 lists, not a running total.
- **Cookie language = remainders.** "leftover" in the voice = remainder. Put a small chip "leftover = remainder" on first use
  (`asked` L1) and keep the word "remainder" in the prompt card.
- **Central object: three packing trays**, labelled "boxes of 5", "boxes of 7", "boxes of 9": each tray = a row of rounded boxes
  (5, 7 or 9 cookie slots each) plus a small "leftover" dish on the right. Cookies = warm tan circles. Leftover cookies get the
  primary green `#0cc281` outline. Purple `#7b61ff` for the step sizes (+9, +63, +315). Red `#ef4343` = trap only; success
  `#21c45d` for the answer badge.
- Before the first pause (intro, question, asked, try1) the trays are **schematic, not a real count**: show a few boxes with "…"
  and a leftover dish holding a "?" (no actual cookies to count, so nothing can be measured or counted into an answer).
- Number rows in KaTeX, ≥ 48 px. Use plain words/arithmetic: no "mod", no "≡", no "lcm(…)" notation. Write
  "smallest common multiple" as words on screen. Division with leftover shown as `64 = 9 \times 7 + 1` style rows or a
  "÷ 5 → leftover 4" chip. Stage above y ≈ 860.
- Shown == said: the numbers listed per line must be on screen during that line, nothing extra.

## intro (1 line, chapter "The question")
- L0 (frame 0): the three trays side by side (schematic), each leftover dish with the same small "?" pile, a dashed "same"
  bracket linking the three dishes. Shown: 5, 7, 9 (tray labels). No other numbers.

## question (3 lines) — full prompt + choices on screen by ~8 s
- L0: prompt card at top (full bank text). Trays shrink below it. Mark-sweep "from 1 to 999". Shown: 1, 999.
- L1: Mark-sweep "the same remainder" and "5, by 7 and by 9". Shown: 5, 7, 9.
- L2: Mark-sweep "not 0"; choices row A–E appears. Poster fallback: ~1 s into L2.

## asked (3 lines)
- L0: name line (shared clip). Nothing new.
- L1: one tray glows at a time (5, 7, 9); each dish shows the same "?"; chip "leftover = remainder". Shown: 5, 7, 9.
- L2: a red ✗ over a dish showing "0"; goal chip "count pile sizes 1 to 999". Shown: 0, 1, 999.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-left, chapter "Solution 1: make a list" (2 lines)
- L0: the "boxes of 5" tray; five leftover chips appear in a row: 0, 1, 2, 3, 4. Shown: 0, 1, 2, 3, 4.
- L1: chip 0 struck red; the 7 and 9 trays point arrows at the same chip row ("must match"). Remaining chips 1, 2, 3, 4 turn
  green and stay as a header strip for the rest of Solution 1. Shown: 1, 2, 3, 4.

## sol1-list (6 lines). Key visual: a number strip (horizontal row of number tiles) that grows, with check columns.
- L0: header "leftover 1". Row of tiles with purple "+9" hops: `1, 10, 19, 28, …`. Shown: 1, 10, 19, 28, 9.
- L1: the row continues to 64 (tiles 1, 10, 19, 28, 37, 46, 55, 64); a "÷ 7" check under each: 1 ✓, the 6 middle tiles grey ✗,
  64 ✓ (green). Only the ✓/✗ marks, no remainders under the middle tiles (not said). Shown: 1, 64, 7.
- L2: rows `64 = 63 + 1` and `63 = 7 \times 9`. Then a purple "+63" hop arrow. Shown: 64, 63, 1, 7, 9.
- L3: new strip with "+63" hops: `1, 64, 127, 190, 253, 316` (all six tiles appear now, 190/253/316 dim). "÷ 5" check row:
  1 → leftover 1 ✓, 64 → leftover 4 ✗, 127 → leftover 2 ✗. Shown: 1, 64, 127, 4, 2, 5, 63 (on the hops).
- L4: two more +63 hops light up; 190 → leftover 0 ✗, 253 → leftover 3 ✗. Shown: 190, 253, 0, 3.
- L5: 316 → leftover 1 ✓ (green). Rows `316 = 315 + 1`, `315 = 5 \times 63` ("five sixty-threes"). Shown: 316, 1, 315, 5, 63.

## sol1-count (5 lines). Key visual: a 4-row table, one row per leftover.
- L0: `315 = 5 \times 63` and a purple "+315" hop label; chips "÷5 ✓ ÷7 ✓ ÷9 ✓ still leftover 1". Shown: 315, 5, 63.
- L1: row "leftover 1": `1, 316, 631, 946` tiles appear one by one with +315 hops. Shown: 1, 316, 631, 946.
- L2: ghost tile `1261` after 946, red ✗, number line end marker "999" (the ghost sits past it). Row label "4 numbers".
  Shown: 1261 (and 946 + 315), 999, 4.
- L3: rows fill in: "leftover 2": `2, 317, 632, 947`; "leftover 3": `3, 318, 633, 948`; "leftover 4": `4, 319, 634, 949`.
  949 glows with a "≤ 999" green check. Shown: 2, 3, 4 and their lists, 949.
- L4: the table frame: "4 leftovers × 4 numbers"; `4 \times 4 = 16` (16 after the short pause); answer badge **D · 16**, chime
  at the END of the line. Strong motion beat.

## sol2, chapter "Solution 2: take the leftovers away" (9 lines). Key visual: a bar model.
- L0: one pile drawn as a long bar = "pile" with a small green "leftover" segment at the right end; the leftover segment slides
  off. No numbers.
- L1: the remaining bar shown three times, stacked, cut into equal boxes: in 5s, in 7s, in 9s (schematic, a few boxes then
  "…", ending exactly at the bar end, no remainder). Chip "multiple of 5, 7 and 9". Shown: 5, 7, 9.
- L2: factor chips: `5`, `7`, `9 = 3 \times 3`; a "no shared factor" line between them. Shown: 5, 7, 9, 3.
- L3: `5 \times 7 \times 9 = 315`, label "smallest common multiple". Shown: 5, 7, 9, 315.
- L4: four chips: `0, 315, 630, 945` "pile − leftover". Shown: 0, 315, 630, 945.
- L5: ghost chip `1260` with red ✗ and "> 999". Shown: 1260, 999.
- L6: leftover chips 1, 2, 3, 4 drop in beside the four multiples (a 4 × 4 grid of empty sum slots, no sums written);
  chip `1, 2, 3, 4 < 5, 7, 9`. Shown: 1, 4, 5, 7, 9.
- L7: grid frame "4 multiples × 4 leftovers = 16", small green check "same as Solution 1". Shown: 4, 4, 16.
- L8: tag "big numbers? take the leftover away first". No numbers.

## traps, chapter "Common traps" (8 lines). Red trap cards, one per wrong choice, choice chip at the card's left.
- L0: card A `4`: the four leftover chips 1, 2, 3, 4 alone; then each chip unfolds into its 4-tile row (miniature of the
  sol1 table) with "×4". Strike the whole "4 leftovers = 4" line. Shown: 4, 1, 2, 3, 4.
- L1: card B `12`: `999 \div 315` → "3 and a bit". Shown: 12, 999, 315, 3.
- L2: row "leftover 1" with only `316, 631, 946` lit (3), then `1` lights up at the front with a green check: "4 per leftover".
  Strike `4 \times 3 = 12` (result included). Shown: 3, 4, 1.
- L3: card E `19`: a "0" leftover chip turns from struck to un-struck (red dashed). Shown: 19, 0.
- L4: row "leftover 0": `315, 630, 945`. Shown: 315, 630, 945.
- L5: `16 + 3 = 19`, then the prompt phrase "not 0" sweeps in and strikes the whole row (19 included). Shown: 16, 3, 19, 0.
- L6: card C `15`: five rows (leftovers 0–4), each with its first tile (0-row: none; 1-row: 1, …, 4-row: 4) greyed out, so each
  row has 3 tiles. Shown: 15, 0, 1, 4.
- L7: `5 \times 3 = 15` struck whole; then a mini tray: 1 cookie in the "boxes of 5" tray, 0 full boxes, leftover dish holds 1:
  `1 = 0 \times 5 + 1`. Shown: 5, 3, 15, 1, 0.

## variant, chapter "Your turn: three, four and five" (2 lines)
- L0: new card "How many whole numbers from 1 to 500 …". Shown: 1, 500.
- L1: card completes: "… leave the same remainder when divided by 3, by 4 and by 5, where that remainder is not 0?" Three
  small trays labelled 3, 4, 5 (schematic, "?" dishes). Shown: 3, 4, 5, 0. No answer chips.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card visible.

## variant-answer, chapter "Three, four and five: the answer" (6 lines)
- L0: leftover chips 0, 1, 2 under "boxes of 3"; 0 struck. Shown: 0, 1, 2, 3.
- L1: `3 \times 4 \times 5 = 60`, purple "+60". Shown: 3, 4, 5, 60.
- L2: row "leftover 1": `1, 61, 121, …` with +60 hops. Shown: 1, 61, 121, 60.
- L3: `8 \times 60 = 480`, row ends at `481`. Shown: 8, 60, 480, 481.
- L4: ghost `541` red ✗ "> 500"; label "0 to 8 sixties → 9 numbers". Shown: 541, 500, 0, 8, 9.
- L5: row "leftover 2": `2, 62, …, 482`, label "9"; `9 + 9 = 18` (18 after the short pause), green badge **18**, chime at END.
  Shown: 2, 482, 9, 18.

## recap, chapter "Recap" (3 lines)
- L0: card "A shared leftover repeats every smallest common multiple." with `5 \times 7 \times 9 = 315` and a +315 hop strip.
  Shown: 315 (and 5, 7, 9).
- L1: checklist: "1. count the possible leftovers" "2. count each list: first AND last". Under it, an unlabelled
  4-tile strip with its first and last tiles glowing (no numbers on the tiles: none are said). No numbers.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy packing!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Same Leftover Every Time?"**
- Figure: the three trays "÷5", "÷7", "÷9" big, each with a green leftover dish holding the SAME "?" pile, a dashed "same"
  bracket across the three dishes, and a "1 to 999" tag. Never 16, 315 or any choice value; no captions, no choice row.

## meta.json text (step 7 format)
- **title** (63 chars): `Same Leftover When Divided by 5, 7 and 9? | AMC 8 Number Theory`
- **description**:
  ```
  How many whole numbers from 1 to 999 leave the same nonzero remainder when divided by 5, by 7 and by 9?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on remainders, solved by making a list and by taking the remainder away to find a common multiple. (Level 5 of 5)
  Vantee solves it two ways, walks through every wrong choice, and gives you a 3, 4 and 5 variant to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `How many whole numbers from 1 to 999 leave the same remainder when divided by 5, by 7 and by 9, where that remainder is not 0? Comment your answer before you watch the solution!`
