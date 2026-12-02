# Build brief: 2026-12-01-divisor-pairs-36

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-186` (difficulty 5). Answer **27** (third choice,
index 2, choice C). Variant (divisors of 24) answer **22**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (plus a few `captions` overrides). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "How many pairs of different positive divisors of \(36\) are there in which the
smaller number divides the larger number?"
Choices (in this order): A 18, B 25, C 27, D 36, E 45. Narration never says a choice letter; the chips may carry A–E.

Hook pattern: **real-world setup** (Theo pairs up divisors). The assigned trap-first was NOT used: the bank's most tempting
trap, 36, is the choice right next to the answer 27, so "the tempting answer is 36" would point at 27. The hook makes no
size claim and names no method.

**No bank figure, nothing to scale.** Visuals: number chips, a divisor list with arrows, the 3×3 divisor grid, equation
rows. There are no lengths/areas, so no off-scale concern; just keep the grid cells equal-sized and evenly spaced.

## Global rules
- Never show 27 (number, ✓ on the 27 chip, "= 27", or a running total that passes 27) before sol1-count L8. In sol1-count the
  per-divisor counts appear one per line, but the running SUM appears only on L7 as the row `8 + 5 + 5 + 2 + 3 + 2 + 1 + 1`
  (no `= 27` until L8).
- Pre-pause scenes (intro, question, asked, try1) must not show the divisor list, the number 9 (count of divisors), the grid,
  `2² × 3²`, 6 × 6, or any pair count. Only 36, the example 4 / 12 / 6 / 3, and the choice chips.
- Never show the variant answer 22, `30 − 8`, "10 ways" or "3 ways" before variant-answer. The variant and try2 cards show only
  the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No chained equations
  (write `6 × 6 = 36` and `36 − 9 = 27` as separate rows). Use `^2` in KaTeX for "squared", never `\tfrac`.
- Answer reveals (sol1-count L8, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Secondary `#7b61ff` for "powers of 3",
  primary `#0cc281` for "powers of 2".

## Shared visuals
**Divisor chips**: round-rect chips 120×90, 56 px numbers, in one row at y ≈ 230, x centered: 1, 2, 3, 4, 6, 9, 12, 18, 36
(spacing ~180 px, row width ~1560 starting x ≈ 180).
**Divisor grid** (sol2, traps, recap): 3×3 cells 170×150 at left x 560..1070, top y 260..710. Column headers above (green):
`×1`, `×2`, `×4`; row headers left (purple): `×1`, `×3`, `×9`. Cells (row j, col i) = 2^i·3^j:
row 1: 1, 2, 4 · row 2: 3, 6, 12 · row 3: 9, 18, 36. Right half (x 1150..1880) holds equation rows.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a big "36" tile center-left and two empty pair cards to the right ("small" and "big", both "?"), with a curved
arrow "divides?" from small to big. A name tag "Theo" on the cards. Numbers: 36.

### question, 4 lines
From L1 ("Hi, I'm Vantee.") the prompt card is fully on screen (top), so the full question is up by ~5 s; the choice chips
row (A 18 … E 45) is on screen from L1 too (≤ 8 s), with each chip pulsing as L4 says it.
- L2: highlight "different positive divisors of 36". L3: highlight "smaller number divides the larger number".
- L4: chips pulse 18, 25, 27, 36, 45 in turn.

### asked, 2 lines
Right panel "What we know".
- L1: row "2 different divisors (no repeats)" and "small goes into big evenly". Numbers: 2.
- L2: pair card `4 → 12` green ✓ with `12 = 3 × 4`; pair card `4 → 6` red ✗ (no strike line: just an ✗ badge).
  Numbers: 4, 12, 3, 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt + choice chips still visible.

### sol1-divisors (chapter "Solution 1: make a list"), 3 lines
- L1: "36" at top. Numbers: 36.
- L2: factor-pair rainbow: chips appear in pairs as said, 1 ↔ 36, 2 ↔ 18, 3 ↔ 12, 4 ↔ 9 (arcs joining them), and 6 alone
  with label `6 × 6`. They settle into the sorted chip row 1 2 3 4 6 9 12 18 36. Numbers: 1, 36, 2, 18, 3, 12, 4, 9, 6.
- L3: count badge "9 divisors" over the row. Numbers: 9.

### sol1-count, 8 lines
Chip row at top (y ≈ 200). For each line, the current divisor chip lifts, arrows (arcs under the row) run to the bigger
chips it divides, and a count badge drops under it. Badges stay (a row of counts under the chips).
- L1: 1 → all eight others; badge 8. Numbers: 1, 8.
- L2: 2 → 4, 6, 12, 18, 36; badge 5. Numbers: 2, 4, 6, 12, 18, 36, 5.
- L3: 3 → 6, 9, 12, 18, 36; badge 5.
- L4: 4 → 12, 36; badge 2. Then 6 → 12, 18, 36; badge 3.
- L5: 9 → 18, 36; badge 2. Then 12 → 36 and 18 → 36; badges 1, 1.
- L6: 36 badge 0 (grey). Numbers: 36, 0 (the 0 badge is the "no pairs"; fine since "no pairs" is said).
- L7: row `8 + 5 + 5 + 2 + 3 + 2 + 1 + 1` collects from the badges (no total yet).
- L8: `= 27` appends; the 27 chip (choice C) turns green with ✓, strong motion beat. Chime at line end. Numbers: 27.

### sol2-grid (chapter "Solution 2: the divisor grid"), 6 lines
- L1: row `36 = 2^2 × 3^2`. Numbers: 36, 2, 3.
- L2: row "divisor = (power of 2) × (power of 3)"; empty 3×3 grid outline appears.
- L3: column headers 1, 2, 4 (green) on "Across"; row headers 1, 3, 9 (purple) on "Down".
- L4: cells fill row by row (quick); then the 18 cell pulses with `2 × 9 = 18`. Numbers: 2, 9, 18.
- L5: rule card "small | big ⇔ big has at least as many 2s AND 3s".
- L6: pick the 2 cell: shade its lower-right block (2, 4, 6, 12, 18, 36) pale green; arrows "→" and "↓" with the label
  "never left, never up". No count shown on this block.

### sol2-count, 7 lines
- L1: a "twos" panel: two slots "small" / "big", each counting twos (0, 1, 2).
- L2: six exponent pairs as chips, in two groups: equal (0,0) (1,1) (2,2) and going up (0,1) (0,2) (1,2).
  Numbers: 0, 1, 2.
- L3: badge "6 ways" on the twos panel; a matching "threes" panel slides in with its own "6 ways". Numbers: 6.
- L4: row `6 × 6 = 36`; then a "wait!" pop: the 12 cell glows with a loop arrow back to itself. Numbers: 6, 36.
- L5: diagonal-match note: the 9 cells each get a small self-loop; row `3 × 3 = 9`. Numbers: 12, 3, 9.
- L6: row `36 − 9 = 27` (separate row, green), 27 chip stays ✓. Numbers: 36, 9, 27.
- L7: "When to use it" pill: "too many divisors to list". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its chip value; the voiced card at full opacity, the others dimmed.
- L1–L2 (36): grid with self-loops on all 9 cells; row `36` with tag "includes 12 → 12". L2: the 9 self-loops fade out,
  red strike on the 36 card. Numbers L1: 36, 12. L2: 9.
- L3 (45): row `36 + 9 = 45`, red tag "added instead of removed", strike the row. Numbers: 45, 9, 36.
- L4–L5 (25): rows `6 − 1 = 5` for each prime and `5 × 5 = 25`. L5: grid, the pair 2 → 6 (same column, one row down)
  drawn as a green arrow with tag "twos match, threes don't — still good!"; strike `5 × 5 = 25`. Numbers L4: 25, 6, 5.
  L5: 2, 6.
- L6–L7 (18): row `36 ÷ 2 = 18` (tag "counted twice?"); L7: a pair card "small first" `(4, 12)` and a crossed-out
  mirrored `(12, 4)` never drawn by our method; strike `36 ÷ 2 = 18`. Numbers L6: 18, 36. L7: none new (the 4/12 card is
  already known from `asked`; if you prefer strict shown==said, use the words "small → big" without numbers).

### variant (chapter "Your turn: divisors of twenty-four"), 1 line
Card: "Two different divisors of 24. How many pairs have the smaller dividing the larger?" Big "24" tile. Numbers: 2, 24.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Twenty-four: the answer"), 4 lines
- L1: row `24 = 2^3 × 3`; twos panel: small 0..3 twos, big ≥ small. Numbers: 24, 2, 3, 0.
- L2: row `4 + 3 + 2 + 1 = 10` (twos ways); threes chips (0,0) (0,1) (1,1). Numbers: 4, 3, 2, 1, 10, 0.
- L3: badge "3 ways"; rows `10 × 3 = 30` and `30 − 8` (8 = one self-pair per divisor; optionally show the 8 divisors
  1 2 3 4 6 8 12 24 as tiny chips). Numbers: 3, 10, 30, 8.
- L4: `= 22` appends, green "22 pairs" badge, chime at line end. Numbers: 22.

### recap (chapter "Recap"), 3 lines
- L1: card "Divisors = prime powers → count each prime's choices → multiply" beside the mini grid.
- L2: card "Then remove what the question forbids (self-pairs)". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Try a grid for your favorite number. Have a great day!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Who Goes Into Whom?"**. Figure: the 3×3 divisor grid (1 2 4 / 3 6 12 / 9 18 36),
big, with one green arrow 2 → 6 and one 4 → 12. Never 27, no choice row, no count.

## Title + thumb pairs (picked #1)
1. `Divisor Pairs of 36: Small Divides Big | AMC 8 Number Theory` (60) + "Who Goes Into Whom?"
2. `Which Divisors of 36 Divide Each Other? | AMC 8 Number Theory` (61, over the cap) + "Count the Pairs!"
3. `36's Divisors: How Many Pairs Divide? | AMC 8 Number Theory` (59) + "Small Into Big?"
4. `Pair Up the Divisors of 36 | AMC 8 Number Theory` (48) + "Who Divides Whom?"
5. `Theo's Divisor Pairs of 36 | AMC 8 Number Theory` (48) + "Small Into Big?"
#1 beat #2: it states the rule in the hook, fits 60, and holds the query words (divisor, pairs, 36, divides); #2 is 61.
Queries: "AMC 8 divisors problem", "pairs of divisors of 36", "divisor divides another divisor".

## meta.json — written at `videos/2026-12-01-divisor-pairs-36/meta.json` (chapters added by the builder).
