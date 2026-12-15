# Build brief: 2026-12-14-beads-square-shares

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-257` (difficulty 5). Answer **6** (choice C,
index 2). Variant (divisors d of 1800 with 1800/d a perfect square) answer **8**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for exponent / equation lines. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (topic only): `2026-11-16-square-divisors-9-factorial`** (counts the square divisors of 9!, with a prime-power
table and a list of square roots) and this batch's divisor videos (`-triple-six-to-nine`, `-thousand-divisors-zeros`,
`-cube-from-divisors`, `-multiply-factors-72`). **Keep visuals different:** no plain exponent table with columns of
2ᵃ / 3ᵇ, no pair table, no rainbow arcs. This video's look = **bead jar + square bead piles** (a share drawn as an n×n
block of beads) and **exponent dials** (one round dial per prime, see sol2).

**No figure.** The bank has no SVG. Number theory; the bead piles are icons, not a ruler. Pre-pause rule instead of
off-scale: before try1, never show a group of 6 of anything (no 6 piles, no 6 ghost shares) and no list of squares
that divide 720.

Bank prompt (verbatim on the question card): "How many positive divisors \(d\) of \(720\) make \(\frac{720}{d}\) a
perfect square?" (render the fraction with `\dfrac`).
Choices (in this order, lettered A–E): 3, 4, 6, 8, 30. Letters are safe here (the puzzle letter is lowercase d).

Hook pattern: **real-world setup** (one story line with Greta, then the question). No size claim, no method named, no
choice ruled out. Full question card AND the choice row must be on screen by ~8 s (question L2–L4; the card appears on
question L1).

## TTS notes
- Lowercase "d" is read as the letter "dee". If `--check` hears "the" or drops it, reword minimally ("the number d") and list it.
- "seven hundred twenty over d" = the fraction 720/d; on screen as `\dfrac{720}{d}`.
- Sign-off has no hyphen.

## Global rules
- Never show 6 as the answer, a ✓ on choice C, "6 shares", the full green list of 6 squares, or "3 × 2 × 1" before
  sol1-count L2. The squares appear one at a time in sol1-list as they are said; the "count" tally starts only on sol1-count L1.
- Never show the variant answer 8, "2 × 2 × 2", or the variant's square list before variant-answer L4 (the list only on L5).
  The variant and try2 cards show only the variant question (no choices).
- Pre-pause scenes (intro, question, asked, try1): no prime factorization, no list of square divisors, no "even powers".
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` (never `\tfrac`). One equation per
  row, never chained (`720 ÷ 4 = 180` alone; don't write `720 = 2⁴·3²·5 = …` chains).
- Answer reveals (sol1-count L2, variant-answer L4): chime at the END of the line; strong motion beat.
- Trap cards use error red `#ef4343`; good squares / correct count use success `#21c45d`; fails grey with a red ✗.

## Shared visuals
- **Bead jar**: a rounded glass jar (≈ 260×320) with a "720" label, beads as small circles (no exact count drawn).
- **Square pile**: a share of size n² drawn as an n×n block of 18 px beads (only for small squares ≤ 36; for 144 draw a
  12×12 block at 10 px beads; never draw a pile for a non-square share, use a ragged heap with the number instead).
- **Choice row**: chips A 3 · B 4 · C 6 · D 8 · E 30 along the bottom (y ≈ 800) on the question card and pause cards.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the bead jar (center-left, x ≈ 560) labelled 720, and to its right three ghost piles with "?" (an empty square
outline each, of sizes that differ; DON'T show 6 piles). A purple pill "every share = a perfect square?" fades in on
"perfect square". Numbers on screen: 720.

### question, 4 lines
Jar shrinks to the top-left corner (scale 0.45). The prompt card appears on L1 ("Hi, I'm Vantee.").
- L2: highlight "positive divisors d of 720". Numbers: 720.
- L3: highlight `\dfrac{720}{d}` and "perfect square". Numbers: 720.
- L4: choice chips slide in one per value as said: 3, 4, 6, 8, 30.

### asked, 2 lines
- L1: a mapping panel: jar → `d` piles labelled "d = number of shares", one pile tagged "`\dfrac{720}{d}` = beads per share".
  Numbers: 720.
- L2: three square bead blocks 3×3, 5×5, 7×7 with labels `9 = 3 × 3`, `25 = 5 × 5`, `49 = 7 × 7`. Numbers: 9, 25, 49
  (3, 5, 7 appear as the side counts; fine, they're the "number times itself").

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-flip (chapter "Solution 1: count the shares"), 4 lines
- L1: jar splits into 10 ragged heaps; row `720 ÷ 10 = 72`; a "72" heap with a red ✗ "not a square". Numbers: 10, 72.
- L2: two arrows: "hunt for d" (crossed, grey) → "hunt for the share size" (green). No new numbers.
- L3: row "share = a perfect square that divides 720" and a small two-way arrow `share ↔ d = \dfrac{720}{\text{share}}`
  ("exactly one d" tag). Numbers: 720.
- L4: a heading for a list column on the left: "squares that divide 720". Numbers: 720.

### sol1-list, 7 lines
Left column (x ≈ 120–900): one row per square as it's said: the square, then `720 ÷ q = …` or "✗". Good rows get a
small green square pile icon at the row end; failing rows are grey with a red ✗. Keep rows ≤ 64 px tall; the column may
wrap into a second column for the fails.
- L1: rows `1` ✓ (`720 ÷ 1 = 720` NOT shown, just ✓ "divides everything") and `4`: `720 ÷ 4 = 180` ✓. Numbers: 1, 4, 720, 180.
- L2: `9`: `720 ÷ 9 = 80` ✓; `16`: `720 ÷ 16 = 45` ✓. Numbers: 9, 720, 80, 16, 45.
- L3: `25` ✗ with a tag "720 has a single factor of 5"; `36`: `720 ÷ 36 = 20` ✓. Numbers: 25, 720, 5, 36, 20.
- L4: one grey row `49, 64, 81, 100, 121` ✗. Numbers: 49, 64, 81, 100, 121.
- L5: `144`: `720 ÷ 144 = 5` ✓ (a 12×12 pile icon). Numbers: 144, 720, 5.
- L6: right panel "bigger squares?": row "quotient < 5" then chips 1, 2, 3, 4. Numbers: 5, 1, 2, 3, 4.
- L7: under each chip, the matching share: 720, 360, 240, 180, each with a red ✗ "not a square". Numbers: 720, 360, 240, 180.

### sol1-count, 3 lines
- L1: the six green rows glow one at a time; no counter, no number. No new numbers.
- L2: big "6" (success green), choice C chip turns green with ✓. Strong motion beat + chime at line end. Numbers: 6.
- L3: a row of six small bead-jar groups, labelled by d: 5, 20, 45, 80, 180, 720 (each under its square: 144, 36, 16, 9, 4, 1
  already on screen). Numbers: 5, 20, 45, 80, 180, 720.

### sol2 (chapter "Solution 2: even powers"), 8 lines
**Exponent dials**: three round dials (≈ 220 px) labelled 2, 3, 5, each with ticks for its allowed exponents 0…max.
- L1: row `720 = 2^4 \times 3^2 \times 5` (one equation, no chain). Then three dials appear with ranges 0–4, 0–2, 0–1.
  Numbers: 720, 2, 4, 3, 2, 5.
- L2: rule card "perfect square ⇔ every prime has an even power". No new numbers.
- L3: dials' max ticks glow: "powers no bigger than these". No new numbers.
- L4: dial 2: ticks 0, 2, 4 light green, 1 and 3 grey; badge "3 choices". Numbers: 2, 0, 4, 3.
- L5: dial 3: ticks 0, 2 green, 1 grey; badge "2 choices". Numbers: 3, 0, 2.
- L6: dial 5: tick 0 green, 1 grey with "odd"; badge "1 choice". Numbers: 5, 0, 1.
- L7: row `3 \times 2 \times 1 = 6`, then a "Same answer!" pill. Numbers: 3, 2, 1, 6.
- L8: "When to pick it" card: "big number → don't list squares". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per choice (chip letter + value on its left).
- L1: card A (3): dial 2 alone with 0, 2, 4; the 3 and 5 dials faded with a red "forgot these". Numbers: 3, 2.
- L2: card B (4): row `720 = 8 \times 9 \times 10`; then the 10 splits into `2 × 5` with the 2 circled in red
  ("missed"). Numbers: 4, 720, 8, 9, 10, 2.
- L3: row `2^3` (red) → dial 2 shows 0–3 with 0, 2 green; row `2 \times 2 = 4`. Numbers: 2, 3, 0, 4.
- L4: card D (8): three blocks 16 | 9 | 5. Numbers: 8.
- L5: each block flips to the left (to d) or right (to the share); a 2 × 2 × 2 tree ends in 8 blank leaf tiles (no values
  on them). Numbers: 16, 9, 5, 2, 8.
- L6: one leaf fills in as "5" and turns red ✗ "not a square"; a ghost tile "4" with "missing!" in red. Numbers: 5, 4.
- L7: card E (30): a grid of 30 dots "all divisors of 720", none checked. Numbers: 30, 720.
- L8: `d = 1` → share `720` ✗ "not a square". Numbers: 1, 720.

### variant (chapter "Your turn: eighteen hundred"), 1 line
Variant card: "How many divisors d of 1800 make `\dfrac{1800}{d}` a perfect square?" No choices. Numbers: 1800.

### try2 (pause, hold 5)
Variant card stays, `<Countdown seconds={5}>`.

### variant-answer (chapter "Eighteen hundred: the answer"), 5 lines
Reuse the exponent dials (new ranges).
- L1: row `1800 = 2^3 \times 3^2 \times 5^2`; dials 0–3, 0–2, 0–2. Numbers: 1800, 2, 3, 3, 2, 5, 2.
- L2: each dial lights 0 and 2 green. Numbers: 2, 0, 3, 5.
- L3: badges "2", "2", "2" on the three dials. Numbers: 2, 3.
- L4: big "8" (green) + chime at line end. Numbers: 8.
- L5: row of 8 square chips: 1, 4, 9, 25, 36, 100, 225, 900. Numbers: same.

### recap (chapter "Recap"), 3 lines
- L1: card "Flip it: count the perfect squares that divide the number". No numbers.
- L2: card "even power for each prime, up to its power → multiply the choices" with a mini dial icon. No numbers.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Happy dividing!" />`.
  Sign-off line exact text: "Next time you share snacks, check if every share could be a square. Happy dividing!"

## Thumb (SKILL §7)
`ThumbFrame`, chip "AMC 8 Practice", hook **"Which Divisors Work?"** (96 px; doesn't repeat title words), figure: the
bead jar labelled 720 pouring into three square bead piles with "?" on each, and `\dfrac{720}{d}` big beside it. No answer,
no choice row.

## Title + thumb options (picked: 1)
1. "When Is 720 ÷ d a Perfect Square? | AMC 8 Number Theory" + "Which Divisors Work?" ← picked
2. "Divisors of 720 That Leave a Square | AMC 8 Number Theory" + "Square Shares Only?"
3. "Split 720 Into Perfect Square Shares | AMC 8 Number Theory" + "Which d Work?"
4. "720 Over d, a Perfect Square: Which d? | AMC 8 Number Theory" + "Greta's Bead Puzzle"
5. "720 Beads in Square Shares | AMC 8 Number Theory" + "How Many Splits?"
1 beat 2: it is the exact question a kid types ("720/d perfect square") and the thumb can then carry "Divisors".
