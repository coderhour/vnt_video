# Builder brief: 2026-12-25-fifty-fifty-root-pairs

Question id: `amc_practice_amc10_mock_test_template:c1-062` (AMC 10, level 4).
Prompt: How many quadratics x² − px + q, where p and q are positive integers with p ≤ 50 and q ≤ 50, have two integer roots (equal roots allowed)?
Choices (A) 98 (B) 99 (C) 104 (D) 105 (E) 106. **Answer 106 (E)** (two brute forces in `verify.py`; matches the bank).
Core trick: count root pairs r ≤ s with r + s ≤ 50 and rs ≤ 50 by fixing the smaller root. Second way: count every partner by dividing, then remove repeats and the one sum-breaker.
Variant: p ≤ 10, q ≤ 20 → **22** (twist: the sum limit now stops TWO rows, not one).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. 58 lines, about 6:40. `caption_digits` + `captions` are set.
Hook pattern: **surprise** (as assigned): of the pairs with product ≤ 50, the sum rule removes only (1, 50). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Look
- Colours all video: sum / p = green `#0cc281`; product / q = purple `#7b61ff`; smaller root = amber `#d97706`; bigger root = text `#333`; blocked = red `#ef4343`; pass = `#21c45d`.
- Lines are L0, L1, … inside each scene. Stage above y ≈ 860. Maths ≥ 48 px, except the grid's axis ticks (≥ 34 px) and its row-count labels (≥ 40 px).

### The pair grid (s1-one to s2-repeats; one shared component)
- One dot = one pair. Column = bigger root (later "partner") n from 1 to 50: **x = 260 + 30·(n − 1)** (n = 1 at 260, n = 50 at 1730). Row = smaller root k from 1 to 7: **y = 300 + 70·(k − 1)** (300 … 720). Dot radius 10.
- Row labels 1…7 in amber at x = 190; header "smaller root" (over the labels) and "bigger root" (over the columns) at y ≈ 200. Column ticks at y = 250, only 1, 10, 20, 30, 40, 50.
- Row k holds dots n = k … end, with ends 49, 25, 16, 12, 10, 8, 7. Below-diagonal places (n < k) stay empty in way 1: a faint outline ring at most.
- Row count label sits 40 px right of the row's last place: row 1 "49 pairs" does not fit at x > 1770, so put it as a pill ABOVE the right end (x 1560–1880, y 180–235, right of the header).
- The empty area x 1100–1850, y 440–830 (right of rows 3–7) is the slot for the running check (products, sums, equations). Row 3 ends at x = 710, row 4 at 590.
- Dots appear left to right in one sweep per row, following the voice. No live counter.

## Global rules
- Never show 106 as the total before s1-answer L1; the choice row stays neutral until then. No running total on the grid.
- 107 not before s2-repeats L2. 128 not before s2-divide L3. 21 not before s2-repeats L2.
- Each row's count and its end appear only on that row's line (don't pre-draw rows 3–7 with visible ends).
- In the intro and thumb never name how many pairs there are.
- Never show 22 or any variant row before variant-sol.
- Real minus signs in KaTeX; escape backslashes. Never write a number followed by "!" (it reads as a factorial).

## Scenes
**intro** (L0–1): frame 0: two big rules side by side, `r + s ≤ 50` (green) and `r × s ≤ 50` (purple), small line under them "r, s: positive whole numbers". L0: "sum" and "product" tags light on their words. L1: a stream of pair cards passes the purple gate, then reaches the green gate; exactly one card, with "?" on it (do not show 1 and 50), bounces off in red. Don't draw a countable crowd of cards: let the stream run off-frame.

**question** (L0–4): the FULL question card is up from L0: "How many quadratics x² − px + q, where p and q are positive integers with p ≤ 50 and q ≤ 50, have two integer roots (equal roots allowed)?" plus the choice row. L1 sweeps x² − px + q. L2 sweeps "positive integers", p ≤ 50, q ≤ 50. L3 sweeps "two integer roots", then "equal roots allowed". L4 lights each choice as read, neutral colour.

**asked** (L0–2): L0 `x² − px + q = 0`, tag "roots make this 0". L1 `x² − 5x + 6`, then checks `4 − 10 + 6 = 0` (x = 2) and `9 − 15 + 6 = 0` (x = 3), roots 2 and 3 in amber / grey. L2 `50 choices for p × 50 choices for q = 2,500`.

**try1** (pause, hold 5): question + choices visible, `<Countdown seconds={5}>`.

**s1-link** (chapter "Fix the smaller root", L0–3):
- L0: two root tokens 2 and 3 → arrow → empty quadratic card ("backwards").
- L1: 2×2 multiplication box, headers x, −2 and x, −3; cells `x²`, `−3x`, `−2x`, `6`; then `x² − 5x + 6`.
- L2: `5 = 2 + 3` green, `6 = 2 × 3` purple, each joined by an arc to its coefficient.
- L3: the same box with r, s: cells `x²`, `−sx`, `−rx`, `rs`; `(x − r)(x − s) = x² − (r + s)x + rs`; under it `p = r + s`, `q = r × s`.

**s1-positive** (L0–3):
- L0: `r × s = q > 0`; a 0 token is struck, "0 × anything = 0".
- L1: two sign cards: `(+)(+)`: product +, sum + ✓; `(−)(−)`: product +, sum − ✗. Mixed signs `(+)(−)`: product − ✗ faded.
- L2: the two rules `r + s ≤ 50`, `r × s ≤ 50`; they stay as a slim strip at the top (y ≈ 90) through s1-rest.
- L3: `{2, 3}` and `{3, 2}` merge into "2, 3"; header "smaller root ≤ bigger root". Small note: "different pair → different roots → different quadratic".

**s1-one** (L0–2): the grid enters, row 1 only. L0: `1 × 50 = 50 ✓` in the check slot; dots sweep 1 → 50. L1: `1 + 50 = 51 ✗`; dot (1, 50) turns red, crosses and drops; `1 + 49 = 50 ✓`. L2: bracket "1 … 49" and "49 pairs".

**s1-two** (L0–2): L0: `2 × 25 = 50 ✓`, `2 × 26 = 52 ✗`; row 2 sweeps to 25. L1: "smaller root 2 or more → bigger root ≤ 25" (small working: 2 × bigger ≤ 50), then `sum ≤ 25 + 25 = 50 ✓`; the green sum rule in the strip gets a tick "always OK from here". L2: `25 − 1 = 24`, ring the skipped place (2, 1), "24 pairs".

**s1-rest** (L0–5, hold 0.5): one row per line; the check slot shows the last one that fits and the first that doesn't:
- L0: `3 × 16 = 48 ✓`, `3 × 17 = 51 ✗`; `16 − 2 = 14` (skip 1 and 2); "14 pairs".
- L1: `4 × 12 = 48 ✓`, `4 × 13 = 52 ✗`; `12 − 3 = 9`; "9 pairs".
- L2: `5 × 10 = 50 ✓`, `5 × 11 = 55 ✗`; 5, 6, 7, 8, 9, 10; "6 pairs".
- L3: `6 × 8 = 48 ✓`, `6 × 9 = 54 ✗`; 6, 7, 8; "3 pairs".
- L4: `7 × 7 = 49 ✓`, `7 × 8 = 56 ✗`; "1 pair".
- L5: `8 × 8 = 64 ✗`, note "the bigger root is 8 or more"; a red stop bar under row 7 (y ≈ 760).

**s1-answer** (L0–1, hold 1.5): the grid shrinks to the left as a quiet backdrop; L0: `49 + 24 + 14 = 87`. L1: `9 + 6 + 3 + 1 = 19`, then `87 + 19 = 106` in `Answer`, choice E goes green, chime at the END of L1.

**s2-divide** (chapter "Count all, then subtract", L0–3): grid again, headers now "first number" / "partner"; the strip shows only `first × partner ≤ 50`, with the sum rule greyed "later".
- L0: row 3 as the example, partners from 1. L1: `50 ÷ 3 = 16.67 → 16`, tag "round down".
- L2: rows 1–7 fill from n = 1 to 50, 25, 16, 12, 10, 8, 7, each end number appearing on its word at the row's right (row 1's in the pill above). Note in the check slot: "8 or more never starts a pair: 8 × 8 = 64" (so rows 1–7 hold every pair).
- L3: `50 + 25 + 16 + 12 + 10 + 8 + 7 = 128`: full-width row at y ≈ 810.

**s2-repeats** (L0–3, hold 1.5):
- L0: dot (3, 1) and dot (1, 3) both glow, joined by a line, "same pair".
- L1: places n < k (a left triangle under the diagonal) go grey row by row: 0, 1, 2, 3, 4, 5, 6.
- L2: `0 + 1 + 2 + 3 + 4 + 5 + 6 = 21`; grey dots fly off; `128 − 21 = 107`.
- L3: sum rule un-greys; dot (1, 50) goes red, `1 + 50 = 51`; `107 − 1 = 106`, E chip, chime at the END.

**s2-when** (L0): two cards: "Fix the smaller root: nothing to undo" / "Divide, then subtract: −21 repeats, −1 sum".

**traps** (chapter "Common traps", L0–4): choice row on top, one red card per line.
- L0, D 105: `106 − 1`, "missed 7 and 7": `7 + 7 = 14 ✓`, `7 × 7 = 49 ✓`.
- L1, C 104: `q ≤ 50` vs red `q < 50`; `106 − 2`; lost: `2 × 25 = 50`, `5 × 10 = 50`.
- L2, B 99: `106 − 7`; lost: (1,1) (2,2) (3,3) (4,4) (5,5) (6,6) (7,7).
- L3, A 98: `106 − 7 − 1`; lost: equal roots, and 1 and 49 (`1 + 49 = 50`, allowed).
- L4, "no sum rule": `106 + 1 = 107` with 1 and 50 in red, "not a choice".

**variant** (chapter "Your turn: a variant", L0–1): new card "x² − px + q, positive integers p ≤ 10, q ≤ 20. How many have two integer roots (equal roots allowed)?" L0 sweeps the limits, L1 sweeps "two integer roots".
**try2** (pause, hold 5): the card stays; two gates "sum ≤ 10", "product ≤ 20"; `<Countdown seconds={5}>`.
**variant-sol** (L0–4, hold 1.5): small grid, columns 1–10, rows 1–4: x = 220 + 80·(n − 1), y = 320 + 110·(k − 1), dot radius 16; checks on the right from x = 1080. Tag each row with the limit that stopped it.
- L0: `1 + 9 = 10 ✓` (`1 × 9 = 9 ✓`); 1…9; "9 pairs", tag "sum".
- L1: `2 × 10 = 20 ✓` but `2 + 10 = 12 ✗`; `2 + 8 = 10 ✓`; 2…8; "7 pairs", tag "sum".
- L2: `3 × 6 = 18 ✓`, `3 × 7 = 21 ✗`; 3…6; "4 pairs", tag "product".
- L3: `4 × 5 = 20 ✓`; "2 pairs", tag "product"; `5 × 5 = 25 ✗`.
- L4: `9 + 7 + 4 + 2 = 22`, chime at the END.

**recap** (chapter "Recap", L0–2, hold 1.5): L0: `x² − px + q` → "p = sum, q = product" → pair card r, s. L1: mini pair grid with two bars, sum and product; the tighter one glows. L2 = SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"1 and 50? Nope!"** ("Nope!" in red). Figure: the pair grid's rows 1–3 as fat staircase bars fading out downward (no counts, no row ends labelled), the last block of the top row in red with a cross and "1 + 50". No choice row, never 106 or 107. Shares no word with the title.

## Title choice (5 pairs considered)
1. "2,500 Quadratics: How Many Factor? | AMC 10 Algebra" / "1 and 50? Nope!"  ← chosen
2. "Stop at 49, Not 50! Count Quadratics | AMC 10 Algebra" / "One Pair Breaks It"
3. "Do Equal Roots Count? 99 vs. More | AMC 10 Algebra" / "Check the 7s"
4. "How Many Quadratics Have Integer Roots? | AMC 10 Algebra" / "Two Limits, One Trap"
5. "Two Limits of 50, One Bad Pair | AMC 10 Algebra" / "Sum or Product?"
#1 beat #4: 2,500 is a number from the problem (50 × 50, said in the video) that makes hand-checking sound hopeless; #4 is only a restatement.
Query test: "AMC 10 quadratic integer roots", "Vieta's formulas AMC 10", "how many quadratics have integer roots": the words are in the title or the first description lines.
