# Builder brief: 2026-12-25-when-trinomial-divides

Question `amc_practice_amc10_algebra_template:c6-137` (AMC 10, level 4).
Prompt: For how many integers \(n\) with \(1\le n\le100\) is \(x^2+x+1\) a factor of \(x^{2n}+x^n+1\)?
Choices: A 33 | B 34 | C 50 | D 66 | E 67. **Answer E, 67.**
Core trick: x³ − 1 = (x − 1)(x² + x + 1), so x³ leaves remainder 1 and only n's remainder by 3 matters: the n that are not multiples of 3 work.
Variant: x³ + x² + x + 1 into x^{3n} + x^{2n} + x^n + 1, n from 1 to 30 → **15** (only odd n; multiples of 4 leave 4, the other even n leave 2x² + 2).
Related, not duplicates: `2026-12-25-x-2027-tiny-remainder` (one fixed polynomial, x³ → −1), `2026-12-25-fifty-thirty-remainder` (divisor (x − 1)²).

APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below.
Hook pattern: **which is bigger / guess first** (as assigned: more hits or more misses?), paid off at `s2-count[2]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py. If a line is reworded for TTS, update its key in `captions` too.

Title: "When Is x² + x + 1 a Factor? | AMC 10 Polynomials". **Thumb hook: "Does It Fit?"**
Pairs considered:
1. CHOSEN "When Is x² + x + 1 a Factor? | AMC 10 Polynomials" / "Does It Fit?"
2. "More Hits or More Misses? 100 Tries | AMC 10 Algebra" / "Does It Fit?"
3. "66 or 67? Count the Values of n | AMC 10 Polynomials" / "Does It Divide?"
4. "100 Giant Polynomials, One Divisor | AMC 10 Algebra" / "Which Ones Fit?"
5. "Can You Test 100 Divisions at Once? | AMC 10 Algebra" / "Every Time?"
(1) beat (2): it leads with the problem's own object and holds the words people search ("x² + x + 1 factor"), while (2) could be about anything.

Line refs are `scene[line]`, 0-based. All-algebra video, no geometric figure. Two star visuals:
- **Machine row**: a power on the left, an arrow labelled "leaves", its small leftover on the right.
- **Number strip**: tiles for n; works = green with a check, fails = red with a cross, untested = grey.

## Global rules
- Colours: divisor x² + x + 1 = `C.primary`; the x² part, x part and 1 part of a leftover = violet, amber, ink; multiples of the divisor that drop out = `C.muted`; fails and traps = `C.red`; final answer = `C.green`.
- "Leaves" is an arrow labelled "leaves" (or "swap"). **Never write x³ = 1 or x⁶ = 1** (false as equations), and never ≡, "mod" or ω. True equations are fine: x³ = (x³ − 1) + 1.
- x³ − 1 not before `s1-three[1]`. No colouring of any n tile before its line: n = 1 at `s1-small[0]`, 2 at `[3]`, 3 at `s1-three[4]`, the rest from `s1-repeat[2]`. No green/red pattern in intro, question, asked, try1 or the thumb.
- 66 not before `s1-count[0]`; 67 only as a neutral choice chip before `s1-count[2]`. Never highlight or strike a choice earlier.
- Variant: x⁴ − 1 not before `variant-sol[0]`; 15 only at the end of `variant-sol[5]`; no odd/even hint before that scene.
- KaTeX ≥ 48 px, exponents readable (rows with x^{2n} at ≥ 64 px), one idea per row, rows end before x ≈ 1880, stage above y ≈ 860. Double the backslashes in JS strings.
- Captions use the characters ⁿ, ⁴, ⁵, ⁶, ⁰: check on the first stills that Nunito draws ⁿ (x²ⁿ); if not, override that caption with "x^(2n)".
- Number strip geometry: tiles 84 × 84, pitch 100, so 12 tiles span 1184 px; start at x = 368 to centre. For 1–100 show 33 groups of 3 as small blocks (11 blocks per row, 3 rows; block pitch 150, tiles 42 × 42, start x = 140, rows at y = 300, 400, 500) and tile 100 alone at the start of a 4th row (x = 140, y = 600). Small tiles are colour only, no numbers inside, except labels ≥ 48 px "1" above the first tile, "99" beside the last block and "100" beside the lone tile.

## Scenes
**intro** (≤ 8 s). Frame 0: the big fraction, numerator x^{2n} + x^n + 1, denominator x² + x + 1, with "n = 1, 2, 3, …, 100" under it. [0] two empty meters, "works ?" and "fails ?", the same size, no numbers. [1] pill "Guess now!".

**question**: the full card is up from the scene's first frame: the prompt and choices A–E. [0] sweep "1 ≤ n ≤ 100". [1] sweep x² + x + 1, then "factor", then x^{2n} + x^n + 1. [2] chips light in turn, all the same colour. [3] name line, nothing new.

**asked**: [0] 12 dots in 4 rows of 3, "12 ÷ 3 → remainder 0", so "3 is a factor of 12". [1] same shape: (x^{2n} + x^n + 1) ÷ (x² + x + 1) → "remainder 0 ?"; goal chip "count every n with remainder 0".

**try1** (pause): `<Countdown seconds={5}>`, question and choices visible.

**s1-small** (chapter). The strip shows tiles 1–6, all grey, along the bottom of the stage (y ≈ 740). Rows above:
- [0] n = 1: x² + x + 1, tag "the divisor itself"; tile 1 → green.
- [1] n = 2: x⁴ + x² + 1 (show the exponents 2n = 4 and n = 2).
- [2] (x² + 1)² = x⁴ + 2x² + 1, the 2x² highlighted; then x⁴ + x² + 1 = (x² + 1)² − x².
- [3] = (x² + 1 + x)(x² + 1 − x), side note a² − b² = (a + b)(a − b); reorder to (x² + x + 1)(x² − x + 1); first bracket glows as the divisor; tile 2 → green.

**s1-three**: strip stays.
- [0] n = 3: x⁶ + x³ + 1.
- [1] working in two rows: (x − 1)(x² + x + 1) = x³ + x² + x − x² − x − 1, strike x² with −x² and x with −x (all four), = x³ − 1.
- [2] x³ = (x³ − 1) + 1: bracket grey "multiple of the divisor", the 1 coloured; tool card **x³ → 1** ("leaves"), pinned top right to the end of `s1-repeat`.
- [3] x⁶ = x³ · x³ → 1 · 1 = 1. The proof goes under it at ≥ 48 px: x⁶ = (x³ − 1)(x³ + 1) + 1, bracket product grey "multiple of the divisor". This is WHY the leftovers may be multiplied, so do not skip it.
- [4] under x⁶ + x³ + 1 the leftovers 1 + 1 + 1 = 3, tag "3 ≠ 0"; tile 3 → red.

**s1-repeat**: two rows, n and n + 3.
- [0] strip: 1 green, 2 green, 3 red, 4–6 grey with "?"; an arrow "+3" from 1 to 4.
- [1] x^{n+3} = x^n · x³, x³ → 1, so "same remainder as x^n".
- [2] x^{2(n+3)} = x^{2n+6} = x^{2n} · x⁶, x⁶ → 1, "same remainder as x^{2n}"; then arrows +3 copy the colours to 4, 5, 6, and the strip extends to 12 in the same pattern.

**s1-count**: the 1–100 layout above.
- [0] 33 blocks fill in (green, green, red); "99 = 33 × 3", then "33 × 2 = 66".
- [1] tile 100 pops in alone → green, tag "first of a new group, like n = 1".
- [2] 66 + 1 = 67, choice E chip green, chime at the END of the line.

**s2-swap** (chapter). Machine rows.
- [0] tool card **x³ → 1** ("swap").
- [1] an exponent as blocks: x⁷ = x³ · x³ · x → 1 · 1 · x = x (example on screen only as blocks, no other number). Tag "throw away 3s".
- [2] n = 50: x^{100} + x^{50} + 1.
- [3] 100 = 33 · 3 + 1, x^{100} → x. [4] 50 = 16 · 3 + 2, x^{50} → x². Each arrow drops from its own term.
- [5] the leftovers slide together: x + x² + 1, reorder to x² + x + 1, "the divisor itself → remainder 0", tile 50 green.

**s2-cases**: table, columns "n leaves | 2n leaves | x^{2n} + x^n + 1 leaves", rows filled per line.
- [0] row 1: 1 | 2. [1] row 2: 2 | 4 → 4 − 3 = 1.
- [2] row 1 last cell x² + x + 1, row 2 last cell x + x² + 1, both "→ 0" green.
- [3] row 3: 0 | 0 | 1 + 1 + 1 = 3, red.

**s2-count**: [0] 3, 6, 9, …, 99 in red, 99 ÷ 3 = 33. [1] 100 − 33 = 67, E chip, small chime. [2] the two intro meters return and fill: works 67, fails 33. [3] x = 10: 10² + 10 + 1 = 111. [4] 10⁴ + 10² + 1 = 10101 = 91 × 111. [5] 10⁶ + 10³ + 1 = 1001001 = 9018 × 111 + 3, the 3 in red; keep a small tag "a check, not a proof" through [3]–[5]. [6] pill "Huge or letter exponents? Shrink them."

**traps** (chapter), one card per line:
- [0] A 33: 3, 6, …, 99 = the red ones; 100 − 33 = 67.
- [1] B 34: 1, 4, 7, …, 100 = 34 values; then 2, 5, 8 arrive in green, "missed".
- [2] C 50: "only odd n?" 1, 3, 5, …, 99; tile 2 green (works), tile 3 red (fails).
- [3] D 66: 33 × 2 = 66, the lone tile 100 pulses, 66 + 1 = 67.

**variant** (chapter): [0] divisor x³ + x² + x + 1. [1] x^{3n} + x^{2n} + x^n + 1. [2] "n = 1, 2, …, 30: how many?". No choices.
**try2** (pause): that card stays, `<Countdown seconds={5}>`, chip "x^? leaves 1".
**variant-sol**: strip of tiles 1–12, grey.
- [0] (x − 1)(x³ + x² + x + 1) = x⁴ + x³ + x² + x − x³ − x² − x − 1, strike the three pairs, = x⁴ − 1.
- [1] tool card **x⁴ → 1**, "throw away 4s".
- [2] tile 1 green; n = 3: 9, 6, 3 → 1, 2, 3 (9 − 8, 6 − 4, 3), leftovers x + x² + x³ + 1 = the divisor; tile 3 green.
- [3] n = 2: 6, 4, 2 → 2, 0, 2; x² + 1 + x² + 1 = 2x² + 2; tile 2 red.
- [4] n = 4: 12, 8, 4 → 0, 0, 0; 1 + 1 + 1 + 1 = 4; tile 4 red.
- [5] "+4" arrows copy the colours to 5–12; side note "n up by 4 → exponents up by 12, 8, 4: only extra 4s"; then 1, 3, 5, …, 29 and 30 ÷ 2 = 15, green, chime at line end.

**recap** (chapter): [0] x³ − 1 = (x − 1)(x² + x + 1) and the card x³ → 1. [1] x^{100} shrinks to x; the green, green, red strip. [2] SignOff.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 10 Practice". Lines "Does" / "It" + red "Fit?" (`C.red`) at 96 px. Figure: a big stacked fraction, numerator x^{2n} + x^n + 1, denominator x² + x + 1 (KaTeX, fraction about 600 px wide, denominator in `C.primary`), and under it five equal grey tiles "1 2 3 … 100", each number tile with a "?". No green/red tiles, no x³, no choices, no answer.
