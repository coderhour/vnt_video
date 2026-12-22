# Builder brief: 2026-12-22-root-three-twins

Question `amc_practice_amc10_mock_test_template:c2-059` (AMC 10, level 5): largest k with 2^k | (1+√3)^2024 + (1−√3)^2024.
Answer **1013 (choice C)**. Variant: (1+√7)^100 + (1−√7)^100 → **k = 51**. `verify.py` asserts every number below
(exact integer arithmetic, brute force on the real 2024 number). 60 narration lines. `narration.json` has `caption_digits` +
a `captions` map (math captions in symbols): keep both.

Hook pattern: **surprise** ("(1+√3)² + (1−√3)² is exactly 8: every √3 cancels").
Title: "(1+√3)^2024: How Many Factors of 2? | AMC 10 Number Theory" (58 chars). **Thumb hook: "Roots Cancel?"**
Title pairs considered: "(1+√3)^2024: How Many Factors of 2?" / "Roots Cancel?" (chosen: the exact expression and "factors of 2"
are what people search; the thumb carries the surprise without a title word); "Every √3 Cancels. Now Count the 2s" / "Power 2024?!";
"Think It's 2024 Twos?" / "√3 Twins" (trap-first, not the assigned pattern); "Twin Root Threes, One Huge Power" / "How Many 2s?"
(vague in search); "Is It Divisible by 2^1013?" (gives the answer away).

Pure algebra/number theory video: no geometry figure. The "figure" is the expression itself, set big in KaTeX
(`\left(1+\sqrt3\right)^{2024}+\left(1-\sqrt3\right)^{2024}`), plus equation rows, a small table and a binomial term strip.

Colours: the "+" twin (1+√3, 2+√3, a) = primary green `#0cc281`; the "−" twin (1−√3, 2−√3, b) = secondary purple `#7b61ff`.
Pulled-out powers of 2 (2^1012, the extra 2) = a gold/orange chip `#f59e0b` that collects in a "twos counter" top-right
("2s found: 1012", then "+1"). Odd numbers = success green outline, even = grey; red `#ef4343` only on trap cards.

## Global rules
- Never show 1013 as an answer, a ✓ on C, or "k = 1013" before sol1-finish L4 ("So k is one thousand twelve plus one…").
  The twos counter may show "1012" from sol1-pull L3 and "+1" from sol1-finish L2, but not the total "1013" until sol1-finish L4.
- Never show 51 before variant-answer L5. During the variant pause show only the variant question, no hints.
- The pause card for try1 shows the full question and the five choices (1011, 1012, 1013, 1014, 2024), no highlight.
- Every number the voice says must be on screen in that line (KaTeX ≥ 48 px, use `\dfrac` if any fraction appears).
- The 2024 number is never "computed" on screen (no long digit strings). Only the small cases (2, 4, 14, 52, 194, 56) are numbers.

## Scenes

### intro (chapter "The question"), 2 lines
Frame 0: big row `(1+√3)² + (1−√3)²`, green/purple. L1: expand under it: `(4+2√3) + (4−2√3)`, the two `2√3` terms
strike out (one `\cancel` on EACH), `= 8` lands with a pop on "exactly eight". L2: "Every √3 cancels!" then the exponent 2 morphs into 2024
(the row becomes `(1+√3)^{2024} + (1−√3)^{2024}`), with a big "?" beside it.

### question, 4 lines
L1 "Hi, I'm Vantee." keep the expression. L2: the full question card: "Largest whole number k such that 2^k divides
(1+√3)^{2024} + (1−√3)^{2024}?" with the expression highlighted (Mark sweep) on L2, "2^k divides" on L3. L4: choices row
A 1011 · B 1012 · C 1013 · D 1014 · E 2024 (Choices helper), each chip appearing as it is read. No highlight on any choice.

### asked, 2 lines
L1: a box around the expression labelled "a whole number" (the √3s cancel, as the intro showed); a small "count the 2s" tag.
L2: two rows: `2^k ∣ N` with a green check, `2^{k+1} ∤ N` with a grey cross (N = the sum; define "N =" beside the boxed expression).

### try1 (pause, hold 5)
PauseCard, `<Countdown seconds={5}>`, the question and the five choices visible.

### sol1-square (chapter "Solution 1: square first"), 4 lines
Equation rows on the right, the base `1+√3` green on the left.
L2: `(1+√3)² = 1 + 2√3 + 3` (show the three terms appearing one by one). L3: `= 4 + 2√3 = 2(2+√3)`: the 2 in front pops out in the
gold chip colour. L4: purple row `(1−√3)² = 2(2−√3)`.

### sol1-pull, 5 lines, hold 0.5
L1: `2024 = 2 × 1012`. L2: `(1±√3)^{2024} = \big((1±√3)^2\big)^{1012} = 2^{1012}(2±√3)^{1012}` (two rows if too wide; end before x ≈ 1880).
Don't skip the middle step: show the "power of a power" row. L3: `N = 2^{1012} × [\,(2+√3)^{1012} + (2−√3)^{1012}\,]`, the
2^1012 in a gold chip; the twos counter (top-right) appears showing "2s found: 1012". L4: highlight the bracket (green/purple). L5: a big "?"
over the bracket: "How many 2s in here?".

### sol1-small, 6 lines, hold 0.5
A table, columns m = 0 … 4, rows "bracket (2+√3)^m + (2−√3)^m" and (from L5) "half".
L2: m=0 → 2, m=1 → 4. L3: m=2 → show `(7+4√3) + (7−4√3) = 14` as a side working row (one `\cancel` on each 4√3), 14 drops into the table.
L4: 52, 194 fill in. L5: the half row: 1, 2, 7, 26, 97 (each cell under its bracket value, "÷2" arrows).
L6: colour the halves: odd (1, 7, 97) green outline, even (2, 26) grey; labels "odd, even, odd, even, odd" under m = 0…4; a tag
"even m → odd half".

### sol1-why, 7 lines, hold 0.5
L2: `a = 2+√3` (green), `b = 2−√3` (purple); `a + b = 4`, `ab = 1` (show `ab = 4 − 3 = 1` as the working).
L3: `(a+b)(a^m + b^m)`. L4: expand: `= a^{m+1} + b^{m+1} + ab\,(a^{m-1} + b^{m-1})`, with the cross terms `ab^m + ba^m` shown first
as an in-between row, then factored. Label the three blocks "next term", "ab × term before".
L5: rule row `4 × s_m = s_{m+1} + s_{m-1}` (use "term" words beside it, s_m = the bracket at power m), check `4 × 14 = 52 + 4`
using the table (highlight 4, 14, 52 cells). L6: halves: `4 × 7 = 26 + 2` (highlight 2, 7, 26 in the half row).
L7: `next half = 4 × (half) − (half two back)`: grey out "4 × half" with label "even", arrows from each half to the one two steps
back (m=0→2→4 green arcs, m=1→3 grey arcs): "same parity".

### sol1-finish, 4 lines, hold 1.5
L1: the even positions 0, 2, 4, … light up green "odd", trailing "… 1012". L2: `bracket = 2 × (odd)`; the twos counter shows "+1".
L3: side check card: `(1+√3)^4 + (1−√3)^4 = 56 = 8 × 7 = 2^3 × 7`; "power 4 → m = 2 → 2 + 1 = 3 ✓".
L4: `k = 1012 + 1 = 1013`, choice C highlighted green with Answer chime at END of the line; counter shows 1013.

### sol2 (chapter "Solution 2: expand the bracket"), 8 lines, hold 1
L1: start from `(2+√3)^{1012} + (2−√3)^{1012}`. L2: a term strip for the green twin:
`\binom{1012}{j}\,2^{1012-j}(\sqrt3)^j`, a few sample terms `2^{1012} + \binom{1012}{1}2^{1011}\sqrt3 + \binom{1012}{2}2^{1010}\cdot3 + \dots + (\sqrt3)^{1012}`.
L3: the purple twin's strip under it, odd-j terms with a red-free purple "−" sign. L4: add: odd-j terms strike out (cancel pairs),
even-j terms show "×2"; the 2 flies to the gold chip, "that doubling = our extra 2".
L5: inside the half: each even-j term j < 1012 gets a small "has a 2" tag on its 2^{1012−j} (j even, so 1012−j ≥ 2); the last term
glows. L6: `(\sqrt3)^{1012} = 3^{506}`. L7: `even + even + … + odd = odd` → `bracket = 2 × odd` → `k = 1013` (allowed here, after the
reveal). L8: a "when to pick it" tag: "spot the one term with no 2".

### traps (chapter "Common traps"), 6 lines, hold 1
Red trap cards, one per choice, each with its working:
- L1–L2, E 2024: "one 2 per factor ×2024" crossed out; card: `(1+√3)^4 + (1−√3)^4 = 56 = 2^3 × 7` → "3 twos, not 4".
- L3, B 1012: `N = 2^{1012} × [bracket]` with the bracket's `2` circled: "missed this 2".
- L4–L5, D 1014: "half even?" → show half row 1, 2, 7, 26, 97 with 2 and 26 at odd m highlighted; "1012 is even → half is odd".
- L6, A 1011: `1011 < 1012` with the gold 2^1012 chip: "we already have 1012 twos".

### variant (chapter "Your turn: a variant"), 2 lines
Big row `(1+√7)^{100} + (1−√7)^{100}` (green/purple), "largest k with 2^k dividing it?". No choices.

### try2 (pause, hold 5)
PauseCard with the variant question only; `<Countdown seconds={5}>`.

### variant-answer, 5 lines, hold 1.5
L1: `(1+√7)^2 = 1 + 2√7 + 7 = 8 + 2√7`. L2: `= 2(4+√7)`, `(1±√7)^{100} = 2^{50}(4±√7)^{50}`, gold chip 2^50.
L3: bracket `(4+√7)^{50} + (4−√7)^{50}`: odd powers cancel, even double; terms `\binom{50}{j}4^{50-j}7^{j/2}` with "has a 4" tags.
L4: last term `7^{25}` = odd. L5: `bracket = 2 × odd`, `k = 50 + 1 = 51` with chime at line end.

### recap (chapter "Recap"), 3 lines, hold 2
L1: two-step card: "1. Square first → pull out the 2s" / "2. Is the bracket 2 × odd?". L2: "the one term with no 2 decides odd or even".
L3: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook **"Roots Cancel?"** at 96 px. Figure: the expression `(1+√3)^{2024} + (1−√3)^{2024}` very big
(green/purple), with the two √3 marks struck through in a light sketchy line, and below it `2^{\,?}` in the gold chip with a
"divides" arrow. No answer, no choices, no captions.
