# Build brief: 2026-12-14-ten-factors-times-six

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-396` (difficulty 5). Answer **18** (choice A,
index 0): n = 48 = 2⁴ × 3, 6n = 288 = 2⁵ × 3², (5+1)(2+1) = 18. Variant (multiple of 18, 10 factors, factors of 4n)
answer **20** (n = 162 = 3⁴ × 2, 4n = 648 = 2³ × 3⁴, 4 × 5 = 20).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (same topic, different problem): `2026-11-29-square-to-cube-divisors`** (n² has 15 divisors → n³) and
**`2026-12-14-triple-six-to-nine`** (block stacks per prime). Keep visuals different: NO block stacks, NO divisor lists
as the main device. This video's signature visual is the **factor grid** (below). Space these apart when publishing.

**No figure.** Number theory: factor grids, equation rows, chips. Nothing drawn to scale, so no off-scale concern.

Bank prompt (verbatim on the question card): "A whole number \(n\) is a multiple of \(12\) and has exactly \(10\)
positive factors. How many positive factors does \(6n\) have?"
Choices (in this order, lettered A–E): 18, 20, 24, 30, 60.

Hook pattern: **surprise claim** ("Jolie claims just ONE multiple of twelve has exactly ten factors. True?"). True (48 is the
only one; verify.py brute-forces to 2,000,000 and the p⁹ / p⁴q argument covers the rest). It rules out no choice and
names no method. Character: Jolie (name tag in intro and a small callback in sol1-n L4).

## TTS notes
- "six n" / "four n" must be heard as "six N". If `--check` hears "six and" / "six in", reword to "six times n" on that
  line only and list it. No line starts with a bare "n".
- "two to the fifth", "two to the fourth": keep whole. "five by two grid" must not become "five-by-two" with a hyphen issue.
- "two hundred eighty-eight", "one hundred sixty-two" must stay whole numbers.

## Global rules
- Never show 18 as the answer, a ✓ on choice A, "288", "2⁵ × 3²" or a 6 × 3 grid before sol1-count. The answer 18 first
  appears on sol1-count L5 ("Eighteen!") — the lead-in L4 shows "6 × 3" but NOT "= 18" until L5. ✓ on A at L5.
- Pre-pause scenes (intro, question, asked, try1) show no 48, no 16, no "2⁴", no grid, no "p⁹", no "5 × 2".
- 48 first appears on sol1-n L3. 80 / 480 only in traps.
- Never show the variant's 162 / 648 / 20 before variant-answer (162 on L2, 20 on L5 only). variant + try2 show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the new numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions: `\dfrac` only (never `\tfrac`).
- No chained false equations: `16 × 3 = 48` and `48: 10 factors` are separate rows; never `2⁴×3=48→10`.
- Write `6n`, `4n` with italic n. Don't write "d(n)" or "τ(n)"; write "48: 10 factors".
- Reveals (sol1-count L5, variant-answer L5): chime at the END of the line. Traps in error red `#ef4343`, correct in
  success `#21c45d`. Powers of 2 always primary green `#0cc281`, powers of 3 always secondary violet `#7b61ff`.

## Shared visual: the factor grid
Columns = powers of 2 (1, 2, 4, 8, …) left to right, header row in green; rows = powers of 3 (1, 3, 9, 27, 81) top to
bottom, header column in violet. Each cell = column header × row header, shown as the product number (cell 90 × 72 px,
6 px gap, rounded, number ≥ 48 px; shrink cell to 80 × 64 if 6 columns don't fit, never the font below 48 px).
Under the grid a label "a across × b down = N factors". Grid grows by a new column sliding in from the right
(times 2) or a new row dropping in from below (times 3). Centre the grid at x ≈ 700, y ≈ 450; equation rows go in a right
panel x ≈ 1250–1880.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: name tag "Jolie" with a speech bubble: "Only ONE multiple of 12 has exactly 10 factors!" Next to it a big "?"
stamp that pops on "True?". Numbers: 12, 10. No choices, no 48.

### question, 4 lines
Bubble shrinks to the top-left (y ≈ 120). Full prompt card appears on L1 ("Hi, I'm Vantee."), so the question is on
screen by ~5 s; the choice row (A 18, B 20, C 24, D 30, E 60) appears on L2 (by ~8 s).
- L2: highlight "multiple of 12". L3: highlight "exactly 10" and "6n". L4: chips pulse one by one as said.

### asked, 2 lines
- L1: row of chips "12 → 1, 2, 3, 4, 6, 12" and "6 factors". Numbers: 12, 1, 2, 3, 4, 6.
- L2: two-step plan card: "① find n" → "② count factors of 6n". Numbers: 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible.

### sol1-recipe (chapter "Solution 1: find n first"), 3 lines
- L1: row `12 = 2² × 3` (2 green, 3 violet). Numbers: 12, 2, 3.
- L2: the factor grid of 12 builds: green header 1, 2, 4 ("0, 1 or 2 twos → 3 options"), violet header 1, 3
  ("in or out → 2 options"), cells 1, 2, 4 / 3, 6, 12 fill in. Numbers: 0, 1, 2, 3.
- L3: label "3 × 2 = 6 factors"; rule pill "add 1 to each power, then multiply". Numbers: 3, 2, 6, 1.

### sol1-shapes, 4 lines
- L1: card "(power + 1) × (power + 1) × … = 10". Numbers: 1, 10.
- L2: two option cards side by side: "10" and "5 × 2". Numbers: 10, 5, 2.
- L3: card "10" → `p⁹` (9 + 1 = 10), then stamp red ✗ "needs a 2 AND a 3". Numbers: 9 (say "ninth"), 2, 3.
- L4: card "5 × 2" → `p⁴ × q¹`, chips "4 + 1 = 5", "1 + 1 = 2". Numbers: 4, 1.

### sol1-n, 4 lines
- L1: `12 = 2² × 3` again; `p, q` become green 2 and violet 3; note "at least 2²". Numbers: 12, 2, 3.
- L2: try card `3⁴ × 2¹` → the "2¹" turns red, note "only one 2, needs 2²" ✗. Do NOT show 162 here. Numbers: 4, 1, 2, 3.
- L3: card `2⁴ × 3¹` in green ✓; row `16 × 3 = 48`. Numbers: 4, 16, 3, 48.
- L4: factor grid of 48 builds (5 across: 1, 2, 4, 8, 16; 2 down: 1, 3; cells 1 2 4 8 16 / 3 6 12 24 48),
  label "5 × 2 = 10 factors"; Jolie's bubble returns with a green check "Jolie was right!". Numbers: 5, 2, 10.

### sol1-count, 5 lines
- L1: row `6 = 2 × 3`; small arrows "+1" over the 2's power and the 3's power. Numbers: 6, 2, 3, 1.
- L2: row `6n = 2⁵ × 3²`, then separate row `= 288` (or `6 × 48 = 288` as its own row). Numbers: 5, 2, 3, 288.
- L3: the factor grid becomes 6 across × 3 down (headers 1…32 green, 1, 3, 9 violet; cells filled with products).
  Numbers: 6, 3 (other cell values appear as grid content, fine).
- L4: label "6 × 3" (no "=" result yet). Numbers: 6, 3.
- L5: "= 18 factors" big, ✓ on choice A (green), chime at line end. Numbers: 18.

### sol2 (chapter "Solution 2: watch the grid grow"), 6 lines
Clean stage: only the grid (empty cells, just the header dots/counts, so no 288 product numbers needed).
- L1: 288 struck through lightly with "no need". Numbers: 288.
- L2: grid of 48: 5 columns × 2 rows, label "5 × 2 = 10". Numbers: 48, 5, 2, 10.
- L3: "× 2": a new green column slides in (5 → 6); "× 3": a new violet row drops in (2 → 3). Numbers: 2, 5, 6, 3.
- L4: `5 × 2 → 6 × 3 = 18`. Write as two rows: `5 × 2 = 10` and `6 × 3 = 18`. Numbers: 5, 2, 6, 3, 18.
- L5: red ✗ chip "10 × 6" crossed, green chip "10 → 18". Numbers: 6, 10, 18.
- L6: pill "multiply a known number by small primes". No new numbers.

### traps (chapter "Common traps"), 7 lines
Choice row on top; each wrong chip turns red as its card is shown.
- L1: chip E 60, card `10 × 6 = 60` red ✗. Numbers: 60, 10, 6.
- L2: mini grid: one column + one row added (reuse sol2 animation small). Numbers: 6.
- L3: chips B 20 and D 30: cards `10 × 2 = 20` and `10 × 3 = 30`, red. Numbers: 20, 10, 30.
- L4: chip C 24: card "start from 80?". Numbers: 24, 80.
- L5: row `80 = 2⁴ × 5` and "5 × 2 = 10 factors" (5 in grey, not violet). Numbers: 80, 2, 4, 5, 10.
- L6: "80 ÷ 12" ✗ "no 3"; row `6 × 80 = 480`, then "480: 24 factors" red. Numbers: 80, 12, 6, 24.
- L7: highlight "multiple of 12" on the prompt → "forces a 3". Numbers: 12, 3.

### variant (chapter "Your turn: a variant"), 2 lines
Variant card: "A whole number n is a multiple of 18 and has exactly 10 positive factors. How many positive factors does
4n have?" No choices. Numbers: 18, 10, 4.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, variant card still visible.

### variant-answer, 5 lines
- L1: row `18 = 2 × 3²`; note "3 needs the bigger power". Numbers: 18, 2, 3.
- L2: `3⁴ × 2¹`, then row `81 × 2 = 162` (162 is said; 81 may stay off screen if you prefer: then row `= 162`). Numbers: 4, 162.
- L3: row `4 = 2²`, "+2" on the 2's power: `2¹ → 2³`; grid 4 across (1, 2, 4, 8), 5 down (1, 3, 9, 27, 81), empty cells
  (no products). Numbers: 4, 2, 1, 3, 5.
- L4: label "4 × 5" (no result). Numbers: 4, 5.
- L5: "= 20 factors", green, chime at line end. Numbers: 20.

### recap (chapter "Recap"), 3 lines
- L1: card "factor count → shape → clues pin it down" (10 → p⁴q → 48). Numbers: 10, 48 ok as illustration (not spoken: prefer
  showing only "10 → p⁴ q"). Keep shown == said: show "factor count → shape → clues".
- L2: rule pill "add 1 to each power, then multiply".  Numbers: 1.
- L3: `<SignOff start={at(recap, 2, 0.1)} text="Draw a factor grid tonight. See you at the next puzzle!" />`
  Spoken sign-off: "Pick a number tonight, draw its factor grid, and count. See you at the next puzzle!"

## Thumb (`Thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Just ONE Fits?"**. Figure: big tile "n" with two chips "× of 12" ✓ and
"10 factors", an arrow "× 6" to a tile "6n" with a big violet "?". No 48, no 18, no grid values, no choices.

## Title + thumb-hook candidates
1. "n Has 10 Factors. What About 6n? | AMC 8 Number Theory" (54) + "Just ONE Fits?" ← **picked**
2. "Only One Multiple of 12 Has 10 Factors | AMC 8 Factors" (54) + "How Many for 6n?"
3. "Multiply by 6: How Many Factors Now? | AMC 8 Number Theory" (58) + "Not 10 × 6?" (rejected: rules out 60)
4. "10 Factors, Multiple of 12: Factors of 6n? | AMC 8 Factors" (58) + "Jolie's Claim"
5. "10 Factors, Then Times 6: How Many Now? | AMC 8 Factors" (55) + "Pin Down n"
Picked 1 over 2: it states the actual question (the factor count of 6n) and leaves the uniqueness surprise to the thumb.
Query test: "AMC 8 number of factors problem", "how many factors does 6n have", "multiple of 12 with 10 factors":
title + description line 1 + line 4 cover them.
