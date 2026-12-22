# Builder brief: 2026-12-22-cubes-line-and-lone-point

Question `amc_practice_amc10_mock_test_template:c4-053` (AMC 10, level 5). Integers |x| ≤ 100, |y| ≤ 100 with
x³ + y³ + 3xy = 1. Answer **201 (choice C)** = 200 points on the line x + y = 1 (x from −99 to 100) + the lone point (−1, −1).
Variant: |x|, |y| ≤ 50, x³ + y³ + 6xy = 8 → 99 + 1 = **100**. `verify.py` asserts all of it. 60 lines.
Hook pattern: real-world setup (game map). Sign-off: "Happy solving!" (`SignOff text="Happy solving!"`).
Title: "x³ + y³ + 3xy = 1: How Many Pairs? | AMC 10 Factoring". **Thumb hook: "Think It's 200?"** (trap-first, red "200").

## Global rules
- Never show 201 (or "201 × 201", "40,401") before the last line of `sol1-count`. The `asked` line shows "40,000+" only.
- Never show the count 200 before `sol1-count` line 3 (choice row excepted).
- Never draw the line x + y = 1 before `sol1-try` line 3 ("Notice something?"); never show (−1, −1) lit before `sol1-cases`
  last line ("Check minus one, minus one").
- The line does NOT reach the box corners: its ends are (−99, 100) and (100, −99). Label both ends; the corner (−100, 100)
  must look empty. The lone point is 2 units below-left of the line, invisible at full-box scale, so always show it in a
  ZOOM inset (window −3..3 on both axes), with a small square on the big map marking where the inset is.
- Maths y-up coordinates. Big map: box −100..100 drawn as a ~560 px square, light grid lines every 20 units (not 201 dots),
  axes through 0, tick labels −100, 0, 100. Zoom inset: ~360 px square, integer dots −3..3, axes, labels at −1, 1.

## Scenes
- **intro** (chapter "The question"): big map from frame 0, a few random dots twinkling (seeded; NOT on any line, NOT at
  (−1,−1); e.g. (40,70), (−60,20), (10,−80), (−30,−50), (80,30)). Line 2: big "?" over the map.
- **question**: question card: "Integers x, y with |x| ≤ 100, |y| ≤ 100. How many ordered pairs satisfy x³ + y³ + 3xy = 1?"
  (KaTeX ≥ 48 px) + choice row A 199 / B 200 / C 201 / D 202 / E 401. Full card up by ~8 s.
- **asked**: line 1 Mark-highlight "x³ + y³ + 3xy = 1" and "integers"; line 2 pill "40,000+ points" over the map.
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-try**: zoom inset. Line 1: dot (0, 1) lights green with the row 0 + 1 + 0 = 1. Line 2: dot (2, −1) lights,
  row 8 − 1 − 6 = 1. Line 3: dashed line through both dots, label "x + y = 1" (inset shows it passing (−1,2),(0,1),(1,0),(2,−1)).
- **sol1-sum**: equation rows on a right panel, one per line, in order:
  s = x + y → s³ = x³ + 3x²y + 3xy² + y³ (bracket the two middle terms, tag "3xy · s") → s³ = x³ + y³ + 3xy·s →
  x³ + y³ = s³ − 3xys → s³ − 3xys + 3xy = 1 → s³ − 1 = 3xy(s − 1) (the "1" and "3xy" terms travel) →
  s³ − 1 = (s − 1)(s² + s + 1) → (s − 1)(s² + s + 1 − 3xy) = 0 (box both factors). Last line: a red "÷ (s − 1)" crossed out.
  Keep only ~4 rows visible; scroll older ones up/fade.
- **sol1-cases**: line 1: left factor box glows green, big map draws the line x + y = 1 (green). Line 2–3: right factor:
  show s² + s + 1 = 3xy, then x² − xy + y² + x + y + 1 = 0 (show the in-between (x+y)² + (x+y) + 1 − 3xy if room).
  Line 4: x² + (1 − y)x + (y² + y + 1) = 0 with a, b, c tags (a = 1, b = 1 − y, c = y² + y + 1).
  Line 5: "b² − 4ac ≥ 0". Line 6: (1 − y)² − 4(y² + y + 1) = −3(y + 1)². Line 7: "−3 × (square) ≤ 0 → must be 0 → y = −1".
  Line 8: x² + 2x + 1 = (x + 1)² = 0 → x = −1. Line 9: inset lights (−1, −1) in purple, row (−1) + (−1) + 3 = 1, tag "lone point".
- **sol1-count**: big map. Line 1: y = 1 − x, y ≤ 100. Line 2: end dots (−99, 100) and (100, −99) labelled, corner (−100,100) shown
  empty with a small "y = 101 ✗" only if room. Line 3: two counters "−99…0 → 100" and "1…100 → 100" = 200 on the line.
  Line 4: inset: (−1,−1) with −1 + (−1) = −2 ≠ 1, it sits off the line. Line 5: "200 + 1 = 201", answer badge C, chime at line END.
- **sol2** (chapter "Solution 2: the hidden third cube"): line 1 identity row a³ + b³ + c³ − 3abc = (a + b + c) × [ … ];
  line 2 the bracket = ½[(a − b)² + (b − c)² + (c − a)²]. Line 3 x³ + y³ + 3xy − 1 = 0. Line 4: colour-match −1 = (−1)³ and
  +3xy = −3·x·y·(−1). Line 5: a = x, b = y, c = −1 chips slide onto the identity. Line 6: (x + y − 1) → line on mini map.
  Line 7: three squares (x − y)², (y + 1)², (−1 − x)² each = 0 → (−1, −1). Line 8: tip card "cubes + 3·product → find c".
- **traps** (chapter "Common traps"), one red card per choice with its sum:
  B: "200 + 0 = 200 (forgot the lone point)" (lone point flashes). A: "200 − 1 = 199 (dropped an end)" (end dot (100,−99) struck).
  D: "201 + 1 = 202" with x = −100 → point (−100, 101) drawn just OUTSIDE the box in red ✗. E: "2 × 200 + 1 = 401" with a swap
  arrow (2, −1) ↔ (−1, 2), both already green on the same line.
- **variant** (chapter "Your turn: a variant"): card |x|, |y| ≤ 50, x³ + y³ + 6xy = 8. try2: pause card, Countdown 5.
- **variant-answer**: line 1: 8 = 2³ → c = −2, 6xy = −3·x·y·(−2). Line 2: box −50..50, line x + y = 2, inset lone point (−2, −2).
  Line 3: ends (−48, 50) and (50, −48). Line 4: "99 + 1 = 100" (green, chime at end).
- **recap** (chapter "Recap"): key card a³ + b³ + c³ − 3abc = (a + b + c) × ½[sum of three squares]; line 2 "zero only when a = b = c";
  last line `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's **200**?" (200 in red), 96 px. Figure: the big map square with x³ + y³ + 3xy = 1 in KaTeX
above it and ~6 lit green dots along x + y = 1 near the middle plus a "?" (no line count, no 201, no lone point).
