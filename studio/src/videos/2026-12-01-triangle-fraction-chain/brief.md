# Build brief: 2026-12-01-triangle-fraction-chain

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c2-005` (difficulty 5). Answer **17/50**, choice **D**
(`correct_index` 3). Variant (1 − 1/4)(1 − 1/9)⋯(1 − 1/100) answer **11/20**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on and fraction lines carry `captions` overrides (1/3, 1 −, (N − 1)/N…).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG. This is an algebra / pattern video: the visuals are a chain of factor tiles, running-product
rows, and fraction rows whose tops and bottoms cancel. Nothing is to scale, so there is no off-scale concern. **Do not draw a
number line or bar showing the product's size before sol1 L9** (it would show the value ≈ 0.34 and rank the choices).

Bank prompt (verbatim on the question card): "The triangular numbers are \(1, 3, 6, 10, 15, \ldots\), and the \(100\)th one
is \(5050\). What is the value of \[\left(1 - \frac{1}{3}\right)\left(1 - \frac{1}{6}\right)\left(1 - \frac{1}{10}\right)\cdots\left(1 - \frac{1}{5050}\right)?\]"
Choices (in this order, lettered A–E): A 1/100, B 1/3, C 103/303, D 17/50, E 101/297. Render all fractions with `\dfrac`.

Hook pattern: **real-world setup + guess prompt** ("Noor multiplies fractions all the way out to five thousand fifty. Guess
what's left!"). No size claim, no method named, rules out no choice.

## Global rules
- Full question card (prompt + the product) AND the A–E choice row on screen by ~8 s: bring both in on question L1
  ("Hi, I'm Vantee."), choice row dimmed until question L5–L6 voice it.
- Never show 17/50, 102/300, (N + 2)/(3N), "34", a ✓ on D, or any decimal of the product before sol1 L9 (sol1 L8 shows
  `102/300` and `÷ 6` but NOT the result). The pre-pause scenes (intro, question, asked, try1) show no split fractions,
  no running products and no "cancel" marks.
- Never show the variant's answer 11/20, 1/10 or 11/2 before variant-answer L2/L3/L5 respectively; the variant and try2
  cards show only the variant product (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px (`\dfrac`, never `\tfrac`), longest row ends before x ≈ 1880. One idea per row.
  Never chain false equations: every `=` in a row must be true from its left neighbour (`2/3 × 5/6 = 10/18 = 5/9` is fine;
  `1 − 1/3 = 2/3 × 5/6` is not).
- Answer reveals (sol1 L9, variant-answer L5): chime at the END of the line, the strong motion beat.
- Trap cards use error red `#ef4343`; the correct value uses success `#21c45d`. "N" is the letter n in italic secondary
  `#7b61ff` in all general formulas.

## Shared visual: the factor chain
A row of factor tiles `(1 − 1/3)(1 − 1/6)(1 − 1/10) ⋯ (1 − 1/5050)` across the top (y ≈ 130, scale ~0.7 in solution
scenes). Under each of the first four tiles a small grey index label T₂, T₃, T₄, T₅ appears only in `asked` L2; the last tile
gets T₁₀₀.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the factor chain big (scale 1), center stage; the "⋯" pulses and the last tile `(1 − 1/5050)` glows on
"five thousand fifty". A "Guess first!" pill fades in on "Guess what's left!". Numbers: 5050.

### question, 6 lines
Chain slides up; the prompt card appears under it on L1 with the choice row (dim) below.
- L2: highlight "1, 3, 6, 10, 15" and "100th one is 5050" in the prompt. Numbers: 1, 3, 6, 10, 15, 100, 5050.
- L3: highlight the first three factors one by one. Numbers: 1, 3, 6, 10.
- L4: highlight the last factor. Numbers: 1, 5050.
- L5: choice chips A, B, C light up as voiced. L6: D, E. Numbers: the choice values.

### asked, 2 lines
Panel "What we know".
- L1: row `each factor = 1 − 1/(triangular number)`; arrows from the first tile to 3 and the last tile to 5050. Numbers: 1, 3, 5050.
- L2: index labels T₂ … T₁₀₀ under the tiles (see shared visual); row `2nd to 100th → 99 factors`. Numbers: 2, 100, 99.

### try1 (pause, hold 5)
PauseCard over prompt card + choice row; `<Countdown seconds={5}>`.

### sol1 (chapter "Solution 1: watch the running product"), 10 lines
Left column "running product", one row per step, built as spoken.
- L1: `1 − 1/3 = 2/3`. Numbers: 1, 3, 2.
- L2: `1 − 1/6 = 5/6`, then `2/3 × 5/6 = 10/18 = 5/9`. Numbers: 6, 5, 10, 18, 9.
- L3: `1 − 1/10 = 9/10` (small), `5/9 × 9/10 = 1/2` with the two 9s flashing as they cancel. Numbers: 9, 10, 1, 2.
- L4: `1 − 1/15 = 14/15` (small), `1/2 × 14/15 = 7/15`. Numbers: 14, 15, 7.
- L5: the four results move into one row: 2/3, 5/9, 1/2, 7/15; then 2/3 morphs to 4/6 and 1/2 to 6/12. Numbers: 2, 3, 4, 6, 1, 12.
- L6: row `4/6, 5/9, 6/12, 7/15`; tops highlighted with "+1" arrows between them, bottoms with "+3" arrows.
  Numbers: 4, 6, 5, 9, 12, 7, 15, 1, 3.
- L7: formula pill `stop at T_N → (N + 2)/(3N)`. Numbers: 2, 3.
- L8: `N = 100 → 102/300`, then `÷ 6` badges on top and bottom (no result yet). Numbers: 100, 102, 300, 6.
- L9: `102/300 = 17/50`, big green; D chip turns green with ✓ (chime at line end). Numbers: 17, 50.
- L10: "D ✓" stays; a yellow sticky note "pattern = guess… why?". No new numbers.

### sol2 (chapter "Solution 2: split every factor"), 9 lines
- L1: `T = n(n + 1)/2` written as "a number × the next one, ÷ 2"; example `10 = (4 × 5)/2`. Numbers: 10, 4, 5, 2.
- L2: `1 − 1/10 = 1 − 2/20 = 18/20`. Numbers: 1, 10, 2, 20, 18.
- L3: `18/20 = 3/4 × 6/5` (show 18 = 3 × 6 and 20 = 4 × 5 as small notes, the aha beat). Numbers: 18, 20, 3, 4, 6, 5.
- L4: general row `1 − 1/T_N = (N − 1)/N × (N + 2)/(N + 1)`. Numbers: 1, 2.
- L5: row of first parts in teal: `1/2 · 2/3 ⋯ 99/100` (no 3/4: it isn't said). Numbers: 1, 2, 3, 99, 100.
- L6: diagonal strike lines top-to-previous-bottom (2 with 2, 3 with 3, …); result `= 1/100`. Numbers: 1, 100.
- L7: row of second parts in purple: `4/3 · 5/4 ⋯ 102/101`. Numbers: 4, 3, 5, 102, 101.
- L8: strikes as before; `= 102/3 = 34`; then `1/100 × 34 = 17/50` (green, D ✓ pulses). Numbers: 102, 3, 34, 1, 100, 17, 50.
- L9: "When to use it" pill: "every factor splits into pieces that cancel in a chain". No numbers.

### traps (chapter "Common traps"), 7 lines
One red card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1–L2 (A 1/100): card shows the teal chain `= 1/100` alone, the purple chain greyed with "dropped?"; L2 the purple chain
  returns with `= 34` and a note `1/100 × 34 = 17/50`, `34 × too small`. Numbers L1: 1, 100. L2: 34.
- L3 (C 103/303): one extra red tile labelled T₁₀₁ (no 5151: unsaid) after the chain; row `stop at T₁₀₁ → 103/303`. Numbers: 103, 303, 101.
- L4 (E 101/297): last tile T₁₀₀ struck, chain ends at a tile labelled T₉₉ (no 4950: unsaid); row `stop at T₉₉ → 101/297`. Numbers: 101, 297, 99.
- L5: green row `T₂ … T₁₀₀` with "2nd" and "100th" tags. No new numbers beyond the ordinals.
- L6 (B 1/3): the formula (N + 2)/(3N) with an arrow "→ 1/3 if the chain runs forever" (no N counter: those numbers are
  unsaid). Numbers: 1, 3.
- L7: two rows `17/50 = 51/150` and `1/3 = 50/150`, the 51 vs 50 highlighted; 1/3 card struck (a trap value, strike is right).
  Numbers: 17, 50, 51, 150, 1, 3.

### variant (chapter "Your turn: square numbers"), 2 lines
Big product `(1 − 1/4)(1 − 1/9) ⋯ (1 − 1/100)`; L1 shows the first two tiles with "square numbers" tags (4 = 2², 9 = 3²);
L2 adds `⋯ (1 − 1/100)` and "= ?". Numbers L1: 1, 4, 9. L2: 1, 100. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Square numbers: the answer"), 5 lines
- L1: `1 − 1/N² = (N − 1)/N × (N + 1)/N`. Numbers: 1, 2.
- L2: teal row `1/2 · 2/3 ⋯ 9/10 = 1/10`. Numbers: 1, 2, 9, 10.
- L3: purple row `3/2 · 4/3 ⋯ 11/10 = 11/2`. Numbers: 3, 2, 11, 10.
- L4: `1/10 × 11/2 = ?`. Numbers: 1, 10, 11, 2.
- L5: `= 11/20`, green, chime at line end. Numbers: 11, 20.

### recap (chapter "Recap"), 3 lines
- L1: card "Split each factor into 2 simple fractions → chains cancel end to end". Numbers: 2.
- L2: card "Only the first and last pieces survive. Count your factors!". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Look for pieces that cancel. Happy multiplying!" />`
  (spoken: "Next time you see a long product, look for pieces that cancel. Happy multiplying!").

## Title + thumb pairs (picked: 1)
1. `(1 − 1/3)(1 − 1/6)⋯(1 − 1/5050) = ? | AMC 8 Telescoping` (55) + thumb **"What Survives?"**
2. `Multiply Out to 1/5050: What's Left? | AMC 8 Telescoping` (56) + "99 Factors. Guess?"
3. `99 Triangle Fractions Multiplied | AMC 8 Telescoping` (52) + "What's Left?"
4. `1 − 1/3, 1 − 1/6, … 1 − 1/5050: Product? | AMC 8 Patterns` (57) + "Guess the Product"
5. `Triangular Numbers, One Long Product | AMC 8 Telescoping` (56) + "Down to What?"
Pick 1 over 2: the problem's own numbers read as the puzzle at feed size (as in "1/4 + 2/10 + 4/82 + ⋯ = ?"), and
"telescoping" is the parent's search word; "What Survives?" teases the cancelling without naming it.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"What Survives?"**. Figure: the factor chain `(1 − 1/3)(1 − 1/6)(1 − 1/10) ⋯ (1 − 1/5050)`
big, in two rows if needed, the "⋯" in secondary purple. No split fractions, no cancel strikes, no 17/50, no choice row.

## Query test
"AMC 8 telescoping product" (title), "triangular numbers product fractions" (description line 1), "1 - 1/3 times 1 - 1/6"
(title).
