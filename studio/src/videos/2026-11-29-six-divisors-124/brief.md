# Build brief: 2026-11-29-six-divisors-124

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-234` (difficulty 5). Answer **75**
(third choice, index 2). Variant (exactly 6 divisors adding up to 84) answer **44**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure.** Number theory: the visuals are six divisor tiles, a divisor GRID (rows = powers of the squared prime,
columns = 1 and the other prime), factor trees / equation rows, and divisor lists. Nothing is drawn to scale, so there is
no off-scale concern. The grid is a table of numbers, not a geometric figure: all cells the same size.

Bank prompt (verbatim on the question card): "A number has exactly \(6\) positive divisors, and they add up to \(124\).
What is the number?"
Choices (in this order, lettered A–E as usual): 45, 48, 75, 92, 98.

Hook pattern: **guess-first** ("Guess the number: its six divisors add up to exactly 124."). Not trap-first on purpose:
the sneaky trap is 48 (divisors sum to 124 but there are 10 of them), and 48 sits right next to the answer. The hook
makes no size claim, rules out no choice and names no method.

## Global rules
- **Full question card AND the 5-choice row on screen by ~8 s**: both appear together on question L1 ("Hi, I'm Vantee.");
  the choices are spoken on question L3 (highlight each chip as it's said).
- Never show 75, a ✓ on the 75 chip, "5²·3", "p = 5", "q = 3" or "31 × 4" before sol1-solve L7 ("Seventy-five!").
  sol1-solve L6 shows `5² × 3 = ?` (no result).
- Never show any divisor grid with 5 and 3, or 75's divisors, before sol1-solve L7.
- Pre-pause scenes (intro, question, asked, try1) show no factorizations, no grid, no divisor lists at all.
- Never show the variant's answer 44, "p = 2", "q = 11", "2² × 11" or "7 × 12" before variant-answer L6. The variant and
  try2 cards show only the variant question (no choices).
- Note: 63 (2⁵'s divisor sum) is NOT the variant answer; fine to show in variant-answer L1.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac` for fractions.
- Letters p and q: italic, secondary `#7b61ff`, everywhere (rows label p, p²; column label q).
- Answer reveals (sol1-solve L7, variant-answer L6): their own line; chime at the END of the line; strong motion beat.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.

## TTS notes
- "p" and "q" are spoken as letters. If `--check` hears "pee"/"cue"/"queue", or a line merges "p squared plus p", reword
  minimally ("the prime p") and list the change. No line starts with a bare letter (checked).
- Long number lists (sol2 L4, traps L2) must keep every number; if one drops, split the line.

## Shared visual: the divisor grid
A table of square cells (~130 px, rounded 12, light border). Row headers on the left (powers of the squared prime), column
headers on top (1, then the other prime). Each cell shows row × column. Fill cells one at a time (stepping, not popping all).
Column 1 tinted teal `#0cc281` (pale), column 2 tinted purple `#7b61ff` (pale).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: six blank divisor tiles in a row joined by "+" signs, then "= 124" in big type. Tiles show "?" and shimmer gently.
A "Guess first!" pill fades in on "Guess". Numbers on screen: 6 (a small "6 divisors" tag above the tiles), 124.

### question, 3 lines
- L1 ("Hi, I'm Vantee."): tiles slide up/shrink (y ≈ 150); the full prompt card + the choice row (A 45, B 48, C 75, D 92,
  E 98) appear under it, all by ~6 s.
- L2: highlight "exactly 6 positive divisors" and "add up to 124".
- L3: highlight "What is the number?", then each choice chip as it's said.

### asked, 2 lines
Right panel "What we know".
- L1: row "Divisor: divides with nothing left over". Row "1 and the number itself count". Numbers: 1.
- L2: two goal pills: "exactly 6 divisors" and "total = 124", joined by "AND". Numbers: 6, 124.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible.

### sol1-grid (chapter "Solution 1: the divisor grid"), 5 lines
- L1: "Welcome back!"; then `12 = 2 × 2 × 3` (a small factor tree is fine). Numbers: 6, 12, 2, 3.
- L2: build the grid: row headers 1, 2, 4; column headers 1, 3; then cells fill one by one: 1, 3 / 2, 6 / 4, 12, with a
  tiny "row × column" note. Numbers: 1, 2, 4, 3 (cells are products of those; 6 and 12 already shown).
- L3: bracket "3 rows × 2 columns = 6 cells"; the six cells lift out into a sorted row 1, 2, 3, 4, 6, 12 labelled
  "divisors of 12". Numbers: 3, 2, 6, 12, 1, 4.
- L4: two small blank cell shapes side by side: a 3×2 block and a 6×1 strip (vertical strip, 6 cells). Then a ghost
  2×2×2 cube outline (or a "3 primes → 2 × 2 × 2 = 8 cells" row) struck lightly as "too many". Numbers: 6, 3, 2, 8.
- L5: label the 3×2 block "prime² × another prime" and the strip "prime⁵". Numbers: 3, 2, 6, 5 (the exponents).

### sol1-strip, 2 lines
- L1: strip column filled 1, 2, 4, 8, 16, 32 (one by one), header `2⁵`; sum row `1 + 2 + 4 + 8 + 16 + 32 = 63`, with
  "63 ≠ 124". Numbers: 2, 5, 1, 4, 8, 16, 32, 63.
- L2: row `3⁵ = 243 > 124`; strike the strip shape (red); the 3×2 block glows green "it's this one". Numbers: 3, 5,
  243, 124, 2.

### sol1-sum, 4 lines
- L1: an empty 3×2 grid with row headers 1, p, p² and column headers 1, q; cells fill: 1, q / p, pq / p², p²q.
  Numbers: 1.
- L2: column 1 bracket `1 + p + p²` (teal); column 2 bracket "each × q" → `q(1 + p + p²)` (purple). Numbers: 1.
- L3: big row `(1 + p + p²)(1 + q) = 124`. Keep this row on screen (top) through sol1-solve. Numbers: 1, 124.
- L4: check on 12: `(1 + 2 + 4)(1 + 3) = 7 × 4 = 28` and `1 + 2 + 3 + 4 + 6 + 12 = 28` ✓. Numbers: 12, 7, 4, 28, 6.
  (1, 2, 3 already shown; fine to show the expanded rows since all their digits were shown in sol1-grid.)

### sol1-solve, 7 lines
Keep `(1 + p + p²)(1 + q) = 124` at the top.
- L1: `124 = 2 × 2 × 31`. Numbers: 124, 2, 31.
- L2: row `p² + p = p × (p + 1)` with a "neighbors → one is even" tag (e.g. small example chips "5 × 6" are NOT allowed
  here: 5 is the answer's prime; use no example). Numbers: none.
- L3: row `1 + p + p² = odd`; list "odd factors of 124: 1, 31" (circle them in the `2 × 2 × 31` row). Numbers: 1, 124, 31.
- L4: strike 1 (tag "too small: at least 1 + 2 + 4 = 7" is NOT spoken, so show only "too small"). Rows
  `1 + p + p² = 31`, `p² + p = 30`, `5 × 6 = 30`, pill `p = 5`. Numbers: 1, 31, 30, 5, 6.
- L5: row `1 + q = 124 ÷ 31 = 4` (use `\dfrac{124}{31}`), pill `q = 3`. Numbers: 1, 124, 31, 4, 3.
- L6: row `5² × 3 = ?` Numbers: 5, 3.
- L7: `= 75`, the C (75) chip turns green ✓, the grid fills 1, 3 / 5, 15 / 25, 75 as a quick flourish. Chime at line end.
  Numbers: 75 (grid cells 15, 25 appear here too as part of the reveal beat; acceptable, or omit the grid fill).

### sol2 (chapter "Solution 2: test the choices"), 5 lines
The five choice cards in a row, each gets a verdict.
- L1: header "count first, then add". Numbers: none.
- L2: 48 card: `48 = 2⁴ × 3`, mini grid 5 × 2 (row headers 1, 2, 4, 8, 16; columns 1, 3, cells may be blank), tag
  "5 × 2 = 10 divisors", red ✗ "Out!". Numbers: 48, 2, 4, 3, 5, 10 (headers 1, 8, 16 if drawn: fine, but leave cells blank).
- L3: 45, 92, 98 cards each tag "6 divisors", then sum totals 78, 168, 171 with red ✗ "≠ 124". Numbers: 45, 92, 98, 6,
  78, 168, 171.
- L4: 75 card: `1 + 3 + 5 + 15 + 25 + 75 = 124` ✓ green. Numbers: 75, 1, 3, 5, 15, 25, 124.
- L5: "When to use it" pill: "choices are small and quick to factor". Numbers: none.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter + value. Voiced card full opacity, others dimmed.
- L1–L3 (B, 48): L1 card "48"; L2 its 10 divisors step in as chips 1, 2, 3, 4, 6, 8, 12, 16, 24, 48, then `= 124` ✓
  (green, the surprise); L3 a counter "10 divisors" in red next to "need 6", and a two-box checklist "count ✗ / sum ✓".
  Numbers L1: 48. L2: the ten divisors, 124. L3: 10, 6.
- L4–L5 (A, 45): L4 `45 = 3² × 5` beside `75 = 5² × 3`, the two squares swap with a red arrow "squared the wrong one".
  Numbers: 45, 3, 5 (75 already revealed). L5: `(1 + 3 + 9)(1 + 5) = 13 × 6 = 78`, "≠ 124". Numbers: 3, 5, 13, 6, 78 (+1, 9).
- L6–L7 (D 92, E 98): L6 `92 ÷ 2 = 46`, row `92 + 46 = 138 > 124`. L7 `98 + 49 = 147 > 124`; both cards ✗.
  Numbers L6: 92, 98, 46, 138. L7: 98, 49, 147, 124.
(All checked in verify.py: σ(48) = 124 with 10 divisors; 45 = 3²·5 gives 78; 138 and 147.)

### variant (chapter "Your turn: a new total"), 1 line
Six "?" tiles + "= 84" (same look as the intro), card "exactly 6 positive divisors, add up to 84. What is the number?"
Numbers: 6, 84. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New total: the answer"), 6 lines
- L1: `2⁵ → 63 < 84`, `3⁵ = 243 > 84` (243 shown, it was said earlier; "too big" spoken), strip struck, grid shape chosen.
  Numbers: 2, 5, 63, 3. (84 already on screen.)
- L2: `84 = 2 × 2 × 3 × 7`; "odd factors: 1, 3, 7, 21". Numbers: 84, 2, 3, 7, 1, 21.
- L3: a small table p → 1 + p + p²: 2 → 7, 3 → 13, 5 → 31, "…"; the 7 matches the odd-factor list (link line), pill
  `p = 2`. Numbers: 7, 13, 31, 2 (3, 5 as p values: acceptable, they're the table's inputs; or show only the outputs).
- L4: `1 + q = 84 ÷ 7 = 12` (`\dfrac{84}{7}`), pill `q = 11`. Numbers: 1, 84, 7, 12, 11.
- L5: `2² × 11 = ?` Numbers: 2, 11.
- L6: `= 44`, green badge. Chime at line end. Numbers: 44.

### recap (chapter "Recap"), 4 lines
- L1: card "6 divisors → p² × q or p⁵" with the tiny 3×2 block and strip icons. Numbers: 6, 2, 5.
- L2: card `(1 + p + p²)(1 + q)` = target. Numbers: 1.
- L3: checklist "count ✓ sum ✓", with a small 48 chip showing "✗ count". Numbers: 48.
- L4: `<SignOff start={at(scene, 3, 0.1)} text="Happy factoring!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Guess It First!"**. Figure: six "?" divisor tiles joined by "+", "= 124" big,
and a small "exactly 6" tag. Never 75, no choice row, no grid with numbers.

## Title + thumb pairs (picked #1)
1. "Which Number's 6 Divisors Sum to 124? | AMC 8 Number Theory" (59) + "Guess It First!"
2. "6 Divisors Adding Up to 124: Which Number? | AMC 8 Divisors" (59) + "Name It?"
3. "Find the Number: 6 Divisors, Sum 124 | AMC 8 Number Theory" (58) + "Who Fits Both?"
4. "Divisors Add to 124, But Only 6 Allowed | AMC 8 Divisors" (56) + "Which One?"
5. "Exactly 6 Divisors, Total 124: Who Is It? | AMC 8 Number Theory" (63, too long) + "Guess First!"
#1 beat #3: it's a direct question with both numbers (6, 124) in the first 40 chars, and "Number Theory" plus the
description's "sum of divisors" cover the searches; #3's "Find the Number" is weaker than a question. Thumb hook shares no
word with the title.
Query test: "AMC 8 divisors problem", "number with 6 divisors sum 124", "sum of divisors AMC 8" → "Divisors", "124",
"AMC 8" in the title; "sum of divisors", "number of divisors" in description line 4.

## meta.json
Written at `videos/2026-11-29-six-divisors-124/meta.json` (no chapters yet: append the tts.py chapter lines to the
description, then a blank line and "Sound effects: Freesound (CC0).").
