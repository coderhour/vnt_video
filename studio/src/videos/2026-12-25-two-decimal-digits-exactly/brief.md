# Builder brief: 2026-12-25-two-decimal-digits-exactly

Question `amc_practice_amc10_number_theory_template:c1-935` (AMC 10, level 4)
Prompt: How many fractions between \(0\) and \(1\) are in simplest form, have a denominator of at most \(100\), and equal a decimal with exactly two digits after the decimal point?
Choices: A 40, B 81, C 89, **D 90** (correct, index 3), E 99. Variant (exactly THREE digits, everything else the same): **20**. `verify.py` asserts every number below.
Core trick: every such number is k/100 (k = 1 to 99); drop the multiples of 10, which stop one digit sooner.
Not a duplicate: `2026-12-25-count-the-stopping-points` counts all stopping decimals with bottom ≤ 30; `2026-11-17-terminating-three-digits` counts n in 1/n.
57 lines. Line refs = `scene[i]`, 0-based. Hook pattern: **which is longer / guess first** (paid off in `asked[0]`).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

Title + thumb pairs considered:
1. **"How Many Fractions Stop After 2 Digits? | AMC 10 Decimals" + "Which Ones Fit?"** (chosen)
2. "3/4 or 3/5: Whose Decimal Is Longer? | AMC 10 Decimals" + "Guess First"
3. "40 or 90 Fractions With 2-Digit Decimals? | AMC 10 Decimals" + "Count Again"
4. "Can You Count the Two-Digit Decimals? | AMC 10 Fractions" + "Fits or Not?"
5. "It Looks Easy: Fractions Like 3/4 | AMC 10 Number Theory" + "Two or Not Two"
Chosen over #2 because #2 promises only the warm-up, not the real question.

## Global rules
- 90: not on screen before `sol1-hundredths[6]` (the choices row is fine), and there only as "90 decimals". Chip D turns green only at `sol1-fractions[4]`, with the chime at the end of the line.
- No decimal values for 3/4 and 3/5 before `asked[0]` / `asked[1]`.
- Don't mark the grid's last column as special before `sol1-hundredths[4]`.
- 20 as the VARIANT answer: not before `variant-sol[6]`. No 8, 40 or 1000 in the variant card or `try2`.
- "Top" = numerator, "bottom" = denominator. Fractions as `\dfrac`, digits ≥ 48 px (grid cells excepted, see below).
- Colours: kept = primary `#0cc281`, highlight = secondary `#7b61ff`, correct `#21c45d`, crossed out / traps `#ef4343`.
- Stage above y ≈ 860, rows end before x ≈ 1880. `<Countdown seconds={5}>` on both pause cards.

## Figure: hundredths grid (sol1-hundredths, sol1-fractions, traps B, C, E)
10 columns × 10 rows, cell 68 px, pitch 74 px, top-left at (120, 90): x = 120 + 74·((k−1) mod 10), y = 90 + 74·⌊(k−1)/10⌋. Ends at x = 854, y = 824.
Cell k shows just k, at 34 px (it stands for k/100; tag "each cell = \dfrac{k}{100}" on the right). Multiples of 10 fall in the LAST column.
Draw only 99 cells: the bottom-right slot (k = 100) stays empty, so nobody counts 100. Right panel for equations: x 960–1860.

## Scenes
- **intro**: frame 0 has two big cards, `\dfrac34` and `\dfrac35`, and a "?" between them. No decimals.
- **question**: full question card + choices row from the scene's first frame. [0] name line, no wordmark. [1] sweep "between 0 and 1", "in simplest form", "denominator of at most 100" as each is said. [2] sweep "exactly two digits after the decimal point".
- **asked**: [0] `\dfrac34 = 0.75`, the 7 and 5 each in a digit box, green tick "2 digits". [1] `\dfrac35 = 0.6`, one box, red cross "1 digit". [2] 0.60 appears, its final 0 fades away → 0.6.
- **try1**: pause card, question and choices still visible.
- **sol1-hundredths**: [0] arrow "fractions → decimals" flips to "decimals → fractions". [1] `0.75 = \dfrac{75}{100}`. [2] grid fills row by row, 1 to 99. [3] counter "99 numbers"; the cells stay neutral. [4] last column pulses violet, cell 60 enlarged, right panel `\dfrac{60}{100} = \dfrac{6}{10} = 0.6`. [5] 10, 20, …, 90 struck red one by one with a counter to 9. [6] "99 − 9 = 90 decimals", the kept cells turn green.
- **sol1-fractions**: grid stays, small question chip "fractions = decimals?". [0] two columns "decimals" / "fractions" with a "?" link. [1] pairs join one to one: `0.75 ↔ \dfrac34`, `0.07 ↔ \dfrac{7}{100}`, `0.50` must NOT be used (0.5 is one digit); third pair `0.35 ↔ \dfrac{7}{20}`. [2] `\dfrac{75}{100} \to \dfrac{3}{4}` with "÷ 25" on top and bottom. [3] "bottom ≤ 100 ✓" stamp over the condition, "throws out 0". [4] "90 decimals = 90 fractions", badge D green, chime.
- **sol1-check**: `0.▢▢`. [0] first box cycles 0–9, "10 choices" (stop on 0 so a leading zero is seen as allowed). [1] second box 1–9, 0 struck, "9 choices"; "10 × 9 = 90 ✓".
- **sol2-bottoms**: [0] fractions 3/4, 7/20, 6/25, 7/100 drop into bins labelled by bottom. [1] `\dfrac{k}{100} \to \dfrac{\text{top}}{\text{bottom}}`, "bottom divides 100". [2] nine chips 1, 2, 4, 5, 10, 20, 25, 50, 100 appear as said. [3] 1, 2, 5, 10 struck red; examples `\dfrac12 = \dfrac{5}{10} = 0.5`, `\dfrac35 = \dfrac{6}{10} = 0.6`; small note under chip 1 "whole numbers only". [4] 4, 20, 25, 50, 100 glow green; tag "not in tenths → 2 digits".
- **sol2-tops**: table with rows 4, 20, 50, 100, 25: bottom | factors | tops | count; counts fill only when said. [0] example `\dfrac{15}{20}`, shared 5 in red, `= \dfrac34`, "counted under 4". [1] row 4: 1, 3 lit, 2 struck, count 2. [2] "20 = 2 × 2 × 5", "50 = 2 × 5 × 5", "100 = 2 × 2 × 5 × 5" in the factors column; then for row 20 a number strip 1–20 in two rows of ten, evens struck, then 5 and 15. [3] lit columns 1, 3, 7, 9 in both rows, "4 in every 10". [4] "20: 2 × 4 = 8", "50: 5 × 4 = 20". [5] "100: 10 × 4 = 40". [6] "25 = 5 × 5"; strip 1–24 in rows of five, last column 5, 10, 15, 20 struck. [7] "24 − 4 = 20".
- **sol2-answer**: [0] counts travel into "2 + 8 + 20 + 20 + 40 = 90 ✓" (order: bottoms 4, 20, 25, 50, 100). [1] pill "the limit cuts some out → sort by bottom".
- **traps** (one card per choice; lines 1–2 share card B, 3–4 share card C): [0] A: chips "4: 2, 20: 8, 25: 20, 50: 20" grey and missing, "100: 40" lit; `\dfrac{75}{100} = \dfrac34`. [1] B: `0.▢▢`, "9 × 9 = 81". [2] grid cells 1–9 light up, `\dfrac{7}{100} = 0.07`, "+9 → 90". [3] C: "99 − 10 = 89", ten strikes: 10, 20, …, 90 and 100. [4] empty bottom-right slot, `\dfrac{100}{100} = 1`, "not on the list". [5] E: last column un-struck, `\dfrac{10}{100} = \dfrac{1}{10} = 0.1`, "99 − 9 = 90".
- **variant**: card "How many fractions between 0 and 1 are in simplest form, have a denominator of at most 100, and equal a decimal with exactly THREE digits after the decimal point?" from the first frame. [0] "two" flips to "THREE" (violet). [1] sweep the other three conditions. [2] "more than 90, or fewer?".
- **try2**: pause card, variant card visible, "at most 100" underlined.
- **variant-sol**: [0] `\dfrac{k}{1000}`, "bottom divides 1000"; all 16 divisors as chips: 1, 2, 4, 5, 8, 10, 20, 25, 40, 50, 100, 125, 200, 250, 500, 1000. [1] the nine divisors of 100 struck grey. [2] 8, 40, 125 pulse in turn, then a "100" fence drops between 40 and 125. [3] 125, 200, 250, 500, 1000 fade red; 8 and 40 stay green. [4] tops 1, 3, 5, 7, "4". [5] strip 1–40 in four rows of ten, columns 1, 3, 7, 9 lit, "4 × 4 = 16". [6] "4 + 16 = 20", chime at the end of the line; small "20 < 90".
- **recap**: [0] `\dfrac{k}{10}, \dfrac{k}{100}, \dfrac{k}{1000}` with "1, 2, 3 digits". [1] grid miniature with the last column struck, plus "bottom ≤ limit?". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Which / Ones / **Fit?**" (96 px, "Fit?" in red). Figure: a big display `0.▢▢` with two empty digit boxes on top, and under it four white fraction tiles in a 2 × 2 block: `\dfrac34`, `\dfrac35`, `\dfrac{7}{20}`, `\dfrac18`, all in the same neutral style (no ticks, no decimals). No 90, no choices, no grid.
