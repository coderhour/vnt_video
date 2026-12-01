# Builder brief: 2026-11-30-root-hop-squares

Question `amc_practice_amc10_mock_test_template:c2-031`. Answer **B, 10**. Variant (start at 9): **9**.
Line numbers L1-L59 are global (counted across all scenes in narration.json order).
59 lines. Hook pattern: real-world setup (robot hopping on a number line). Sign-off: "Happy solving!"
Title: "Hop by the Root: How Many Squares? | AMC 10 Sequences". Thumb hook: **"Think It's 20?"** (red).
verify.py asserts every number below.

## Core figure: the hop number line (reuse everywhere)
Horizontal number line, values 0..66, e.g. x = 120 + 26*v px (v=0 at x=120, v=64 at x=1784), y ~ 420.
Tick + small label at each term: 1,2,3,4,6,8,10,13,16,20,24,28,33,38,44,50,57,64 (labels may alternate above/below
where crowded: 1-4 and 6/8/10). Faint grey ticks at the squares 1,4,9,16,25,36,49,64 (a light "square" mark under
the line, e.g. small grey square glyph) so the groups between squares are visible; 9, 25, 36, 49 are NOT terms -
never mark them as landed. Hops = arcs from term to term, arc height proportional to hop size (1,2,3,4,5,6,7),
hop length label above each arc ("+1", "+2"...). Robot = a simple dot/rounded marker that steps term to term
(step dot to dot, never glide through non-terms). Coordinates are honest: equal units, so hops visibly grow.

## Scenes
- **intro** (L1-2): line + robot at 1 from frame 0. L1: robot does the first hops 1->2->3->4 (+1,+1,+1). L2: hop +2
  to 6, then a "?" over the faint square marks 16, 64 (do NOT circle any square yet). Formula chip on screen L2:
  hop = floor(sqrt(spot)).
- **question** (L3-9): full question card by ~8 s: KaTeX `a_1 = 1,\ a_{n+1} = a_n + \lfloor \sqrt{a_n} \rfloor`,
  "How many terms are perfect squares less than 10^6?" L6: show "floor = round down" with example
  `\lfloor \sqrt{10} \rfloor = 3` (sqrt 10 ~ 3.16). L8-9: choice row (A) 9 (B) 10 (C) 11 (D) 19 (E) 20, each highlighted as read.
- **asked** (L10-11): Mark sweep on "+ floor(sqrt a_n)" (L10) and on "perfect squares" + "< 1,000,000" (L11).
- **try1** pause: hold 5, `<Countdown seconds={5}>`, question card stays visible.
- **sol1** (L13-21, chapter "Solution 1: make a list"): build the number line term by term, synced:
  L13 1->2 (+1); L14 2->3->4 (+1,+1; show sqrt2, sqrt3 round to 1); L15 4->6->8->10 (+2 each);
  L16 10->13->16 (+3); L17 16->20->24->28 (+4); L18 28->33->38 (+5), 38->44->50 (+6), 50->57->64 (+7).
  Also a running list row at top: 1, 2, 3, 4, 6, 8, 10, 13, 16, 20, 24, 28, 33, 38, 44, 50, 57, 64.
  L19: circle 1, 4, 16, 64 in green (on line and in list). L20: under them their roots 1, 2, 4, 8 with "x2" arrows
  between. L21: "guess?" tag on the x2 arrows (a question mark), transition.
- **sol2-groups** (L22-27, chapter "Solution 2: the leftover countdown"): switch to a TABLE, one row per group:
  root | terms as square + leftover. L22 show row headers (roots 4..8) with ranges [16,25), [25,36), [36,49), [49,64), [64,81).
  L23: row 4: 16+0, 16+4, 16+8 (highlight 20 = 16 + 4). L24 row 5: 25+3, 25+8. L25 row 6: 36+2, 36+8.
  L26 row 7: 49+1, 49+8. L27 row 8: 64+0. On L27 highlight the FIRST leftover of rows 5-8 (3, 2, 1, 0) in purple
  with a countdown arrow down the column; 0 turns green (64 = 8^2).
- **sol2-why** (L28-36): right panel algebra, one idea per row (generic group k):
  L28: "group k: every hop = k". L29: leftovers allowed 0..2k (`k^2 \le a < (k+1)^2 = k^2+2k+1`); r in 1..k -> two hops
  (r, r+k still <= 2k). L30: gap bar: `(k+1)^2 - k^2 = 2k+1` vs two hops = 2k (draw two hop arcs of length k on a
  mini line from k^2+r, landing at (k+1)^2 + (r-1), one short). L31: `k^2 + r + 2k = (k+1)^2 + (r-1)`.
  L32: from m^2: `m^2,\ m^2+m,\ m^2+2m` then `m^2+3m`. L33: `m^2+3m = (m+1)^2 + (m-1)`.
  L34: countdown m-1, m-2, ..., 0 across groups m+1 ... 2m. Show alongside the concrete m = 4 example from the table
  (group 5: 3, group 6: 2, group 7: 1, group 8: 0; 2m = 8). L35: `(2m)^2` - root doubles, "x2" badge (strong beat).
  L36: leftover column 3,2,1 shown non-zero -> no square in between (strike a "square?" ghost).
- **count** (L37-42): roots row 1, 2, 4, 8, 16, 32, 64, 128, 256, 512 built with x2 arrows (L37 first four, L39 the rest
  up to 512). L38: `n^2 < 1{,}000{,}000 \iff n < 1000`. L40: 1024 in red, crossed (">1000"); label `2^0 ... 2^9`.
  L41: count badge 10, Answer chip "B) 10" (chime at END of line). L42: two small cards "List: finds the pattern fast" /
  "Leftover: proves it".
  Do not show the count 10 or the label 2^9 before L40/L41.
- **traps** (L43-49, chapter "Common traps"): red trap cards with the choice letter:
  A 9: roots row with 1 greyed out: 2..512 = 9 terms; then L44 put 1 back (1 = 1^2 is a_1).
  C 11: roots row + 1024; L46 show `1024^2 = 1{,}048{,}576 \ge 1{,}000{,}000` (red >=).
  D/E: L47 list start 1, 2, 4, 8, 16 highlighted; L48 mark 2 and 8 "not squares", show 32 missing from the list
  (list jumps 28 -> 33). L49: `2^0, 2^1, ..., 2^{19}` (2^19 = 524,288 < 10^6 < 2^20 = 1,048,576) -> 20 terms;
  without 2^0 -> 19.
- **variant** (L50-51, chapter "Your turn: a variant"): card: `a_1 = 9`, same rule, squares < 10^6. Choices not needed.
- **try2** pause: hold 5, `<Countdown seconds={5}>`.
- **variant-answer** (L53-56): L53: optional mini line 9 -> 12 -> 15 -> 18 (=16+2) -> 22 -> 26 (=25+1) -> 31 -> 36 (=36+0),
  leftover countdown 2, 1, 0. L54-55: roots row 3, 6, 12, 24, 48, 96, 192, 384, 768 with x2 arrows. L56: 1536 in red
  crossed (> 1000), count badge 9 (green, chime at end).
- **recap** (L57-59, chapter "Recap"): key card "term = square + leftover" -> "leftover counts down" -> "root doubles"
  (1, 2, 4, 8 ...). L59: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice". Hook "Think It's 20?" with "20" in red (trap E; shares no word with the title).
Figure: the hop number line 0..64 with growing hop arcs and the robot, faint square marks; NO circled squares,
no roots row, no 10.
