# Build brief: 2026-11-29-skipped-zero-counts

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-633` (difficulty 5). Answer **9** (third
choice, index 2, "Choice C"). Variant (same question, 0 to 100) answer **19**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` override map. Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals: a factorial "odometer" (n → zeros), a **count board** of 51 cells (0–50, 3 rows
of 17, cells ~90×90 px, x 150–1770, y 330–630) that fills in, jump arrows over a number line, and equation rows. Nothing
is a length or area, so there is no off-scale concern. The count board must stay all-neutral grey before the pause
(no cell marked, crossed or coloured).

Bank prompt (verbatim on the question card): "Here \(n!\) means \(1 \cdot 2 \cdot 3 \cdots n\). How many of the whole
numbers from \(0\) to \(50\) are NOT the number of zeros at the end of any \(n!\)?"
Choices (in this order, lettered A–E): 7, 8, 9, 10, 11.

Hook pattern: **real-world setup / person** ("Sam counts the zeros at the end of each factorial. Which counts does he never
see?"). No size claim, no choice ruled out, no method named (no "fives", no "twenty-five").

## Timing rule (hard)
The full question card AND the five-choice row must be on screen by ~8 s: bring both in at the START of the `question`
scene (≈ 5 s), not when L4 reads the choices. L4 only highlights the chips one by one as they are read.

## Global rules
- Never show 9 as the answer, a ✓ on the 9 chip, a skipped-count total, or any red cell on the count board before it is
  spoken in sol1 (skipped cells turn red one by one exactly when said, see below). The sol2 totals ("41 new counts",
  "42 show up", "51 − 42") appear only in sol2.
- Before the pause (intro, question, asked, try1): no 5, 25 or 125 as a factor, token or factorial argument, no "fives",
  "multiples", jump arrows or any factorial value except the generic "n! = 1·2·3⋯n". The board's cell labels 0–50 are fine.
  The intro odometer shows `n!` only (no specific factorial).
- Never show the variant's answer 19, "82", "81", "101 − 82" or the 0–100 skipped list before `variant-answer`. The variant
  and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- On screen write factorials as `n!`, `24!`, `200!` (KaTeX); the voice says "factorial".
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\lfloor\rfloor` nowhere (no floor
  notation: say "multiples of"). No "mod", no "≡", no Σ.
- Answer reveals (sol1-count L3, variant-answer L4): chime at the END of the line; the answer is its own line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Skipped cells on the board: red outline +
  light red fill (they are real skipped values, not errors, so no strike); reached cells: light green.

## TTS notes
- "n factorial" lines start with "Here," / "So for every n" on purpose (no bare letter first). If `--check` hears "an" or
  "end" for n, reword to "the number n" and list the change.
- "one hundred twenty-five" is always said in full (never "one twenty-five").
- If "Nine numbers!" / "Nineteen numbers!" drop or change the number, keep the noun ("Nine numbers in all!").
- "two hundred five over five" may be heard as "two hundred and five": fine if the check normalises it; otherwise
  reword to "two hundred five divided by five".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a big "factorial odometer" card: left `n!`, an arrow, right a long number ending `…000` with the trailing zeros
glowing green and a counter pill "zeros: ?". Behind it, the count board (51 grey cells labelled 0–50) faded to 30 %.
A small kid avatar label "Sam" (text chip, not a mascot) at the top-left of the card. No numbers except the 0–50 cell labels.

### question, 4 lines
At scene start (≈ 5 s): odometer shrinks to top-left (scale 0.5); full prompt card centred (y 180–520) and the choice row
(A 7 · B 8 · C 9 · D 10 · E 11) under it (y ≈ 620). Both stay through try1.
- L1 "Hi, I'm Vantee.": nothing new.
- L2: highlight "n! means 1·2·3⋯n" in the prompt. Numbers: 1, 2, 3.
- L3: highlight "0 to 50" and "NOT the number of zeros". Numbers: 0, 50.
- L4: each choice chip pulses as it is read: 7, 8, 9, 10, 11.

### asked, 2 lines
Prompt card moves up/shrinks; count board (all grey) fades to full opacity below it.
- L1: a funnel graphic: "every n → count the zeros of n! → collect the counts" (a basket icon labelled "collected counts").
  No numbers.
- L2: the board's 51 cells shimmer once; a tag "Which cells are never collected?". Numbers: 0, 50 (board ends).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-fives (chapter "Solution 1: watch the jumps"), 3 lines
- L1: row `10 = 2 × 5`; a trailing zero on the odometer links to a "10" token that splits into "2" and "5". Numbers: 10, 2, 5.
- L2: a pile of many "2" tokens vs a few "5" tokens; tag "fives decide". Then row "zeros = number of 5s". No numbers.
- L3: odometer table (left column, rows step in as spoken): `5! → 1 zero`, `10! → 2`, `20! → 4`; on the board cells
  1, 2, 4 turn light green as said. Tag "each multiple of 5 adds a 5". Numbers: 5, 1, 10, 2, 20, 4.
  Leave cells 0 and 3 (unspoken) grey here; sol2 L5 ("forty-two numbers show up") fills every reached cell green in one sweep.

### sol1-jump, 4 lines
Main visual: a number line of counts (0 to 50, y ≈ 700, ticks every 1, labels every 5) under the board, with hop arrows.
- L1: row `25 = 5 × 5` with two "5" tokens popping out. Numbers: 25, 5.
- L2: odometer rows `24! → 4 zeros`, `25! → 6`; a big hop arrow on the number line from 4 to 6, flying over 5; cell 5 on
  the board turns red-outlined (skipped). Strong motion beat on "jumps right over five". Numbers: 24, 4, 25, 6, 5.
- L3: hop 10 → 12 over 11 (label "50!"); cell 11 red. Numbers: 25, 50, 10, 12, 11.
- L4: cells 17 and 23 red with small labels "75!" and "100!" on their hops. Numbers: 75, 17, 100, 23.

### sol1-125, 3 lines
- L1: row `125 = 5 × 5 × 5`, three "5" tokens. Numbers: 125, 5, 3 (caption says "3 fives").
- L2: a long hop 28 → 31 over two cells; cells 29 and 30 red together. Numbers: 28, 31, 29, 30.
- L3: cells 36, 42, 48 red one by one with hop labels "150!", "175!", "200!". Numbers: 150, 36, 175, 42, 200, 48.

### sol1-stop, 2 lines
- L1: three rows building the fives in 200!: `multiples of 5: 40`, `multiples of 25: 8`, `multiples of 125: 1`.
  Numbers: 200, 40, 5, 8, 25, 1, 125.
- L2: row `40 + 8 + 1 = 49`; then `205! → 50` with a plain one-step hop 49 → 50 and a green "no skip" tag; a STOP flag at 50.
  Numbers: 49, 205, 50.

### sol1-count, 3 lines
- L1: the nine red cells lift out of the board into a row of chips in order as spoken: 5, 11, 17, 23, 29, 30, 36, 42, 48.
- L2: a "?" counter pill next to the chip row. No new numbers.
- L3: counter shows **9**; choice C (9) turns green ✓ (strong motion beat, chime at end). Numbers: 9.

### sol2 (chapter "Solution 2: count what shows up"), 7 lines
Fresh board (all grey) at top; equation rows on the right.
- L1: tag "count what DOES show up, then subtract". No numbers.
- L2: label "0 to 50: 51 numbers"; cell 0 turns green with a mini row `4! = 24`. Numbers: 0, 50, 51, 4, 24.
- L3: number-line staircase: the count steps up only at n = 5, 10, 15… (draw a small step graph n → zeros, first few
  steps, unlabeled except "UP"). Tag "each multiple of 5 → a new count". Numbers: 5.
- L4: row `205 ÷ 5 = 41` with label "multiples of 5 from 5 to 205". Numbers: 5, 205, 41.
- L5: row `1 + 41 = 42` ("0" + "41 new"); all 42 reached cells turn green in one sweep. Numbers: 0, 41, 42.
- L6: row `51 − 42 = 9`; the 9 grey cells left are exactly the red ones of sol1 (a quick red flash). Numbers: 51, 42, 9.
- L7: "When to use it" pill: "big range: listing every skip takes forever". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, the others dimmed.
- L1–L2 (10): row `9 + 1 = 10` tagged "0 counted as missing"; then rows `1!, 2!, 3!, 4!` → "no zeros", cell 0 green,
  strike the `9 + 1 = 10` row. Numbers L1: 10, 0. L2: 1, 2, 3, 4, 0.
- L3–L4 (8): row "1 skip per multiple of 25: 25, 50, …, 200 → 8"; then the 28 → 31 hop with cells 29, 30 both red;
  strike the 8 row. Numbers L3: 8, 125, 25. L4: 3, 2, 29, 30.
- L5–L6 (7): row "multiples of 25 below 200, 1 skip each → 7"; then the 47 → 49 hop with cell 48 red; strike the 7 row.
  Numbers L5: 7, 200. L6: 200, 47, 49, 48.
- L7–L8 (11): row `9 + 1 + 1 = 11` tagged "0 and 50 called missing"; then `205! → 50 zeros`, cell 50 green; strike.
  Numbers L7: 11, 0, 200, 50. L8: 205, 50.
(Every trap story is checked in verify.py. Only the 10 story comes from the bank; 7, 8 and 11 are worded "That's what you'd get if you…".)

### variant (chapter "Your turn: zero to one hundred"), 2 lines
Variant card: the same prompt with "0 to 100" (100 highlighted in purple `#7b61ff`), and a grey 101-cell board (0–100).
L1: "bigger range" tag. L2: full question. Numbers: 0, 100. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Zero to one hundred: the answer"), 5 lines
- L1: rows `400! : 80 + 16 + 3 = 99 zeros`. Numbers: 100, 400, 80, 16, 3, 99.
- L2: `405! → 100` hop (no skip); row `405 ÷ 5 = 81` "new counts". Numbers: 405, 100, 81.
- L3: rows `1 + 81 = 82` and `101 − 82 = ?`. Numbers: 0, 82, 101.
- L4: `= 19`, green badge "19 numbers" (chime at end). Numbers: 19.
- L5: check row `16 + 3 = 19` with labels "multiples of 25" and "extra: 125, 250, 375". Numbers: 16, 25, 3, 125, 250, 375, 19.

### recap (chapter "Recap"), 3 lines
- L1: card "Zeros come at multiples of 5. Each extra 5 makes the count skip a number." Numbers: 5.
- L2: card "Count the extra 5s, or count what shows up and subtract." No new numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Count the skips!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Missing From 0–50?"**. Figure: the factorial odometer `n! = …000` big (glowing
zeros), and a small grey 0–50 count board with one big "?" over it. No cell marked red, never 9, no choice row, no fives.

## Title + thumb pairs
1. `Factorial Zeros: Which Counts Vanish? | AMC 8 Number Theory` (60) / "Missing From 0–50?"  ← picked
2. `Which Zero Counts Can n! Never Hit? | AMC 8 Number Theory` (57) / "Never Shows Up?"
3. `0 to 50: Which Can't End a Factorial? | AMC 8 Trailing Zeros` (60) / "Count the Zeros?"
4. `Factorial Zero Counts That Never Appear | AMC 8 Number Theory` (61) / "Which Ones Vanish?"
5. `Zeros at the End of n!: Which Counts Vanish? | AMC 8 Factorials` (63) / "0 to 50?"
Pick 1: "Factorial Zeros" is the search phrase up front and fits in 60; 2 hides "factorial" behind "n!", which search
and kids don't type.
Query test: "AMC 8 factorial trailing zeros", "how many zeros at the end of a factorial", "factorial zeros skipped" →
"factorial", "zeros", "trailing zeros", "AMC 8" are all in the title or description lines 1–3.

## meta.json — written at `videos/2026-11-29-skipped-zero-counts/meta.json` (builder adds chapters to the description).
