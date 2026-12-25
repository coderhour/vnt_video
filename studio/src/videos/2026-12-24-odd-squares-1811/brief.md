# Builder brief: 2026-12-24-odd-squares-1811

Question `amc_practice_amc10_mock_test_template:c2-104`: the largest number of different odd positive integers whose squares add up to 1811.
Answer **A, 3** (3² + 11² + 41² = 9 + 121 + 1681 = 1811). Variant: same question for 1410 → **10** (1, 3, 5, 7, 9, 11, 13, 15, 17, 21).
`verify.py` asserts every number below. Hook pattern: **real-world setup** (1811 tiles, square patios with odd, all-different sides).
Sign-off: `SignOff text="Happy solving!"` on recap L2. `caption_digits: true` (big numbers are spelled out so the voice doesn't read them as years).

Title: "1811 Tiles, Odd Squares Only: How Many? | AMC 10 Remainders". Thumb hook: **"Think It's 11?"**
Pairs considered: (1) the chosen one; (2) "Eleven Odd Squares Almost Hit 1811 | AMC 10 Number Theory" + "40 short!"; (3) "Divide Odd Squares by 8
and Look | AMC 10 Remainders" + "Always 1?"; (4) "Can Odd Squares Add to 1811? | AMC 10 Number Theory" + "How many?"; (5) "The Jump Over 1811 |
AMC 10 Number Theory" + "11 or 10?". (1) beat (2) because a tile picture is concrete in the feed and (2) gives half the solution away.

## Global rules
- Never show 3 as the ANSWER, choice A highlighted, or the trio 3, 11, 41 before sol1-trio (41 at L0, 11 and 3 at L1–L2, Answer at L2). The "remainder 3" and the
  candidate list 3, 11, 19 appear in sol1-count only, as narrated.
- Never show exactly three patios together before sol1-trio (intro and asked show five; the example shows two).
- Never show the variant's 10 as the answer, or 1330 / the 19 → 21 swap, before variant-answer L1 / L2 / L3 respectively ("at most 10" is fine at L0); Answer 10 at L4 only.
- Write "1811", "1330"… without a comma, like the question. Say "remainder", write no "mod".
- Colours: tiles green `#0cc281`; the ONE leftover / centre tile orange `#f59e0b`; staircases alternate purple `#7b61ff` and light purple `#cfc6ff` with a white
  2 px gap; too big / fail `#ef4343` with a cross; OK `#21c45d` with a tick. Always a tick, cross or label too, never colour alone.
- Stage above y ≈ 860, maths ≥ 48 px.
- Widget "patios": tile squares bottom-aligned at y = 700, cell 36 px, 2 px gaps, sides 1, 3, 5, 7, 9, 40 px between them, x from 430 to 1490 (tallest top y = 376).
- Widget "bar" (to scale): horizontal, 0.7 px per tile, x = 110 + 0.7·total, y ≈ 430, height 90. Target line at 1811 → x = 1378 (label "1811" above it).
  1330 → 1041, 1771 → 1350, 1859 → 1411, 2300 → 1720. The labels 1771, 1811 and 1859 sit on different heights (1771 below the bar, 1811 above, 1859 two
  slots below). The 40 gap is only 28 px: add a zoom lens inset (×6) under it.

## Scenes
**intro** (figure from frame 0): patios widget. L0: big counter "1811 tiles", patios lay themselves tile by tile. L1: side labels 1, 3, 5, 7, 9 under them, then "…".

**question**: full card up from L0: "What is the largest number of different odd positive integers whose squares add up to 1811?" L0 highlight "largest number",
"different", "odd"; L1 highlight "squares add up to 1811". L2: choice row (A) 3 (B) 7 (C) 9 (D) 10 (E) 11, each lit equally as read. L3: name line, all stays.

**asked**: L0 patios with labels `1^2 = 1`, `3^2 = 9`, `5^2 = 25`, `7^2 = 49`, `9^2 = 81`; "once each". L1: the 9 and 25 patios lift, `9 + 25 = 34`, "2 squares".
L2: `▢ + ▢ + … + ▢ = 1811`, label "exactly" on 1811 and "as many as possible" under the boxes.

**try1**: `PauseCard`, `<Countdown seconds={5}>`, question card + choices visible.

**sol1-fit** (chapter): bar widget; segments 1², 3², 5², … join one by one, running total 1, 10, 35, 84, 165, 286, 455, 680, 969, 1330, 1771 and a square counter.
- L0: segments 1–9 slide in (counter to 9). L1: 10th lands on 1330, then 11th on 1771 (label each). L2: 12th (23² = 529) overshoots to 2300: red, cross,
  then it fades; note "at most 11". L3: zoom lens, `1811 - 1771 = 40`.

**sol1-eleven**: L0: eleven chips 1, 3, …, 21; one chip (the 21) drops out, a dashed slot shows "23 or more". L1: `23^2 = 529`; "other ten ≥ 1330"
(brace over ten chips; ten smallest different odd squares). L2: `1330 + 529 = 1859`, red "≥ 1859" mark on the bar past the target; an arc jumps from 1771 to 1859 over 1811 (the
scene's strong beat). Chip row label "11 squares" gets a red cross.

**sol1-eight**: L0: "10?" chip with a question mark. L1: four rows `9 = 8 \times 1 + 1`, `25 = 8 \times 3 + 1`, `49 = 8 \times 6 + 1`, `81 = 8 \times 10 + 1`, each +1 orange.
L2: `n^2 - 1 = (n-1)(n+1)`. L3: number strip 6, 7, 8 for n = 7: 6 and 8 purple "even", 8 also "multiple of 4"; a second strip 8, 9, 10 for n = 9. L4: `6 \times 8 = 48 = 8 \times 6`,
then `n^2 = (\text{multiple of } 8) + 1`.

**sol1-count**: L0: ten blocks each with an orange leftover dot; the dots collect, eight of them bundle, 2 remain: `10 = 8 + 2`. L1: `1811 = 8 \times 226 + 3`, "needs remainder 3".
L2: list "number of squares": 3, 11, 19, … with +8 arrows. L3: 19 crossed ("more than 11"), 11 crossed ("1771 or ≥ 1859"), 3 stays. No Answer badge yet.

**sol1-trio**: L0: `43^2 = 1849` small, crossed "too big", then `41^2 = 1681`, `1811 - 1681 = 130`. L1: `130 = 121 + 9 = 11^2 + 3^2`. L2: `3^2 + 11^2 + 41^2 = 9 + 121 + 1681 = 1811`,
`Answer` 3, choice A highlighted, chime at the END. Small side note: "other trios work too, like 1, 17, 39".

**sol2-pinwheel** (chapter): 5 × 5 square, cell 110 px, centred x ≈ 620, y ≈ 460 (550 px wide, y 185–735).
- L0: plain green 5 × 5. L1: centre (row 2, col 2) turns orange; then the eight staircases (0-based row, col) colour in one after another, going round:
  {00, 10, 11}, {01, 02, 12}, {04, 03, 13}, {14, 24, 23}, {44, 34, 33}, {43, 42, 32}, {40, 41, 31}, {30, 20, 21}; alternate the two purples in this order.
  Right panel `25 = 1 + 8 \times 3`.
- L2: 7 × 7, cell 78 px. General rule, side 2m + 1: staircase 1 = cells (r, c) with 0 ≤ c ≤ r < m; staircase 2 = cells with r < m, r < c ≤ m; each turned three times by
  (r, c) → (c, 2m − r). Copy `pinwheel(m)` from verify.py. `49 = 1 + 8 \times 6`.
- L3: single staircases 1, 3, 6, 10 (sides 3, 5, 7, 9) in a row with sizes; label "triangular numbers"; then one orange tile alone, "size 0" (side 1).

**sol2-use**: left column = rows per test, right = small staircases.
- L0: `1811 - 11 = 1800`, `1800 \div 8 = 225`, "one staircase from each square". L1: `0+1+3+6+10+15+21+28+36+45+55 = 220` (48 px, fits one row if it starts x ≤ 150), "5 short".
- L2: 55 drops out, "66 or more" comes in: `165 + 66 = 231 > 225`, cross on 11.
- L3: `1811 - 10 = 1801`, "not a multiple of 8", cross on 10; then crosses run along 9, 8, 7, 6, 5, 4 with 1802, 1803, 1804, 1805, 1806, 1807
  (next multiple of 8 is 1808).
- L4: `1811 - 3 = 1808 = 8 \times 226`; `1 + 15 + 210 = 226` with sides 3, 11, 41 under the terms; tick, chime.
- L5: two cards: "Like pictures? → Solution 2", "In a contest → Solution 1".

**traps** (chapter): one red card per wrong choice.
- L0: E 11: "remainder 3 ✓", "1771 ≤ 1811 ✓". L1: bar: `1771` or `\ge 1859`, 1811 between them, cross. L2: D 10: "11 − 1 = 10?"; `10 \text{ odds} \to \text{even}`, 1811 is odd, cross.
- L3: C 9: "odd ✓", `9 = 8 \times 1 + 1` → remainder 1, needs 3, cross. L4: B 7: `7 = 4 \times 1 + 3`, `1811 = 4 \times 452 + 3`, "same by 4". L5: `7 = 8 \times 0 + 7`, `1811 = 8 \times 226 + 3`,
  7 ≠ 3, cross.

**variant** (chapter): card "What is the largest number of different odd positive integers whose squares add up to 1410?" (no choices).
**try2**: `PauseCard`, `<Countdown seconds={5}>`, variant card visible.

**variant-answer**: L0: `1771 > 1410` crosses 11, "at most 10". L1: `1410 = 8 \times 176 + 2`; candidates 2 and 10. L2: chips 1, 3, …, 19, total 1330, `1410 - 1330 = 80`.
L3: chip 19 drops out, 21 drops in: `21^2 - 19^2 = 441 - 361 = 80`, total ticks to 1410. L4: `Answer` 10, chime at the end.

**recap** (chapter): L0: 5 × 5 pinwheel with the orange centre, `\text{odd}^2 = 8 \times \square + 1`. L1: two mini bars: 1410 "10 fits exactly" tick; 1811 "11 jumps over" cross.
L2: `SignOff` at line start.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice"; hook **"Think It's 11?"** at 96 px, "11" in red. Figure: five tile squares, cell 30 px, sides 9 and 5 on the top row, 7, 3 and 1 on the second row
(bottom-aligned per row, green tiles with white gaps), and under them "1811 tiles" at 90 px (no equals sign: these five make only 165). Five squares, never three. No remainder hint, no captions, no choice row.
