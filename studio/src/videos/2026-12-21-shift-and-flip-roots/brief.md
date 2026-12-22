# Builder brief: 2026-12-21-shift-and-flip-roots

Question `amc_practice_amc10_algebra_template:c3-020` (AMC 10, level 5). Answer **6 (Choice C)**. Variant answer **7**.
Contract: `narration.json` (60 lines) + `verify.py` (runs, asserts). Do not change maths or meaning.
Hook pattern: trap-first (the tempting 9 = sum of (r−1)², the "forgot to flip" answer). Sign-off: "Keep exploring!".

## Packaging
- Title: `Add 1/(r−1)² Without the Roots | AMC 10 Vieta's Formulas` (56 chars).
  Pairs considered (title / thumb hook):
  1. Add 1/(r−1)² Without the Roots | AMC 10 Vieta's Formulas / "Think It's 9?"  <- chosen
  2. Three Messy Roots, One Clean Answer | AMC 10 Vieta's Formulas / "Not 9!" (61 chars, too long)
  3. Don't Find the Roots: Shift and Flip | AMC 10 Vieta / "Think It's 9?" (too close to 2026-12-15 "Don't Solve This Cubic!", gives the method away)
  4. Flip the Roots of x³−3x+1 | AMC 10 Polynomial Roots / "Sum = 9?" ("Roots" twice, weaker search words)
  5. Shift, Flip, Done: 1/(r−1)² | AMC 10 Algebra / "Think It's 9?" (method-first, "Algebra" is a vague search word)
  #1 beat #4: it names the exact expression a searcher sees in the problem and the promise ("without the roots"), and ends with "Vieta's Formulas", the term parents/kids type.
  Query test: "AMC 10 Vieta's formulas problem" (title), "sum of 1/(r-1)^2 roots of cubic" (title + desc line 1), "reciprocal roots polynomial" (desc line 4).
- **Thumb** (`Thumb` export on `ThumbFrame`): chip "AMC 10 Practice"; hook "Think It's 9?" at 96 px with "9" in error red #ef4343;
  figure = big KaTeX block, left/centre: `x^3 - 3x + 1 = 0` (top, ~70 px) and below it, large (~110 px)
  `\dfrac{1}{(r_1-1)^2}+\dfrac{1}{(r_2-1)^2}+\dfrac{1}{(r_3-1)^2} = \,?` with the "?" in purple #7b61ff.
  No answer (no 6), no choices row, no captions. Shares no word with the title. Check at 0.25 scale.

## Global rules
- Never show "6" as the answer (or a highlighted Choice C) before sol1-vieta line 12 ("Our answer is six! Choice C."). The row `0 = S + 2(−3)` may appear on line 11 but S stays as `?`/`S` until line 12.
- Never show numeric root decimals before the traps scene (line "The three fractions are about…"). In the question, the roots stay symbols.
- Never show the variant answer 7 before variant-answer line 4. Note 7 is also choice D of the main problem: in the variant scene do not show the main choices row.
- Do not show the "fractions = −(original roots)" fact before sol2-aha line 1.
- Use a fixed symbol S (or a box labelled "our answer") for `1/a² + 1/b² + 1/c²`; define it on screen at sol1-shift last line.
- Keep KaTeX rows ≤ x≈1880; use `\dfrac`. Math ≥ 48 px. Stage above y≈860.
- Colours: a, b, c (shifted roots) in green #0cc281; flips 1/a, 1/b, 1/c in purple #7b61ff; traps red #ef4343; final answer success #21c45d.

## Scenes

### intro (2 lines, chapter "The question")
Frame 0: the problem expression big in the centre: `x^3-3x+1=0` with roots r₁, r₂, r₃, and `\sum \dfrac{1}{(r_i-1)^2}`
(write it out as the three-fraction sum, like the thumb). L1: a red "9?" chip pops next to the "= ?" and gets a red strike-through at the word "wrong".
L2: three small grey tags "r₁ ≈ ?", "r₂ ≈ ?", "r₃ ≈ ?" (messy roots) fade in under the cubic; then the three fractions light up one by one, then the total "= ?" pulses.

### question (4 lines)
Full question card by ~8 s: "Let r₁, r₂, r₃ be the roots of x³ − 3x + 1 = 0. What is 1/(r₁−1)² + 1/(r₂−1)² + 1/(r₃−1)²?" and choices row
A 3 · B 4 · C 6 · D 7 · E 9 (`Choices` with `<Tex>`). L1 name line: no extra visual. L2 highlight the cubic; L3 highlight the fraction sum, first fraction then the other two; L4 choices appear/highlight in turn.

### asked (2 lines)
L1: a small pipeline on the right: `r` → `r − 1` → `\dfrac{1}{r-1}` → `\left(\dfrac{1}{r-1}\right)^2` (each arrow lights on "subtract one", "flip", "square").
L2: "×3, then add" under it; a crossed-out "solve for r" tag (we never find the roots).

### try1 (pause, hold 5)
Question still visible, `<Countdown seconds={5}>`.

### sol1-shift (8 lines, chapter "Solution 1: shift, then Vieta")
Right panel of equation rows (one idea per row):
- L1: `r − 1` in each fraction glows (all three).
- L2: row `y = x − 1  ⟹  x = y + 1`.
- L3: row `(y+1)^3 - 3(y+1) + 1 = 0`.
- L4: row `(y+1)^3 = y^3 + 3y^2 + 3y + 1`.
- L5: row `-3(y+1) = -3y - 3`, then `+1`.
- L6: combined row `y^3 + 3y^2 + 3y + 1 - 3y - 3 + 1`; `+3y` and `−3y` get a `\cancel` (both struck), then result row `y^3 + 3y^2 - 1 = 0` boxed. (Constants: +1 −3 +1 = −1, show that small under the row.)
- L7: label roots: `a = r_1 - 1,\; b = r_2 - 1,\; c = r_3 - 1` (green).
- L8: goal row `S = \dfrac{1}{a^2} + \dfrac{1}{b^2} + \dfrac{1}{c^2}` (S = "our answer").

### sol1-vieta (12 lines)
Top: the boxed cubic `y^3 + 3y^2 + 0y - 1 = 0` (write the 0y explicitly so "no y term" is visible).
- L1: Vieta card row 1: `a + b + c = -3` (arrow from the 3 coefficient, sign flips).
- L2: row 2: `ab + bc + ca = 0` (arrow from the 0y).
- L3: row 3: `abc = 1` (arrow from −1, sign flips).
- L4: new block, purple: `\dfrac1a + \dfrac1b + \dfrac1c`.
- L5: `= \dfrac{bc + ca + ab}{abc}`.
- L6: `= \dfrac{0}{1} = 0`  (purple result chip "flips add to 0").
- L7: `\dfrac{1}{ab} + \dfrac{1}{bc} + \dfrac{1}{ca}`.
- L8: `= \dfrac{c + a + b}{abc} = \dfrac{-3}{1} = -3` (chip "pair products = −3").
- L9: squaring-trick row: `\left(\dfrac1a+\dfrac1b+\dfrac1c\right)^2`.
- L10: `= \underbrace{\tfrac1{a^2}+\tfrac1{b^2}+\tfrac1{c^2}}_{S} + 2\left(\tfrac1{ab}+\tfrac1{bc}+\tfrac1{ca}\right)` (use \dfrac sizes, keep ≥48 px; may split into two rows).
- L11: plug in: `0^2 = S + 2(-3)`.
- L12: `S = 6` answer reveal (`Answer` with chime at END of line), Choice C chip green. Strong motion beat here.
Clear the left area as needed; the Vieta rows from L1–L3 should stay visible (small) through L8.

### sol2 (9 lines, chapter "Solution 2: flip the cubic")
- L1: show the target: a cubic whose roots are `\dfrac1a, \dfrac1b, \dfrac1c` (purple).
- L2: row `z = \dfrac1y \;\Rightarrow\; y = \dfrac1z`.
- L3: row `y^3 + 3y^2 - 1 = 0` (from sol1) with y highlighted.
- L4: row `\dfrac{1}{z^3} + \dfrac{3}{z^2} - 1 = 0`.
- L5: `\times z^3`: row `1 + 3z - z^3 = 0` (show each term's travel: 1/z³·z³ = 1, 3/z²·z³ = 3z, −1·z³ = −z³).
- L6: row `z^3 - 3z - 1 = 0` boxed purple.
- L7: Vieta on it (write `z^3 + 0z^2 - 3z - 1`): `\text{sum} = 0`.
- L8: `\text{pair products} = -3`.
- L9: `S = 0^2 - 2(-3) = 6` with small green check "6 again".

### sol2-aha (3 lines)
- L1: put the two cubics side by side: `x^3 - 3x + 1` (original) and `z^3 - 3z - 1`. Substitute x = −z into the original on screen:
  `(-z)^3 - 3(-z) + 1 = -z^3 + 3z + 1`, times −1 = `z^3 - 3z - 1` ✓.
- L2: a mapping: `\dfrac{1}{r_i-1}` = `-r_j` (the three fractions are the three original roots with signs switched; arrows from the
  three fractions to −r₁, −r₂, −r₃ as a set, NOT one-to-one in index order: write "the same three numbers as −r₁, −r₂, −r₃").
  (Exactly: 1/(1−r) permutes the roots, so 1/(r−1) = −(another root). Don't claim 1/(r₁−1) = −r₁.)
- L3: "When to pick it" card: "Want a cubic whose roots are exactly the fractions → substitute z = 1/y".

### traps (8 lines, chapter "Common traps")
Trap cards (red header, the sum on each):
- L1–L3: Card E "9": `a^2 + b^2 + c^2 = (-3)^2 - 2(0) = 9` — L3 overlay "forgot the flip": `\dfrac1{a^2}` vs `a^2` with red X on a².
- L4–L5: Card A "3": `0^2 = S + 1\cdot(-3) \Rightarrow S = 3` with the missing "2" shown as a red ghost "2×" slot; L5 note: "each pair product appears twice: (x+y+z)² has 2xy, 2yz, 2zx".
- L6–L8: Card B "4" and Card D "7" side by side. L7: decimals row `\approx 3.53 + 2.35 + 0.12` (spoken "three and a half, two and a third, one eighth"; show the 2-decimal values on screen, small spoken-form tag under each: ≈3½, ≈2⅓, ≈⅛).
  L8: `\approx 6.00` green; 4 and 7 cards get struck. (verify.py checks 3.53, 2.35, 0.12.)

### variant (2 lines, chapter "Your turn: a variant")
- L1: card: roots r₁, r₂, r₃ of `x^3 - 4x + 2 = 0`.
- L2: `\dfrac{1}{(r_1-1)^2}+\dfrac{1}{(r_2-1)^2}+\dfrac{1}{(r_3-1)^2} = ?` No choices row.

### try2 (pause, hold 5)
Variant card visible, `<Countdown seconds={5}>`.

### variant-answer (4 lines)
- L1: `y = x - 1:\; y^3 + 3y^2 - y - 1 = 0`.
- L2: `z = \dfrac1y:\; z^3 + z^2 - 3z - 1 = 0`.
- L3: `\text{sum} = -1,\;\; \text{pair products} = -3`.
- L4: `(-1)^2 - 2(-3) = 1 + 6 = 7` answer reveal (chime at end of line).

### recap (3 lines, chapter "Recap")
- L1: key-idea card with two steps: "① Shift: y = x − 1 (roots become r − 1)" and "② Flip: z = 1/y (roots become the fractions)".
- L2: "③ Vieta + squaring trick: S = (sum)² − 2·(pair products)".
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## SFX
Copy the two sfx files and `FREESOUND-CREDITS.md` into `public/2026-12-21-shift-and-flip-roots/sfx/`. Chime at end of sol1-vieta L12 and variant-answer L4; ticks on the two countdowns.

## meta.json
`videos/2026-12-21-shift-and-flip-roots/meta.json`: description has a `CHAPTERS` placeholder line: replace it with the chapter lines from `tts.py`. `"mp4": "pending"` (app-first: no full render).
