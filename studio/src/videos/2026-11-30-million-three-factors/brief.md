# Builder brief: 2026-11-30-million-three-factors

Question `amc_practice_amc10_counting_template:c5-064` (AMC 10, level 5). Ways to write 1,000,000 as a product of three
positive integers, order not mattering (equal factors and 1s allowed). Answer **139 (C)**, bank correct_index 2: verified
by brute force in `verify.py` (784 ordered; 123 all-different ×6 orders, 15 two-equal ×3 orders, 1 all-equal ×1 order).
Variant: 10,000 as a product of three factors. Answer **42** (225 ordered, 9 two-equal, 0 all-equal, 33 all-different).
59 narration lines. Hook pattern: **surprise** (as assigned): "784 orders, and 784 ÷ 6 isn't whole". Sign-off: "Happy solving, and see you next time!"
Title: "1,000,000 as a × b × c: How Many Ways? | AMC 10 Counting". **Thumb hook: "Just Divide by 6?"**
(Runner-up: "Split a Million Into Three Factors | AMC 10 Counting" / "Don't Divide by 6!"; picked the first because the
problem's own number leads and the thumb hook shares no word with it.)
meta.json description has a literal `CHAPTERS` line: replace with tts.py's chapter lines.
Never show 139 (or 123/15 as the final split) before sol1-distinct line 5. 784 IS allowed from frame 0 (it's the hook and choice E).

## Core visuals
- **Factor slots**: three big rounded boxes side by side "□ × □ × □ = 1,000,000" (x-centres 560, 960, 1360, y ≈ 300, box 260 wide).
- **Prime tokens**: 12 small circles: six "2" tokens (primary #0cc281) and six "5" tokens (secondary #7b61ff), 64 px, digit inside ≥ 40 px.
  Tokens drop into the slots; a slot's value = product of its tokens (shown under the box, ≥ 48 px).
- **Share-out triangle**: 28 dots in a staircase of rows 7, 6, 5, 4, 3, 2, 1 (row k = first factor takes k twos), rows labelled "0 twos: 7", "1 two: 6", …, "6 twos: 1".
- **Type cards** (three columns): "all different: 6 orders" (a, b, c → abc acb bac bca cab cba), "two equal: 3 orders" (a a c, a c a, c a a),
  "all equal: 1 order" (100·100·100). Colours: grey / amber / green tags.
Keep everything above y ≈ 860 (captions). KaTeX ≥ 48 px, `\dfrac` for fractions.

## Scenes
- **intro** (figure from frame 0): the three slots "□ × □ × □ = 1,000,000" with a counter "784 orders" (big, 96 px).
  Line 2: "784 ÷ 6 = 130.67…" with "not whole!" stamped red (a decimal on screen is fine; the voice doesn't say it).
- **question**: full question card (KaTeX): "In how many ways can 1,000,000 be written as a product of three positive integers, if the
  order of the factors does not matter? (Factors may be equal, and factors equal to 1 are allowed.)". Line 4 choices A 123, B 138, C 139;
  line 5 adds D 154, E 784 (one choice row). Card fully up by ~8 s.
- **asked**: line 1: slots filled 2 × 1 × 500,000. Line 2: three shuffled versions (2·1·500000, 1·2·500000, 500000·1·2) collapse into one
  with a "= 1 way" tag. Line 3: slots show 100 × 100 × 100 with a green "allowed" check. Mark-sweep "order doesn't matter".
- **try1**: pause card, question visible, `<Countdown seconds={5}>`.
- **sol1-primes**: line 2: "1,000,000 = 10⁶ = 2⁶ × 5⁶", then the 12 tokens appear in two rows (six 2s, six 5s).
  Line 3: tokens hover over the three slots (no counting yet).
- **sol1-twos**: only the six 2-tokens. Line 2: slot 1 empty, the 6 twos split between slots 2 and 3: step through the 7 splits
  (6|0, 5|1, …, 0|6) dot by dot (no smooth tween), counter "×7"; the staircase row "0 twos: 7" fills.
  Line 3: rows "1 two: 6", "2: 5", "3: 4", "4: 3", "5: 2", "6: 1" fill one after another.
  Line 4: "7 + 6 + 5 + 4 + 3 + 2 + 1 = 28" row under the staircase.
- **sol1-ordered**: line 1: a second "28" label next to a 5-token row ("same way"). Line 2: "28 × 28 = 784 ordered" big.
- **sol1-why6**: line 1: three different cards (e.g. 2, 5, 100000) shown in the 6 orders (2×3 grid). Line 2: "784 ÷ 6" with red "not whole".
  Line 3: the three type cards appear (headers only, counts as "?").
- **sol1-equal**: line 1: "all equal" card fills: 100 × 100 × 100 = 10⁶, "1 product, 1 order".
  Line 2: "two equal" card: "a × a × c", "a² | 10⁶". Line 3: "a = 2^i · 5^j, i ≤ 3, j ≤ 3".
  Line 4: a 4 × 4 grid of a-values (rows i = 0..3 → ×1, ×2, ×4, ×8; columns j = 0..3 → ×1, ×5, ×25, ×125): 1, 5, 25, 125 / 2, 10, 50, 250 /
  4, 20, 100, 500 / 8, 40, 200, 1000, label "4 × 4 = 16"; small example tag "1 · 1 · 1,000,000" at the a = 1 cell.
  Line 5: the cell "100" (i = 2, j = 2) is crossed out → "16 − 1 = 15". Line 6: "a a c / a c a / c a a" → "3 orders each".
- **sol1-distinct**: equation rows on the right: line 1 "15 × 3 = 45"; line 2 "784 − 45 − 1 = 738"; line 3 "738 ÷ 6 = 123 (all different)";
  line 4 "123 + 15 + 1 ="; line 5 Answer reveal **139**, choice C highlighted, chime at END of line.
- **sol2**: six "copy" slots per product. Line 1: a row of three bars per type (heights 6, 3, 1 copies). Line 3: two-equal bar topped up 3 → 6
  (3 ghost copies added, "+3 × 15 = 45"). Line 4: all-equal bar 1 → 6 ("+5"). Line 5: "784 + 45 + 5 = 834". Line 6: "834 ÷ 6 = 139" green.
  Line 7: pill "Pick it when the special cases are few".
- **traps**: red trap card per wrong choice (green check stays on C 139):
  - E 784: "every order counted" ✗ (784 = ordered count).
  - A 123: "only all-different products" ✗.
  - B 138: "123 + 15 = 138, forgot 100 · 100 · 100" ✗.
  - D 154: "123 + 2 × 15 + 1 = 123 + 30 + 1 = 154" ✗ "a a c counted twice". The sum must be on the card on line 5.
- **variant**: card "In how many ways can 10,000 be written as a product of three positive integers? (order doesn't matter; equal factors and 1s allowed)".
- **try2**: pause card `<Countdown seconds={5}>`, variant card visible.
- **variant-answer**: rows: line 1 "10,000 = 2⁴ × 5⁴"; line 2 "5 + 4 + 3 + 2 + 1 = 15"; line 3 "15 × 15 = 225 ordered";
  line 4 3 × 3 grid of a (1, 5, 25 / 2, 10, 50 / 4, 20, 100) → "9"; line 5 "∛10,000 not whole → 0 all-equal";
  line 6 "9 × 3 = 27"; line 7 "225 + 27 = 252, 252 ÷ 6 = 42" with answer badge **42** and chime at end of line.
- **recap**: key idea card "Sort by how many factors are equal: each type repeats 6, 3 or 1 times." Line 2 `<SignOff text="Happy solving!" />`.

## Thumb
`ThumbFrame` with chip "AMC 10 Practice", hook **"Just Divide by 6?"** (96 px, "÷ 6?" part in red), figure: the three big factor slots
"□ × □ × □ = 1,000,000" with a few 2 / 5 tokens dropping in. No 139, no choice row.
