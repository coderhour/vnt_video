# Builder brief: 2026-12-25-halves-plus-thirds-floor

Question `amc_practice_amc10_mock_test_template:c1-710` (AMC 10, level 4).
Prompt: How many real numbers \(x\) satisfy \(\left\lfloor \frac{x}{2} \right\rfloor + \left\lfloor \frac{x}{3} \right\rfloor = x\)? (Here \(\lfloor t \rfloor\) is the greatest integer less than or equal to \(t\).)
Core trick: x must be whole; the gap x − (left side) shrinks by exactly 1 per jump of −6, so each of the starters 0…5 leads to exactly one x.

Choices A 1, B 3, C 5, D 6, E 7. Answer **D, 6** (x = 0, −2, −3, −4, −5, −7). Variant ⌊x/2⌋ + ⌊x/4⌋ = x → **4** (x = 0, −2, −3, −5).
`verify.py` asserts everything here. Hook: real-world setup (assigned; a game score, which can be negative). Sign-off "Happy solving!".
Line numbers are 0-based within a scene.

## Packaging
Title: "Half Plus a Third Makes a Whole? | AMC 10 Floor Function". Thumb hook: **"Just x = 0?"** (red).
Pairs considered (title hook / thumb hook):
1. "Half Plus a Third Makes a Whole?" / "Just x = 0?" (chosen)
2. "⌊x/2⌋ + ⌊x/3⌋ = x: Not Just Zero!" / "Find the Rest"
3. "Round Down Twice, Get x Back?" / "Think It's 1?"
4. "This Floor Equation Hides Negatives" / "Only Zero?"
5. "Your Score, Rounded Down Twice" / "Same Score?"
1 beats 2: it reads as a puzzle without any notation, and the thumb carries the equation and the trap. 4 gives the key away.

## Global rules
- Never mark a negative number as a solution before `sol1-land` L2 (the four) and L3 (−7). 0 is marked at `sol1-table` L0.
  Never show the count 6 as the answer, or highlight choice D, before `sol1-land` L6. (The 6 of "jump by 6" is fine, in purple, never green.)
- Floors of negatives always go LEFT on a number line drawn with negatives on the left. Never show −3.5 → −3 except in the red trap card.
- Write mixed numbers as −3½ and −2⅓ (or `\dfrac`), decimals never.
- Colours: x/2 green #0cc281, x/3 purple #7b61ff, false things red #ef4343, gap 0 = solid success green #21c45d cell with ✓.
- Brackets drawn clearly (`\left\lfloor … \right\rfloor`), all maths ≥ 48 px, stage above y = 860.
- Variant: no gaps, landings or 4-as-answer before their `variant-solve` line.

## Scenes
**intro**: from frame 0 a score tile "x" with two arrows into tiles "half ↓" (⌊x/2⌋) and "a third ↓" (⌊x/3⌋), a "+" and a result tile "= x ?".
Tiles appear complete at once; L0: pulse half / third on their words. L1: pulse the result tile. No numbers.

**question** L0: full question card and all five choices, complete at the start of the scene. L1: definition row "⌊t⌋ = greatest whole number ≤ t".
L2: name line, nothing new.

**asked**: number line −2 to 1 (whole ticks, plus small ticks at −½ and −⅓). L0: −1/2 marked at −½. L1: arrow left to −1, tag "down = left", ⌊−1/2⌋ = −1.
L2: −⅓ marked, arrow left to −1, ⌊−1/3⌋ = −1. L3: −1 + (−1) = −2 ≠ −1, red ✗. L4: goal pill "count every x that matches".

**try1**: pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-gap** L0: ⌊x/2⌋ and ⌊x/3⌋ each boxed "whole", then x boxed "whole". L1: formula "gap = x − (⌊x/2⌋ + ⌊x/3⌋)" and "want: gap = 0"; the formula stays at the top through sol1-land.

**sol1-table**: table, rows filled on their words, floors first and then the gap:

| x | ⌊x/2⌋ | ⌊x/3⌋ | left side | gap |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 ✓ |
| 1 | 0 | 0 | 0 | 1 |
| 2 | 1 | 0 | 1 | 1 |
| 3 | 1 | 1 | 2 | 1 |
| 4 | 2 | 1 | 3 | 1 |
| 5 | 2 | 1 | 3 | 2 |

L0 row 0; L1 row 1; L2 rows 2 and 3; L3 row 4; L4 row 5.

**sol1-jump** L0: "6 = 2 × 3" and an arrow labelled "−6". L1: two rows, (x − 6)/2 = x/2 − 3 and (x − 6)/3 = x/3 − 2; under each, "a whole step, so the floor drops the same".
L2: left side −5, x −6, so gap: −6 − (−5) = −1. L3: "↓ gap − 1" and "↑ gap + 1" arrows. L4: the lane table (below) draws in with only the starter row 0…5 filled, plus gap tags.

**sol1-land**: the lane table. Six columns r = 0…5 at x = 360 + 240·r (centres), row centres y = 260, 410, 560, 710, cells 200 × 116. Going down the screen = jumping down 6.
Row label at x = 130: "+6", "start", "−6", "−12". Each cell: x big, "gap g" small (≥ 48 px and ≥ 36 px).

| | r=0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| +6: x (gap) | 6 (1) | 7 (2) | 8 (2) | 9 (2) | 10 (2) | 11 (3) |
| start | 0 (0) | 1 (1) | 2 (1) | 3 (1) | 4 (1) | 5 (2) |
| −6 | −6 (−1) | −5 (0) | −4 (0) | −3 (0) | −2 (0) | −1 (1) |
| −12 | −12 (−2) | −11 (−1) | −10 (−1) | −9 (−1) | −8 (−1) | −7 (0) |

L0: cell 0 green. L1: columns 1–4 pulse at "gap 1". L2: a token steps down in each column to −5, −4, −3, −2 in turn, each cell turning green on its word.
L3: column 5 token steps 5 → −1 (gap 1) → −7 (gap 0, green).
L4: check panel over the bottom row (keep y < 860, or replace the "+6" row): −7/2 = −3½ → −4, −7/3 = −2⅓ → −3, −4 + (−3) = −7 ✓.
L5: fill the remaining grey cells (+6 row, −6, −12…−8), "…" above and below. L6: green cells counted ×6, choice D green, chime at the END of the line.

**sol2-piece** L0: bar cut into "floor" and a small loose "chopped piece", one bar for x/2 and one for x/3.
L1: x/2 + x/3 = 3x/6 + 2x/6 = 5x/6. L2: 5x/6 − chopped = x. L3: −chopped = x − 5x/6 = x/6. L4: x = −6 × chopped (box it, keep through sol2-combos).
"Chopped" is always the amount lost going down, so it is ≥ 0, for negative x too.

**sol2-combos** L0: column heads 0 and 1/2 (green). L1: row heads 0, 1/3, 2/3 (purple). L2: under each head its value × (−6): 0, −3 and 0, −2, −4.
L3: 2 × 3 grid, "2 × 3 = 6", cells fill with the sums:

| × (−6) | chop 0 → 0 | chop 1/2 → −3 |
|---|---|---|
| chop 0 → 0 | 0 | −3 |
| chop 1/3 → −2 | −2 | −5 |
| chop 2/3 → −4 | −4 | −7 |

L4: cell −5 highlighted; −5/2 = −2½ → −3 (chops 1/2) and −5/3 = −1⅔ → −2 (chops 1/3).
L5: ✓ on −5, then on the other five, with a small floor check beside each: 0 = 0 + 0, −2 = −1 − 1, −3 = −2 − 1, −4 = −2 − 2, −5 = −3 − 2, −7 = −4 − 3.
L6: "6 again", then the "When to pick it" card: most that can be chopped is 1/2 + 2/3 = 7/6, so x ≥ −7.

**traps**: red cards, each with its working.
- L0: card A "1": rounding toward zero (arrows going right on a negative number line). L1: x = −3: −1½ → −1, −1 → −1, −1 + (−1) = −2 ≠ −3.
- L2: correct arrows in green: −1½ → −2, −1 stays, −2 + (−1) = −3 ✓. Side note "rounding toward zero, only 0 survives".
- L3: card B "3": list 0 ✓, −1 ✗, −2 ✓, −3 ✓, then a red "stop"; −4, −5, −7 dashed as missed.
- L4: card C "5": the list −2, −3, −4, −5, −7 with 0 in a dashed red slot; 0 + 0 = 0 ✓.
- L5: card E "7": the six plus −6 in red. L6: −6/2 = −3, −6/3 = −2, −3 + (−2) = −5 ≠ −6 ✗, strike the −6.
A, B and E are "what you'd get if" stories (the bank only explains C): don't label them as common mistakes.

**variant**: card ⌊x/2⌋ + ⌊x/4⌋ = x, "how many real x?", with the changed 4 highlighted. **try2**: pause, `<Countdown seconds={5}>`, the variant visible.

**variant-solve**: lane table with 4 columns, rows start / −4 / −8.
L0: starters 0, 1, 2, 3 and "−4" arrow. L1: gaps 0, 1, 1, 2, with the floors shown: 0 + 0, 0 + 0, 1 + 0, 1 + 0.
L2: left side −2 − 1 = −3, x −4, gap −1. L3: landings turn green on their words: 0, 1 → −3, 2 → −2, 3 → −1 → −5.
(−4 row: −4 (−1), −3 (0), −2 (0), −1 (1); −8 row: −8 (−2), −7 (−1), −6 (−1), −5 (0).)
L4: "4 values", chime at the end; small checks 0 = 0 + 0, −2 = −1 − 1, −3 = −2 − 1, −5 = −3 − 2.

**recap** L0: ⌊ ⌋ + ⌊ ⌋ = x → "x is whole". L1: mini lane table (question's, green cells lit), "test one block, jump, watch the gap".
Side note on screen: "one answer per lane, because the gap moves by exactly 1". L2: `<SignOff text="Happy solving!" />` at 0.1 into the line.

## Thumb
Chip "AMC 10 Practice". Hook "Just x = 0?" at 96 px, red. Figure: the equation ⌊x/2⌋ + ⌊x/3⌋ = x very big (halves green, thirds purple), above a thick
number line with one solid dot at 0 and grey "?" bubbles to its left and right. The other ticks carry no numbers. No count, no other solution marked.
