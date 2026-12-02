# Build brief: 2026-12-01-last-digit-up-front

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-746` (difficulty 5). Answer **8** (choice C,
index 2). Variant (four-digit numbers, ones digit to the front gives exactly 7/4 as large) answer **4**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with `captions` overrides for spoken numbers like "three eighty-five" (385).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG. Number theory: the visuals are digit tiles (with a hop arrow), place-value equations
that morph term by term, and lists of numbers. Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "Moving the ones digit of \(385\) to the front gives \(538\). For how many
three-digit numbers with ones digit not \(0\) does moving the ones digit to the front give a number exactly \(\frac{4}{3}\)
as large?" (render the fraction with `\dfrac`).
Choices A–E (in this order): 1, 7, 8, 9, 10. Letter labels are fine here (the puzzle letters are F and L, no collision).

Hook pattern: **real-world setup / person** ("Arjun moves his last digit up front. His number grows by exactly a third!").
It restates the condition only: no size claim, no choice ruled out, no method named.

## Shared visual: the digit hop
Three big tiles, ~150 px wide: the two front tiles in purple `#7b61ff` (label "F" under them, a bracket joining both),
the last tile in teal `#0cc281` (label "L"). The hop: the L tile lifts, arcs over the F pair (curved arrow) and lands on the
left; the F pair slides right one slot. Use the 385 → 538 example in question, then the blank F F L version in solutions.
Variant: four tiles, F bracket over three.

## Letters
F = front part (two digits; three in the variant), L = last digit. Style F purple, L teal everywhere (tiles, equations).
Keep a small legend "F = front digits, L = last digit" at the top-left in sol1 / sol2 / variant-answer.
TTS: if `--check` hears "ell"/"el" wrong or "F" as "of", reword minimally ("the letter L") and list it. Never start a
line with a bare letter (none does now).

## Global rules
- Never show 8 as the COUNT, a ✓ on choice C, or more than the numbers spoken so far before sol1-list L5. Note "eight"
  also appears earlier as the multiplier (F = 8L, sol1-equation L4) and as "a front of 8" (sol1-list L1): show those as
  equation terms, never as a count or highlighted chip.
- Pre-pause scenes (intro, question, asked, try1) show no equation, no "8L", no 81, no list of solutions.
- Never show the variant answer 4 (as a count), "121 L = 2 F", or the list 1212… before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- Shown == said: the numbers per line below are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never chained (`a = b = c`
  across different facts). Fractions with `\dfrac` or `4/3`, never `\tfrac`.
- Answer reveals (sol1-list L5, variant-answer L7): chime at the END of the line, strong motion beat on the answer only.
- Trap cards use error red `#ef4343`; correct results success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the digit hop on a generic number: tiles "? ? ?" (purple, purple, teal) with the hop arrow looping; after the hop a
"+ a third" pill on "grows by exactly a third". Name tag "Arjun" small above.
No numbers on screen (the "+ a third" pill is words). Keep it to ≤ 8 s.

### question, 5 lines
Full prompt card on L1 ("Hi, I'm Vantee.") so the full question is on screen by ~6–8 s; the choice row A–E slides in
on L1 too (all five on screen by ~8 s), then each chip pulses as it is read on L5.
- L2: digit hop 385 → 538 under the card (the 5 tile hops to the front). Numbers: 385, 538.
- L3: highlight "three-digit numbers with ones digit not 0". Numbers: 0 (and "three-digit").
- L4: highlight "exactly 4/3 as large". Numbers: 4/3.
- L5: chips 1, 7, 8, 9, 10 pulse in turn.

### asked, 2 lines
Panel "What we know".
- L1: row "4/3 as large: new = old + a third of old". Numbers: 4/3.
- L2: row "Count the numbers" + row "First digit ≠ 0". Numbers: 0.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices visible.

### sol1-split (chapter "Solution 1: place value"), 3 lines
- L1: blank tiles F F L with bracket + labels F, L; legend appears. No numbers.
- L2: row `old = 10F + L`; under it the example `385 = 10 × 38 + 5` (38 in purple, 5 in teal). Numbers: 10, 385, 38, 5.
- L3: hop animation; row `new = 100L + F`. Numbers: 100.

### sol1-equation, 4 lines
- L1: row `3 × new = 4 × old`. Numbers: 3, 4, 4/3.
- L2: rows `3 × new = 300L + 3F` and `4 × old = 40F + 4L`, then `300L + 3F = 40F + 4L`. Numbers: 300, 3, 40, 4.
- L3: the `4L` and `3F` terms travel/fade from both sides; row `296L = 37F`. Numbers: 4, 3, 296, 37.
- L4: row `296 = 8 × 37`, then the aha row `F = 8L` (boxed, small motion beat). Numbers: 296, 8, 37.

### sol1-list, 5 lines
A table with columns L | F = 8L | number | after the move. Rows appear as spoken.
- L1: row L = 1, F = 8, number 81 struck red with tag "not three-digit". Numbers: 1, 8, 81.
- L2: row L = 2, F = 16, 162 → 216, a small tag "a third bigger" (no 54: it isn't spoken) and a green ✓. Numbers: 2, 16, 162, 216.
- L3: rows for 243, 324, 405, 486, 567, 648, 729 step in one per spoken number (L and F columns fill with them: 3/24, 4/32,
  5/40, 6/48, 7/56, 8/64, 9/72; no "after" column for these). Numbers: the seven numbers.
- L4: a bracket on the L column from 2 to 9 labelled "L = 2 … 9". Numbers: 2, 9.
- L5: big count "8", choice C turns green with ✓. Chime at line end.

### sol2 (chapter "Solution 2: one seed pair"), 6 lines
- L1: rows `F = 8L`, `number = 80L + L = 81L` (two rows: `number = 80L + L`, then `number = 81L`). Numbers: 8, 80, 81.
- L2: rows `new = 100L + 8L`, `new = 108L`. Numbers: 100, 8, 108.
- L3: tiles 0 8 1 hop to 1 0 8 (the seed pair, greyed "081" since it isn't three-digit). Numbers: 1, 081, 108.
- L4: `× 2`: 162 → 216; `× 9`: 729 → 972. Numbers: 2, 162, 216, 9, 729, 972.
- L5: `× 10`: 810 with its 0 tile red (ends in 0, struck). Then a bracket "× 2 … × 9". Numbers: 10, 810, 0, 2, 9.
- L6: "When to use it" pill: "One rule links the digits → find the smallest case, then scale up". No numbers.

### traps (chapter "Common traps"), 6 lines
One red card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed.
- L1–L2 (D, 9): tiles 0 8 1 with the front "08" circled; then `081 = 81` and tag "two-digit". Numbers: 9, 1, 08, 081, 81.
- L3 (E, 10): row "L = 0, 1, 2, …, 9 → 10 values", then L = 0 struck. Numbers: 10, 0.
- L4 (B, 7): row `9 − 2 = 7` struck; green row `9 − 2 + 1 = 8` ("count both ends"). Numbers: 7, 9, 2, 8.
- L5–L6 (A, 1): the 162 row alone, then the list unrolls to 729. Numbers L5: 1, 162. L6: 729.

### variant (chapter "Your turn: four digits"), 3 lines
Four tiles F F F L with the hop arrow. L1: "4-digit, ones digit ≠ 0". L2: "× 7/4" badge. L3: "How many?".
Numbers: 0, 7/4. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Four digits: the answer"), 7 lines
- L1: rows `old = 10F + L`, `new = 1000L + F` (F has 3 digits). Numbers: 3, 10, 1000.
- L2: row `4 × new = 7 × old`, then `4000L + 4F = 70F + 7L`. Numbers: 4, 7, 4000, 70.
- L3: row `3993L = 66F`. Numbers: 3993, 66.
- L4: row `÷ 33` then `121L = 2F`. Numbers: 33, 121, 2.
- L5: row `F = 121L / 2` (as `\dfrac{121L}{2}`) and "L even: 2, 4, 6, 8". Numbers: 121, 2, 4, 6, 8.
- L6: list 1212, 2424, 3636, 4848 stepping in. Numbers: those four.
- L7: green badge "4 numbers". Chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: card "Write the number by place value, before and after the move." Text + blank tiles only, no numbers.
- L2: card "The ratio becomes one rule linking the digits: F = 8L". Numbers: 8.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep those digits moving!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"A Third Bigger?"** (no words shared with the title). Figure: the 385 → 538 tile
hop (big curved arrow carrying the 5 to the front), and a "× 4/3 ?" badge. Never 8, no choice row, no 81/F = 8L.

## Title + thumb pairs (picked #1)
1. `Last Digit to the Front: 4/3 as Large? | AMC 8 Number Theory` (60) + "A Third Bigger?"
2. `385 Becomes 538. Which Grow by 4/3? | AMC 8 Number Theory` (57) + "Hop the Ones Digit?"
3. `Move the Ones Digit, Grow by a Third? | AMC 8 Number Theory` (59) + "×4/3, How Many?"
4. `Arjun's Digit Hop: 4/3 as Large? | AMC 8 Number Theory` (54) + "Count Them All?"
5. `Ones Digit Up Front, 4/3 as Big? | AMC 8 Place Value` (52) + "Grows by a Third?"
#1 beat #2: it states the move in the words a searcher types ("last digit to the front") and still fits 60; #2's hook
needs the example to make sense.

## meta.json
Already written at `videos/2026-12-01-last-digit-up-front/meta.json`; add the chapter lines from tts.py to the description.
