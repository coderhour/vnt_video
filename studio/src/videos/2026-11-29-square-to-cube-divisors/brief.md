# Build brief: 2026-11-29-square-to-cube-divisors

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-191` (difficulty 5). Answer **28**
(third choice, C, index 2). Variant (two primes, n² has 21 divisors) answer **40**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and algebra lines have caption overrides in `captions` (n², pᵃ, q⁶…).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are divisor grids (rows × columns of cells, like
`2026-11-29-six-divisors-124`'s divisor grid: reuse its approach), exponent tiles and KaTeX rows. Nothing is to scale,
and no grid/count shown before the pause may hint at the answer (see global rules).

Bank prompt (verbatim on the question card): "A positive integer \(n\) has exactly \(2\) different prime factors, and
\(n^2\) has exactly \(15\) positive divisors. How many positive divisors does \(n^3\) have?"
Choices (in this order): (A) 20, (B) 24, (C) 28, (D) 30, (E) 45.

Hook pattern: **real-world setup / question** with a person ("Tara's mystery number, squared, has fifteen divisors. How
many does its cube have?"). 13 words, no size claim, no method named, no choice ruled out.

## TTS notes
- "n squared", "n cubed", "p to the a", "two a plus one" are spoken as words; captions use the overrides. If `--check`
  hears "and" for "n" or "a" dropped, reword minimally ("the number n", "two times a, plus one") and list it.
- "Tara" opens the intro; if it's misheard ("Terra"), keep the line but report it.
- Captions `pᵃ × qᵇ` / `p²ᵃ × q²ᵇ` use Unicode superscript letters: check them in a still; if Nunito falls back
  to another font, change those two captions to `p^a × q^b` / `p^(2a) × q^(2b)`.
- "zero, one or two twos" may blur; if so, "zero, one or two factors of two".

## Global rules
- Full question card AND the answer-choice row on screen by ~8 s: both appear together at question L1 ("Hi, I'm Vantee.").
- Never show 28, a ✓ on the 28 chip, "4 × 7", p³q⁶, a 4×7 grid, or "a = 1, b = 2" before sol1-cube L5 (28 itself) /
  the line that says it. 28 first appears at sol1-cube L5.
- Pre-pause scenes (intro, question, asked, try1) show no grid, no "3 × 5", no exponents and no hint of the method: only
  "n² → 15 divisors" and "n³ → ?" tiles and the prompt card.
- Never show 40, "4 × 10", or a = 1 / b = 3 for the variant before variant-answer (40 itself only at variant-answer L5).
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No "mod", no "≡", no τ/d(n).
- Answer reveals (sol1-cube L5 "Twenty-eight!", variant-answer L5 "Forty!"): their own line, chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Exponents in purple `#7b61ff`,
  the "+1" in primary `#0cc281` everywhere (the colour of the rule).

## Shared visual: the divisor grid
A grid of square cells (~56 px, 6 px gap). Row headers on the left = powers of the first prime, column headers on top =
powers of the second (e.g. 12: rows 2⁰, 2¹, 2²; columns 3⁰, 3¹). Cells empty unless a line says the values. A count badge
"rows × columns = N" under the grid. Grids grow one row/column at a time.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: two big tiles center stage: `n²` → "15 divisors" (green chip) and `n³` → "?" (pulsing purple chip). A small
"Tara's mystery number" label above. Numbers: 15.

### question, 4 lines
Tiles shrink to the top (y ≈ 130); the full prompt card + choice row (A 20, B 24, C 28, D 30, E 45) appear at L1.
- L2: highlight "exactly 2 different prime factors". Numbers: 2.
- L3: highlight "n² has exactly 15 positive divisors" then "How many positive divisors does n³ have?". Numbers: 15.
- L4: choice chips pulse one by one as said: 20, 24, 28, 30, 45.

### asked, 2 lines
Right panel "What we know".
- L1: row `n = (prime)^? × (prime)^?` with two "?" exponent tiles; note "which primes? how many of each? unknown". Numbers: 2 (two primes).
- L2: rows `n² → 15 divisors` (green) and `n³ → ?` (purple). Numbers: 15.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible.

### sol1-rule (chapter "Solution 1: work back to n"), 3 lines
- L1: `12 = 2² × 3`. Numbers: 12, 2, 3.
- L2: build the divisor grid for 12: row headers 2⁰, 2¹, 2² appear one at a time (label "0, 1 or 2 twos: 3 options"),
  then column headers 3⁰, 3¹ ("0 or 1 three: 2 options"); badge `3 × 2`. Numbers: 0, 1, 2, 3.
- L3: cells fill with 1, 3 / 2, 6 / 4, 12 as the six divisors are said (order spoken: 1, 2, 3, 4, 6, 12), badge `= 6`.
  Then the rule card (stays on screen, top-right, through sol1): `(exponent + 1) × (exponent + 1)`, "+1" in green.
  Numbers: 6, 1, 2, 3, 4, 12.

### sol1-square, 6 lines
Rule card top-right. KaTeX rows down the left/center.
- L1: `n = p^a × q^b` (a, b purple). No numbers.
- L2: `n² = p^{2a} × q^{2b}`, the exponents visibly doubling (a → 2a). Numbers: 2.
- L3: `(2a + 1) × (2b + 1) = 15`. Numbers: 2, 1, 15.
- L4: under each factor a tag "odd, ≥ 3" (a ≥ 1, b ≥ 1). Numbers: 3, 1.
- L5: two splits: `15 = 1 × 15` and `15 = 3 × 5`; the first gets a red tag "a factor of 1 → that prime is missing"
  and is struck (it's a split we reject, not a false equation: strike only the tag row, or grey it out). Numbers: 1, 15, 3, 5.
- L6: `2a + 1 = 3 → a = 1`, `2b + 1 = 5 → b = 2`. Numbers: 3, 5, 2, 1.

### sol1-cube, 7 lines
- L1: `n = p × q²`; beside it a small chip `12 = 3 × 2²`. Numbers: 12, 3, 2.
- L2: `n³ = p³ × q⁶` (exponents tripling 1 → 3, 2 → 6). Numbers: 3, 6.
- L3: `3 + 1 = 4`, `6 + 1 = 7`. Numbers: 3, 1, 4, 6, 7.
- L4: row `4 × 7 = ?` (no result yet). Numbers: 4, 7.
- L5: `= 28`, the 28 chip turns green with a ✓ (strong motion beat), chime at line end. Numbers: 28.
- L6: grid for 144: rows 2⁰…2⁴ (5), columns 3⁰…3² (3), empty cells; rows `12² = 144 = 2⁴ × 3²`, `5 × 3 = 15`.
  Numbers: 12, 144, 2, 4, 3, 5, 15.
- L7: grid grows to 1728: rows 2⁰…2⁶ (7), columns 3⁰…3³ (4); rows `12³ = 1728 = 2⁶ × 3³`, `7 × 4 = 28` ✓.
  Numbers: 1728, 6, 3, 7, 4, 28. (Grid 7 × 4 at 56 px is ~440 px tall: fits.)

### sol2 (chapter "Solution 2: the cube check"), 6 lines
- L1: `n³ = p^{3?} × q^{3?}`: exponents shown as "multiple of 3" tags. Numbers: 3.
- L2: a row of chips 4, 7, 10, … each written `3 + 1`, `6 + 1`, `9 + 1`. Numbers: 1, 3, 4, 7, 10.
- L3: a 4 × 7 dot/cell rectangle split into a 3 + 1 by 6 + 1 block (lines after row 3 and column 6). Numbers: 4, 7, 3, 1, 6.
- L4: shade the pieces 3×6, 3×1, 1×6 (all "multiple of 3", same tint) and the lone 1×1 corner green; row `28 = 27 + 1`.
  Numbers: 3, 1, 28, 27.
- L5: the choice chips with tags: `20 = 18 + 2` ✗, `24`, `30`, `45` "multiples of 3" ✗, 28 ✓ stays green.
  Numbers: 20, 18, 2, 24, 30, 45, 3.
- L6: "When to use it" pill: "double-check any cube's divisor count". No new numbers.
(The check alone doesn't use the 15; it works here because only one choice passes. Don't claim more on screen.)

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, voiced card full opacity, others dimmed.
- L1–L2 (24): row `4 × 6 = 24` (the 6 red, "missing +1"); L2: a row of q-exponent chips 0,1,2,3,4,5,6 (seven chips),
  label "7 choices", then strike the `4 × 6` row. Numbers L1: 24, 1, 6, 4. L2: 0, 6, 7.
- L3 (45): row `15 × 3 = 45`. Numbers: 45, 15, 3.
- L4 (30): row `15 × 2 = 30`. Numbers: 30, 15, 2.
- L5: strike both `15 × 3` and `15 × 2` rows; a green 3-step strip "change the exponents → +1 each → multiply". Numbers: 1.
- L6 (20): rows `n² = p² × q⁴` → `p³ × q⁴` (the q⁴ red: "not cubed"), `4 × 5 = 20`, struck. Numbers: 20, 4, 5.

### variant (chapter "Your turn: twenty-one divisors"), 2 lines
Variant card: "n has exactly 2 different prime factors, and n² has exactly 21 positive divisors. How many positive
divisors does n³ have?" L1: highlight "21"; L2: "n³ → ?" chip. Numbers: 2, 21.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Twenty-one divisors: the answer"), 6 lines
- L1: `21 = 3 × 7` ✓ and `21 = 1 × 21` greyed with "a prime left out". Numbers: 21, 3, 7, 1.
- L2: `2a + 1 = 3 → a = 1`, `2b + 1 = 7 → b = 3`. Numbers: 2, 1, 3, 7.
- L3: `n³ = p³ × q⁹`, `3 + 1 = 4`, `9 + 1 = 10`. Numbers: 3, 9, 4, 10.
- L4: `4 × 10 = ?`. Numbers: 4, 10.
- L5: `= 40` big green, chime at line end. Numbers: 40.
- L6: `40 = 39 + 1` ✓ "cube check passes". Numbers: 40, 39, 1.

### recap (chapter "Recap"), 3 lines
- L1: 3-step strip: `n² → 15` → `a = 1, b = 2` → `n³ → 28` (arrows backward then forward). Numbers: 15, 1, 2, 28.
- L2: the rule card big: `(exponent + 1) × (exponent + 1)`. Numbers: 1.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Cube a number of your own, and test the cube check. Talk soon!" />`
  (identical to the spoken line).

## Packaging
Title + thumb-hook pairs (picked #1: it puts both problem numbers/objects, n² and 15, up front and reads as a puzzle in
~37 chars; #2 loses "n²/n³", which is what a searcher types):
1. "n² Has 15 Divisors: How Many for n³? | AMC 8 Number Theory" / thumb "Now Cube It!" **(picked)**
2. "Square Has 15 Divisors. The Cube? | AMC 8 Number Theory" / "n³ = ?"
3. "From n² to n³: How Many Divisors? | AMC 8 Number Theory" / "15 → ?"
4. "Two Primes, 15 Divisors: Cube It! | AMC 8 Number Theory" / "Count Again?"
5. "15 Divisors for n²: What About n³? | AMC 8 Number Theory" / "Square → Cube"

Thumb (`Thumb` on `lib/Thumb.tsx` ThumbFrame): chip "AMC 8 Practice", hook "Now Cube It!" 96 px, figure = the 15-cell
divisor grid (5 × 3, empty cells, headers hidden or generic) labelled `n²: 15`, an arrow, and a ghost grid with a big "?"
labelled `n³`. Never 28, never a 4 × 7 grid. Hook shares no word with the title.
Query test: "AMC 8 number of divisors problem", "n squared has 15 divisors", "divisors of n cubed" → title + description line 1.
