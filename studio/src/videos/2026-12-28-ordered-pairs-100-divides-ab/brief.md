# Build brief: 2026-12-28-ordered-pairs-100-divides-ab

Question `amc_practice_amc10_number_theory_template:c4-059` (AMC 10, level 4). Answer **D = 520** (index 3). Variant (1 to 20, divisible by 20) answer **72**.
Parent: `2026-12-21-pairs-product-100` (pairs a < b, answer 255). App only: `"mp4": "pending"`.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many ordered pairs \((a,b)\) of integers with \(1\le a\le100\) and \(1\le b\le100\) have \(ab\) divisible by \(100\)?"
Choices: A \(217\), B \(265\), C \(400\), D \(520\), E \(640\).

## What differs from the parent
- Pairs are ORDERED and a = b is allowed. Never write `a < b`, `x < y`, "counts once" for (3, 7), or any halving outside trap B.
- The partner table is now solution 1 and its total IS the answer (the parent's trap E). There is no "fix the double count" scene.
- "Follow the fives" is solution 2: 400 - 100 - 100 = 200 (parent 190 - 45 - 50 = 95), then 160 is doubled to 320.
- Hook, choices, traps and variant are new. Parent leftovers to remove: 245, 250, 255, 260, 510 ÷ 2 = 255 as an answer, 190, 95, choice C as the answer, the 36 variant, coins for 3.

## Reuse from the parent
Factor coins (2 purple `#7b61ff`, 5 teal `#0cc281`), the 2-2-5-5 slot rack, the 3 x 3 table, the 1-20 strip, the chips 25 / 50 / 75 / 100.

## Not on screen too early
- 520 only as choice D before sol1-table L9. No running total in the table: row sums only (160, 160, 200).
- The rule "partners = gcd" not before sol1-partners L3. Table boxes empty until their line.
- 200 (case 1) not before sol2-case1 L6; 320 not before sol2-case2 L6. 72 not before variant-sol L3.

## Table (sol1-table), suggested coordinates
Columns = twos 0, 1, 2 (header "2 or more" on the last), rows = fives 0, 1, 2 (header "2 or more" on the last).
Built: box 450 x 165, columns at x = 290, 750, 1210, rows at y = 190, 367, 544; headers "two or more 2s" / "two 5s"; row sums centred at x = 1775.
Under the table (y 735): where 40, 20, 20 and 8 come from, then the total.
In a box: product big (>= 48 px), "count × partners" under it (>= 40 px), example numbers small.

| fives \ twos | 0 | 1 | 2 or more | row |
|---|---|---|---|---|
| 0 | 40 × 1 = 40 (1, 3, 7…) | 20 × 2 = 40 (2, 6, 14…) | 20 × 4 = 80 (4, 8, 12…) | 160 |
| 1 | 8 × 5 = 40 (5, 15, 35…) | 4 × 10 = 40 (10, 30, 70, 90) | 4 × 20 = 80 (20, 40, 60, 80) | 160 |
| 2 or more | 2 × 25 = 50 (25, 75) | 1 × 50 = 50 (50) | 1 × 100 = 100 (100) | 200 |

## Scenes
- **intro**: from frame 0 two number cards `a`, `b` ("1 to 100"), `100 \times 100 = 10{,}000` ordered pairs, then "ab divisible by 100?".
- **question**: L0 badge. L1 the cards / "1 ≤ a ≤ 100, 1 ≤ b ≤ 100". L2 full question card. L3-L4 choices as read. **name**: question stays.
- **asked**: L0 chips (20, 5) and (5, 20), both ticked, "2 pairs". L1 chip (10, 10), "1 pair". L2 `100 = 2 \times 2 \times 5 \times 5` and the empty rack.
  L3 `10 \times 15 = 150`: coins 2, 5 and 5; one purple slot stays empty, red cross.
- **sol1-partners**: L0 card `a` pinned, a row of `b` cards after it. L1 `30 = 2 \times 3 \times 5`: 2 and 5 go into the rack, one 2-slot and one 5-slot stay outlined.
  L2 strip 10, 20, …, 100, "10 partners". L3 `\gcd(30, 100) = 10`, linked to "10 partners". L4 `g = \gcd(a, 100)`; partners `\dfrac{100}{g}, 2 \cdot \dfrac{100}{g}, …, 100`: "g of them".
- **sol1-table**: L0 empty table with headers. L1 counts 40, 20, 20 in the top row. L2 box (0,0) `40 × 1 = 40`. L3 box (0,2) `20 × 4 = 80`.
  L4 box (0,1) `20 × 2 = 40`, then row sum 160. L5 counts 8, 4, 4. L6 partners 5, 10, 20, products, row sum 160 (briefly glow 30's box: its 10 partners).
  L7 box (2,0) `2 × 25 = 50`. L8 boxes `50`, `100`, row sum 200. L9 `160 + 160 + 200 = 520`, choice D green.
- **sol2-case1**: L0 two branch cards "Case 1: both multiples of 5", "Case 2: only one". L1 `a = 5x, b = 5y`, both teal slots filled.
  L2 20 x 20 square of cells (x across, y down), `20 \times 20 = 400`, `ab = 25xy`. L3 odd-odd cells red, `10 \times 10 = 100`.
  L4 strip 1-20: odd numbers in one colour, 2, 6, 10, 14, 18 in another. L5 those cells red on the square both ways: `2 \times 10 \times 5 = 100`. L6 `400 - 100 - 100 = 200`, card "Case 1: 200".
- **sol2-case2**: L0 both teal coins leave one card. L1 chips 25, 50, 75, 100. L2 the table's top row comes back with counts 40 | 20 | 20, total 80.
  L3 glow the "multiples of four" box; 20 under chips 25 and 75. L4 glow the two even boxes, `20 + 20 = 40` under 50; whole row, 80 under 100.
  L5 `20 + 20 + 40 + 80 = 160`, tag "multiple of 5 first". L6 mirror, `2 \times 160 = 320`, card "Case 2: 320". L7 `200 + 320 = 520`, green. L8 tip chip "one rare prime? follow it".
- **traps** (red cards): L0 A `1 + 2 + 4 + 5 + 10 + 20 + 25 + 50 + 100 = 217`, beside it "40 numbers have 1 partner, not one number". L1 B 265. L2 `10 + 510 \div 2 = 265`, "(20, 5) and (5, 20) are both counted here".
  L3 C `20 \times 20 = 400`, `5 \times 5 = 25` crossed, small note "also misses pairs like (4, 25)". L4 E `320 + 320 = 640`, "Case 1 is only 200".
- **variant**: card "1 ≤ a ≤ 20, 1 ≤ b ≤ 20. How many ordered pairs have ab divisible by 20?" **try2**: same card.
- **variant-sol**: L0 `20 = 2 \times 2 \times 5`, "partners = gcd(a, 20)". L1 `8 × 1 + 4 × 2 + 4 × 4 = 32` with 1, 3, 7, 9, 11, 13, 17, 19 | 2, 6, 14, 18 | 4, 8, 12, 16.
  L2 `2 × 5 + 1 × 10 + 1 × 20 = 40` with 5, 15 | 10 | 20. L3 `32 + 40 = 72`.
- **recap**: L0 question card mini + "520 ordered pairs". L1 rule card "Fix one → count partners → add up". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 217: each possible gcd added once (bank note) · B 265: unordered pairs, a = b included (bank note) · C 400: every pair of multiples of 5, twos unchecked ·
E 640: Case 1 taken as 320 too. C and E have no bank note: keep the "what you'd get" wording.

## Thumb
Chip "AMC 10 Practice", hook **"10,000 to Check?"** ("Check?" red). Figure: cards `a` and `b` ("1 to 100"), `a \times b`, and the empty rack of two purple and two teal slots. No table, no 520.

## Titles considered (title + thumb hook)
1. "100 Divides ab: Count Every Pair | AMC 10 Number Theory" + "10,000 to Check?" (chosen: names the exact puzzle, hook adds the size)
2. "Can You Count Pairs With ab ÷ 100? | AMC 10 Number Theory" + "Order Matters!" (runner-up: "ab ÷ 100" reads as a division)
3. "ab Is a Multiple of 100. How Often? | AMC 10 Number Theory" + "Two Numbers" ("how often" suggests probability)
4. "Find Each Number's Partners | AMC 10 Number Theory" + "Who Fits 30?" (gives the method)
5. "265 or 520 Pairs? | AMC 10 Number Theory" + "Order Matters?" (narrows the choices to two)
