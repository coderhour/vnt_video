# Build brief: 2026-12-01-stamps-one-combo

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-661` (difficulty 5). Answer **14** (choice C,
index 2). Variant (3-cent and 4-cent stamps, amounts 1 to 40, exactly one combination) answer **11**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (a few `captions` overrides are in narration.json). Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. The visual is a **number chart 1–50** (5 rows × 10 cells) that collects dots, plus
stamp icons and equation rows. Nothing has a length or area, so there is no off-scale concern; just never let the dot
pattern show which cells end single before sol1-second.

Bank prompt (verbatim on the question card): "Using only \(3\)-cent and \(5\)-cent stamps, for how many of the amounts
\(1, 2, 3, \ldots, 50\) cents is there exactly one combination of stamps that makes the amount?"
Choices (in this order): A 10, B 12, C 14, D 16, E 46.

Hook pattern: **real-world setup** (a person, then the question): "Lucia has only three-cent and five-cent stamps. How
many amounts work exactly one way?" No size claim, no method named, no choice ruled out.

## Global rules
- **Full question card AND the A–E choice row are on screen by ~8 s**: bring both in at the start of `question` L1
  ("Hi, I'm Vantee."), then highlight phrases / chips as they're read.
- Never show 14, a ✓ on choice C, or the list of single amounts (16, 17, 19, 22 together, or "10 small") before
  sol1-second L7 ("Fourteen!"). Pre-pause scenes show no chart dots at all and never the number 15 / "fifteen-cent swap".
- Never show the variant answer 11, "12-cent swap", the singles 13/14/17 or "8 singles" before variant-answer.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears. When a line says
  "and so on", the dots keep stepping (one cell every ~3 frames) through the rest of that layer while the line plays.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row; never chain equations.
  No "mod", no "≡". Use `\dfrac` if any fraction (none planned).
- Answer reveals (sol1-second L7, variant-answer L6): chime at the END of the line; strong motion beat.
- Trap cards use error red `#ef4343`; the correct count / single cells use success `#21c45d`.

## Shared visuals
- **Stamp icons**: a 3-cent stamp (teal `#0cc281`, perforated edge, big "3¢") and a 5-cent stamp (purple `#7b61ff`, "5¢").
  ~110×130 px.
- **Number chart**: 50 cells, 5 rows × 10, cell 120×110 px, chart top-left (300, 200) → spans to (1500, 750). Each cell:
  number top-left (40 px), dots along the bottom (up to 4 dots, 18 px). Dot colour = the layer's colour:
  0 fives teal `#0cc281`, 1 five purple `#7b61ff`, 2 fives amber `#f5a524`, 3+ fives grey-blue `#64748b` (the "second
  dots"). A cell's fill: empty = white, 1 dot = pale green `#e8f8f0`, 2+ dots = pale grey `#eef0f3`. A small legend to the
  right of the chart (x ≈ 1540) lists the layers as they're added ("0 fives", "1 five", ...).
- Each layer is added by **stepping one cell at a time** (start cell, then +3, +3 ...), with a small stamp row label at the
  layer's start; never pop a whole layer at once.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the two stamp icons big, centre stage (x ≈ 760 and 1160, y ≈ 420), a name tag "Lucia" above them, and a
"exactly one way?" pill below that fades in on "How many amounts". Numbers on screen: 3, 5. No chart yet.

### question, 4 lines
L1: stamps shrink to the top-left corner (scale 0.5); the full prompt card (centre, y 180–560) and the choice row
(A 10, B 12, C 14, D 16, E 46; y ≈ 700) appear together on this line.
- L2: highlight "only 3-cent and 5-cent stamps" in the prompt; a small "as many as you like" tag under the stamps.
- L3: highlight "1, 2, 3, …, 50" and "exactly one combination".
- L4: each choice chip pulses as it's read. Numbers: 10, 12, 14, 16, 46.

### asked, 2 lines
Right panel "What we know". Prompt card stays, dimmed, at left (scale 0.7).
- L1: row "combination = how many 3s + how many 5s (order doesn't matter)". Show two little stamp strips 3·5 and 5·3 with
  an "=" between them (same combination). Numbers: 3, 5.
- L2: row `8 = 3 + 5` with a green tag "only combination"; then a grey row "can't be made → 0 combinations → doesn't
  count". Numbers: 8, 3, 5, 0.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-first (chapter "Solution 1: dot the number chart"), 5 lines
- L1: the empty number chart builds in (cells fade in row by row, fast). Numbers: 1–50 (the chart itself), and a caption
  pill "1 dot = 1 combination".
- L2: legend row "0 fives" (teal) + a stamp strip of 3s; teal dots step through 3, 6, 9, …, 48 (16 cells). Numbers: 0, 3, 48.
- L3: legend row "1 five" (purple); purple dots step 5, 8, 11, … 50 (16 cells). Numbers: 1, 5, 8, 11, 50.
- L4: legend row "2 fives" (amber); amber dots step 10, 13, 16, … 49 (14 cells). Numbers: 2, 10, 13, 16, 49.
- L5: a sweep glow over the chart showing every dotted cell has exactly one dot; then the four empty cells 1, 2, 4, 7 get a
  grey dashed outline and a label "can't be made". Numbers: 2, 1, 4, 7.

### sol1-second, 7 lines
- L1: legend row "3 fives" (grey-blue); second dots step 15, 18, 21, … 48 (cells turn pale grey). Numbers: 3, 15, 18, 21.
- L2: legend rows "4 fives" (from 20: 20, 23, … 50) and "5 fives" (from 25: 25, 28, … 49), stepping. Numbers: 4, 20, 5, 25.
- L3: legend row "6+ fives": a few third/fourth dots step onto 30, 33, 35, 36 … (only cells already grey); a tag "already
  2 dots". Numbers: 6, 2. (Final dot counts must equal `ways(n)` in verify.py: 45, 48, 50 get 4 dots.)
- L4: the single-dot cells 3, 5, 6, 8, 9, 10–14 glow green, one by one in that order. Numbers: 3, 5, 6, 8, 9, 10, 14.
- L5: cells 16, 17, 19, 22 glow green; all other cells from 15 up dim. Numbers: 16, 17, 19, 22, 15, 2.
- L6: row `10 + 4` under the chart (brackets "10 small" under the first group, "4" under the second). Numbers: 10, 4.
  **Not "= 14" yet.**
- L7: `= 14` completes the row; choice C chip (14) turns green with a ✓. Strong motion beat, chime at line end. Numbers: 14.

### sol2 (chapter "Solution 2: the fifteen-cent swap"), 9 lines
Left: a swap card. Right: a compact chart (scale 0.55) for the counting part.
- L1: two stamp strips: five 3¢ stamps and three 5¢ stamps, each with `= 15` under it (two rows: `3 + 3 + 3 + 3 + 3 = 15`,
  `5 + 5 + 5 = 15`). Numbers: 15, 5, 3.
- L2: animate the swap: the three 5¢ stamps flip into five 3¢ stamps and back (double arrow ⇄). Tag "same amount, new
  combination". No new numbers.
- L3: row "extra fives: 5¢ or 10¢ can't be made of 3s" with 5 and 10 struck in red (not equations, just the two amounts);
  then "→ differ by 3 fives, 6 fives, …". Numbers: 5, 10, 2 (the "2 combinations"), 3, 6.
- L4: rule card (green border): "**2nd combination ⇔ amount − 15 can be made**". Numbers: 15.
- L5: compact chart: cells 1–14 highlighted; the 10 makeable ones green, tag "nothing to swap". Numbers: 15, 10.
- L6: cells 15–29 highlighted; under them a strip "amount − 15: 0 … 14". A "0 = no stamps ✓" tag. Numbers: 15, 29, 0, 14.
- L7: in the 0–14 strip, 1, 2, 4, 7 turn red ("can't be made"); arrows "+15" carry them to cells 16, 17, 19, 22 which turn
  green. Numbers: 1, 2, 4, 7, 15, 16, 17, 19, 22.
- L8: cells 30–50 highlighted with tag "amount − 15 ≥ 15"; a note "every amount from 8 up can be made" (the run 8, 9, 10 then
  +3 each); all these cells grey, "no singles". Numbers: 30, 15, 8.
- L9: a "When to use it" pill: "long lists: up to 500 → still 14". Numbers: 500, 14.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its choice letter + value (A 10, E 46, B 12, D 16). Voiced card full opacity,
others dimmed. A mini chart (scale 0.45) on the right for the cell highlights.
- L1–L2 (A 10): mini chart with cells 1–14 boxed and a "stop" sign after 14; count `10`. L2: cells 16, 17, 19, 22 flash
  green with a "15 less can't be made" tag. Numbers L1: 10, 14. L2: 16, 17, 19, 22, 15.
- L3–L4 (E 46): row `50 − 4 = 46` (all dotted cells highlighted). L4: cell 15 shows its two stamp strips (five 3s / three
  5s); then the grey cells pulse with a counter "32 cells: 2 or more". Do NOT strike the `50 − 4 = 46` row (it's a true count of
  makeable amounts): add a red tag "makeable ≠ exactly one" beside it.
  Numbers L3: 46, 50, 4. L4: 15, 2, 32.
- L5–L6 (B 12): cell 18 shows its 2 combinations, then a "stop" sign after 18. L6: row `10 + 2 = 12` with 16, 17 green;
  then 19 and 22 pulse red "missed". Numbers L5: 12, 18, 2. L6: 10, 16, 17, 19, 22.
- L7 (D 16): cells 15 and 18 wrongly marked single (dashed green), row `14 + 2 = 16`; then their second combinations pop
  in (15: five 3s / three 5s; 18: six 3s / one 3 + three 5s) and the dashed green turns grey. Numbers: 16, 15, 18.

### variant (chapter "Your turn: 3-cent and 4-cent stamps"), 2 lines
New stamp pair: 3¢ (teal) and 4¢ (amber), big. L1: card "amounts 1 to 40". L2: "exactly one combination: how many?".
Numbers: 3, 4, 1, 40. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "3-cent and 4-cent stamps: the answer"), 6 lines
A compact chart 1–40 (4 rows × 10).
- L1: rows `3 + 3 + 3 + 3 = 12` and `4 + 4 + 4 = 12` (stamp strips). Numbers: 4, 3, 12.
- L2: cells 3, 4, 6, 7, 8, 9, 10, 11 turn green; tag "8 singles". Numbers: 12, 3, 4, 6, 7, 8, 9, 10, 11, 8.
- L3: strip "amount − 12: 0 … 11" under cells 12–23; 1, 2, 5 turn red. Numbers: 12, 23, 0, 11, 1, 2, 5.
- L4: arrows "+12" carry 1, 2, 5 to cells 13, 14, 17 (green). Cells 24–40 grey, tag "none". Numbers: 12, 13, 14, 17, 24.
- L5: row `8 + 3` (no result yet). Numbers: 8, 3.
- L6: `= 11` completes the row, green "11 amounts" badge, chime at line end. Numbers: 11.

### recap (chapter "Recap"), 3 lines
- L1: card "Two ways to make one amount differ by swaps" with the five-3s ⇄ three-5s strip. Numbers: 5, 3.
- L2: card "A makeable amount is a single exactly when amount − 15 can't be made". Numbers: 15.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy mailing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Pay It Twice?"**. Figure: the 3¢ and 5¢ stamps big, with a fan of a few
stamp strips (e.g. 8 = 3+5, 15 = five 3s vs three 5s with a "?" between). No 14, no choice row, no chart with singles marked.

## Title + thumb pairs
1. `3-Cent and 5-Cent Stamps: Exactly One Way? | AMC 8 Counting` (59) / "Pay It Twice?"  ← **picked**
2. `3¢ and 5¢ Stamps: Only One Way to Pay? | AMC 8 Counting` (55) / "Just One Combo?"
3. `Lucia's 3¢ and 5¢ Stamps: Just One Combo? | AMC 8 Counting` (58) / "Pay It Twice?"
4. `Which Amounts Have One Stamp Combo? | AMC 8 Counting` (52) / "3¢ + 5¢ Only"
5. `Stamps Up to 50¢: How Many Have One Combo? | AMC 8 Counting` (59) / "One Way Only?"
#1 beat #2 because "3-cent 5-cent stamps" is what people type (the ¢ sign is rarely typed), and the thumb hook shares no
title words. Query test: "AMC 8 stamps problem", "3 cent and 5 cent stamps", "AMC 8 counting combinations": stamps / 3-cent /
5-cent / AMC 8 Counting are in the title, "combination" in description line 1.
