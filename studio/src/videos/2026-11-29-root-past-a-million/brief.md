# Build brief: 2026-11-29-root-past-a-million

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-734` (difficulty 5). Answer **0.00005**
(choice B, index 1). True value 0.0000499999988 (a hair under). Variant (√10,000.2 − 100) answer **about 0.001**
(one thousandth, a hair under).
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and almost every line with a decimal or "million" has a hand-written
`captions` override (tts.py's auto digits can't do "zero point zero zero zero zero five"). Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Which is closest to \(\sqrt{1{,}000{,}000.1} - 1000\)?"
Choices (in this order, lettered A–E): 0, 0.00005, 0.0005, 0.1, 0.3.

Hook pattern: **question** ("Take the square root of one million point one, then subtract a thousand. What's left?").
Not trap-first (the tempting trap 0 is the choice next to the answer). No size claim, names no method, rules out no choice.

## Global rules
- Full question card AND the choice row (A–E) on screen by ~8 s: the card comes in on question L1 ("Hi, I'm Vantee."),
  the choice chips by question L3 at the latest (one per value as it's said).
- Never show 0.00005 as a result, a ✓ on chip B, "2000 × d", "0.1 ÷ 2000", strips, or the grown square before
  sol1-strips L8. The pre-pause scenes (intro, question, asked, try1) show only the expression, the prompt and the chips.
- Never show the variant's 0.001, "200", "0.2 ÷ 200" before variant-answer L3 (0.001 itself only on L4).
  The variant and try2 cards show only the expression √10,000.2 − 100 = ? (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Decimals: write them with all zeros, right-aligned on the decimal point whenever two or more stack (place-value
  columns: the key visual of this video). Use a thin vertical guide on the decimal point when stacking.
- Numbers ≥ 48 px, KaTeX ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions. Thousands separators
  in KaTeX: `1{,}000{,}000.1`.
- `d` is the extra bit of the side: always italic, secondary `#7b61ff`.
- Answer reveals (sol1-strips L8, variant-answer L4): chime at the END of the line; the big motion beat is sol1-strips L8.
- Trap cards use error red `#ef4343`; the correct choice uses success `#21c45d`.

## Shared figure: the growing square (OFF-SCALE on purpose)
The true strip width is d/1000 = 5 × 10⁻⁸ of the side: invisible. Draw it exaggerated and say nothing about scale:
- Old square (side "1000"): x 260–860, y 160–760 (600 px), fill pale teal `#0cc281` at 15%, outline teal, label
  "1000" on the bottom edge and the left edge, area label "1,000,000" centered.
- Strips: right strip x 860–910, y 160–760 (50 px wide, purple 35%); bottom strip x 260–860, y 760–810 (same);
  corner x 860–910, y 760–810 (amber `#f5a524`, 60%). Width labels "d" (purple) on the strip ends. Length labels
  "1000" stay from the square.
- It appears only after the pause, so no length on it can act as a ruler for the answer. Equations go on the right
  (x ≥ 1000).
- Variant reuse: same picture, labels "100" / "10,000" / "d".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: big expression `\sqrt{1{,}000{,}000.1} - 1000 = \,?` centered (≈ 110 px), "?" in purple, gently pulsing.
Numbers: 1,000,000.1, 1000. No choices yet.

### question, 3 lines
- L1 ("Hi, I'm Vantee."): expression slides up (scale 0.7, y ≈ 190); prompt card fades in under it.
- L2: highlight "closest" and the expression in the prompt. Numbers: 1,000,000.1, 1000.
- L3: five choice chips A–E slide in one per spoken value: 0, 0.00005, 0.0005, 0.1, 0.3 (written with every zero).
  By ~8 s the whole card + chips are on screen.

### asked, 2 lines
Right panel "What we know".
- L1: row `1000 \times 1000 = 1{,}000{,}000`; then a goal row "How far is √1,000,000.1 from 1000?". Numbers: 1,000,000, 1000.
- L2: a "No calculator" pill; the chip values restack right-aligned on their decimal points (place-value columns) with
  a column header "tenths · hundredths · thousandths · ten-thousandths · hundred-thousandths" in small grey. No new numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt + chips visible, calm.

### sol1-square (chapter "Solution 1: grow the square"), 4 lines
- L1: a "square ↔ √" note: `(\sqrt{x})^2 = x`. No numbers.
- L2: draw the old square (see Shared figure) with "1000" on two sides, then "1,000,000" inside; row
  `1000 \times 1000 = 1{,}000{,}000`. Numbers: 1000, 1,000,000.
- L3: row "target area: 1,000,000.1" and `1{,}000{,}000.1 - 1{,}000{,}000 = 0.1` ("one tenth more"). Numbers: 1,000,000.1, 0.1.
- L4: the side label becomes `1000 + d` on both edges (d in purple); row `d = \sqrt{1{,}000{,}000.1} - 1000`. Numbers: 1000.

### sol1-strips, 8 lines
- L1: strips grow out (right then bottom), then the corner pops. Labels "strip", "strip", "corner". Numbers: none new (2 is said as "two strips": show the two strips).
- L2: label the strips `1000 \times d` each; row `2 \times 1000 \times d = 2000\,d`. Numbers: 1000, 2, 2000.
- L3: corner label `d \times d`, then the corner dims (grey, "tiny, set aside"). No new numbers.
- L4: row `2000\,d \approx 0.1` (the strips light up). Numbers: 2000, 0.1.
- L5: row `d \approx \dfrac{0.1}{2000}`, then `\dfrac{0.1}{2} = 0.05`. Numbers: 0.1, 2000, 2, 0.05.
- L6: `0.05 \div 1000`: animate the decimal point hopping three places left over place-value boxes
  (0.05 → 0.0005 → 0.00005 shown only as hops of the point; label the hop count 1, 2, 3). Numbers: 1000, 3.
- L7: row `d \approx` with an empty box. No new numbers.
- L8: box fills `0.00005` (big, green); chip B turns green with a ✓ (strong motion beat), chime at line end.
  Numbers: 0.00005.

### sol1-check, 2 lines
- L1: `2000 \times 0.00005 = 0.1` ✓. Numbers: 2000, 0.00005, 0.1.
- L2: corner glows amber again: "adds a hair" → row `d` "a hair less than 0.00005"; chip B pulses, others dimmed.
  Numbers: 0.00005 (already shown). (verify.py: true gap 0.0000499999988.)

### sol2 (chapter "Solution 2: multiply by the sum"), 8 lines
Equations centered. The narration says "the root": always write `\sqrt{1{,}000{,}000.1}` in full (no new letter); scale
the row down rather than abbreviate.
- L1: `(\sqrt{1{,}000{,}000.1} - 1000)` (purple "gap" tag) `\times (\sqrt{1{,}000{,}000.1} + 1000)` (teal "sum" tag). Numbers: 1000.
- L2: card `(a - b)(a + b) = a^2 - b^2` in words: "difference × sum = first² − second²". No numbers.
- L3: `5 - 3 = 2`, `5 + 3 = 8`, `2 \times 8 = 16`. Numbers: 5, 3, 2, 8, 16.
- L4: `5^2 - 3^2 = 25 - 9 = 16` ✓. Numbers: 5, 3, 25, 9, 16.
- L5: `1{,}000{,}000.1 - 1{,}000{,}000 = 0.1` under the L1 row. Numbers: 1,000,000.1, 1000, 1,000,000, 0.1.
- L6: `\text{gap} \times \text{sum} = 0.1`; `\text{sum} > 1000 + 1000`. Numbers: 0.1, 1000.
- L7: `\text{gap} = \dfrac{0.1}{\text{a bit over } 2000}` → "a hair under 0.00005". Numbers: 0.1, 2000, 0.00005.
- L8: "When to use it" pill: "√(number) − a whole number, too close to call". No numbers.

### traps (chapter "Common traps"), 9 lines
One red trap card per wrong choice, headed by its chip (letter + value); voiced card full opacity, others dimmed.
- L1–L2 (A, 0): `\sqrt{1{,}000{,}000.1} \approx 1000` → `1000 - 1000 = 0`; L2: `1000^2 = 1{,}000{,}000 \ne 1{,}000{,}000.1`,
  the 0 struck. Numbers L1: 0, 1000. L2: 1000, 1,000,000, 1,000,000.1, 0.
- L3–L4 (D, 0.1): `+0.1` inside → `+0.1` outside? `1000.1`; L4: `1000.1^2 > 1{,}000{,}200` "way too big", strike.
  Numbers L3: 0.1. L4: 1000.1, 1,000,200.
- L5–L7 (E, 0.3): `\sqrt{1{,}000{,}000} + \sqrt{0.1}`; L6: `\sqrt{0.1} \approx 0.316` then a red ✗ on
  `\sqrt{a + b} = \sqrt{a} + \sqrt{b}`; L7: `\sqrt{9 + 16} = \sqrt{25} = 5` vs `\sqrt{9} + \sqrt{16} = 3 + 4 = 7` (5 ≠ 7).
  Numbers L5: 0.3, 1,000,000, 0.1. L6: 0.316. L7: 9, 16, 5, 3, 4, 7 (25 is on screen but not said: write
  `\sqrt{9+16} = 5`, without the 25).
- L8–L9 (C, 0.0005): `\dfrac{1}{2000} = 0.0005` with the 1 red and a note "not 0.1"; L9: `1000.0005^2 \approx 1{,}000{,}001`
  "a whole 1 extra", strike. Numbers L8: 0.0005, 1, 0.1, 2000. L9: 1000.0005, 1,000,001, 1.

### variant (chapter "Your turn: a smaller root"), 2 lines
Big `\sqrt{10{,}000.2} - 100 = \,?`. L1 shows `\sqrt{10{,}000.2}`; L2 adds `- 100 = ?`. Numbers: 10,000.2, 100.

### try2 (pause, hold 5)
PauseCard over the variant expression. Countdown 5.

### variant-answer (chapter "A smaller root: the answer"), 5 lines
Reuse the growing square, labels 100 / 10,000.
- L1: `100^2 = 10{,}000`, extra `0.2`. Numbers: 100, 10,000, 0.2.
- L2: strips appear, `2 \times 100 \times d = 200\,d \approx 0.2`. Numbers: 2, 100, 200.
- L3: `d \approx \dfrac{0.2}{200}` with an empty box. Numbers: 0.2, 200.
- L4: box fills `0.001` (green), chime at line end. Numbers: 0.001.
- L5: "one thousandth", the corner glows: "a hair less". No new numbers.

### recap (chapter "Recap"), 3 lines
- L1: card `\sqrt{N} - k = \dfrac{N - k^2}{\sqrt{N} + k}` with word labels: "gap = extra under the root ÷ (root + whole number)".
- L2: card "small extra → sum ≈ 2 × whole number, gap ≈ extra ÷ (2 × whole number)". Numbers: 2 (said "twice", "double").
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy estimating!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"No Calculator!"**. Figure: the expression `\sqrt{1{,}000{,}000.1} - 1000` big, with
a purple "= ?" and the small old square + exaggerated strips behind it (no labels on d). Never 0.00005, no choice row.

## Title candidates (title | thumb hook)
1. √1,000,000.1 − 1000: What's Left? | AMC 8 Square Roots — "No Calculator!"  **(picked)**
2. How Far Is √1,000,000.1 From 1000? | AMC 8 Square Roots — "Count the Zeros"
3. A Root Just Past a Million: How Close? | AMC 8 Estimation — "Minus 1000 = ?"
4. Square Root Minus 1000: Which Is Closest? | AMC 8 Estimation — "Tiny Decimals"
5. Subtract 1000 From √1,000,000.1 | AMC 8 Square Roots — "What's Left?"
Pick 1 over 2: the exact expression is what a searcher pastes, and "What's Left?" matches the spoken hook; 2's
"How Far" is weaker as a curiosity hook. Thumb "No Calculator!" shares no word with the title.

## meta.json
Written at `videos/2026-11-29-root-past-a-million/meta.json` (builder adds the chapter lines + "Sound effects: Freesound (CC0).").
