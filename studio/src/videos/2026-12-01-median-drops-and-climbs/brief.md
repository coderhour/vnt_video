# Build brief: 2026-12-01-median-drops-and-climbs

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-199` (difficulty 5). Answer **55** (third choice,
Choice C, index 2). Variant (median 12; drop largest → 10; drop smallest → 15) answer **80**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. The visuals are a **slot strip** (seven numbered boxes), "remove" animations, short
equation rows and list cards. Nothing is drawn to scale, so there is no off-scale concern (no lengths or areas).

Bank prompt (verbatim on the question card): "Seven different positive whole numbers have median \(9\). When the largest is
removed, the median of the other six is \(8\). When the smallest is removed instead, the median of the other six is
\(10\). What is the least possible sum of the seven numbers?"
Choices (in this order): A 48, B 52, C 55, D 56, E 58.

Hook pattern: **guess-first** with a two-clause claim ("Remove the biggest, the median drops. Remove the smallest, it
climbs. Guess the lowest total!"). No size claim, no choice ruled out, no method named.

## Global rules
- Full question card AND the choice row on screen by ~8 s: put the whole prompt card + the 5 choice chips up together on
  question L1 ("Hi, I'm Vantee."), then highlight phrases/chips as they are read.
- Never show 55, the list 1, 2, 7, 9, 11, 12, 13 as a whole, or a ✓ on the 55 chip before sol1-fill L7. The sum row in
  sol1-fill L5 shows `1 + 2 + 7 + 9 + 11 + 12 + 13 =` with NO total; `= 55` appears only on L7.
- Before the pause (intro, question, asked, try1): no 7, 11, 16, 20, slot values other than 9, nor "middle pair" hints
  on the strip. The intro strip shows only "9" in slot 4 and "?" elsewhere.
- Never show the variant's 80, 8 or 18 before variant-answer. The variant and try2 cards show only the variant question
  (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row, no chained equations
  (write `2 × 8 = 16` and `16 − 9 = 7` as two rows). `\dfrac` if any fraction (none planned), never `\tfrac`.
- Answer reveals (sol1-fill L7 "Fifty-five!", variant-answer L5 "Eighty!") are their own lines: big green number,
  chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.

## Shared visual: the slot strip
Seven rounded boxes in a row (~150 px wide, 24 px gaps), centered, each with a small grey slot number 1–7 above it
("slot 1"…"slot 7"), value inside at 72 px. Unknown value = "?" in light grey; known values in dark text; the median slot 4
has a purple `#7b61ff` outline. "Remove" = the box slides down 80 px and fades to 30 % with a dashed outline; "put back" =
slides back up. A **bracket** under two boxes shows a middle pair (purple), with its label under it.
Reuse the strip at the top (y ≈ 200, scale 0.8) in every solution scene. Variant strip: same, median 12.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the strip big at center, `? ? ? 9 ? ? ?`, slot 4 labelled "median". On "Remove the biggest" slot 7 dips down
(remove animation) and a small purple down-arrow appears by "median"; it comes back. On "Remove the smallest" slot 1 dips
and an up-arrow appears; it comes back. "Guess first!" pill on "Guess the lowest total". Numbers: 9 only (no 8/10 yet).

### question, 6 lines
L1 ("Hi, I'm Vantee."): strip slides up (y ≈ 170, scale 0.7); the full prompt card (center, y ≈ 330–650) and the choice
row (five chips "A 48 … E 58", y ≈ 740) appear together.
- L2: highlight "Seven different positive whole numbers have median 9". Numbers: 7, 9.
- L3: highlight the largest-removed sentence. Numbers: 8.
- L4: highlight the smallest-removed sentence. Numbers: 10.
- L5: highlight "least possible sum".
- L6: pulse each chip as it's read: 48, 52, 55, 56, 58 (no highlight on 55 beyond the same pulse).

### asked, 2 lines
"What we know" panel, two rows:
- L1: row "Median = middle number in order"; a mini example strip of six "?" boxes with a bracket under boxes 3–4 and the
  text "6 numbers: average of the middle 2". Numbers: 6, 2 (the caption shows "middle 2").
- L2: row "All different (no repeats)" and goal row "Make the sum as small as possible". Numbers: 7.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible.

### sol1-slots (chapter "Solution 1: fill the slots"), 2 lines
- L1: the strip comes in center-top, all "?", slot numbers 1–7 pop in left to right with a "smallest → biggest" arrow
  under the strip. Numbers: 7.
- L2: slot 4 fills with 9 (purple outline), label "median = 4th". Numbers: 7, 4, 9.

### sol1-left, 3 lines
- L1: slot 7 does the remove animation; a bracket over slots 1–6 labelled "6 left". Numbers: 7, 6, 1.
- L2: bracket under slots 3 and 4 labelled "middle 2"; rows `average = 8` and `2 × 8 = 16` ("slot 3 + slot 4 = 16").
  Numbers: 3, 4, 8, 16.
- L3: row `16 − 9 = 7`; slot 3 fills with 7 (green flash). Slot 7 slides back. Numbers: 9, 16, 7.

### sol1-right, 2 lines
- L1: slot 1 does the remove animation; bracket under slots 4 and 5 "middle 2". Numbers: 4, 5.
- L2: rows `2 × 10 = 20` and `20 − 9 = 11`; slot 5 fills with 11. Slot 1 slides back. Numbers: 10, 20, 9, 11.

### sol1-fill, 7 lines
- L1: slots 3, 4, 5 (7, 9, 11) get a lock icon. Numbers: 7, 9, 11.
- L2: slots 1, 2 fill with 1 and 2; small note "below 7, different". Numbers: 1, 2, 7.
- L3: slots 6, 7 fill with 12 and 13; note "above 11". Numbers: 6, 7, 11, 12, 13.
- L4: check rows: slot 7 dips → `(7 + 9) ÷ 2 = 8` ✓; slot 7 back, slot 1 dips → `(9 + 11) ÷ 2 = 10` ✓. Numbers: 13, 7, 9,
  8, 1, 11, 10.
- L5: row `1 + 2 + 7 + 9 + 11 + 12 + 13 =` (no total). Numbers: those seven.
- L6: lead-in, nothing new (a "least sum = ?" pill).
- L7: `= 55` lands on the row, big green 55, Choice C chip (55) turns green with ✓ (the strong motion beat). Chime at
  line end. Numbers: 55.

### sol2 (chapter "Solution 2: watch the median slide"), 5 lines
A vertical number line (y from ~250 to ~800, ticks at 6 to 12, labelled) next to the strip, with a marker "median".
- L1: marker sits at 9. Numbers: 9.
- L2: slot 7 dips; a small bracket "halfway between slot 3 and slot 4". Numbers: 3, 4.
- L3: marker slides 9 → 8 (step from tick to tick, no tween through other labels), label "1 step"; then a "gap = 2"
  brace from 9 down to the slot-3 point. Numbers: 9, 8, 1, 2.
- L4: a dot at 7 ("slot 3"), row `9 − 2 = 7`. Then slot 7 back, slot 1 dips, marker climbs 9 → 10 "1 step", dot at 11,
  row `9 + 2 = 11`. Numbers: 2, 9, 7, 1, 5, 11.
- L5: "When to pick it" pill: "An end number leaves an odd-sized list → double the median's move". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed.
- L1–L2 (A 48): list chips `1, 2, 3, 9, 10, 11, 12` and row `sum = 48` (tag "median 9 only"). L2: 12 dips, bracket on 3
  and 9, row `(3 + 9) ÷ 2 = 6`, red "≠ 8". Numbers L1: 48, 1, 2, 3, 9, 10, 11, 12. L2: 12, 3, 9, 6, 8.
- L3–L4 (B 52): L3: tag "clue 1 only" + `sum = 52`. L4: list chips `1, 2, 7, 9, 10, 11, 12`; 1 dips, row `9 + 10 = 19`,
  red "≠ 20". Numbers L3: 52. L4: 1, 2, 7, 9, 10, 11, 12, 19, 20.
- L5 (D 56): list `1, 2, 7, 9, 11, 12, 14`, the 14 in red with "13?" ghost; tag "works, but not least". Numbers: 56, 14,
  13.
- L6–L7 (E 58): L6: list `1, 2, 7, 9, 11, 13, 15` with "+2" hops drawn 11 → 13 → 15. Numbers: 58, 2, 11, 13, 15.
  L7: 12 and 13 chips slide in under 13 and 15 (green), tag "smaller". Numbers: 12, 13, 58.
(verify.py checks every list: 48 and 52 lists fail a clue as spoken; 56 and 58 lists satisfy all clues.)

### variant (chapter "Your turn: a new median"), 3 lines
Variant card + strip `? ? ? 12 ? ? ?`. L1: numbers 7, 12. L2: rows "remove largest → median 10", "remove smallest → median
15". Numbers: 10, 15. L3: "least possible sum?" No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A new median: the answer"), 5 lines
- L1: slot 7 dips, bracket 3–4; rows `2 × 10 = 20`, `20 − 12 = 8`; slot 3 = 8. Numbers: 4, 12, 3, 10, 20, 8.
- L2: slot 1 dips, bracket 4–5; rows `2 × 15 = 30`, `30 − 12 = 18`; slot 5 = 18. Numbers: 4, 5, 15, 30, 18.
- L3: slots 1, 2 = 1, 2; slots 6, 7 = 19, 20. Numbers: 1, 2, 19, 20.
- L4: row `1 + 2 + 8 + 12 + 18 + 19 + 20 =` (no total).
- L5: `= 80`, big green badge. Chime at line end. Numbers: 80.

### recap (chapter "Recap"), 3 lines
- L1: card "Each removal makes a middle pair → read off the median's neighbors" (strip with brackets 3–4 and 4–5). No
  numbers.
- L2: card "Fill every other slot with the smallest numbers that fit, all different". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you in the middle!" />`.

## Title + thumb pairs (picked #1)
1. `Median 9, Then 8, Then 10: Least Sum? | AMC 8 Median Problem` (60) / thumb **"Which 7 Numbers?"**
2. `7 Numbers, Median 9: How Low Can the Sum Go? | AMC 8 Median` (59) / "Drop One. Then?"
3. `Remove One, the Median Moves: Least Sum? | AMC 8 Median` (55) / "9, 8, 10?"
4. `The Median Drops, Then Climbs: Least Sum? | AMC 8 Statistics` (60) / "Smallest Total?"
5. `Median 9 → 8 → 10: Smallest Total? | AMC 8 Median Problem` (57) / "Fill the Slots?"
#1 beats #2: the three medians (9, 8, 10) are the puzzle's fingerprint and read in ~38 chars; "AMC 8 Median Problem" is the
parent query.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Which 7 Numbers?"**. Figure: the slot strip big, `? ? ? 9 ? ? ?` (slot 4 purple),
with a red down-arrow "8" over the slot-7 end ("remove") and a green up-arrow "10" over the slot-1 end. Never 55, never 7
or 11 in slots, no choice row.

## meta.json
Written at `videos/2026-12-01-median-drops-and-climbs/meta.json`; the builder adds the chapter lines from tts.py
before "Sound effects".
