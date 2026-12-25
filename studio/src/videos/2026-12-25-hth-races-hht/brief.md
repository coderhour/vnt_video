# Builder brief: 2026-12-25-hth-races-hht

Question id: `amc_practice_amc10_mock_test_template:c2-008` (AMC 10-style, level 4).
Prompt: "A fair coin is flipped again and again. Ana wins if the three flips H, T, H appear in a row (in this order) before the three flips H, H, T appear in a row. Ben wins if H, H, T appears first. What is the probability that Ana wins?"
Choices A 1/4 | B 1/3 | C 3/8 | D 1/2 | E 2/3. Answer **B, 1/3**.
Core trick: race between two patterns: after H, H Ben is sure to win; after H, T, T the race starts over. So p = 1/4 + 1/4 × p, or four equal cards with the do-over card covered.
Variant: Mia H,T,T,H against Leo H,H,T → **1/5**. `verify.py` recomputes everything from the rules and by listing all 2^16 flip lists. L0 = first line of a scene.
Hook pattern: "real-world setup" (as assigned): a coin flip for the last slice of pizza. "Is the race fair?" is answered in `sol1-eq` L5; the pizza comes back in `recap` L2.
Related but different: `2026-12-15-heads-tails-heads-wait` (expected number of flips, no race).
Title: "HTH vs HHT: Which Comes First? | AMC 10 Probability". **Thumb hook: "A Fair Race?"** (Changed in review: SKILL §7, the thumb never rules out the trap.) It beat the runner-up because the title names the exact two patterns and the thumb asks about the odds without sharing a word.
Other pairs considered: "Ana's HTH or Ben's HHT: Fair Race?" + "Who gets the pizza?" (runner-up: the thumb doesn't say it is maths); "Two Coin Patterns, One Winner" + "Same odds?"; "3 Flips Win the Pizza" + "Pick a side"; "Coin Flip Race: Can Ana Beat Ben?" + "HTH or HHT?".
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py. App-first: no mp4.

## Global rules
- Never highlight choice B or show a computed 1/3 before `sol1-eq` L4. The plain choices row on the question card is fine. No 2/3 as Ben's chance before `sol1-eq` L5.
- Never show "Ben wins two for each one of Ana's" before `sol2-shares` L2. The four cards appear only in `sol2-cards`.
- `p` first appears in `sol1-start` L2. In the variant, 4/8 appears on L4 and 1/5 only on L5.
- Never suggest that Ben has already won at H, H: he is SURE to win, but the winning T still has to land.
- Flips are one line that only grows to the right; a pattern is always three coins next to each other. Never reorder coins. All demo flips are hard-coded (no `Math.random()`), and must not contain a finished pattern before the one being shown.
- Colours: Ana / Mia = orange `#f59e0b`, Ben / Leo = purple `#7b61ff`, do-over = grey `#94a3b8`. Red `#ef4343` only on traps and the Thumb hook. Green only for the answer check.
- Coin = circle with a bold letter: H gold, T light blue-grey, letter ≥ 48 px, one component. Write fractions with `\dfrac`, digits ≥ 48 px. Stage above y = 860.

## Figures (reuse one component each)
**Pattern cards**: Ana (x 480) and Ben (x 1440), centre y 420, simple face + name, below it three coins of 130 px, 150 px pitch: Ana H T H, Ben H H T.
**Map** (solution 1), centres: box `H` (260, 440); up to `H H` (700, 230); down to `H T` (700, 620). From `H H`: loop arrow on its top labelled H, arrow labelled T to "Ben wins" (1140, 230). From `H T`: arrow H to "Ana wins" (1140, 510), arrow T to "do-over" (1140, 740). The do-over arrow runs back along y 810 to box `H`, labelled "wait for a new first H" (no caption overlap: keep it above 860). Every single-flip arrow carries `\dfrac12`. Right panel x 1330 → 1860 for equations.
**Four cards** (solution 2): 380 × 420 cards, centres x 290, 737, 1183, 1630, y 430. Each shows three coins (90 px, 105 px pitch): a faded first H, then HH / HT / TH / TT. A name strip at the bottom of each card, empty at first.
**64 games**: 8 × 8 squares, 72 px pitch, x 160 → 736, y 190 → 766. Rows 1–4 Ben (32), rows 5–6 Ana (16), rows 7–8 do-over (16). On the split: row 7 all Ben (8), row 8 first four Ana (4), last four stay do-over (4). Counts to the right at x 860.

## Scenes
**intro** (from frame 0): both pattern cards, a pizza slice in the middle (960, 420), a coin above it. L0 the coin turns once. L1 the patterns light up one after the other, "Fair race?" under the slice. No odds shown.
**question**: full card with the exact prompt and the choices row at once, small pattern cards beside it. L0 Mark "flipped again and again"; L1 Ana's H, T, H; L2 Ben's H, H, T; L3 the last sentence.
**asked**: L0 name line, no wordmark. L1 one line of coins, both faces above it. L2 flips T, H, T, T, H, H, H, T land one by one (y 520) with a window around the last three; when it holds H, H, T it turns purple: "Ben wins this one".
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-start**: L0 both patterns stacked, their first H lit together. L1 a line T, T, T, H: the tails fade, the H becomes the map's box `H`. L2 `p` = "Ana's chance" at the very start and on box `H`, joined by an equals sign.
**sol1-hh**: map. L0 arrow to `H H`. L1 arrow T to "Ben wins", coins H, H, T. L2 loop arrow H, coins H, H, H with the last two boxed. L3 coins H, H, H, H, T: the last three light purple; tag on `H H`: "Ben is sure to win", Ana's chance 0.
**sol1-ht**: L0 arrow to `H T`, a dashed empty H slot after it. L1 arrow to "Ana wins", then `\dfrac12 \times \dfrac12 = \dfrac14`. L2 arrow T to "do-over", coins H, T, T dim (no H at the end to build on). L3 the arrow back to `H`, tag `p` on it. L4 `\dfrac12 \times \dfrac12 = \dfrac14` on the do-over branch.
**sol1-eq**: map shrinks left, one row per line. L0 the two branches light: "right away", "after a do-over". L1 `p = \dfrac14 + \dfrac14 \times p`, each part travelling from its branch. L2 `4p = 1 + p`. L3 `3p = 1`. L4 `p = \dfrac13`, badge "B", chime at the END of the line; the strong motion beat. L5 bar in three equal parts: one Ana, two Ben, `\dfrac13` and `\dfrac23`.

**sol2-cards**: L0 the first H, then two empty slots. L1 the four cards land one by one as named, each `\dfrac14`. L2 the faded first H on every card lights up; cards 1 and 2: H, H boxed on both, strips turn purple "Ben" (small note on card 1: "wins at the next T"). L3 card 3 orange "Ana", card 4 grey "do-over".
**sol2-shares**: L0 the 64 squares: 32 purple, then 16 orange, counts 32 and 16. L1 the last 16 grey, then split 8 / 4 / 4 with counts. L2 rows "32 : 16" and "8 : 4", each "2 for 1". L3 back to the four cards, card 4 is covered. L4 Ana's card pulses, `\dfrac13`, check, chime at line end. L5 two mini icons: cards / equation.
**traps**: red cards, the map small at the left. D (L0): `\dfrac12`; both patterns with `\dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18`. L1 `H H` → only Ben; `H T` → "Ana wins" or "do-over" (she might still lose). A (L2): `\dfrac14`, the do-over branch crossed out. C (L3): `\dfrac38`, the do-over tagged "50–50?". L4 `\dfrac14 + \dfrac12 \times \dfrac14 = \dfrac38`; then the tag is struck and the do-over arrow leads back to box `H`. E (L5): `\dfrac23`, Ben's two parts of the bar glow; "Ana?" beside it.
**variant**: card "A fair coin is flipped again and again. Mia wins if H, T, T, H comes up in a row first. Leo wins if H, H, T comes up in a row first. What is the probability that Mia wins?" No choices. Mia's four coins (L0), Leo's three (L1).
**try2**: pause card, variant card visible, `<Countdown seconds={5}>`.
**variant-answer**: four rows starting from a first H, chances at the right. L0 `H` → Leo `\dfrac12`. L1 `T T H` → Mia `\dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18`. L2 `T H` → grey "do-over", its last H circled "new first H". L3 `T T T` → grey "do-over"; both grey rows fade. L4 `\dfrac12 = \dfrac48` → four purple blocks, one orange block. L5 five blocks counted, `\dfrac15`, check, chime at line end.
**recap**: L0 a long line of coins, all but the last two fade. L1 the four cards with the do-over covered. L2 the pizza slice slides to Ben's pattern H, H, T (tag "more likely", not "always"). L3 `<SignOff start={at('recap', 3, 0.1)} text="See you at the next one!" />`.

Voice notes: "Ana" may be transcribed "Anna" (same sound). Watch that "heads, heads, tails" keeps both heads.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "A Fair Race?" at 96 px, "Race?" in red `#ef4343`. Figure: two big coin rows, H T H (orange frame) above H H T (purple frame), "VS" between them. No fractions, no choices, no hint of who is ahead.
