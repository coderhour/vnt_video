# Builder brief: Twenty Upgrade Points

Question id: `amc_practice_amc10_algebra_template:c2-068` (AMC 10, level 4)
Prompt: Positive integers \(x\), \(y\) and \(z\) satisfy \(x+y+z=20\). What is the largest possible value of \(xy^2z^3\)?
Choices: A 139968 · B 142884 · C 143748 · D 144000 · **E 147000** (correct, from the split 3, 7, 10)
Core trick: cut y into 2 equal parts and z into 3, so six parts have a fixed sum; make them equal (AM-GM), then test nearby whole numbers.
Hook pattern: real-world setup (robot upgrade points). Sign-off: "See you at the next one!"

## Global rules
- Colours everywhere: x / speed = primary green #0cc281, y / power = purple #7b61ff, z / armor = amber (dark enough to read on the light background). Red only for traps, success green ticks only for the winner.
- Shared figure "StatBars": three horizontal rows of round tokens, left aligned at x = 420, one token = 1 point, 48 px pitch, rows at y = 330 / 450 / 570. Row label on the left (icon + "speed x"), count at the right end of the row. The longest row is 18 tokens (ends x = 1284). Always exactly 20 tokens in total, all the same size. Move tokens one by one between rows; never show a frame that rests on a total other than 20.
- Never show 147000 (or 147,000), the split 3, 7, 10, or a highlighted choice before sol1-test L3. The plain choice row on the question card (A to E, all equal weight) is the only exception.
- Do not mark E as the answer before sol1-test L6.
- Never show 8575 or the pair 5, 7 before variant-solve L5.
- On screen write numbers with thousands commas (147,000); maths at 48 px or more; stage above y = 860. Use \dfrac.
- "score" always means the product x·y²·z³. Keep a small "score = x·y²·z³" tag top right in Solution 1 and 2.
- sol1-balance is about real numbers: show 3⅓ and 6⅔ as bar lengths (continuous bars), not as cut tokens.

## Scenes
**intro** Frame 0: simple flat robot (rounded rectangles, no text) at the left, StatBars rows at the right, all empty, and a tray of 20 grey tokens with "20 points". L1: the row labels light on "speed", "power", "armor". L2: "score = ?" pops in. No exponents needed yet.
**question** Card up from the first frame with the prompt word for word plus the choice row. L1: x, y, z tint in their colours, then underline "x + y + z = 20". L2: underline xy²z³. L3: name line, nothing new.
**asked** L1: "score = x·y²·z³"; under it "x + y + z = 20" and "each ≥ 1". L2: expand the score to x · y·y · z·z·z in the three colours (bracket over the y pair: "twice"; over the z group: "3 times").
**try1** Pause card, Countdown 5, prompt visible.

**sol1-guess** StatBars. L1: tokens at 6, 7, 7; row "6 · 7² · 7³ = 100,842". L2: tokens travel to 1, 1, 18; "1 · 1² · 18³ = 5,832". Keep both results in a small list on the right. L3: "best balance = ?" .
**sol1-even** L1: two bars, 3 + 5 = 8 above 4 + 4 = 8, same total length. L2: rectangles 3 × 5 (15 squares) and 4 × 4 (16 squares), same unit size, with products. L3: "(m − d)(m + d) = m² − d² < m²" as a quiet side note. L4: a row of six unequal bars levels out to six equal bars, "same sum, all equal → largest product". (No numbers on these six bars.)
**sol1-parts** L1: x·y·y·z·z·z as six chips, counted 1 to 6. L2: "x + y + y + z + z + z ≠ 20" (struck in red; it is x + 2y + 3z). L3: one bar of length 20 made of x | y | z; y splits in 2, z in 3: x + y/2 + y/2 + z/3 + z/3 + z/3 = 20. Draw the y and z pieces unequal to x at this point (e.g. 6, 3.5, 3.5, 7/3 ×3). L4: x·(y/2)²·(z/3)³ = xy²z³ / (2·2·3·3·3) = xy²z³ / 108. L5: "108 never changes" and "largest product ↔ top score".
**sol1-balance** L1: the six pieces of the same bar slide to equal widths; "20/6 = 3⅓" on each. L2: bracket one piece x = 3⅓, two pieces y = 6⅔. L3: bracket three pieces z = 10 (flash the bracket: whole number). L4: x and y brackets turn amber-outlined "must be whole"; list title "splits nearby".
**sol1-test** Table: columns x, y, z, working, score. Rows appear on their line:
 - L1: header z = 10, "10³ = 1,000", "x + y = 10".
 - L2: 4, 6, 10: 4·36·1,000 = 144·1,000 = 144,000.
 - L3: 3, 7, 10: 3·49·1,000 = 147·1,000 = 147,000 (first time this is allowed on screen); "best so far" tag.
 - L4: 3, 6, 11: 3·36·1,331 = 143,748.
 - L5: 4, 7, 9: 4·49·729 = 142,884, then 3, 8, 9: 3·64·729 = 139,968.
 - L6: choice row, E highlights with Answer chime at the END of the line. Say "best we found": no proof tick yet.

**sol2-cap** L1: question "Could a split far away win?" with z on a dial/number line 1 to 18. L2: bar of 20 cut into z and "leftover = 20 − z" (call it L on screen, "L = leftover"). L3: leftover bar cut in three equal pieces: x, y/2, y/2. L4: x = L/3, y = 2L/3. L5, one row at a time: x·y²·z³ ≤ (L/3)·(2L/3)²·z³ ; = (4L³/27)·z³ ; = (4/27)·(L·z)³. Box the last row as "limit".
**sol2-squeeze** L1: "L + z = 20", box L·z in the limit row. L2: rows 10 × 10 = 100, 9 × 11 = 99, 8 × 12 = 96 as rectangles with the same half-perimeter, or a simple list. L3: arrow "further from 10 → smaller" both ways. L4: (4/27)·99³ = 143,748, tagged "z = 9 or z = 11" (both orders give 99). L5: bar comparison 143,748 < 147,000 (label the numbers; if the bars start at 0 the gap is thin, so do not exaggerate it without a broken-axis mark); every z except 10 fades; "z = 10".
**sol2-finish** L1: strip of nine cells, x = 1…9, y = 10 − x, x·y²: 81, 128, 147, 144, 125, 96, 63, 32, 9, filled left to right. L2: ring on 147, then × 1,000 = 147,000, E with tick "proved". L3: "Pick this when you need proof".

**traps** One card per line (keep earlier ones dimmed), tokens + sum. A reference line stays at the top: "best split for real numbers: 3⅓, 6⅔, 10".
 - L2 D: 4 · 6² · 10³ = 4 · 36 · 1,000 = 144,000 (x ↑, y ↓)
 - L3 C: 3 · 6² · 11³ = 3 · 36 · 1,331 = 143,748 (y ↓, z +1)
 - L4 B: 4 · 7² · 9³ = 4 · 49 · 729 = 142,884 (x ↑, y ↑, z −1)
 - L5 A: 3 · 8² · 9³ = 3 · 64 · 729 = 139,968 (from 3, 7, 10: one token moves from z to y)
 The arrows compare with 3⅓, 6⅔, 10 for B, C, D and with 3, 7, 10 for A.

**variant** Card: "Positive integers x and y satisfy x + y = 12. What is the largest possible value of x²y³?"
**try2** Pause card, Countdown 5, variant visible.
**variant-solve** L1: bar of 12 in five equal pieces, x/2, x/2, y/3, y/3, y/3, each 12/5 = 2⅖. L2: x = 4⅘, y = 7⅕. L3: number line for x from 1 to 11 with a hill curve of x²(12 − x)³ (use the real formula; peak at x = 4.8, no height numbers), whole numbers 4 and 5 marked either side. L4: 4² · 8³ = 16 · 512 = 8,192. L5: 5² · 7³ = 25 · 343 = 8,575, chime at the end.
**recap** L1: bar x | y/2 y/2 | z/3 z/3 z/3 under x¹ y² z³. L2: pieces level out, then "test whole numbers nearby". L3: `<SignOff text="See you at the next one!" />`.

## Thumb
Hook: **"How Much Armor?"** ("Armor?" in red), chip "AMC 10 Practice".
Figure: the robot, big, with the three StatBars rows beside it: "speed x", "power y²", "armor z³", tokens at 6, 7, 7, and a "?" at the end of the armor row. Never 3, 7, 10, never six equal parts, no score.
Title: "20 Points, 3 Stats: What's the Top Score? | AMC 10 Algebra"
Pairs considered (title hook / thumb hook):
1. 20 Points, 3 Stats: What's the Top Score? / How Much Armor? (chosen)
2. How High Can xy²z³ Go If the Sum Is 20? / Best Split?
3. Split 20 Into 3: Which Product Wins? / Fair Shares?
4. Robot Upgrade Puzzle: 20 Points to Spend / More Armor?
5. x + y + z = 20: How Big Can xy²z³ Get? / Build the Robot
1 beat 5 because it shows the puzzle's object and reads at a glance on a phone; the formula is in line 1 of the description for search.
Query test: "AMC 10 AM-GM problem", "maximize product with fixed sum", "largest value of xy^2z^3 x+y+z=20": all covered by the title or the first 3 description lines.
