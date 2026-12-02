# Build brief: 2026-12-01-roots-squared-plus-one

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c2-003` (difficulty 5, polynomials / Vieta).
Answer **4/5** (choice C, index 2). Vieta: a+b+c = 2, ab+bc+ca = 3, abc = 1. Squares: Σa² = −2, Σa²b² = 5, a²b²c² = 1.
Bottom (a²+1)(b²+1)(c²+1) = 1 + 5 − 2 + 1 = 5; top = 5 + 2(−2) + 3 = 4.
Solution 2: z = a² + 1 → z³ − z² + 4z − 5 = 0 → Σ1/z = (pair products)/(product) = 4/5.
Variant: x³ − 2x² + x − 1, same sum = **4** (Σa² = 2, Σa²b² = −3, product 1; bottom 1, top 4).
`narration.json` (60 lines) and `verify.py` are the contract. Don't change the maths or the meaning. Reword a line only for TTS,
and list every reworded line. `caption_digits` is on and `captions` overrides every line with a power, fraction or symbol.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080, screen y down.
Keep the stage above y ≈ 860. App-first: `meta.json` has `"mp4": "pending"` (no full render). The meta.json description has a
placeholder line `CHAPTERS`: replace it with the chapter lines from `tts.py`.

Bank prompt (verbatim on the question card): "The polynomial x³ − 2x² + 3x − 1 has roots a, b, and c (these may be complex
numbers). What is 1/(a²+1) + 1/(b²+1) + 1/(c²+1)?" (use `\dfrac`). Choices in order: (A) 1/5 (B) 3/5 (C) 4/5 (D) 6/5 (E) 9/5.

Hook pattern: **real-world setup**, as assigned ("Your friend hides three numbers inside one cubic, and won't tell you them.").
Sign-off: "Keep that pencil moving!" (`<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />` on recap L3).
Title: "Add 1/(a²+1) Without the Roots | AMC 10 Vieta's Formulas" (56 chars). Thumb hook: **"Think It's 1/5?"** (no shared words).
Runner-up title "Three Hidden Roots, Three Fractions | AMC 10 Polynomials" lost: no search words a parent would type (Vieta, 1/(a²+1)).

## No geometric figure: the "figure" is the expression card
There is no bank figure. The recurring visual is the **target card**: `\dfrac{1}{a^2+1}+\dfrac{1}{b^2+1}+\dfrac{1}{c^2+1}` at
≥ 64 px, with the cubic `x^3-2x^2+3x-1` above it and three "sealed" chips **a ? / b ? / c ?** (rounded boxes with a padlock-ish
lock glyph or just "?") under the cubic. Colour code used through the whole video (keep it consistent):
- the three roots / Vieta facts: secondary `#7b61ff`;
- the "squares" facts (Σa², Σa²b², a²b²c²): primary `#0cc281`;
- the bottom (denominator): blue-ish secondary tint, the top (numerator): primary tint; traps `#ef4343`; answer `#21c45d`.
A right-hand **facts panel** (x ≈ 1260–1880, y ≈ 140–820) holds the 3 Vieta facts and later the 3 square facts as rows, so the
kid can see every number that gets plugged in later. Work rows go on the left (x ≈ 80–1220).

## Global rules
- Full question card + choice row by ~8 s: both go up at the start of `question` L1.
- Never show 4/5 as a result (no "= 4/5", no ✓ on C) before **sol1-combine L8** ("That's choice C!"); chime at the END of that line.
  Before that, 4/5 appears only in the choice row. Don't show "top = 4" before sol1-combine L7, "bottom = 5" before L3.
- Never show the variant's answer 4 before variant-answer L4 (the top row "= 4" on L3 is part of the working: show "Top: −3 + 4 + 3 = 4"
  only as L3 is spoken, then the big "4" on L4).
- KaTeX rows: one idea per row, end before x ≈ 1880 (facts panel) / x ≈ 1220 (work column). Use `\dfrac`, digits ≥ 48 px.
- "Squared pairs" always means a²b² + b²c² + c²a²; show that expression next to the words the first time (sol1-squares L5–L6).

## Scenes

### intro (chapter "The question", 2 lines, ≤ 8 s)
Frame 0: the cubic `x³ − 2x² + 3x − 1` centred top (y ≈ 260, 72 px) with three sealed chips a ? b ? c ? under it (y ≈ 400).
L1: chips wobble once ("won't tell you them"). L2: the target sum card slides up under the chips (y ≈ 600, 64 px).
No answer choices yet.

### question (same chapter, 5 lines)
L1: question card (prompt text, cubic, target sum) top half; choice row (A)–(E) with `\dfrac` chips at y ≈ 720. Highlight the cubic.
L2: small tag "may be complex" next to the chips. L3: highlight the target sum. L4: pulse each choice as it's read.
L5 "Hi, I'm Vantee.": nothing new.

### asked (same chapter, 3 lines)
L1: animate one term: a → a² → a²+1 → 1/(a²+1) (three small arrows), then "× 3, add" badge.
L2: a number line with one dot at ≈ 0.43 labelled "messy decimal" and two dots off the line labelled "complex" (keep it
schematic; do NOT print the complex values). L3: a stamp "only the numbers in the equation" over the cubic's coefficients
(circle −2, 3, −1 in `#7b61ff`).

### try1 (pause, hold 5)
Question card + choices stay visible, `<Countdown seconds={5}>`.

### sol1-vieta (chapter "Solution 1: Vieta for the squares", 4 lines)
Left: the cubic with its coefficients circled. Right facts panel title "From the equation".
L2: row `a + b + c = 2` appears, a line from the `−2x²` coefficient to it, small note "opposite of −2".
L3: row `ab + bc + ca = 3` (link from `+3x`). L4: row `abc = 1` (link from `−1`, note "opposite of −1").

### sol1-squares (7 lines)
Facts panel gets a second block "For the squares" (green), three empty slots: `a²+b²+c² = ?`, `a²b²+b²c²+c²a² = ?`, `a²b²c² = ?`.
L2: work row `(a+b+c)^2 = (a^2+b^2+c^2) + 2(ab+bc+ca)`. L3: plug in, show the in-between row `4 = (a^2+b^2+c^2) + 6` then
`a^2+b^2+c^2 = -2`; fill the first slot with **−2**. L4: small note "complex roots can square to negatives" (no new number).
L5: row `(ab+bc+ca)^2 = (a^2b^2+b^2c^2+c^2a^2) + 2(ab\cdot bc + bc\cdot ca + ca\cdot ab)`; then highlight `ab·bc = abc·b`
(colour the shared `abc`). Show the next row `2(\dots) = 2abc(a+b+c)` as the voice says "abc times one root".
L6: `9 = (\text{squared pairs}) + 2\cdot1\cdot2` → `\text{squared pairs} = 5`; fill slot 2 with **5**.
L7: `a^2b^2c^2 = (abc)^2 = 1`; fill slot 3 with **1**.

### sol1-combine (8 lines)
L1: the target sum morphs into one fraction: numerator `(b^2+1)(c^2+1) + (a^2+1)(c^2+1) + (a^2+1)(b^2+1)`, denominator
`(a^2+1)(b^2+1)(c^2+1)` (blue box around the bottom). If too wide, write the top as three stacked terms.
L2: bottom expands: `a^2b^2c^2 + (a^2b^2+b^2c^2+c^2a^2) + (a^2+b^2+c^2) + 1` (each group in its facts-panel colour).
L3: each group swaps for its number from the facts panel (number travels from panel to row): `1 + 5 + (−2) + 1 = 5`; bottom = **5**.
L4: highlight the first top term `(b^2+1)(c^2+1)` (green box). L5: it expands to `b^2c^2 + b^2 + c^2 + 1`.
L6: show all three expansions stacked:
`b²c² + b² + c² + 1` / `a²c² + a² + c² + 1` / `a²b² + a² + b² + 1`; colour each pair product once (purple), each single square
(green): a² is lit twice, b² twice, c² twice; the 1s in grey. Summary row `(\text{squared pairs}) + 2(a^2+b^2+c^2) + 3`.
L7: `5 + 2(-2) + 3 = 4`. L8: big `\dfrac{4}{5}`, choice C gets ✓ (success green), chime at line end.

### sol2 (chapter "Solution 2: a new equation", 14 lines)
Work column only; facts panel replaced by a small reminder of the target sum.
L1: three chips `a²+1`, `b²+1`, `c²+1` → arrow → "roots of a new cubic?". L2: `z = a^2+1`, `a^2 = z-1` (two rows).
L3: from the original `a^3 - 2a^2 + 3a - 1 = 0` (plug in a root) move terms: `a^3 + 3a = 2a^2 + 1`; colour odd powers on the
left, even on the right. L4: `a(a^2+3) = a(z+2)`. L5: `2(z-1)+1 = 2z-1`. Then the row `a(z+2) = 2z-1`.
L6: `a^2(z+2)^2 = (2z-1)^2` then the a² swaps for `(z-1)`. L7: `(z-1)(z+2)^2 = (2z-1)^2`.
L8: `z^3 + 3z^2 - 4 = 4z^2 - 4z + 1` (show `(z+2)^2 = z^2+4z+4` as a small side row first so the expansion isn't a jump).
L9: `z^3 - z^2 + 4z - 5 = 0` (boxed). L10: the three chips drop onto it as its roots. L11 (one line): "a cubic has only 3 roots" note.
L12: `\dfrac1{z_1}+\dfrac1{z_2}+\dfrac1{z_3} = \dfrac{z_1z_2+z_2z_3+z_3z_1}{z_1z_2z_3}`.
L13: Vieta on the boxed cubic: pair products = **4** (from `+4z`), product = **5** (from `−5`, opposite sign) → `\dfrac45` again
(green, no chime needed, or a soft one). L14: tip card "same-shape bottoms → new unknown".

### traps (chapter "Common traps", 6 lines), red trap cards, each with its sum
Reuse the stacked top from sol1-combine L6 as the reference (small, left).
- L1–L2 card A: `\dfrac{1}{(a^2+1)(b^2+1)(c^2+1)} = \dfrac15` ✗; L2 note "top is not 1".
- L3 card B: `\dfrac{1+1+1}{5} = \dfrac35` ✗ (grey the pair products and squares, keep only the three 1s lit).
- L4 card D: `\dfrac{5 + (-2) + 3}{5} = \dfrac65` ✗ (squares counted once).
- L5 card E: `\dfrac{2\cdot5 + 2(-2) + 3}{5} = \dfrac95` ✗ (pair products counted twice).
- L6: back on the stacked top: each a²/b²/c² lights in 2 rows, each pair product in 1 row; the correct `5 + 2(−2) + 3 = 4` in green.

### variant (chapter "Your turn: a new cubic", 2 lines) + try2 (pause, hold 5)
L1: new cubic `x^3 - 2x^2 + x - 1` with sealed chips; L2: the same target sum card. try2: `<Countdown seconds={5}>`.

### variant-answer (chapter "New cubic: the answer", 4 lines)
Facts panel again: L1 `a+b+c = 2`, `ab+bc+ca = 1`, `abc = 1`. L2 `a^2+b^2+c^2 = 4 - 2 = 2`, `\text{squared pairs} = 1 - 4 = -3`
(product of squares = 1). L3 `\text{Bottom: } 1 - 3 + 2 + 1 = 1`, `\text{Top: } -3 + 4 + 3 = 4`. L4 `\dfrac41 = 4`, big green, chime at end.

### recap (chapter "Recap", 3 lines)
L1: summary card: one fraction, top and bottom each tagged "only a+b+c, ab+bc+ca, abc". L2: sealed chips stay sealed (lock stays on).
L3: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook at 96 px: **"Think It's 1/5?"** with "1/5" in red `#ef4343` (render the 1/5 as a KaTeX `\dfrac15` or a
plain "1/5", whichever reads at 0.25 scale). Figure: the target sum `\dfrac{1}{a^2+1}+\dfrac{1}{b^2+1}+\dfrac{1}{c^2+1}` big
(≥ 110 px), with three sealed chips a ? b ? c ? above it. No answer (no 4/5), no choice row, no cubic coefficients needed.

## TTS notes
- "a b plus b c plus c a", "a b c": the letters must stay separate; if blurred, reword to "a times b, plus b times c, plus c times a".
- "Square the sum. a plus b plus c, squared, …": the line starts with the letter a; if it's swallowed, reword to "Square the sum: the
  square of a plus b plus c is …".
- "four fifths", "six fifths", "nine fifths": must not become "four fifth"/"four-fifty"; if so, say "four over five" etc.
- "Choice A/B/C/D/E" letters must stay audible. "z" is said "zee".
