# Review: 2026-11-29-six-divisors-124

Verdict: **FIXES 2 MUST + 6 NICE**. The math is correct. All fixes are on screen only: no narration change, so 6:50 stays the same.

## Checked and fine
- **Math** (re-solved blind; `verify.py` passes). A number with 6 divisors is p^5 or p²q. 2^5 sums to 63 and 3^5 = 243 > 124, so it's p²q.
  Then (1+p+p²)(1+q) = 124 = 2²·31. Since 1+p+p² is odd it must be 31, so p = 5 and q = 3, giving **75** (divisors 1, 3, 5, 15, 25, 75 sum to 124).
  Each trap holds as spoken: σ(48) = 31·4 = 124 with 10 divisors; σ(45) = 13·6 = 78; 92 + 46 = 138 and 98 + 49 = 147 are both past 124;
  σ(92) = 7·24 = 168; σ(98) = 3·57 = 171. Every wrong choice is explained, and 45 is worded "what you'd get if…".
  Variant: 84 = 2²·3·7, odd factors 1, 3, 7, 21. Only 7 = 1+p+p² for a prime p, so p = 2, 1+q = 12, q = 11, giving **44** (1+2+4+11+22+44 = 84). Correct.
- **No answer leak**: nothing before the pause shows a factorisation, grid or 75. sol1-solve L6 shows `5² × 3 = ?` and the caption ends "which is…".
  The green chip and badge appear only on L7. The variant shows `2² × 11 = ?` until "Forty-four!". The hook makes no size claim and names no method.
  Off-scale: no figure.
- **Packaging**: the intro is 6.7 s, and the question card plus choices are up at about 7 s. Title "Which Number's 6 Divisors Sum to 124? | AMC 8 Number Theory" is 59 chars.
  The chapter times match timeline.json (0:51 / 3:29 / 4:15 / 5:15 / 5:34 / 6:19) and the shortest chapter ("Your turn") is 19.6 s. "(Level 5 of 5)" and pinned_comment are present.
  Duration is 410 s = 6:50. The query test passes ("AMC 8 sum of divisors", "number with 6 divisors").
- **Visual**: every caption fits in 2 lines, the stage stays above y ≈ 860, and math text is ≥ 48 px.

## Fix list

1. **MUST: sol1-strip L2, the sum row is only partly struck and reads "32 = 63".** `<Strike x={100} y={505} w={640} …/>`
   ends after "16 +", so "+ 32 = 63" is left unstruck. Widen it to cover the whole row: `w={950}`.
   The other option is to delete this strike and keep only the tile-row strike and the "63 ≠ 124" chip.

2. **MUST: sol1-grid L4, the red strike crosses out a true equation.** `<Strike x={1140} y={302} w={620} …/>` runs
   through `2 × 2 × 2` and leaves `= 8 cells` standing, so it reads like "2×2×2 is wrong". The red "too many" chip
   already makes the point, so delete the Strike. If you want a strike, put it on the "a third prime" label at y ≈ 222.

3. **NICE: sol2 L3, the three "6 divisors" chips have no "where from".** Add the factorisation as a small KaTeX row (size 48)
   right of each number, before the chip, timed with the number. Move the chips to x ≈ 560 and the totals to x ≈ 1000 so nothing overlaps:
   `45 = 3^2\times5`, `92 = 2^2\times23`, `98 = 2\times7^2`. These are screen-only, and the line already says "each have six divisors".

4. **NICE: variant-answer L3, 21 = 1 + 4 + 16.** A sharp kid will notice that p = 4 gives 21, which is on the odd-factor list.
   The line is true only because p must be prime. Add a small muted label (48 px) under each value tile at y ≈ 600:
   `p=2`, `p=3`, `p=5`. Under the "…" put "(p prime)". This is screen only.

5. **NICE: sol1-strip L2, the green "it's this one" grid shows only for the last ~1.3 s.** It is keyed on `w1('grid')`,
   which is the last word. Key both the DGrid `cellAt` and the Label on `w1('so')` so the answer to "which shape?" stays on screen longer.

6. **NICE: intro chip "Guess first!" repeats another hook from the same batch.** 2026-11-29-square-wedged-triangle's hook is
   "…Guess first: how wide is it?". The spoken hook here ("Guess the number:") is different, but the chip copies that phrase.
   Change the chip text to "Which number?" (no leak).

7. **NICE: thumbnail figure.** At phone size, `exactly 6` above six "?" tiles doesn't say what the tiles are. Change the chip to
   `6 divisors`: it's figure text, not the hook, and the hook "Guess It First!" still shares no word with the title. You could also make the hook
   more specific, e.g. "Which One Fits?" (3 words, no answer, no title word).

8. **NICE: sol1-solve L7, the 75 badge sits just under the "= 124" of the top equation** (badge at 1500, 330, radius 120;
   the equation ends at about x = 1390, y = 215). Move the badge to `y={400}` and the Confetti to match, so it clears the equation.

Nothing here adds narration. If a future fix needs a spoken line, cut the repeated one instead: recap L2 ("For the grid
shape, the total is…", which restates sol1-sum L3) or variant-answer L1's "Three to the fifth is too big" half.

## Fixed
1. done: sol1-strip sum-row Strike widened to w=950.
2. done: sol1-grid L4 red Strike removed.
3. done: sol2 L3 factorisation rows added (size 48, muted); chips moved to x=560, totals to x=1000.
4. done: variant-answer L3 p=2/p=3/p=5 labels under the tiles and "(p prime)" under the "...".
5. done: sol1-strip green grid + label keyed on w1('so').
6. done: intro chip now "Which number?".
7. done: thumbnail chip now "6 divisors" (hook unchanged).
8. done: sol1-solve badge and Confetti moved to y=400.
