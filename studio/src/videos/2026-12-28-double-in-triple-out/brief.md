# Build brief: 2026-12-28-double-in-triple-out

Question `amc_practice_amc10_mock_test_template:c1-666` (AMC 10, level 4). Answer **C = 23** (index 2). Variant (f(n) ≤ 300) answer **47**.
Parent (TWIN): `2026-12-21-binary-as-base-three` (same f, limit 1000, answer 105). `narration.json` and `verify.py` are the contract; 58 lines.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A function \(f\) on the positive integers has \(f(1) = 1\), \(f(2n) = 3f(n)\) and \(f(2n + 1) = 3f(n) + 1\) for every positive integer \(n\). How many positive integers \(n\) satisfy \(f(n) \le 100\)?"
Choices: A \(15\), B \(22\), C \(23\), D \(31\), E \(64\).

## What differs from the parent (check for leftovers)
- Limit 100, not 1000. No limit 1000 (the digit string 1000 for n = 8 is fine), and no 1101001, 729, 364, 850, 985, 999, 63, 104, 105, 127, 128 or 1093 anywhere on screen.
- 100 is NOT a value of f (10201 has a 2). Solution 2 is built like the parent's *variant-sol*, not its sol2-read.
- Hook is guess-first, no trap number in the intro. sol1-table has one extra line (place values, L4). sol1-why is shorter: no f(13) check in the voice.
- Parent's variant was f(n) ≤ 100, which is this question. The variant here is f(n) ≤ 300.

## Style
Rows of digit tiles, monospace-aligned so places line up. Base-2 tiles purple `#7b61ff`, base-3 tiles green `#0cc281`, small subscript 2 / 3 after each string.
No geometry, no coordinates. Tiles are equal squares in one row; right-align strings of different length so the ones place lines up.

## Not on screen too early
- 23 (or a tick on C) not before sol1-count L8; on L8 show `15 + 8 = ?` first, `= 23` as spoken. The neutral choice row is fine.
- The base-2 / base-3 idea (tiles, "base") not before sol1-table L3.
- 10201 not before sol2-read L0. The base-2 reading of 10111 not before sol2-read L6. 94 is allowed from sol1-count L7.
- 102010 and 101111 not before variant-sol; 283 not before its L2; 47 not before its L3.
- No counter running through 22 / 23 / 31, and no table row n = 23 before the reveal.

## Scenes
- **intro**: from frame 0 the rule card (f(1) = 1, f(2n) = 3f(n), f(2n+1) = 3f(n) + 1) and "How many n with f(n) ≤ 100?". A small machine: "n × 2" in, "f × 3" out.
- **question**: rule card stays. L0, L1, L2 highlight each rule as read. L3 "f(n) ≤ 100", the ≤ marked. L4 choice row as read, neutral. L5 name line.
- **asked**: L0 two arrow rows: `n -> 2n` gives `f -> 3f`; `n -> 2n + 1` gives `f -> 3f + 1`. L1 Mark sweep on `f(n) ≤ 100`.
- **try1**: pause.
- **sol1-table**: table n | f(n), rows 1..8.
  L0 row 1. L1 rows 2 and 3 with `3·1 = 3`, `3·1 + 1 = 4`. L2 rows 4 to 8. L3 two new column heads, "n in base 2" and "f(n) in base 3", cells empty.
  L4 place values above them: 8 4 2 1 (purple), 27 9 3 1 (green). L5 row 6 fills: 6 = 4 + 2 = 110, 12 = 9 + 3 = 110, both pulse. L6 the other rows fill and are ticked.

  | n | base 2 | f(n) | base 3 |
  |---|---|---|---|
  | 1 | 1 | 1 | 1 |
  | 2 | 10 | 3 | 10 |
  | 3 | 11 | 4 | 11 |
  | 4 | 100 | 9 | 100 |
  | 5 | 101 | 10 | 101 |
  | 6 | 110 | 12 | 110 |
  | 7 | 111 | 13 | 111 |
  | 8 | 1000 | 27 | 1000 |
- **sol1-why**: left purple 110, right green 110 (row 6 of the table). L0 a 0 slides onto the left string (1100), tag "×2". L1 a 0 slides onto the right string (1100), tag "×3".
  L2 both new 0s flip to 1 (1101), tag "+1". L3 chain `1 -> 11 -> 110 -> 1101` in both colours, label "same digits at every step". Digits only, no decimal values.
- **sol1-count**: tally box at the left, tile rows at the right.
  L0 label "values of f = base-3 numbers with only 0s and 1s". L1 "count those ≤ 100".
  L2 four empty slots, each flips 0/1, `2 × 2 × 2 × 2 = 2^4 = 16` (short numbers start with zeros: 0011 is 11).
  L3 0000 crossed out, `16 - 1 = 15`; `1111 = 27 + 9 + 3 + 1 = 40`, tick; tally 15.
  L4 `10000 = 81`; `100000 = 243`, red cross. L5 `11000 = 81 + 27 = 108`, the whole branch 11___ crossed.
  L6 `1 0 _ _ _`, `2 × 2 × 2 = 8`. L7 `10111 = 81 + 9 + 3 + 1 = 94`, tick; tally + 8. L8 `15 + 8 = 23`, `Answer` "C · 23".
- **sol2-order**: L0 dots n = 1..8 joined to 1, 3, 4, 9, 10, 12, 13, 27, lines never cross. L1 `1000` over `111`, longer is bigger, both colours.
  L2 `1101` and `1011` (same length), first difference (second place) circled. L3 `1000 = 27 > 111 = 9 + 3 + 1 = 13` (base 3). L4 label "f keeps the order".
- **sol2-read**: L0 place values 81 27 9 3 1, `100 = 81 + 2·9 + 1`. L1 green tiles 1 0 2 0 1, the 2 red. L2 "100 is not a value of f".
  L3 10201 -> 10111: the 2 becomes 1, then the digits after it become 1. L4 `81 + 9 + 3 + 1 = 94 ≤ 100`, tick. L5 `11000 = 108 > 100`, cross.
  L6 the 10111 tiles turn purple, places 16 8 4 2 1, `16 + 4 + 2 + 1 = 23`. L7 `n = 1, 2, ..., 23`, `Answer` "C · 23". L8 pill "× base, then + a digit".
- **traps**: L0-L1 card D. L2 card A. L3 card B. L4 card E (sums below).
- **variant**: card "Same f. How many n with f(n) ≤ 300?". **try2**: pause.
- **variant-sol**: L0 `300 = 243 + 2·27 + 3`, tiles 1 0 2 0 1 0 (places 243 81 27 9 3 1), the 2 red. L1 -> 1 0 1 1 1 1.
  L2 `243 + 27 + 9 + 3 + 1 = 283`, tick; `110000 = 243 + 81 = 324`, cross. L3 the 101111 tiles ("our winner") turn purple, places 32 16 8 4 2 1, `32 + 8 + 4 + 2 + 1 = 47`, Answer "47".
- **recap**: L0 "n in base 2 -> same digits in base 3 = f(n)". L1 "biggest 0-1 number that fits -> read it in base 2". L2 `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 15: `2^4 - 1`, four digits or fewer, misses the eight from 81 to 94 · B 22: `23 - 1`, leaves out 10000 = 81 ·
D 31: `2^5 - 1`, but 11111 = 121 > 100 · E 64: `2^6`, six slots, but 100000 = 243 > 100.

## Thumb
Chip "AMC 10 Practice", hook **"Stop at 100"** ("100" red). Figure: rule card "f(2n) = 3f(n)" / "f(2n+1) = 3f(n) + 1" over a strip n -> f(n): 1->1, 2->3, 3->4, 4->9, "...".
No 23, no base-2 / base-3 tiles, no choice row. Shares no word with the title "Double In, Triple Out: How Many n Fit?".

## As built
Composition.tsx follows this plan; sol1-table puts place values above the columns and a "6 = 4 + 2 / 12 = 9 + 3" side card on L5; sol2-order L1 shows 1000 / 111 in both bases and L3 shows the base-3 comparison only; recap card 2 reads "biggest 0-1 number that fits -> read it in base 2". Reveals are keyed to words.json (wf/sq throw when a phrase is missing).
After review: question + choices show from the start of `question`; `asked` also has the choice row; sol1-table L1-L2 has a "= 3·1 + 1" source column; the sol2-order L1 chip is gone.
