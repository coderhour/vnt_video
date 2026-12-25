# Builder brief: 2026-12-25-twenty-four-root-fractions

Question id: `amc_practice_amc10_algebra_template:c4-083` (AMC 10, level 4)
Prompt: What is \[\sum_{j=1}^{24}\frac{1}{(2j-1)\sqrt{2j+1}+(2j+1)\sqrt{2j-1}}\,?\]
Choices: A 3/14, B 2/7, **C 3/7 (correct)**, D 1/2, E 6/7.
Core trick: factor the denominator, use the conjugate, and each term is ½(1/√k − 1/√(k+2)), so the sum telescopes.
Solution 1: work out the first three fractions and see the pieces cancel. Solution 2: x = √k, y = √(k+2) proves it for every fraction.
Variant: numbers 1, 4, 7, …, 97, 100 (33 fractions, gap 3) → **3/10**.

Hook pattern: **trap-first** (as assigned), paid off in `sol2-sum` line 3 and `traps` line 1. Sign-off: `<SignOff text="Now go try the variant again without me!" />`.
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py. `verify.py` proves every number here.
Duplicate check: no other video or sibling sums root fractions. `2026-11-12-telescoping` (formula video) teaches cancelling chains without roots.

## Look
All algebra, no figure to scale. Use `\dfrac` everywhere; digits, including those under roots and in fractions, ≥ 48 px. One idea per row; show each row on its own line of voice.
Fixed colors: the smaller odd number, its root and x = purple #7b61ff; the bigger one and y = green #0cc281; the "one over two" out front (and the 2 it comes from) = orange. Red only for traps and strikes on wrong answers.
Cancel strikes are thin and gray, and always strike BOTH members of a pair at once.

CHAIN (main visual, reused in sol1-chain, sol2-sum and variant-sol): one row per fraction, each row = [plus piece] [minus piece]. Shift every row right by one column, so the minus piece of a row sits exactly above the equal plus piece of the next row:
```
 1/2   − √3/6
         √3/6  − √5/10
                 √5/10  − √7/14
                             ⋱
                              √47/94  − √49/98
```
Columns are equally wide; the dots row stands for the 20 fractions not shown.

## Never show X before line Y
- 3/7 as the answer / choice C highlighted: not before `sol1-chain` line 7. In `question` and `try1` it is only a plain choice.
- 6/7 only as the red "tempting" value in `intro`, a plain choice in `question`, and then from `sol2-sum` line 3.
- "Everything cancels" (dots struck out): not before `sol1-chain` line 5. In line 3 the last row is outlined with a dashed box marked "pattern", because it is not proved until Solution 2.
- The factor 1/2 out front: not before `sol2-factor` line 6. The intro never says which number gets lost.
- Variant: the gap 3, 9/10 and 3/10 only on their own lines in `variant-sol`.

## Scenes
- intro: frame 0 shows the sum written out, "1/(1√3+3√1) + 1/(3√5+5√3) + … + 1/(47√49+49√47)", then "= 6/7 ?" in red. Line 1: a red ✗ lands on 6/7 on "wrong". Line 2: a small empty dashed box with "?" floats beside the sum (no number in it).
- question: the full question card (sigma form exactly as in the prompt) is complete from the start of the scene, the five choices below. Line 1 the sigma pulses; line 2 "(2j−1)√(2j+1)" glows; line 3 "+ (2j+1)√(2j−1)" glows; lines 4–5 the choices as read; line 6 calm.
- asked: line 1 Σ labelled "add", "j = 1, 2, 3, …, 24"; line 2 "j = 1 → 1/(1√3+3√1)" with 1 and 3 colored, then "j = 24 → 1/(47√49+49√47)", with "2·24 − 1 = 47" and "2·24 + 1 = 49" small beside it.
- try1: the question card and choices stay, `<Countdown seconds={5}>`.
- sol1-first: line 1 "j = 1:  1/(1·√3 + 3·√1) = 1/(√3 + 3)" (show √1 = 1); line 2 "√3 + 3 → 3 − √3" (say with a small note that √3 + 3 = 3 + √3); line 3 "1/(3+√3) · (3−√3)/(3−√3)" with the second fraction tagged "= 1"; line 4 "(A+B)(A−B) = A² − B²" small, then "3² − (√3)² = 9 − 3 = 6" and "(3−√3)/6"; line 5 "= 3/6 − √3/6 = 1/2 − √3/6". Keep the result as a chip.
- sol1-second: line 1 "j = 2:  1/(3√5 + 5√3)"; line 2 "· (5√3 − 3√5)/(5√3 − 3√5)"; line 3 "(5√3)² = 25·3 = 75", "(3√5)² = 9·5 = 45", "75 − 45 = 30"; line 4 "(5√3 − 3√5)/30 = 5√3/30 − 3√5/30 = √3/6 − √5/10"; line 5 the two result chips move into the first two CHAIN rows, both √3/6 pieces glow, not struck yet.
- sol1-chain: line 1 strike the √3/6 pair on "cancel", then row 3 "√5/10 − √7/14" slides in, with small working "1/(5√7+7√5) = (7√5 − 5√7)/70" (245 − 175 = 70); line 2 strike the √5/10 pair, then "√odd / (2 · odd)" with √3/6, √5/10, √7/14 lit; line 3 the dots and the last row (dashed "pattern" box); line 4 "√49/98 = 7/98 = 1/14"; line 5 all middle pieces and dots struck, 1/2 and −√49/98 stay bright; line 6 "7/14 − 1/14 = 6/14"; line 7 "= 3/7", Answer C, chime at the line's end.
- sol2-letters: clear the stage. Line 1 the chain small and faint, rows 1–3 with ticks, the rest "?"; line 2 "√(smaller) = x", "√(bigger) = y", with the example "√3 = x, √5 = y" small and labelled "for example"; line 3 "x² , y²" as the two odd numbers, then "y² − x² = 2" boxed, it stays on screen until sol2-sum.
- sol2-factor: line 1 "1/(x²y + y²x)"; line 2 "x²y + y²x = xy(x + y)"; line 3 the boxed row grows: "y² − x² = (y − x)(y + x) = 2"; line 4 "1/(xy(x+y)) · (y−x)/(y−x) = (y−x)/(2xy)" with (y−x)(x+y) → 2 in orange; line 5 "y/(2xy) − x/(2xy)", y struck top and bottom in the first, x in the second; line 6 "= 1/2 · (1/x − 1/y)" boxed, 1/2 orange.
- sol2-sum: line 1 the CHAIN in new form, "1/2" once in front of a big bracket, rows "1/√1 − 1/√3", "1/√3 − 1/√5", …, "1/√47 − 1/√49", middle pairs struck; line 2 "1/√1 − 1/√49 = 1 − 1/7"; line 3 "= 6/7", then the orange 1/2 pulses on "wait"; line 4 "1/2 · 6/7 = 3/7", chime at the line's end; line 5 two pills: "Solution 1: try a few → find the pattern" and "Solution 2: letters → sure for all 24".
- traps (red cards, one per line): E "1 − 1/7 = 6/7", with the missing "1/2 ·" appearing in orange in the intro's dashed box; D "1/2 − 1/14" with "− 1/14" faded and "forgot this!"; A "1/2 · 3/7 = 3/14"; B "6/7 ÷ 3 = 2/7" beside "y² − x² = 2, so ÷ 2".
- variant / try2: the card "1/(1√4+4√1) + 1/(4√7+7√4) + … + 1/(97√100+100√97) = ?", with the number line "1, 4, 7, …, 97, 100" and "+3" hops on line 1; parts glow as read. No sigma. Countdown 5 in try2, card stays.
- variant-sol: line 1 "y² − x² = 3" (3 orange); line 2 "1/3 · (1/x − 1/y)"; line 3 "1/(1·2 + 4·1) = 1/6" and "1/3 · (1 − 1/2) = 1/6", tick; line 4 the chain "1/√1 … 1/√100" struck in the middle, "1 − 1/10 = 9/10"; line 5 "1/3 · 9/10 = 3/10", chime.
- recap: line 1 the main CHAIN with the middle struck; line 2 two tick boxes: "What's left? first − last" and "What's out front? 1/2"; line 3 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook "One tiny slip!" ("slip!" in red). Figure, big: "1/(√3+3) + 1/(3√5+5√3) + …" with the root parts in purple and green, and an empty dashed orange box in front of it. No 3/7, no 1/2, no choices.

Title / thumb pairs considered:
1. "24 Root Fractions: Think It's 6/7? | AMC 10 Algebra Sum" / "One tiny slip!" (chosen)
2. "24 Ugly Fractions, One Clean Answer | AMC 10 Algebra" / "Add ALL these?"
3. "This Sum Isn't 6/7! | AMC 10 Telescoping Sum" / "What got lost?"
4. "Square Roots on the Bottom, 24 Times | AMC 10 Algebra" / "Flip one sign!"
5. "Sum of 24 Messy Fractions: How? | AMC 10 Series" / "Roots everywhere!"
Pair 1 beats pair 3: it names the puzzle (24 root fractions) as well as the trap, and doesn't give the method away.
