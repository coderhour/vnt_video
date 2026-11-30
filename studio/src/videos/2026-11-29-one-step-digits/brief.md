# Build brief: 2026-11-29-one-step-digits

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-707` (difficulty 5). Answer **61** (choice B,
index 1). Variant (only digits 1 to 5 allowed, still one step each, four-digit) answer **24**.
`narration.json` (47 lines, `caption_digits` on, plus a `captions` map for lines with zero / one / minus one) and
`verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list every reworded line).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down).
Stage above y ≈ 860 (captions own the bottom).

**No bank figure.** Counting video: the visuals are a *digit ladder* (step paths), per-first-digit pattern trees, a
tally strip and a 10-column step table. Nothing is a length or area, so there is no off-scale/ruler concern; just keep the
ladder rungs evenly spaced (it is a digit scale, 0 to 9, not a picture of anything).

Bank prompt (verbatim on the question card): "How many four-digit numbers have each digit exactly \(1\) more or \(1\) less
than the digit to its left, like \(3454\)?"
Choices (in this order): A 56, B 61, C 64, D 69, E 72. Narration never says a choice letter; chips may carry A–E labels.

Hook pattern: **real-world setup with a person** (Zoe's number 3454 "moves one step at a time"). No size claim, no
choice ruled out, no method named. **Full question card AND the five-choice row on screen by ~8 s** (question L2–L4).

## TTS notes
- Lists of digits ("three, four, five, four", table rows of ten numbers) must keep every number; if `--check` drops one,
  slow it with commas or split the row line, and list the change.
- "minus one" must be read as such (not "-1" silent). "up, up, up" / "down, down, down" must keep all three words.
- Line 1 of sol1-total ends "so the count is" and the next line is just "Sixty-one!" (own line on purpose: the caption
  must not show 61 early). Same for variant-answer L3 → L4 "Twenty-four!".

## Global rules
- Never show 61, a ✓ on the 61 chip, "32 + 29", or any per-digit count other than those spoken, before sol1-total L3.
  The tally strip fills only as each count is said.
- Pre-pause scenes (intro, question, asked, try1): no "8 patterns", no 2×2×2, no trees, no red escapes, no table. Only
  the single 3454 path on the ladder.
- Never show the variant answer 24, or variant row four, before variant-answer L3; 24 itself only on L4. The variant and
  try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers on screen at that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use "−1" (true minus sign) for minus one, in red.
- Answer reveals (sol1-total L3, variant-answer L4): chime at the END of the line; the 61 chip turns green `#21c45d` ✓.
- Trap cards use error red `#ef4343`; escapes off the ladder (−1, 10, 11) are red too.

## Shared visual: the digit ladder
A vertical scale of digits 0 (bottom) to 9 (top), rung spacing 64 px (0 at y ≈ 760, 9 at y ≈ 184), with faint red
"off-limits" bands one rung beyond each end: −1 below (y ≈ 824) and 10 above (y ≈ 120, with 11 at y ≈ 56 used only in
traps L2). Four position columns to the right at x = 760, 960, 1160, 1360 (labelled 1st, 2nd, 3rd, 4th digit at the
bottom). A number is drawn as a polyline through its four digits, nodes as 44 px circles with the digit inside.
Primary green `#0cc281` for valid paths, red for escapes. Reuse it scaled ~0.6 on the left (x ≈ 120–700) when a second
panel is needed.

## Scenes

### intro (chapter "The question" at 0:00), 2 lines
Frame 0: the ladder with the path 3 → 4 → 5 → 4 drawn (draw-on over L1, one segment per spoken digit), and a big tile
row "3 4 5 4" above it. Small "+1" / "+1" / "−1" tags on the three segments. L2: a "How many?" pill. Numbers: 3, 4, 5, 1.

### question, 4 lines
Ladder shrinks to the left (scale 0.6); the prompt card AND the five-choice row (56, 61, 64, 69, 72) appear together on
L1 ("Hi, I'm Vantee.") so the full question and choices are visible by ~5–8 s. L2: highlight "exactly 1 more or 1 less
than the digit to its left". L3: highlight "like 3454". L4: each choice chip pulses as its value is read (no ✓, no color).

### asked, 2 lines
"What we know" panel.
- L1: row "each move: step up ↑ or step down ↓", the 3454 path's segments flash ↑ ↑ ↓. Numbers: none new.
- L2: rows "every digit 0–9" (ladder end rungs glow) and "first digit ≠ 0" (a 0 dropped in column 1, crossed, removed).
  Numbers: 0, 9.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-patterns (chapter "Solution 1: split by the first digit"), 4 lines
Ladder full size center-left. Tally strip on the right: nine empty chips labelled first digit 1…9 (value slot empty).
- L1: column 1 highlighted; three arrows "move 1, move 2, move 3" between columns. Numbers: 3 (moves).
- L2: from one start node, a binary tree fans out through the columns (2, then 4, then 8 end nodes); row `2 × 2 × 2 = 8`.
  Numbers: 2, 8.
- L3: start at 3: draw all 8 paths from 3 (fan, overlapping lines are fine as a tree; nodes at shared digits merge). Mark
  lowest end 0 and highest end 6. All green; chip "3" fills with 8. Numbers: 3, 0, 6, 8.
- L4: chips 4, 5, 6 fill with 8 each, one by one; the tree from 6 flashes up to 9 (label `6 + 3 = 9`). Row `4 × 8 = 32`
  under chips 3–6 (a bracket). Numbers: 4, 5, 6, 3, 9, 8, 32.

### sol1-low, 3 lines
- L1: tree from 1: the branch 1 → 0 → −1 goes red into the off-limits band. Numbers: 1, 0, −1.
- L2: that red branch carries 2 end leaves → both crossed; chip "1" fills with 6. Numbers: 2, 6 (and 1).
- L3: tree from 2: only 2 → 1 → 0 → −1 red, crossed; chip "2" fills with 7. Numbers: 2, −1, 7.

### sol1-high, 4 lines
- L1: tree from 7: 7 → 8 → 9 → 10 red, crossed; chip "7" = 7. Numbers: 7, 10.
- L2: tree from 8: 8 → 9 → 10 red (its 2 leaves crossed); chip "8" = 6. Numbers: 8, 6 (10 already shown).
- L3: tree from 9: the whole up half (9 → 10) red, a "4" tag on its 4 leaves. Numbers: 9, 10, 4.
- L4: also 9 → 8 → 9 → 10 red; tag "5 break"; chip "9" = 3. Numbers: 8, 10, 5, 9, 3.

### sol1-total, 3 lines
- L1: tally strip complete: 6, 7, 8, 8, 8, 8, 7, 6, 3; bracket 32 over chips 3–6; the edge chips 6, 7, 7, 6, 3 glow.
  Numbers: 32, 6, 7, 7, 6, 3.
- L2: row `32 + 29` (no "=" result yet). Numbers: 32, 29.
- L3: `= 61`, the 61 choice chip turns green ✓ (strong motion beat, chime at line end). Numbers: 61.

### sol2 (chapter "Solution 2: the step table"), 8 lines
A 10-column table, header digits 0…9 (columns ~150 px wide, x ≈ 210–1710), four rows "row 1"…"row 4" (labels left).
Edge columns 0 and 9 tinted lightly.
- L1: empty table appears with headers. Numbers: 0, 9 (and the header digits).
- L2: row 1 fills: 0 under column 0 (grey, "can't lead"), 1 under columns 1–9. Numbers: 1, 9, 0.
- L3: example on row 2, column 4: two arrows from row-1 columns 3 and 5 into it, "+" between. No result shown yet
  (just the arrows and a "?" cell). Numbers: 2.
- L4: row 2 fills left to right: 1, 1, 2, 2, 2, 2, 2, 2, 2, 1. Numbers: 0, 1, 9, 2, 8.
- L5: row 3 fills cell by cell as spoken: 1, 3, 3, 4, 4, 4, 4, 4, 3, 2.
- L6: row 4 fills cell by cell: 3, 4, 7, 7, 8, 8, 8, 7, 6, 3.
- L7: label "row 4 = numbers ending in this digit"; row 4 sum `= 61` in green beside it. Numbers: 4, 61.
- L8: "When to use it" pill: "longer numbers: one more row of adding". Numbers: none new.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1–L2 (72): row `9 × 8 = 72`; then on the small ladder the path 9 → 10 → 11 → 10 in red outside the top. Strike the
  `9 × 8 = 72` row. Numbers L1: 72, 9, 8. L2: 9, 10, 11.
- L3 (69): card "only the bottom edge checked": ladder with the top band unblocked (dashed), row `= 69`, struck.
  Numbers: 69, 9.
- L4–L5 (64): card "only the last digit checked", row `= 64`; L5 path 1 → 0 → −1 → 0: the end node 0 green-ish, the −1
  node red with "!" → strike the 64 row. Numbers L4: 64. L5: 1, 0, −1.
- L6 (56): card "zero kept out", row `= 56` struck; then the path 1 → 0 → 1 → 0 in green (valid, 1010). Numbers: 56, 0, 1.
(verify.py checks each story: no-range 72, bottom-only 69, last-digit-only 64, digits 1–9 only 56.)

### variant (chapter "Your turn: digits one to five"), 2 lines
A short ladder 1…5 (keypad look: five rounded keys stacked, 1 bottom, 5 top), four position columns empty.
L1: "only 1 to 5" pill. L2: "±1 each step" and "How many?". Numbers: 1, 5. No choices, no hints, no example path.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Digits one to five: the answer"), 4 lines
5-column table (headers 1…5).
- L1: row 1: 1, 1, 1, 1, 1. Numbers: 1, 5.
- L2: row 2: 1, 2, 2, 2, 1; row 3: 2, 3, 4, 3, 2 (cell by cell as spoken).
- L3: row 4: 3, 6, 6, 6, 3; a "+" sum bracket (no total yet).
- L4: total `24` in a green badge (chime at line end). Numbers: 24.

### recap (chapter "Recap"), 3 lines
- L1: card "Split by the first digit → count the step patterns that stay inside the allowed digits." No numbers.
- L2: card with the ladder's two edge rungs glowing: "Near 0 and 9: check every step, not just the last". Numbers: 0, 9.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Until the next puzzle!" />`
  (spoken: "Now go invent a step number of your own. Until the next puzzle!").

## Title + thumb options (pick: 1)
1. `Like 3454: How Many Step Numbers? | AMC 8 Counting` (50) — thumb **"Up or Down Only?"**
2. `Zoe's Step Numbers: How Many 4-Digit Ones? | AMC 8 Counting` (59) — thumb "One Step Each?"
3. `Each Digit One Step Away: How Many Numbers? | AMC 8 Counting` (60) — thumb "Like 3454?"
4. `3454 Moves 1 at a Time: How Many Do? | AMC 8 Counting` (53) — thumb "Step Numbers?"
5. `Digits That Step Up or Down by 1 | AMC 8 Counting` (49) — thumb "How Many Like 3454?"
Pick 1 beat 2: the problem's own example number leads (concrete, searchable, fits the ~40-char feed cut), and it's shorter.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Up or Down Only?"** (shares no words with the title). Figure: the digit ladder 0–9
big with the green zigzag 3 → 4 → 5 → 4 and ↑ ↑ ↓ arrows, plus one faint dashed red branch leaving the top (9 → 10 "?").
Never 61, no choice row, no table, no count.

## meta.json
Written at `videos/2026-11-29-one-step-digits/meta.json` (builder adds chapter lines to the description from tts.py).
