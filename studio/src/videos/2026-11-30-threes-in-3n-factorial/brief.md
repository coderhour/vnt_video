# Builder brief: 2026-11-30-threes-in-3n-factorial

Question `amc_practice_amc10_number_theory_template:c2-061` (AMC 10, level 5). Answer **D = 13**
(n = 2, 4, 6, 10, 12, 18, 28, 30, 36, 54, 82, 84, 90). Variant answer **21**. `verify.py` asserts everything below.
60 lines. Hook pattern: which is bigger / guess first. Sign-off: "Now go try the variant again without me!"
No geometry figure: number theory. Main visual devices = a two-pan "threes counter" (top vs bottom), a
remainder ladder (repeated division by 3), and a coin tray (coins 1, 3, 9, 27, 81). All maths in KaTeX >= 48 px,
stage above y ~ 860. Colours: coins/threes in primary #0cc281, remainder digits in secondary #7b61ff,
traps #ef4343, correct #21c45d.

Related older video: 2026-11-07-factorial-zeros-double (fives in (2n)! vs n!, base five). Different question
and different count; don't reuse its layout wholesale.

## intro (chapter "The question")
- Frame 0: two big cards side by side: left `30!`, right `(10!)^3`, a "more 3s?" balance / scale icon between them
  (tilt neutral). Text "Guess first!" top. NO counts (14 / 12) shown yet; they are revealed in sol1-ten.

## question
- Full question card by ~8 s: `\dfrac{(3n)!}{(n!)^3}`, "1 ≤ n ≤ 100", "9 = largest power of 3 dividing it?"
  L2 shows `n! = 1·2·3···n`. L3 builds the fraction. L5 choices row A 4, B 9, C 12, D 13, E 14 (do not mark D).
- Keep the 30! vs (10!)^3 cards small in a corner (they come back in sol1-ten).

## asked
- L1: `9 = 3 × 3` → "exactly two factors of 3" highlighted (Mark sweep).
- L2: `27 ∤` (27 does NOT divide) in red; "not 1, not 3+".
- L3: goal pill "count n in 1..100 with exactly two 3s left".

## try1 — pause card, hold 5, `<Countdown seconds={5}>`, question still visible.

## sol1-count (chapter "Solution 1: count the threes")
- L2: `F = \lfloor n/3 \rfloor + \lfloor n/9 \rfloor + \lfloor n/27 \rfloor + \lfloor n/81 \rfloor`, build term by term:
  `\lfloor n/3 \rfloor` on L2, the 9 term on L3 then 27 and 81 on L3 too. L4: brace under it, label "F = threes in n!".

## sol1-top
- L1: row `(3n)! = 1·2·3·4·5·6 ··· (3n)`; highlight 3, 6, 9, …, 3n in green and label them `3·1, 3·2, 3·3, …, 3·n`;
  fade the others (they carry no 3s).
- L2: pull one green "3" chip out of each multiple into a pile labelled "n threes"; what's left reads `1·2·3···n`.
- L3: relabel the leftover `= n!` → "+F threes". Top counter: `n + F`.
- L4: bottom counter `(n!)^3 → 3F`.
- L5: row `(n + F) − 3F = n − 2F` (show the middle step, then the result boxed).

## sol1-ten (closes the hook)
- L1: n = 10: `F = \lfloor 10/3 \rfloor + \lfloor 10/9 \rfloor = 3 + 1 = 4`; `30!` card gets "10 + 4 = 14 threes".
- L2: `(10!)^3` card: "3 × 4 = 12 threes"; the balance tips to 30!; "14 − 12 = 2" in green; check mark "n = 10 counts".

## sol1-split (the regroup; the key "aha", one strong motion beat)
- L1: `n − 2⌊n/3⌋ − 2⌊n/9⌋ − 2⌊n/27⌋ − 2⌊n/81⌋`.
- L2: each `−2⌊n/3⌋` morphs into `−3⌊n/3⌋ + ⌊n/3⌋` (same for 9, 27, 81) — show the 3 terms explicitly, ellipsis for 81.
- L3: brackets group `(n − 3⌊n/3⌋)` → label "remainder of n ÷ 3"; small example under it: `10 − 3·3 = 1`.
- L4: next bracket `(⌊n/3⌋ − 3⌊n/9⌋)` → "remainder of ⌊n/3⌋ ÷ 3"; then the others get remainder labels (purple).
- L5: result card: "threes left = sum of the remainders when you keep dividing by 3".

## sol1-hundred
- Remainder ladder, one row per step, appear on the words:
  L1 `100 ÷ 3 = 33 r 1`; L2 `33 ÷ 3 = 11 r 0`, `11 ÷ 3 = 3 r 2`; L3 `3 ÷ 3 = 1 r 0`, `1 ÷ 3 = 0 r 1`.
  Remainders column in purple: 1, 0, 2, 0, 1.
- L4: `1 + 0 + 2 + 0 + 1 = 4` → "n = 100: four 3s". (Side check, optional small: 300! has 148, (100!)^3 has 144.)

## sol1-list
- L1–L2: two case boxes: "one remainder = 2" | "two remainders = 1" (rest 0).
- L3: place-value strip over the remainder column: `81 | 27 | 9 | 3 | 1` (remainder 1st counts 1s, then 3s, 9s…).
- L4: case 1 list appears one at a time: `2·1 = 2, 2·3 = 6, 2·9 = 18, 2·27 = 54`. L5: `2·81 = 162` struck red, tally "4".
- L6–L7: case 2: a 5×5 upper-triangle table of pairs (or a list) of sums of two different powers from {1,3,9,27,81}:
  4, 10, 28, 82, 12, 30, 84, 36, 90, 108. Show `(5 × 4) ÷ 2 = 10`.
- L8: 108 = 81 + 27 struck red; tally "9".
- Never show "13" before sol1-reveal.

## sol1-reveal
- `4 + 9 = 13`, choice D glows green, `Answer` + chime at END of line. Optionally show all 13 n in a strip.

## sol2 (chapter "Solution 2: pay with coins")
- Coin tray: 5 coins 1, 3, 9, 27, 81 (green circles, number inside, ≥ 48 px).
- L2: "biggest first → never 3 of the same coin" (3 coins of 9 = one 27 swap icon).
- L3: 100 = 81 + 9 + 9 + 1 → four coins drop into a "100" slot; counter "4 coins". (Same digits 1,0,2,0,1 as the ladder:
  put a tiny link back "= the remainders!")
- L4: one 9-coin: `⌊n/3⌋` gets +3, `⌊n/9⌋` gets +1 → "4 threes".
- L5: `(9 − 1) ÷ 2 = 4`; small table: coin 1 → 0, 3 → 1, 9 → 4, 27 → 13, 81 → 40 threes (each = (value − 1) ÷ 2).
- L6: `F = (n − \text{coins}) ÷ 2` → `n − 2F = \text{coins}` (box it).
- L7: two coins: "same twice: 4" (2, 6, 18, 54) / "different: 10 − 1 (108)" → "13" green.
- L8: tip card "prime + factorial → coins of that prime (base 3)".

## traps (chapter "Common traps") — red trap cards, one per line, with the sum shown:
- A 4: only 2·1, 2·3, 2·9, 2·27 = 2, 6, 18, 54 → "4".
- B 9: only the 9 pairs of different coins → "9".
- C 12: "13 − 1: missed n = 2"; show 2 = 1 + 1 (two 1-coins). (Optional fact: 6!/(2!)^3 = 90 = 9 × 10.)
- E 14: "9 + 1 + 4: kept 81 + 27 = 108 > 100".

## variant (chapter "Your turn: a variant")
- `\dfrac{(2n)!}{(n!)^2}`, 1 ≤ n ≤ 100, "4 = largest power of 2 dividing it?" Then try2 pause card (hold 5, Countdown 5).

## variant-answer (chapter "The variant: the answer")
- L1: `(n + F) − 2F = n − F` (F = twos in n!).
- L2: coin tray 1, 2, 4, 8, 16, 32, 64, "at most one each".
- L3: `4 = 2 × 2` → two different coins.
- L4: `(7 × 6) ÷ 2 = 21`, "64 + 32 = 96 ≤ 100 ✓", answer badge 21 + chime at end.

## recap (chapter "Recap", hold 3)
- L1: key card: "keep dividing n by 3, add the remainders = threes in (3n)!/(n!)^3". L2: `<SignOff text="Now go try the variant again without me!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"30! vs (10!)³?"** (shares no word with the title "Exactly Two 3s in (3n)!/(n!)³?").
- Figure: the two big cards 30! and (10!)^3 on a balance scale with a "3" chip pile on each pan, piles drawn as
  equal-looking question marks (NO counts 14/12, no answer 13, no choices).
