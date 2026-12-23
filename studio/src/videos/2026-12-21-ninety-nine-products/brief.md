# Build brief: 2026-12-21-ninety-nine-products

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-476` (difficulty 5). Answer **3** (second
choice, index 1, "Choice B"). Variant (1×2 + 2×3 + … + 49×50, divided by 9) answer **7**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for 8 lines (math-style captions). Line numbers below
are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin (same topic only, NOT the same problem): `2026-11-12-sum-formulas` (AMC 10 Core Formula: sums of odds, squares,
cubes) and, in this batch, `2026-12-21-seventy-digit-sum` (remainders of powers in repeating "laps/strips"). Keep visuals
different: no L-shaped block layers, no triangle-of-numbers stacks (sum-formulas), and no horizontal remainder "strip with
laps" (seventy-digit-sum). Here the repeat is shown as a **9-column grid of remainder chips, one row per block** (below).

**No figure.** The bank has no SVG; nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "What is the remainder when \(1 \times 2 + 2 \times 3 + 3 \times 4 + \cdots + 99 \times 100\) is divided by \(9\)?"
Choices (in this order, lettered A–E as usual): 0, 3, 5, 6, 8.

Hook pattern: **direct challenge to the viewer** (a plain question, intro L1). Henrietta is a story label only (the bank
prompt names nobody). No size claim, no method named, no choice ruled out.

## Global rules
- Full question card AND the choice row on screen by ~8 s (question L2–L4; the card can appear on question L1).
- Never show 3 as "the answer", a ✓ on the 3 chip, "66", "63", "7 nines" or "eleven blocks" before sol1-sum. The term
  remainder "12 leaves 3" (sol1-key L3) is just one term's remainder: show it as a small chip, never near the choice row.
- No "333,300", "33 × 100 × 101" or "÷ 3" before sol2.
- Never show the variant's answer 7, "43", "13" or "5 blocks" before variant-answer. The variant and try2 cards show only
  the variant sum (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac` if any fraction
  (none needed), never `\tfrac`. No chained false equations (never `11 × 6 = 66 − 63 = 3`: split into rows).
- No "mod", no "≡", no Σ on screen. Use "leaves", "remainder", "+", "×", "−", "=".
- Answer reveals (sol1-sum L6, variant-answer L4): chime at the END of the line; the strong motion beat goes there.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`. Remainder chips: teal `#0cc281`
  fill-outline; zero chips grey.

## Shared visual: the remainder grid
A 9-column grid. Column headers (small, grey) are the terms `1×2, 2×3, …, 9×10` for row 1; each cell holds a round
remainder chip (~84 px). Row 1 = block 1. Reuse it (scaled) in sol1-sum, traps and variant-answer.
Block 1 remainders, in order: 2, 6, 3, 2, 3, 6, 2, 0, 0 (sum 24).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the sum written big across the stage, `1×2 + 2×3 + 3×4 + ⋯ + 99×100`, with a "÷ 9" badge and a "? left over"
tag beside it. A small name tag "Henrietta's sum". Numbers: 9, 99 (the sum's terms are on screen as the figure).

### question, 4 lines
The sum shrinks to the top of the question card; the full prompt card appears on L1 ("Hi, I'm Vantee.").
- L2: highlight the sum on the card, term by term (1×2, 2×3, then ⋯, then 99×100).
- L3: highlight "divided by 9" and "remainder".
- L4: the five choice chips A–E slide in as said: 0, 3, 5, 6, 8.

### asked, 2 lines
Right panel "What we know".
- L1: row "each term = n × (n + 1)", with 1×2 and 99×100 tagged "first" / "last"; a brace under the first factors
  "1 to 99 → 99 terms". Numbers: 1, 99.
- L2: row "Goal: what's left after taking out all the 9s". Numbers: 9.

### try1 (pause, hold 5)
PauseCard + `<Countdown seconds={5}>`, the prompt card and choice chips still visible, calm.

### sol1-key (chapter "Solution 1: remainders in blocks"), 3 lines
- L1: a rule card: "A sum leaves the same remainder as the sum of its terms' remainders." No numbers.
- L2: grid row 1 starts filling: `1×2 = 2` → chip 2; `2×3 = 6` → chip 6. Numbers: 1, 2, 2, 3, 6.
- L3: `3×4 = 12` → chip 3 (small "12 → leaves 3" note); `4×5 = 20` → chip 2. Numbers: 3, 4, 12, 3, 4, 5, 20, 2.

### sol1-block, 4 lines
- L1: chips for 5×6, 6×7, 7×8: show `30 → 3`, `42 → 6`, `56 → 2`. Numbers: 30, 3, 42, 6, 56, 2.
- L2: `8×9 = 72 = 8 × 9` and `9×10 = 90 = 10 × 9` → grey chips 0, 0. Numbers: 8, 9, 72, 10, 90, 0.
- L3: row 2 begins: `10×11 = 110` → chip 2, with an arrow back to row 1's first chip 2 ("same!"). Numbers: 10, 11, 110, 2.
- L4: two match pills "10 ↔ 1", "11 ↔ 2" (same remainder by 9); then row 2 ghosts in, identical to row 1, with a
  "repeats every 9 terms" bracket. Numbers: 10, 1, 11, 2, 9.

### sol1-sum, 6 lines
- L1: row 1 chips pulse one by one as read; a sum pill `= 24` at the row's end. Numbers: the 9 remainders, 24.
- L2: rows `24 = 2 × 9 + 6` and "each block leaves 6" (a 6 tag on the row end). Numbers: 24, 2, 9, 6.
- L3: the grid grows to 11 rows (stack quickly, a ×11 counter, compact rows; slide one row down repeatedly with faint
  ghosts, don't pop 11 rows at once). Row `99 = 11 × 9`. Numbers: 99, 11, 9.
- L4: every row's 6 tag lights up; row `11 × 6 = 66`. Numbers: 11, 6, 66.
- L5: row `66 − 63 = ?` with `63 = 7 × 9` under it. Numbers: 7, 9, 63. (Don't show the result yet.)
- L6: `= 3` lands; the 3 chip (choice B) in the choice row turns green with a ✓. Chime at line end. Numbers: 3.

### sol2 (chapter "Solution 2: the stacking pattern"), 8 lines
Left column "neighbor products" (1×2, 2×3, 3×4 as tiles), right column "three neighbors".
- L1: `1 × 2 × 3 = 6`. Numbers: 3, 2, 1, 2, 3, 6.
- L2: `3 × (1×2 + 2×3) = 3 × 8 = 24` split into two rows: `1×2 + 2×3 = 8`, `3 × 8 = 24`; then `= 2 × 3 × 4`.
  Numbers: 3, 2, 8, 24, 4.
- L3: `3 × 12 = 36`, `24 + 36 = 60`, `60 = 3 × 4 × 5`. Numbers: 3, 12, 24, 36, 60, 4, 5.
- L4 (the aha, one motion beat): `3×4×5` and `2×3×4` stacked, the shared `3×4` highlighted in purple `#7b61ff` in both;
  then `5 − 2 = 3`, so the step adds `3 × (3×4)`: three copies of the new term. Numbers: 3, 4, 5, 2.
- L5: `3 × (whole sum) = 99 × 100 × 101`. Numbers: 3, 99, 100, 101.
- L6: `whole sum = 33 × 100 × 101` (99 ÷ 3 = 33 shown as a small cancel), then `= 333,300`. Numbers: 3, 33, 100, 101, 333,300.
- L7: `3 + 3 + 3 + 3 = 12`, `12 = 9 + 3` → green "3, same answer". Numbers: 12, 3.
- L8: a "When to use it" pill: "each term = two neighbors multiplied". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value and letter (A: 0, D: 6, C: 5, E: 8). The voiced card is full
opacity, others dimmed.
- L1 (0, A): mini grid with 9 rows; `9 × 6 = 54`, `54 = 6 × 9` → leaves 0. Numbers: 0, 9, 11, 6, 54.
- L2 (0, again): `99 × 100 × 101` with 99 circled, "99 is a multiple of 9 → leaves 0?" Numbers: 0, 99, 9.
- L3: strike the "leaves 0?" guess (a trap claim, so the strike is right), then `÷ 3 → 33 × 100 × 101`, and "33 is not a
  multiple of 9". Numbers: 3, 33, 9.
- L4 (6, D): one row of the grid, `24 → leaves 6`, with "only 1 block of 11" tag. Numbers: 6, 24.
- L5 (5, C): a row "last number 100 → 100 terms?" Numbers: 5, 100.
- L6: an extra chip after the 11 rows: `100 × 101 → leaves 2` (don't write 10100: it isn't spoken), `66 + 2 = 68`,
  `68 → leaves 5`. Numbers: 100, 101, 2, 66, 68, 5.
- L7 (8, E): a grey card "8: no slip lands here". Numbers: 8.

### variant (chapter "Your turn: a shorter sum"), 2 lines
Variant card: `1×2 + 2×3 + ⋯ + 49×50` big, "÷ 9" badge, "remainder?". L1 highlights `49×50`; L2 the "÷ 9".
Numbers: 49, 50, 9. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A shorter sum: the answer"), 4 lines
- L1: grid: 5 full rows + a short 6th row of 4 cells; rows `5 × 9 = 45`, `49 = 45 + 4`. Numbers: 49, 5, 9, 45, 4.
- L2: the 5 rows' 6 tags → `5 × 6 = 30`; the 4 extra chips 2, 6, 3, 2 → `2 + 6 + 3 + 2 = 13`. Numbers: 5, 6, 30, 4, 2, 3, 13.
- L3: `30 + 13 = 43`, `4 × 9 = 36`, row `43 − 36 = ?`. Numbers: 30, 13, 43, 4, 9, 36.
- L4: `= 7`, green "7" badge. Chime at line end. Numbers: 7.

### recap (chapter "Recap"), 3 lines
- L1: card "Remainders can repeat in blocks: find one block, then count blocks and extras." No numbers.
- L2: card `3 × (1×2 + 2×3 + ⋯ + n(n+1)) = n(n+1)(n+2)` (the caption shows the same). Numbers: 3, 1, 2, n.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Hunt for the repeating block in the next long sum you meet. Stay sharp!" />`.

## Title + thumb options (pick: 1)
1. `1×2 + 2×3 + … + 99×100 ÷ 9: Remainder? | AMC 8 Number Theory` (60) — thumb **"What's Left Over?"**
2. `99 Products Added Up: What's Left Over? | AMC 8 Remainders` (58) — thumb "Split Into 9s?"
3. `Remainder of 1×2 + 2×3 + … + 99×100 | AMC 8 Remainders` (54) — thumb "Too Big to Add?"
4. `Henrietta's Giant Sum ÷ 9: Remainder? | AMC 8 Number Theory` — thumb "99 Products!"
5. `Sum of 99 Neighbor Products ÷ 9 | AMC 8 Number Theory` — thumb "Leftover?"
Why 1 beat 2: the exact expression is what a parent/kid types into search ("1x2+2x3+...+99x100 remainder"), and
"remainder" + "number theory" both sit in the title; 2 hides the problem.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"What's Left Over?"**. Figure: the sum `1×2 + 2×3 + ⋯ + 99×100` big on two
lines with a "÷ 9" badge, and a row of 9 empty remainder chips with "?" marks. Never 3, no choice row, no grid values.
