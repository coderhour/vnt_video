# Build brief: 2026-12-01-mirror-decimal-sum

App-first AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-149` (difficulty 5). Answer **45**
(second choice, index 1, choice B). Variant (sum of every 0.ABCABC… with A, B, C three different digits) answer **360**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for every decimal line. Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are stacked decimals (with an overline on the repeating block), a 10×10
digit-pair grid, place-value columns and equation rows. Nothing is drawn to a scale, so there is no off-scale concern.
The pre-pause examples (0.4747…, 0.1212…, 0.2121…, 0.3333…) say nothing about the total.

Bank prompt (verbatim on the question card): "What is the sum of all numbers \(0.\overline{ab}\), where \(a\) and \(b\) are
different digits?" Choices (in this order, lettered A–E): 40.5, 45, 49.5, 50, 90.

Hook pattern: **real-world setup** (Marisol lists every such decimal; "What's the grand total?"). No size claim, no choice ruled
out, no method named.

## LETTER COLLISION
The puzzle's digits are A and B (narration says capital A, B; the bank card uses italic lowercase *a*, *b*, keep the card verbatim).
The narration never says "choice A/B". On the choice row show the five values as chips **without letters**. Style the
digit letters italic in `#7b61ff` everywhere in equations.

## Global rules
- Full question card AND the choice-chip row on screen by ~8 s (question L1–L2 at the latest; chips slide in on L5 but
  must be placed by ~8 s: if L5 starts later, show the chips dimmed from question L2 and light them up on L5).
- Never show 45 as a result, a ✓ on the 45 chip, "45 pairs", or the number 45 at all before sol1-place L7. In sol1-place
  the digit total stays SYMBOLIC ("digit total" / `0 + 1 + 2 + … + 9`), never evaluated, until L7.
- Never show 90 (the count) before sol1-fraction L6. Never show the mirror idea, "= 1", or 0.9999… before sol2.
- Never show the variant's answer 360, "720", or "half" before variant-answer. The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions (never `\tfrac`).
  Repeating decimals: `0.\overline{47}` in KaTeX (captions already use "0.4747…").
- One equation per row, never chained (`9 × 45 × 11 = 4455` and `4455 ÷ 99 = 45` would be two rows; we don't show 4455 at all).
- Answer reveals (sol1-place L7, variant-answer L4): chime at the END of the line. Traps red `#ef4343`, correct green `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a notebook-style card "Marisol's list" with stacked decimals appearing one per ~0.4 s:
`0.\overline{47}`, `0.\overline{12}`, `0.\overline{90}`, `0.\overline{38}`, then "⋮", and a sum bar with "= ?" in purple.
Numbers on screen: only those decimals. No choices yet.

### question, 5 lines
Notebook shrinks to the left (scale 0.6). The prompt card appears on L1 ("Hi, I'm Vantee.").
- L2: highlight "different digits" in the prompt; two digit tiles A ≠ B appear.
- L3: under the tiles, `0.\overline{AB} = 0.ABABAB…` (letters purple).
- L4: highlight "sum of all numbers".
- L5: the five choice chips (no letters): 40.5, 45, 49.5, 50, 90, each lighting as it's said.

### asked, 2 lines
"What we know" panel.
- L1: row "no doubles": `0.\overline{33}` with a red strike (a number, not an equation). Numbers: 0.3333….
- L2: row "order matters": `0.\overline{12}` and `0.\overline{21}`, both with green ticks. Numbers: 0.1212…, 0.2121….

### try1 (pause, hold 5)
PauseCard, `<Countdown seconds={5}>`, prompt card + chips still visible, calm.

### sol1-fraction (chapter "Solution 1: add by place value"), 6 lines
- L1: title row "decimal → fraction". No numbers.
- L2: rows `N = 0.474747…` and `100N = 47.474747…`, aligned so the repeating tails sit one above the other.
- L3: subtract: tails fade out (cancel animation); rows `99N = 47` then `N = \dfrac{47}{99}`. Numbers: 99, 47.
- L4: general row `0.\overline{AB} = \dfrac{AB}{99}` (AB = the two-digit number, small note "AB = two-digit number").
- L5: a big sum sign: `\dfrac{\text{sum of all tops}}{99}`. Numbers: 99.
- L6: a 10×10 grid of two-digit "tops" 00–99 (rows = A, columns = B, small mono font); the diagonal 00, 11, …, 99 is
  greyed and struck ("doubles"). Counter: `10 × 9 = 90`. Numbers: 10, 9, 90.

### sol1-place, 7 lines
Keep the grid small on the left; place-value columns "tens" and "ones" on the right.
- L1: highlight one row of the grid (A = 4): the digit 4 sits in the tens place 9 times (9 cells glow). Badge "each digit: 9 times". Numbers: 9.
- L2: tens column row: `9 × (0 + 1 + 2 + … + 9)` tens. Do NOT evaluate the bracket. Label the bracket "digit total".
- L3: ones column row: `9 × (digit total)` ones.
- L4: combine: `10 + 1 = 11`, then row `tops = 9 × 11 × (digit total)`. Numbers: 10, 1, 11, 9.
- L5: `\dfrac{9 × 11 × (digit total)}{99}`, then `99 = 9 × 11`; the 9 and 11 strike out top and bottom (cancel beat).
  Numbers: 99, 9, 11.
- L6: what's left: `sum = 0 + 1 + 2 + … + 9`. Numbers: 0, 1, 9.
- L7: `= 45` big; the 45 chip turns green with ✓ (strong motion beat). Chime at line end. Numbers: 45.

### sol2 (chapter "Solution 2: mirror pairs"), 7 lines
- L1: row `digit → 9 − digit`; a strip 0…9 over its mirror 9…0. Numbers: 9.
- L2: `0.\overline{47}` and its mirror `0.\overline{52}` (4→5, 7→2 flip animation). 
- L3: column addition: `0.474747…` + `0.525252…` = `0.999999…`, each column showing 9; then `= 1`. Numbers: 9, 0.9999…, 1.
- L4: three rows: `\dfrac{1}{3} = 0.333…`, `3 × \dfrac{1}{3} = 1`, `3 × 0.333… = 0.999…`, then a green
  `0.999… = 1`. Numbers: 1/3, 0.333…, 3, 0.999…, 1.
- L5: two small notes: "A ≠ B → 9 − A ≠ 9 − B" and "9 − digit = digit? never". Numbers: 9.
- L6: the 10×10 grid again: cells pair up by colour with their mirror cell (point reflection through the grid centre);
  row `90 ÷ 2 = 45 pairs`, tag "each pair = 1". Numbers: 90, 2 (silent divisor, fine), 45, 1.
- L7: pill "When to use it: every digit's mirror (9 − digit) is allowed too". Numbers: 9.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its value; the voiced card full opacity, others dimmed.
- L1–L2 (50): grid diagonal lights back up (the doubles 0.\overline{00} … 0.\overline{99}); row
  `0.\overline{00} + 0.\overline{11} + … + 0.\overline{99} = 5`, then `45 + 5 = 50`, strike the 50 card. Numbers: 0.3333… (L1), 5, 45, 50.
- L3–L4 (90): row "count = 90" vs "sum = ?"; then every number "< 1", so the sum "< 90". Numbers: 90, 1.
- L5–L6 (49.5): wrong row `\dfrac{AB}{90}` struck red; row `\dfrac{9 × 45 × 11}{90} = 49.5`; green `\dfrac{AB}{99}`. Numbers: 90, 99, 9, 45, 11, 49.5.
- L7–L8 (40.5): tens digits only: `0.4` from `0.\overline{47}` highlighted, the rest of the decimal faded; row
  `9 × 45 tenths = 40.5` (on L8; 40.5 was said on L7); then the faded digits light up ("these count too!"). Numbers: 9, 45, 40.5.

### variant (chapter "Your turn: three digits"), 2 lines
Three digit tiles A, B, C (all different), then `0.\overline{ABC} = 0.ABCABC…`, "sum of all = ?". No numbers besides 0.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three digits: the answer"), 4 lines
- L1: `10 × 9 × 8 = 720`. Numbers: 10, 9, 8, 720.
- L2: generic pair: `0.\overline{ABC}` + its mirror (digits `9 − A`, `9 − B`, `9 − C`) = `0.\overline{999}`, then `= 1`
  (column addition, 9s glow). No concrete example digits (unspoken). Numbers: 9, 0.999…, 1.
- L3: `720 ÷ 2` (don't evaluate yet). Numbers: 720, 2.
- L4: `= 360 pairs → sum = 360` green badge, chime at line end. Numbers: 360.

### recap (chapter "Recap"), 3 lines
- L1: card "Don't list them all: count how often each digit lands in each place." No numbers.
- L2: card "Or pair each number with a partner, so every pair has the same total." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Grand Total?"**. Figure: Marisol's stacked list of overlined decimals
(`0.\overline{47}`, `0.\overline{12}`, `0.\overline{90}`, ⋮) with a sum bar and a big purple "?". Never 45, no choice row, no "mirror".

## Title + thumb-hook candidates
1. `Sum of All 0.ABAB… (A ≠ B)? | AMC 8 Repeating Decimals` (54) + "Grand Total?"  ← picked
2. `Every 0.ABAB… With A ≠ B: The Sum? | AMC 8 Repeating Decimals` (61, over 60) + "Add Them Up?"
3. `Marisol's Decimal List: Grand Total? | AMC 8 Repeating Decimals` (60) + "Every Pair?"
4. `Add Every 0.ABAB…: What's the Total? | AMC 8 Repeating Decimals` (63, over 60) + "Digits Never Match"
5. `Two Different Digits, Every Decimal: Sum? | AMC 8 Decimals` (58) + "Add Them ALL?"
Picked 1: the problem's own notation plus "sum" and "repeating decimals" hit the parent's search ("sum of repeating decimals
AMC 8"), and it fits in 60; 3 spends the hook on a name that means nothing in search.

## meta.json
Written at `videos/2026-12-01-mirror-decimal-sum/meta.json`; the builder adds chapter lines to the description.
