# Builder brief: 2026-12-24-term-minus-position

Question `amc_practice_amc10_algebra_template:c2-057` (AMC 10, level 4): x_1 = 2, x_{n+1} = n + 1/(n − x_n). x_1 + … + x_30 = ?
Choices A 435, B 445, C 450, D 460, E 465. Answer **450 (C)**. `verify.py` asserts every number below.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **which is bigger / guess first**. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
59 narration lines, `caption_digits: true` + `captions` map. `CHAPTERS` in meta.json = placeholder for the chapter lines from tts.py.
Duplicate check: no existing video uses this problem or its trick (subtract the position, find a period-3 leftover).

Title (52 chars): "2, 0, 2½, 5, 3, 5½… Add 30 Terms! | AMC 10 Sequences". Thumb hook: **"Which Is Bigger?"**
Pairs considered: (1) the chosen one; (2) "30 Strange Terms, One Tiny Loop" + "Add Them All?" (gives the method away);
(3) "Flip, Add, Repeat 30 Times" + "What's the Sum?" (vague); (4) "Think the Sum Is 465? Nope!" + "15 Pairs of 31?" (nobody knows why 465
yet); (5) "This Rule Hides a Pattern" + "2, 0, 2½…?" (adjective-like). The chosen one beats (4) because the odd real terms raise the
question on their own, and the thumb adds a guess.

## Global rules
- Never show 450 as the answer (green badge, choice C highlighted) before `sol1-add` line 5; chime at the END of that line.
  In the choice row before that, all five choices look the same.
- In `intro` and `question` do not show 465 as the value of 1 + 2 + … + 30, nor which side is bigger. 465 as that sum first appears
  in `sol2-sum` line 1; "bigger by 15" only in `sol2-sum` line 5.
- Do not show term values other than 2 before `sol1-terms` (intro: rule + "x₁ = 2", other tiles "?"). They are in the title, but the pause card should not do the work.
- The word "gap" and the gaps row: not before `sol2-gap` line 1. "Repeats every 3" for gaps: not before `sol2-gap` line 3.
- "+3" arrows: not before `sol1-rows` line 1. Row totals: not before `sol1-add` line 0.
- Variant answer 179 only at `variant-sol` line 3; chime at its end.
- Voice says "term four"; screen writes x₄. Show a small "term n = xₙ" note in `question` line 1 to link them.
- KaTeX `\dfrac`, every digit ≥ 48 px (fractions included), rows end before x ≈ 1880, stage above y ≈ 860. Mixed numbers: 2½, 5½ as
  `2\tfrac12` only if the digits stay ≥ 40 px, else `2\dfrac12`. Never write "2.5".

## Colors
position = blue, gap = amber, term = ink, fraction part 1/(n − xₙ) = violet, answer = green, traps = red.

## Scenes (line numbers from 0)
**intro** (≤ 8 s, from frame 0): two big cards side by side, "VS" between them, equal size (no hint which is larger).
Left (x 120–900, y 220–700): "1 + 2 + 3 + … + 30". Right (x 1020–1800): "x₁ + x₂ + … + x₃₀" with small rule xₙ₊₁ = n + 1/(n − xₙ), x₁ = 2 under it.
Line 0: left card pulses on "one plus two", right card on "this strange". Line 1: a "?" drops on the VS.

**question**: question card with all the text (KaTeX) up by ~8 s. Line 0: mark x₁ = 2. Line 1: mark the rule, note "term n = xₙ".
Line 2: mark x₁ + x₂ + … + x₃₀. Line 3: choices A, B, C pop as spoken; line 4: D, E. Line 5: name line, nothing new.

**asked**: a machine box (center x 960, y 420). Line 0: input chip xₙ enters from the left; inside: "n − xₙ" then "flip: 1/(n − xₙ)" (violet).
Line 1: "+ n" (blue) joins, output chip xₙ₊₁ leaves right. Line 2: 30 small empty tiles in two rows of 15 (NOT rows of three, no colors or
grouping hint) and "sum = ?".

**try1**: `<Countdown seconds={5}>`, question and choices visible.

**sol1-terms**: left: worked line for the current step; bottom strip y ≈ 700: tiles x₁…x₆ filling as each is found.
0: tile x₁ = 2, chip n = 1. 1: "1 − 2 = −1", "1/(−1) = −1". 2: "x₂ = 1 + (−1) = 0" → tile 0.
3: n = 2: "2 − 0 = 2", "x₃ = 2 + 1/2 = 2½" → tile. 4: n = 3: "3 − 2½ = ½", "1 ÷ ½ = 2", "x₄ = 3 + 2 = 5" → tile.
5: n = 4: "4 − 5 = −1, x₅ = 4 − 1 = 3"; n = 5: "5 − 3 = 2, x₆ = 5 + 1/2 = 5½" → both tiles, one after the other.

**sol1-rows**: grid, columns x = 480, 760, 1040; rows y = 260, 420, 580.
0: tiles travel from the strip into row 1 (2, 0, 2½) and row 2 (5, 3, 5½). 1: three down arrows "+3" between the rows, one by one.
2: right panel (x 1240–1860): "x₁ = 2 → x₄ = 5: +3" and "n = 1 → n = 4: +3". 3: "1 − x₁ = −1" and "4 − x₄ = −1" with "same"; flips
"−1" and "−1" with "same"; then "x₂ = 1 + (−1)" over "x₅ = 4 + (−1)" with the 1 → 4 marked "+3".
4: row 3 (8, 6, 8½) appears with "+3" arrows; ghost row "⋮" below.

**sol1-add**: grid keeps left; row totals in a column at x ≈ 1300.
0: row 1 total "2 + 0 + 2½ = 4½". 1: row 2 total "13½", row 3 "22½", "+9" arrows between totals, made from the three "+3".
2: "10 rows" bracket; "10 × 4½ = 45". 3: replace the grid by a staircase: rows 1–10 as small bars, row k has (k − 1) amber "9" blocks (0 to 9).
4: "0 + 1 + … + 9 = 45", "45 × 9 = 405". 5: "45 + 405 = 450", green Answer badge, choice C, chime at the end.
Label the two 45s differently ("ten 4½'s" and "45 nines") so they do not look like one number used twice.

**sol2-gap**: table with 3 rows, 6 columns (x = 480 + 230·i): position 1–6 (blue), term 2, 0, 2½, 5, 3, 5½ (ink), gap (amber).
0: terms and positions; bracket "+3" over term 1 → 4 and over position 1 → 4. 1: row label "gap = term − position".
2: gaps 1, −2, −½ appear with "2 − 1", "0 − 2", "2½ − 3" as spoken. 3: "5 − 4 = 1", then "3 − 5 = −2", "5½ − 6 = −½"; box each group of three in the same amber outline.

**sol2-why**: 0: "gap = xₙ − n" and "n − xₙ = −gap". 1: rule morphs: xₙ₊₁ = n + 1/(n − xₙ) → n + 1/(−gap) → n − 1/gap.
2: "next gap = xₙ₊₁ − (n + 1) = n − 1/gap − n − 1 = −1 − 1/gap" (the two n's strike together). 3: circle of three nodes
(1 at top, −2 lower right, −½ lower left, clockwise arrows): with "−1 − 1/1 = −2", "−1 + 1/2 = −½", "−1 + 2 = 1" beside each arrow as spoken.

**sol2-sum**: two lanes, blue on top (positions), amber below (gaps).
0: "sum of terms = sum of positions + sum of gaps". 1: pairs 1 + 30, 2 + 29, …: "15 × 31 = 465". 2: "1 − 2 − ½ = −1½". 3: "30 ÷ 3 = 10 loops", "10 × (−1½) = −15".
4: "465 − 15 = 450", green check on C, chime at the end. 5: the intro cards return: left 465, right 450, "bigger by 15" on the left.
6: tip card: terms 2, 0, 2½, 5, 3, 5½ over positions 1–6 ("climb together").

**traps** (red cards, each with its sum):
0: E "1 + 2 + … + 30 = 465", "gaps: missing". 1: D "1 − 2 + ½ = −½ per loop" (the +½ in red), "465 − 5 = 460".
2: B "only −2 per loop", "465 − 20 = 445". 3: A "1 + 2 + … + 29 = 435". 4: rule xₙ₊₁ = n + 1/(n − xₙ) with n lit and the fraction greyed out;
"29 steps: n = 1 to 29", "x₁ and the fractions: skipped".

**variant**: 0: card with the same rule, x₁ = −1 (changed number highlighted). 1: "x₁ + x₂ + … + x₁₉ = ?". No terms, no gaps.
**try2**: `<Countdown seconds={5}>`, variant card visible.
**variant-sol**: 0: "gap₁ = −1 − 1 = −2", then the same loop circle, entered at −2: −2 → −½ → 1 → back. Small check row: terms −1, 1½, 4, 2.
1: 19 dots in 6 groups of three + 1 left over, "19 = 6 × 3 + 1", leftover dot labelled −2. 2: "6 × (−1½) = −9", "−9 − 2 = −11".
3: "1 + 2 + … + 19 = 190", "190 − 11 = 179", green badge, chime at the end.

**recap**: 0: "term = position + gap", the position part (blue) lifts away, the gap loop (amber) spins one step. 1: "add positions + add gaps", small
"leftovers?" chip. 2: SignOff.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; lines "Which Is", "Bigger?" ("Bigger?" in red). Right side (about 660 px wide): two stacked cards of equal size:
top "1 + 2 + … + 30" (blue), bottom "2 + 0 + 2½ + …" (violet), a round "or" badge between them; digits ≥ 76 px, readable at scale 0.25.
Never 450 or 465 on it, no choices, no captions.
