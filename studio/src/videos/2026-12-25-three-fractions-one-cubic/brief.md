# Builder brief: 2026-12-25-three-fractions-one-cubic

Question id: `amc_practice_amc10_algebra_template:c2-069` (AMC 10, level 4)
Prompt: Let \(r\), \(s\) and \(t\) be the roots of \(x^3-2x^2-x+1=0\). What is \(\dfrac{1}{r^2-2r}+\dfrac{1}{s^2-2s}+\dfrac{1}{t^2-2t}\)?
Choices: A −2, B −1, C 1 (correct), D 2, E 3. **Answer 1 (C).**
Core trick: the equation itself turns 1/(r² − 2r) into r/(r − 1) = 1 + 1/(r − 1); then shift by 1 and add reciprocals of roots. Second way: the three bottoms are the same three roots in a new order.

Hook pattern: **guess first** (as assigned): above zero or below? Answered on the last trap line. 60 lines. Lines are L0, L1… per scene. `verify.py` checks every number here.
Closest existing videos: `2026-12-21-shift-and-flip-roots` (sum of 1/(root − 1)², already shifted form, no simplifying step) and `2026-12-15-dont-solve-the-cubic` (squares of a quadratic's flip, long division). Different problems; don't publish back to back.
Captions: `narration.json` has per-line overrides. If a line is reworded for the voice, change its key in `captions` too.

## Global rules
- Colours everywhere: r green, s violet, t amber; y and k in ink; traps red. The "bottom" r² − 2r sits on a soft green chip so the eye can follow it.
- Never print the roots as decimals (0.555, −0.802, 2.247), and never print the values of the fractions.
- No number line or curve before sol2-finish. Don't show which sign each fraction has before traps L4.
- Don't show "= 1" as the total, or highlight choice C, before sol1-finish L5. Don't show the three 1s added to −2 before sol1-finish L5 (L4 only brings them back).
- Don't show "k³ − 2k² − k + 1" before sol2-bottom L5.
- Use \dfrac everywhere, digits ≥ 48 px. One idea per row, stage above y ≈ 860. Answer chime at the END of the line that says the answer.

## Scenes
**intro** from frame 0: the cubic x³ − 2x² − x + 1 = 0 on a card, three arrows from it to dots r, s, t, each dot dropping into its fraction 1/(r² − 2r), 1/(s² − 2s), 1/(t² − 2t). L0: at "above", a big "total = ?" with an up arrow "above 0" and a down arrow "below 0". L1: both arrows pulse once.
**question** full prompt card up from the scene's first frame. L0: equation glows. L1: the three fractions glow left to right. L2: choices A −2, B −1, C 1, D 2, E 3 appear one by one. L3: calm.
**asked** L0: "root → makes the equation true"; r, s, t each go to their own fraction. L1: a "solve for r, s, t" row is struck; "total = ?" pulses.
**try1** Countdown 5; prompt and choices visible.
**sol1-simplify** fraction 1/(r² − 2r) stays top left. L0: r³ − 2r² − r + 1 = 0. L1: highlight r² − 2r in the fraction and r³ − 2r² in the cubic. L2: −r and +1 travel across: r³ − 2r² = r − 1. L3 (first aha): r · (r² − 2r) = r − 1, the bracket lands on the green chip. L4: r² − 2r = (r − 1)/r. L5: side note "x = 0: 0 − 0 − 0 + 1 = 1 ≠ 0, so r ≠ 0". L6: 1/(r² − 2r) = r/(r − 1), the fraction turns over. L7: side note "x = 1: 1 − 2 − 1 + 1 = −1 ≠ 0, so r ≠ 1".
**sol1-split** L0: r/(r − 1) with top r rewritten as (r − 1) + 1. L1: (r − 1)/(r − 1) + 1/(r − 1) → 1 + 1/(r − 1). L2: three rows, one per root, 1 + 1/(r − 1), 1 + 1/(s − 1), 1 + 1/(t − 1); then the three 1s slide together into a "1 + 1 + 1" box and the three fractions into a second box. Keep both boxes as a small checklist through sol1-finish.
**sol1-shift** L0: "y = x − 1"; r − 1, s − 1, t − 1 underlined. L1: x = y + 1 and (y + 1)³ − 2(y + 1)² − (y + 1) + 1. L2–L4: one row per piece, in aligned columns (y³ | y² | y | number): y³ + 3y² + 3y + 1; −2y² − 4y − 2; then −(y + 1) + 1 = −y. L5: draw the sum line, add column by column (3 − 2 = 1; 3 − 4 − 1 = −2; 1 − 2 = −1): y³ + y² − 2y − 1 = 0.
**sol1-finish** L0: a = r − 1, b = s − 1, c = t − 1, coloured. L1: 1/a + 1/b + 1/c, then = (bc + ac + ab)/(abc). L2: (y − a)(y − b)(y − c) = y³ − (a + b + c)y² + (ab + bc + ca)y − abc, written right above y³ + y² − 2y − 1. L3: matched pairs glow: ab + bc + ca = −2; −abc = −1, so abc = 1. L4: (−2)/1 = −2 fills the second box; the "1 + 1 + 1" box glows. L5: 3 + (−2) = 3 − 2 = 1, badge "C · 1", chime, confetti.
**sol2-bottom** L0: k = r² − 2r. L1: r · k = r − 1 → 1 = r − rk → 1 = r(1 − k), one row each. L2: r = 1/(1 − k) (small note: "r(1 − k) = 1, so 1 − k ≠ 0"), then 1/(1 − k)³ − 2/(1 − k)² − 1/(1 − k) + 1 = 0. L3: 1 − 2(1 − k) − (1 − k)² + (1 − k)³ = 0. L4: four rows in columns (number | k | k² | k³): 1; −2 + 2k; −1 + 2k − k²; 1 − 3k + 3k² − k³; sum −1 + k + 2k² − k³ = 0; then every sign flips. L5 (the strong motion beat): k³ − 2k² − k + 1 = 0 slides under x³ − 2x² − x + 1 = 0 and the two lock together.
**sol2-finish** L0: little table x: −1, 0, 1, 3 with cubic −1, 1, −1, 7 and the three sign flips marked "crosses zero here: a root", dots appear on the number line below. L1: "k → r = 1/(1 − k): one k, one r", three different bottoms. L2: arrows root → its bottom: r → s, s → t, t → r. L3: 1/r + 1/s + 1/t = (st + rt + rs)/(rst). L4: x³ − (r + s + t)x² + (rs + st + tr)x − rst above x³ − 2x² − x + 1; rs + st + tr = −1, −rst = 1 so rst = −1; (−1)/(−1) = 1 ✓, chime. L5: two chips "want an equation for the bottoms → this way" and "just the sum → split".
 Number line geometry: x from −1.5 to 3.5, ticks at −1, 0, 1, 2, 3. Dots s at −0.802, r at 0.555, t at 2.247 (not labelled with decimals). The labels are assigned so that r² − 2r = s, s² − 2s = t, t² − 2t = r holds exactly. Don't reorder them. Small note: "we may name the roots in any order".
**traps** one card at a time, letter and value in red. L0: A: "−2 + 1 + 1 + 1", the three 1s ghosted, "missing". L1: B: "−2 + 1 = −1", "only one 1". L2: D: "r + s + t = 2" (from −(r + s + t) = −2), "roots, not fractions". L3: E: "1 + 1 + 1 = 3", "−2 lost". L4: the three fractions as 1/s, 1/t, 1/r with signs −, +, + (on the number line s is left of 0; r and t are right); total 1 with the "above 0" arrow from the intro.
**variant** L0: x³ − x² − 2x + 1 = 0. L1: 1/(r² − r − 1) + 1/(s² − s − 1) + 1/(t² − t − 1) = ?
**try2** Countdown 5; the variant stays visible.
**variant-answer** L0: r(r² − r − 1) = r³ − r² − r, and r³ − r² − 2r + 1 = 0 gives r³ − r² − r = r − 1. L1: 1/(r² − r − 1) = r/(r − 1) = 1 + 1/(r − 1) (tiny note "x = 0 gives 1, x = 1 gives −1: neither is a root"). L2: y = x − 1: y³ + 2y² − y − 1 = 0. Show the pieces small: (y³ + 3y² + 3y + 1) − (y² + 2y + 1) − (2y + 2) + 1. L3: pairs −1, product 1, (−1)/1 = −1. L4: 3 − 1 = 2, badge "2", chime. This 2 is right here; don't link it to trap D.
**recap** L0: 1/(r² − 2r) shrinks to 1 + 1/(r − 1). L1: y = x − 1, the new cubic, "pairs ÷ product". L2: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb
Chip "AMC 10 Practice". **Thumb hook: "Above or below 0?"** ("below" in red). Figure: 1/(r² − 2r) big in green with "+ ? + ?" under it (the other two fractions as violet and amber "?" tiles), beside a vertical arrow pair around a "0" line. No cubic (too small at phone size), no answer, no choices.

Title + thumb pairs considered:
1. "3 Fractions, 1 Cubic: What's the Sum? | AMC 10 Algebra" + "Above or below 0?" (chosen: it names the odd pairing in 37 characters, and the thumb adds a guess anyone can make; the runner-up is less concrete)
2. "The Cubic That Finds Its Own Roots Again | AMC 10 Algebra" + "Same three?"
3. "Don't Find r, s and t! | AMC 10 Vieta's Formulas" + "Skip the roots?"
4. "Shrink This Fraction First | AMC 10 Algebra" + "1/(r² − 2r)?"
5. "Three Messy Roots, One Whole Number | AMC 10 Algebra" + "Think it's −2?"
Query test: "AMC 10 roots of a cubic", "sum of reciprocals of roots Vieta": contest, cubic and sum are in the title, the rest in the first description lines.

meta.json: replace the "CHAPTERS" line with the lines tts.py prints. App-first: `"mp4": "pending"`, no mp4 render.
