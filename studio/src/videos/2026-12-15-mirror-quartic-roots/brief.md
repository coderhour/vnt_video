# Builder brief: 2026-12-15-mirror-quartic-roots

Question `amc_practice_amc10_algebra_template:c3-021` (AMC 10, level 5): x⁴ − 10x³ + 26x² − 10x + 1 = 0 has four real roots r₁..r₄;
find Σ rᵢ/(rᵢ² + 1). Choices A 1/3, B 5/12, C 1/2, D 2/3, **E 5/6** (correct_index 4).
Variant: x⁴ − 8x³ + 17x² − 8x + 1 = 0 → **16/15**. `verify.py` asserts every number below (roots 2 ± √3, 3 ± 2√2;
u = 4, 4, 6, 6; factorisation; every trap sum; variant).
App-first (`"mp4": "pending"`): build the scenes and stills, but do NOT render video.mp4.
59 narration lines. Hook pattern: trap-first (as assigned). Sign-off "You have got this!" → `<SignOff text="You have got this!" />`
on recap line 3 (index 2).

## Packaging
- Title (52 chars): **Palindrome Polynomial: Add r/(r²+1) | AMC 10 Algebra**
- Thumb hook: **"Think It's 5/12?"** ("5/12" in red `#ef4343`; shares no word with the title).
- Pairs considered:
  1. "Palindrome Polynomial: Add r/(r²+1) | AMC 10 Algebra" / "Think It's 5/12?" ← chosen
  2. "Sum r/(r²+1) Without Finding the Roots | AMC 10 Algebra" / "Think It's 5/12?"
  3. "1, −10, 26, −10, 1: Four Roots, One Sum | AMC 10 Algebra" / "Two Pairs?"
  4. "The x + 1/x Trick for a Quartic | AMC 10 Algebra" / "Four Roots, Add Them?" (gives the method away)
  5. "Four Roots Hide in Two Pairs | AMC 10 Algebra" / "Think It's 5/12?" (vague, no search words)
  Why #1 beat #2: "palindrome polynomial" is the problem's distinctive feature and a real search phrase, and it keeps the exact
  target r/(r²+1); #2's "without finding the roots" is vaguer and longer.
- Query test: "AMC 10 palindromic polynomial", "x + 1/x substitution quartic", "sum of r/(r^2+1) roots" → title + description lines 1/4.
- Description: replace the `CHAPTERS` line with the chapter list from `tts.py`.

### Thumb (`Thumb`, ThumbFrame, chip "AMC 10 Practice")
- Hook "Think It's 5/12?" at 96 px, "5/12" red (KaTeX `\dfrac{5}{12}` or plain "5/12", must stay ≥ 96 px tall-ish and readable at 0.25 scale).
- Figure (right ~60%): the five coefficients big in a row as chips: `1  −10  26  −10  1`, with two mirror arcs above
  (1↔1 in purple `#7b61ff`, −10↔−10 in green `#0cc281`) and a small dashed vertical mirror line through 26.
  Under it, the target in KaTeX: \(\displaystyle\sum \dfrac{r}{r^2+1} = \,?\)
- Never 5/6, no "E", no choice row, no u values, no factorisation.

## Global rules
- Never show 5/6 as the answer, "E", or a green check before sol1-fraction line 7 ("…which is five over six. The answer is E!").
  5/6 appears in the question's choice row (question lines 5–6, try1) as a plain choice only.
- Never show u = 4 / u = 6, the factors (x² − 4x + 1)(x² − 6x + 1), or "4 and 6" before sol1-split line 7 ("Four and six!").
- Never show the variant's answer 16/15 or u = 3, 5 before variant-answer line 3.
- Captions use digits (`caption_digits: true`). Use `\dfrac` for all fractions (≥ 48 px). Spoken "r over r squared plus one" = \(\dfrac{r}{r^2+1}\).
- No decimals of the roots anywhere (they are never spoken). Roots are only ever labelled r, 1/r.
- Every equation row is one idea; never skip a step the voice says (see per-scene rows below).
- Colour code kept the whole video: everything from the u = 4 / x² − 4x + 1 side in green `#0cc281`, the u = 6 / x² − 6x + 1 side in
  purple `#7b61ff`. Traps red `#ef4343`.

## Scenes

### intro (2 lines, ≤ 8 s) — chapter "The question"
- Frame 0: the equation \(x^4-10x^3+26x^2-10x+1=0\) top, the target \(\displaystyle\sum_{i=1}^{4}\dfrac{r_i}{r_i^2+1}\) under it.
- L1: a red card "5/12 ?" slams in at right, then a red strike / ✗ across it on "It's wrong".
- L2: four small dots labelled r₁ r₂ r₃ r₄ appear, then two loose brackets pair them (two pairs, NO colours/values yet).

### question (6 lines)
- L1 "Hi, I'm Vantee." keep the equation up.
- L2–L3: full question card: equation (highlight terms as read: x⁴, −10x³, +26x² on L2; −10x, +1, "= 0" on L3).
- L4: "four real roots r₁, r₂, r₃, r₄" + the sum \(\sum \dfrac{r_i}{r_i^2+1}\).
- L5–L6: choice row A 1/3, B 5/12, C 1/2, D 2/3, E 5/6 (`Choices` with `\dfrac`), each chip lit as read.

### asked (3 lines)
- L1: the sum expands into four fraction tiles \(\dfrac{r_1}{r_1^2+1}+\dfrac{r_2}{r_2^2+1}+\dots\) ("four fractions, one for each root").
- L2: the coefficient row 1, −10, 26, −10, 1 pulled out as chips, each lit as spoken.
- L3: mirror arcs (1↔1, −10↔−10) and a dashed mirror line through 26; tag "palindrome!" Mark sweep.

### try1 (pause, hold 5) — `<Countdown seconds={5}>`, question + choices still visible.

### sol1-split (9 lines) — chapter "Solution 1: split it into two quadratics"
- L2: \((x^2 - a x + 1)(x^2 - b x + 1)\) — both pieces palindromes (small arcs on each 1…1).
- L3: a 3×3 box: rows x², −ax, 1; columns x², −bx, 1. Cells: x⁴ | −bx³ | x² / −ax³ | abx² | −ax / x² | −bx | 1.
  Fill cells as L3 ends (quick stagger).
- L4: highlight the two x³ cells (−bx³, −ax³) → row \(-(a+b)x^3 = -10x^3\) → \(a+b=10\).
- L5: highlight the three x² cells (x², abx², x²) → \(ab+2 = 26\).
- L6: \(ab = 24\); prompt "? + ? = 10, ? × ? = 24".
- L7: "4 and 6" pop in (one strong beat); then the two x cells (−ax, −bx) light with a = 4, b = 6: \(-4x - 6x = -10x\) ✓.
- L8: the factorisation \((x^2-4x+1)(x^2-6x+1)=0\), first factor green, second purple.
- L9: under each factor its discriminant: green \(16-4=12>0\), purple \(36-4=32>0\); tag "2 real roots" under each.

### sol1-fraction (7 lines)
- L1: green row \(r^2 - 4r + 1 = 0\).
- L2: the −4r term travels to the right: \(r^2 + 1 = 4r\) (show the in-between move, not a jump).
- L3: the fraction \(\dfrac{r}{r^2+1}\); its bottom r²+1 is boxed and swapped by 4r → \(\dfrac{r}{4r}\).
- L4: cancel r (strike both r's) → \(\dfrac{1}{4}\) (green), tag "each green root".
- L5: purple: \(r^2+1 = 6r\) → \(\dfrac{r}{6r} = \dfrac{1}{6}\) (rows shown compactly, purple).
- L6: four tiles: green 1/4, green 1/4, purple 1/6, purple 1/6.
- L7: \(\dfrac{1}{4}\cdot 2 + \dfrac{1}{6}\cdot 2 = \dfrac{1}{2}+\dfrac{1}{3} = \dfrac{5}{6}\); `Answer` badge "E  5/6" with chime at line END.

### sol2 (13 lines) — chapter "Solution 2: let u = x + 1/x"
- L2–L3: \(\dfrac{r}{r^2+1}\) → divide top and bottom by r (show "÷ r" on both) → \(\dfrac{1}{r+\frac{1}{r}}\) (use `\dfrac` inside too).
- L4: the bottom boxed and labelled \(u = r + \dfrac{1}{r}\); fraction becomes \(\dfrac{1}{u}\).
- L5: equation ÷ x²; side note "x = 0? 0 − 0 + 0 − 0 + 1 = 1 ≠ 0" (or just "x = 0 is not a root" — keep it short).
- L6: \(x^2 + \dfrac{1}{x^2} - 10\left(x+\dfrac{1}{x}\right) + 26 = 0\) — colour the pair x² and 1/x² together, and x, 1/x together
  (shows the palindrome pairing: x⁴ with 1, −10x³ with −10x).
- L7: \(u^2 = x^2 + 2 + \dfrac{1}{x^2}\) (2×2 box optional; the middle 2 = x · 1/x twice).
- L8: \(x^2+\dfrac{1}{x^2} = u^2-2\).
- L9: two rows: \((u^2-2) - 10u + 26 = 0\) then \(u^2 - 10u + 24 = 0\).
- L10: \((u-4)(u-6)=0\) → u = 4 (green), u = 6 (purple).
- L11 (the aha, one strong motion beat): a number line 0 → 6 (x from 160 to 1760 px, 266.7 px per unit, y ≈ 560; tick marks at
  0..6, label only "0"). Four dots TO SCALE at the true roots: purple r at 0.172 (x ≈ 206), green r at 0.268 (x ≈ 231),
  green 1/r at 3.732 (x ≈ 1155), purple 1/r at 5.828 (x ≈ 1714). The two left dots are 25 px apart: put the green label above the
  line, the purple label below. Arcs join each pair: green arc 231↔1155 labelled "u = 4", purple arc 206↔1714 labelled "u = 6".
  Labels are only "r" / "1/r" (NO decimals; they are never spoken). Side row: \(r\cdot\dfrac{1}{r}=1\), and
  \(\dfrac{1}{r} + r = r + \dfrac{1}{r}\) "same u".
- L12: \(2\cdot\dfrac{1}{4} + 2\cdot\dfrac{1}{6} = \dfrac{5}{6}\) ✓ (green check OK now, after the reveal).
- L13: two small cards: "Split: friendly numbers" / "u = x + 1/x: any palindrome of degree 4".

### traps (6 lines) — chapter "Common traps"
Red trap cards, each with its sum; keep the green/purple tiles from sol1 L6 as the visual.
- L1–L2: card B: \(\dfrac{1}{4}+\dfrac{1}{6}=\dfrac{5}{12}\) ✗; then a second green and purple tile slide in: "each u counts twice".
- L3: card C: \(2\cdot\dfrac{1}{4}=\dfrac{1}{2}\) ✗ (only the green pair; purple tiles greyed).
- L4: card A: \(2\cdot\dfrac{1}{6}=\dfrac{1}{3}\) ✗ (only the purple pair; green greyed).
- L5: card D: \(4\cdot\dfrac{1}{6}=\dfrac{2}{3}\) ✗ (all four tiles shown purple, dashed).
- L6: the true tiles back: two green (u = 4), two purple (u = 6).

### variant (3 lines) — chapter "Your turn: a variant"
- \(x^4-8x^3+17x^2-8x+1=0\) (terms lit as read on L1–L2), "4 real roots"; L3: \(\sum\dfrac{r}{r^2+1} = ?\). Mirror arcs on 1…1, −8…−8.

### try2 (pause, hold 5) — `<Countdown seconds={5}>`, variant still visible.

### variant-answer (5 lines)
- L1: "÷ x²", \(u = x + \dfrac{1}{x}\).
- L2: \((u^2-2) - 8u + 17 = 0\) then \(u^2 - 8u + 15 = 0\).
- L3: \((u-3)(u-5)=0\) → u = 3, u = 5.
- L4: \(2\cdot\dfrac{1}{3} + 2\cdot\dfrac{1}{5} = \dfrac{2}{3}+\dfrac{2}{5}\).
- L5: \(\dfrac{10}{15}+\dfrac{6}{15}=\dfrac{16}{15}\); answer badge with chime at line end.

### recap (3 lines) — chapter "Recap"
- L1: card: "Palindrome coefficients? ÷ x², let \(u = x + \dfrac{1}{x}\)"; each term \(\dfrac{r}{r^2+1} = \dfrac{1}{u}\).
- L2: mini number-line arc "r ↔ 1/r: same u, count it twice".
- L3: `<SignOff text="You have got this!" />` at `at('recap', 2, 0.1)`.
