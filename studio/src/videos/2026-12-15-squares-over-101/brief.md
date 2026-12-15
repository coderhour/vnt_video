# Build brief: 2026-12-15-squares-over-101

App-first AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c4-149` (difficulty 5).
Answer **3300** (choice D, index 3). Variant (round down k²/17 for k = 1..16, add) answer **80**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on 1920×1080 (y down). Stage above y ≈ 860.

Near-twin (same topic only, not the same problem): `2026-12-01-floor-roots-flip-grid` (floors of square roots, dot grid)
and this batch's `2026-12-15-two-floor-rules`. Keep visuals different: **no dot grid, no lattice/staircase picture, no
case tables of m and n**. This video's look is a *remainder strip* and *partner arcs* (below). Space publishing apart.

**No figure / no scale issue.** The bank has no SVG. Pure number theory: prompt card, equation rows, a remainder strip.
Nothing is a ruler, so there is no off-scale concern.

Bank prompt (verbatim on the question card, KaTeX):
`What is \left\lfloor\dfrac{1^2}{101}\right\rfloor+\left\lfloor\dfrac{2^2}{101}\right\rfloor+\cdots+\left\lfloor\dfrac{100^2}{101}\right\rfloor? (Here \lfloor x\rfloor is the greatest integer not more than x.)`
Choices in order: A 3200, B 3250, C 3283, D 3300, E 3350.

Hook pattern: **direct challenge to the viewer** (plain question): "Uma has a hundred rounded-down fractions to add. Could
you finish before her?" No size claim, no method named, no choice ruled out.

## Global rules
- Full question card AND the A–E choice row must be on screen by ~8 s: bring both in at the START of `question` (frame of
  "Hi, I'm Vantee."), before they are read; then highlight per line.
- Never show 3300, a ✓ on D, "5050", "2525", "25 pairs" or "− 50" before the line that says it (5050: sol1-partners L7;
  3300: sol1-answer L3). The pre-pause scenes (intro, question, asked, try1) show no remainders, no 10² = 100, no 3350, no 101·3350.
- Never show the variant's 80, "8 pairs", "136" or "88" before variant-answer (88 at L2, "8 pairs" at L1, 80 at L4).
  The variant and try2 cards show only the variant sum (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use `\dfrac`
  or `/`, never `\tfrac`. No chained false equations (write `900 = 8 × 101 + 92` and `(900 − 92) / 101 = 8` as TWO rows).
- No "mod", no "≡" on screen (kid words: "leaves", "remainder"). "⌊ ⌋" only on the prompt card / variant card and in
  the asked scene's example.
- Answer reveals (sol1-answer L3, variant-answer L4): chime at the END of the line. Correct = success `#21c45d`; trap cards
  error red `#ef4343`.
- Rule wording must stay exact: the partner fact is "remainders of k² and (10k)² add to 101" (true for every k = 1..100
  because 101 is prime, so no remainder is 0). Don't write "always" without "for k = 1 to 100".

## Shared visual: the remainder strip
A horizontal bar 1600 px wide (x 160–1760) split into a whole-number part and a leftover part, used for one term:
`900 = [ 8 × 101 | 92 ]`. Whole part in brand purple `#7b61ff`, leftover in amber. Reused small in sol2 (fraction view).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a big card with the sum written as `⌊1²/101⌋ + ⌊2²/101⌋ + ⌊3²/101⌋ + … + ⌊100²/101⌋` (\dfrac), and a
small stopwatch icon (challenge feel) with "Uma" name tag on a little avatar chip, left. Numbers: 100 (as "100²"), 101.
Under it a "100 terms" bracket (said: "a hundred").

### question, 6 lines
L1 ("Hi, I'm Vantee."): the full prompt card slides into the top half AND the A–E choice row appears below it (≈ 6 s).
- L2: highlight `⌊1²/101⌋`. Numbers: 1, 101.
- L3: highlight `2²`, `3²`, `…`, `100²`, then the `+` signs pulse. Numbers: 2, 3, 100.
- L4–L6: the choice chips highlight as read: A 3200, B 3250 (L4); C 3283, D 3300 (L5); E 3350 (L6).

### asked, 2 lines
- L1: row `50² / 101 = 2500 / 101`, then a number line 24–25 with a dot at ~24.75 (no decimal label). Numbers: 50, 101, 24, 25
  (2500 may appear as 50² = 2500, it's the same number).
- L2: row `⌊2500/101⌋ = 24` in green; then pulse the choice row ("close"; no gap labels). Numbers: 24.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices still visible.

### sol1-split (chapter "Solution 1: Subtract the remainders"), 4 lines
- L1: title pill "Rounding down = throwing away a remainder". No numbers.
- L2: the remainder strip for 900: rows `30² = 900`, `900 = 8 × 101 + 92`; strip whole part "8 × 101", leftover "92".
  Numbers: 30, 900, 8, 101, 92.
- L3: row `⌊900/101⌋ = (900 − 92) / 101 = 8`. Write as two rows: `⌊900/101⌋ = 8` and `(900 − 92) / 101 = 8`. Numbers: 900, 92, 101, 8.
- L4: the big plan row: `sum = (all the squares − all the remainders) / 101`, words in boxes. Numbers: 101.

### sol1-squares, 2 lines
- L1: `1² + 2² + … + 100² = (100 × 101 × 201) / 6`. Numbers: 100, 101, 201, 6.
- L2: `= 338350` and below `338350 = 101 × 3350`. Numbers: 338350, 101, 3350. Keep the plan row from sol1-split L4 at top
  with "all the squares" filled in as 338350.

### sol1-mirror, 3 lines
- L1: a row of number tiles 1 2 3 … 50 | 51 … 99 100 (ends visible, middle elided), arcs drawn 1↔100, 2↔99. Numbers: 1, 100, 2, 99.
- L2: under the arcs: `(101 − k)² − k² = 101 × (101 − 2k)` with caption "same remainder". Numbers: 101.
  (k is on screen only, never spoken bare.)
- L3: the right half 51–100 fades grey; label "× 2" over it. Numbers: 50 (as tile), 2 → "double" (show "× 2").

### sol1-partners, 8 lines (the key idea)
Layout: left, a two-column table "number | square | leaves"; right, partner arcs on the 1–50 tile row.
- L1: big row `10² = 100 = 101 − 1`. Numbers: 10, 100, 101, 1.
- L2: table rows `1 | 1 | 1` and `10 | 100 | 100`, then a bracket `1 + 100 = 101` (green). Numbers: 1, 10, 100, 101.
- L3: rows `2 | 4 | 4` and `20 | 400 | 97`, bracket `4 + 97 = 101`. Numbers: 2, 4, 20, 400, 97, 101.
- L4: `(10k)² = 100 × k²`. Numbers: 10, 100.
- L5: `100 × k² = 101 × k² − k²`, then "the two remainders add to 101". Numbers: 101.
- L6: tile 7 → arrow to 70 (greyed, past 50) → mirror arrow to 31; arc 7↔31 on the 1–50 row. Numbers: 50, 7, 70, 31.
- L7: the 1–50 row fills with 25 coloured arcs (one colour per pair); badge `25 × 101 = 2525`. Numbers: 1, 50, 25, 2525
  (101 may stay in the badge).
- L8: badge `2525 × 2 = 5050`, labelled "all 100 remainders". Numbers: 5050 (2 for "doubled").

### sol1-answer, 3 lines
- L1: `(338350 − 5050) / 101`. Numbers: 338350, 5050, 101.
- L2: `= 333300 / 101`. Numbers: 333300, 101.
- L3: `= 3300` in green, D chip ✓, chime at line end. Numbers: 3300.

### sol2-parts (chapter "Solution 2: Average the leftovers"), 5 lines
- L1: `1²/101 + 2²/101 + … + 100²/101 = 3350` (exact, \dfrac). Numbers: 100, 3350.
- L2: the remainder strip in fraction form, letters only: `k²/101 = whole part + r/101`, the r/101 part in amber
  labelled "dropped". Numbers: 101.
- L3: two amber pieces `r/101 + (101 − r)/101 = 1`, then "100 parts → 50 pairs → lose 50". Numbers: 1, 100, 50.
- L4: `3350 − 50 = 3300` green. Numbers: 3350, 50.
- L5: pill "Leftovers pair up → average leftover = 1/2". Numbers: 1/2.

### traps (chapter "Common traps"), 5 lines
Five red cards, one per wrong choice, appearing as spoken:
- L1: E `338350 / 101 = 3350` "no rounding down". Numbers: 3350.
- L2: B `(338350 − 2 × 5050) / 101 = 3250` "remainders taken twice". Numbers: 3250 shown on the chip.
- L3: B also `3350 − 100 = 3250` "a whole 1 off each term"; then a small note "each term loses less than 1". Numbers: 1.
- L4: A `3350 − 100 − 50 = 3200`. Numbers: 50 (100 already shown).
- L5: C: `338350 − 101 × 3283 = 6767` → "≈ 68 per remainder" vs "pairs force 50.5". Numbers: 68, 50.5 (spoken "fifty and a half";
  show `50½`).

### variant (chapter "Your turn: a variant"), 1 line
Variant card: `⌊1²/17⌋ + ⌊2²/17⌋ + … + ⌊16²/17⌋ = ?` Numbers: 1, 17, 16. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card, Countdown 5.

### variant-answer, 4 lines
- L1: `4² = 16 = 17 − 1`, then "16 remainders → 8 pairs of 17". Numbers: 4, 16, 17, 8.
- L2: `1² + … + 16² = 1496 = 88 × 17`. Numbers: 1496, 88, 17.
- L3: `88 − 8`. Numbers: 8.
- L4: `= 80` green, chime at end. Numbers: 80.

### recap (chapter "Recap"), 2 lines
- L1: card "Rounding down drops a remainder. Pair remainders that fill up the divisor." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Hunt for remainder partners. See you soon!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Faster Than Uma?"**. Figure: the sum `⌊1²/101⌋ + ⌊2²/101⌋ + … + ⌊100²/101⌋`
big (two lines if needed) with a stopwatch icon. Never 3300, no choice row, no 5050, no 10² trick.

## Title options (title | thumb hook)
1. **Round Down 100 Squares Over 101 | AMC 10 Number Theory** | "Faster Than Uma?"  ← picked
2. 100 Floors, One Sum: Can You Add Them? | AMC 10 Number Theory | "Beat the Clock?"
3. ⌊k²/101⌋ From 1 to 100: What's the Sum? | AMC 10 Number Theory | "Add All 100?"
4. Add 100 Rounded-Down Fractions | AMC 10 Number Theory | "Round Down, Then Add?"
5. Squares Over 101, Rounded Down: Total? | AMC 10 Number Theory | "Too Many Terms?"
Why 1: numbers from the problem (100, 101) in the hook and the search words "round down" + "squares"; #3 has floor symbols
that read badly in the feed and search.
