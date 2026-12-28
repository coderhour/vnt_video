# Build brief: 2026-12-28-multiply-roots-squared-plus-one

Question `amc_practice_amc10_algebra_template:c3-023` (level 4). Answer **13** (choice A, index 0). Variant (x³ − x² + 2x − 3) answer **5**.
Parent: `2026-12-01-roots-squared-plus-one` (cubic x³ − 2x² + 3x − 1, sum of 1/(a²+1)). `sol1-vieta` and `sol1-squares` are its scenes with new numbers.
`sol2` is close to `2026-12-01-roots-squared-minus-three` (`sol1-split`, `sol1-key`), with i in place of √3 and THREE brackets, so the signs differ.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Let \(r_1, r_2, r_3\) be the three roots of the polynomial \[P(x) = x^3 - 2x^2 + 3x - 5.\] What is the value of \[(r_1^2 + 1)(r_2^2 + 1)(r_3^2 + 1)?\]"
Choices: A \(13\), B \(17\), C \(18\), D \(25\), E \(29\).

## What differs from the parent
- Constant −5, not −1: abc = 5, squared pairs −11 (parent 5), a²b²c² = 25 (parent 1). Sum of squares is −2 in both.
- A product of brackets, not a sum of fractions: no numerator, no common denominator, no fraction anywhere. Remove every `\dfrac` from copied code.
- The prompt's names are r₁, r₂, r₃; the video renames them a, b, c in `asked` L0. Until then the card and the chips say r₁, r₂, r₃.
- Solution 2, all traps and the variant are new. The answer is choice A (parent C).

## Colours and layout
Roots / Vieta facts `#7b61ff`; "squares" facts `#0cc281`; traps `#ef4343`; answer `#21c45d`. In sol2: minus brackets (a − i) green, plus brackets (a + i) purple.
Work column x 80–1220; facts panel x 1260–1880, y 140–820 (sol1 and variant-answer only). One idea per KaTeX row, end before the column edge.
"Squared pairs" always means a²b² + b²c² + c²a²: show that expression next to the words.

## Not on screen too early
- 13 only in the choice row before sol1-combine L4; no tick on A before then.
- −2 not before sol1-squares L2; 20 not before L5; −11 not before L6; 25 (outside the choice row) not before L7.
- i not before sol2 L0. −3 + 2i not before L9, −3 − 2i not before L10, 9 + 4 not before L11.
- Trap totals only on their own line. Variant: −3 and −2 not before variant-answer L1, 9 not before L2, 5 not before L3.
- Never print the roots' values (one real, about 1.84; two complex).

## Scenes
- **intro**: frame 0 the cubic `x^3 - 2x^2 + 3x - 5` (y ~ 260, 72 px) and three locked chips `r_1 ?`, `r_2 ?`, `r_3 ?` (y ~ 400, x 660 / 960 / 1260). L1 three brackets `(r_1^2+1)(r_2^2+1)(r_3^2+1)` slide up (y ~ 600). No choices.
- **question**: L0 the full card and the choice row (y ~ 720) go up at once; chips pulse. L1 highlight P(x). L2 highlight the product. L3 pulse each choice as read. L4 nothing new.
- **asked**: L0 chips flip from r₁, r₂, r₃ to a, b, c, and the target becomes `(a^2+1)(b^2+1)(c^2+1)`. L1 one bracket builds `a -> a^2 -> a^2 + 1`, then "multiply all three".
  L2 schematic cards "messy decimal", "complex", "complex" (no values, no number line position). L3 circle the coefficients −2, 3, −5.
- **try1**: question card, choices, countdown.
- **sol1-vieta**: L0 cubic, coefficients circled, facts panel "From the equation". L1 `a+b+c = 2`, linked to −2. L2 `ab+bc+ca = 3`, linked to +3. L3 `abc = 5`, linked to −5.
- **sol1-squares**: L0 second block "For the squares", three empty slots. L1 `(a+b+c)^2 = (a^2+b^2+c^2) + 2(ab+bc+ca)`. L2 `4 = (a^2+b^2+c^2) + 6`, slot 1 = −2. L3 note "complex numbers can square to negatives".
  L4 `(ab+bc+ca)^2 = (a^2b^2+b^2c^2+c^2a^2) + 2(ab·bc + bc·ca + ca·ab)`, colour `ab·bc = abc·b`, then the last bracket becomes `2abc(a+b+c)`.
  L5 `9 = (squared pairs) + 2·5·2`, then `+ 20`. L6 `9 - 20 = -11`, slot 2 = −11. L7 `a^2b^2c^2 = (abc)^2 = 25`, slot 3 = 25.
- **sol1-combine**: three brackets stay on top, each with two pickable tiles (its square, its 1). L0 the tiles light up. L1 all three squares lit, `a^2b^2c^2 = 25`.
  L2 the three "two squares and a 1" picks in turn, `a^2b^2 + b^2c^2 + c^2a^2 = -11`. L3 the three "one square" picks, `a^2+b^2+c^2 = -2`, then all 1s, `1`.
  (1 + 3 + 3 + 1 = 8 picks: draw every one, no count label.) L4 `25 - 11 - 2 + 1 = 13`, A turns green, chime.
- **sol2**: L0 `i^2 = -1`. L1 `(a-i)(a+i) = a^2 - i^2 = a^2 + 1`. L2 two rows of three brackets: `(a-i)(b-i)(c-i)` and `(a+i)(b+i)(c+i)`; keep both to L7. L3 `P(x) = (x-a)(x-b)(x-c)`.
  L4 `P(i) = (i-a)(i-b)(i-c)`, then `i - a = -(a-i)`. L5 `(-)(-)(-) = -`, the green row gets "= −P(i)". L6 the purple row gets "= −P(−i)". L7 `(-P(i))(-P(-i)) = P(i) · P(-i)`.
  L8 clear the rows; `i^3 = i^2 · i = -i`. L9 a term table: `x^3 -> -i`, `-2x^2 -> +2` (show `-2 · (-1)`), `3x -> 3i`, `-5`; then `P(i) = -3 + 2i`.
  L10 second column: `-i -> +i`, `3i -> -3i`, 2 and −5 unchanged; `P(-i) = -3 - 2i`. L11 `(-3+2i)(-3-2i) = (-3)^2 - (2i)^2 = 9 - (-4) = 9 + 4 = 13`. L12 tip chip "every bracket is a square + 1 -> try i".
- **traps**: one red card per choice, the correct line faint beside it. L0 B: `25 - 11 + 2 + 1 = 17`. L1 the sol2 term table returns. L2 C: `x^3` row struck, `-3 + 3i`, `9 + 9 = 18`.
  L3 D: `i^3 = +i` struck, `-3 + 4i`, `9 + 16 = 25`, with the true `i^3 = -i` in green. L4 E: `-2x^2` row struck, `-5 + 2i`, `25 + 4 = 29`. L5 the four terms `-i, +2, +3i, -5` in green.
- **variant**: L0 `x^3 - x^2 + 2x - 3` and locked chips a, b, c. L1 the three brackets. **try2**: card and countdown.
- **variant-answer**: L0 `a+b+c = 1`, `ab+bc+ca = 2`, `abc = 3`. L1 `1^2 - 2·2 = 1 - 4 = -3`, `2^2 - 2·3·1 = 4 - 6 = -2`. L2 `3^2 = 9`. L3 `9 - 2 - 3 + 1 = 5`, big green 5, chime at the end.
- **recap**: L0 the expansion with each part tagged "from a+b+c, ab+bc+ca, abc". L1 the chips stay locked. L2 `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
B 17: sum of squares taken as +2 · C 18: drops x³ · D 25: i³ = +i · E 29: drops −2x².
(The bank's note for B, "P(i) = −1 + 4i", names no slip that produces it; the video uses the +2 slip, which gives exactly 17.)

## TTS notes
"i" must sound like the letter ("eye"), and "a minus i" must not blur into "a minus side". "r one" must not become "are one" (then use "r sub one"). "a b c" stays three letters.

## Thumb
Chip "AMC 10 Practice", hook **"Keys Not Needed"** ("Needed" red). Figure: three locked chips a ? b ? c ? over `(a^2+1)(b^2+1)(c^2+1)` (>= 100 px). No i, no 13, no choice row.

## As built
Facts panel x 1230-1850 (slot 2 value on its own line). asked shows a compact choice row (y 700). sol1-combine: eight picks drawn on the tiles (1+3+3+1), then the big `25-11-2+1=13` with A ticked.
sol2: rows of brackets + P(x) / P(i) stack on the left to L7; L9-L10 term table (x = i green, x = -i with flipped terms red). traps: term table left, B/C/D/E cards right (to x 1850), forgotten rows faded in a dashed frame, the wrong +i struck, with the faint correct line; recap shows the expansion built from the three Vieta numbers.
