# Build brief: 2026-12-14-thousand-divisors-zeros

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-634` (difficulty 5). Answer **24** (choice D,
index 3). Variant (divisors of 100) answer **9**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: keep visuals different.** `2026-12-01-divisor-product-fourth` (and older `2026-11-16-divisor-product-n6`,
`2026-11-24-pairing`) also pair divisors whose product is n. This video's own visual language: (1) a **paper strip** of the
16 divisors that **folds in half** so the ends meet (Solution 1), (2) a **4×4 grid** of 2^a·5^b (Solution 2). Do not draw
arcs/rainbows linking pairs over a number line, and do not reuse those videos' components or layouts.

**No figure.** The bank has no SVG. Nothing is drawn to scale, so there is no off-scale concern (no lengths or areas).

Bank prompt (verbatim on the question card): "How many zeros are at the end of the product of all the positive divisors of
\(1000\)?"
Choices (in this order, lettered A–E): 3, 8, 16, 24, 48.

Hook pattern: **real-world setup** (one story line, then the question): "Marisol lists every divisor of one thousand, then
dares herself to multiply them all." It makes no size claim and names no method. One line, 14 words.

## Global rules
- Never show 24, 10²⁴, 1000⁸, "8 pairs", "× 3 zeros", a ✓ on D, or the fold before sol1-zeros. "16 divisors" first appears in
  sol1-list L1. The pre-pause scenes (intro, question, asked, try1) never show the full divisor list, a count of divisors,
  any pairing, 2³·5³ or a grid.
- 24 first appears (and chip D turns green #21c45d with ✓) at sol1-zeros L4 "Twenty-four zeros!". L3 "So the product
  ends in…" shows `1 000…000` with the zero count hidden ("? zeros").
- Never show the variant answer 9, "10 to the ninth", or the leftover 10 before variant-answer L3/L5. The variant and try2
  cards show only the variant question (no choices). 9 appears first at variant-answer L5 "Nine zeros!".
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, one idea per row, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction
  (none needed). Never chain equations (`1000×1000=…=…`): one `=` per row.
- Answer reveals (sol1-zeros L4, variant-answer L5): chime at the END of the line, one strong motion beat (shotcraft card).
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`. Twos in primary green `#0cc281`, fives in
  secondary violet `#7b61ff` everywhere (strip highlights, grid axes, counters).

## Shared visual: the divisor strip
A long paper strip (rounded rect, pale cream, soft shadow) of 16 cells, ~105 px wide each, centered, y ≈ 300:
`1 | 2 | 4 | 5 | 8 | 10 | 20 | 25 | 40 | 50 | 100 | 125 | 200 | 250 | 500 | 1000` (64 px numbers; 3- and 4-digit numbers
at 52 px so they fit). Multiplication dots "×" between cells are small and grey.

## Scenes (visuals per line)
**intro** (figure from frame 0). A cartoon-free title-less stage: a paper strip that reads
`1 × 2 × 4 × 5 × 8 × … × 1000 = ?` (ellipsis cell in the middle; NOT all 16 divisors), with a small name tag "Marisol"
above its left end. The strip unrolls left to right during L1. A big "?" pulses after "=".

**question** (L1 "Hi, I'm Vantee."): at the START of this scene (≤ 6 s into the video) the full question card (verbatim
prompt, KaTeX 1000) slides in at top, and the choice row (five chips A 3, B 8, C 16, D 24, E 48) sits under it, both fully
on screen by ~8 s. The strip from the intro shrinks to y ≈ 640. L2–L3: underline "all the positive divisors" then "zeros
at the end" in the prompt. L4: chips pulse one by one as they are read.

**asked** L1: two example chips pop below the card: `1000 ÷ 8 = 125` and `1000 ÷ 125 = 8`, "no remainder" tag. (Only 8 and
125 here: they are said.) L2: big `1000` with its three trailing zeros boxed in green, label "3 zeros"; then a faint giant
"product = ?…000" with "how many zeros?".

**try1** pause card: question card + choice row, `<Countdown seconds={5}>`.

**sol1-list** (chapter "Solution 1: fold the list in half") L1: counter "16 divisors" top right; the empty 16-cell strip
appears. L2: cells 1–8 fill with 1, 2, 4, 5, 8, 10, 20, 25. L3: cells 9–16 fill with 40 … 1000.

**sol1-fold** L1: the strip **folds at its middle** (3D-ish crease between 25 and 40): the right half flips under and
back, so 1000 lands below 1, 500 below 2, … 40 below 25. Result: two rows of 8, top `1 2 4 5 8 10 20 25`, bottom
`1000 500 250 200 125 100 50 40`. Never animate through a state where numbers overlap unreadably: flip as one rigid panel.
L2: column 1 and column 2 glow; under each, `= 1000` (1×1000, 2×500). L3: columns 3–5 glow (4×250, 5×200, 8×125), `= 1000`
under each. L4: columns 6–8 (10×100, 20×50, 25×40), `= 1000`; all eight `1000`s now in a row underneath. L5: one equation
row: `partner = 1000 ÷ divisor` (example cell 8 ↔ 125 highlighted).

**sol1-zeros** L1: the eight `1000`s slide together into `1000 × 1000 × … × 1000` with a brace "8 pairs", then the row
`product = 1000⁸`. L2: each 1000 shows its "000" in green, the zero groups fly into one long tail one group at a time
(eight groups, counter "3 zeros each"); do NOT show the total count yet. L3: `1 000 000 … 000` with "? zeros". L4: counter
lands on **24 zeros**, chip D goes green ✓ (chime at end of line).

**sol2-tens** (chapter "Solution 2: count the twos and fives") L1: `10 = 2 × 5` (2 green, 5 violet). L2: chips 8 and 125
side by side, a red-outlined "no zeros" tag on each. L3: `8 × 125 = 1000`, then 8 splits into 2·2·2 (green) and 125 into
5·5·5 (violet), three 2-5 pairs bracket into three tens.

**sol2-grid** L1: `1000 = 2³ × 5³`; then `divisor = 2^a × 5^b`. L2: a 4×4 grid (cells ~150 px). Columns labelled 2⁰ 2¹ 2² 2³
(green, top), rows 5⁰ 5¹ 5² 5³ (violet, left). Each cell shows its divisor (1, 2, 4, 8 / 5, 10, 20, 40 / 25, 50, 100, 200 /
125, 250, 500, 1000). Counter "16 boxes". L3: column 2⁰ dims with "0 twos"; column 2¹ glows, each of its 4 cells gets one
green "2" badge. L4: column 2² cells get "2" badges ×2, column 2³ ×3; row under the grid: `4 × (0 + 1 + 2 + 3)`. L5:
`0 + 1 + 2 + 3 = 6`, then on its own row `4 × 6 = 24` "twos" (green). L6: rows glow the same way, "24 fives" (violet).
L7: green and violet badges pair off into tens; row `product = 10²⁴` (one `=`). L8: small aside card "twos ≠ fives?"
L9: card text "count each kind → zeros = the smaller count" (no example numbers on screen; none are said).

**traps** (chapter "Common traps") each line: a red-bordered trap card with the chip on the left.
L1 A 3: `1000` with its 3 zeros boxed, "only 1 of 16 divisors". L2 B 8: "8 pairs" crossed to "8 pairs × 3 zeros".
L3 C 16: "16 divisors" vs "zeros". L4 E 48: `1000¹⁶` (sixteen 1000s). L5: two divisor chips bracket into one 1000; then
`48 = 2 × 24` "every 1000 counted twice". Keep D green ✓ in the chip column throughout.

**variant** (chapter "Your turn: one hundred") L1–L2: variant card "Multiply all the positive divisors of 100. How many zeros
are at the end of that product?" No choices. **try2**: same card + `<Countdown seconds={5}>`.

**variant-answer** (chapter "One hundred: the answer") L1: a 9-cell strip `1 2 4 5 10 20 25 50 100`. L2: fold: 100 under 1,
50 under 2, 25 under 4, 20 under 5; `= 100` under each. L3: the middle cell 10 stays alone, highlighted gold, with a
self-loop arrow "partner = 10" and `10 × 10 = 100`. L4: rows `product = 100⁴ × 10`, then "8 zeros + 1 more" (no total).
L5: **9 zeros** (chime at end).

**recap** (chapter "Recap") L1: the folded strip (small) + "every pair → the number". L2: rule card: "product = number ^
(divisors ÷ 2)", then "count the tens". L3: `<SignOff start={at(scene, 2, 0.1)} text="Next time you meet a big number, fold its divisor list in half. Happy folding!" />`

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"One Giant Product"**. Figure: the intro strip `1 × 2 × 4 × 5 × … × 1000 = ?` big,
the "?" in red. No answer, no choices, no captions.

## Title + thumb-hook options
1. "1000's Divisors Multiplied: How Many Zeros? | AMC 8 Factors" (59) + "One Giant Product" ← picked
2. "Every Divisor of 1000, Multiplied: Zeros? | AMC 8 Number Theory" (63, too long) + "Count the Tail"
3. "Multiply 1000's Divisors. Zeros at the End? | AMC 8 Factors" + "1 × 2 × 4 × … ?"
4. "All 1000's Divisors Multiplied: Zeros? | AMC 8 Number Theory" (60) + "How Long Is the Tail?"
5. "Think It's 48 Zeros? | AMC 8 Factors" + "1000's Divisors" (trap-first; not this video's hook pattern)
Picked 1: the number, the action and the question in the first 40 chars; "Factors" is what parents type and keeps it ≤ 60;
runner-up 4 has a vaguer hook ("Zeros?").
