# Builder brief: 2026-12-25-push-ten-numbers-apart

Question id: `amc_practice_amc10_mixed_template:c4-107` (AMC 10, level 4, algebra, no bank figure).

Prompt: "Each of ten real numbers is at least \(-1\) and at most \(3\), and the ten numbers add up to \(0\). What is the largest possible value of the sum of their squares?"
Choices **A 26** (correct_index 0) / B 27 / C 30 / D 34 / E 90.
Core trick: push two inside numbers apart with the same sum, so the squares grow; then at most one number is not at -1 or 3.

Contract: `narration.json` (58 lines) + `verify.py` (asserts every number below, about 7 s). Variant: eight numbers from -2 to 3, sum 0 → **44**.
Hook pattern: **surprise** (assigned): 1 + 1 and 3 + (-1) have the same sum, but their squares total 2 and 10.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Packaging
Title (58 chars): **Ten Numbers Add to 0: Max Sum of Squares? | AMC 10 Algebra**. **Thumb hook: "How high?"** ("high?" in red #ef4343; shares no word with the title. Changed in review: SKILL §7, the thumb never rules out the trap).
Pairs considered: (1, chosen) the above; (2) "Ten Numbers, Sum 0: It's Not 30!" / "Push Them Apart"; (3) "Same Sum, Bigger Squares?" / "2 or 10?";
(4) "They Add to 0. Their Squares Don't!" / "How Big?"; (5) "Pour Ten Liters Into Ten Buckets" / "Fill or Spread?". (1) beats (2): it holds the words a parent types ("sum of squares"), and the thumb asks the question without giving away the trap or the method.
Thumb (`<slug>-thumb`, ThumbFrame): chip "AMC 10 Practice"; hook at 96 px; figure = the number line from -1 to 3, thick, both ends marked, with ten dots spread along it
(3 at -1, 2 at -1/2, 3 at 0, 1 at 1, 1 at 3: sum 0) and a small chip "sum = 0". No squares total, no 26, no choice row, not the final filling.

## Shared figures
- **Number line L**: value v at px x = 660 + 300v, axis y = 620. So -1 → 360, 0 → 660, 1 → 960, 2 → 1260, 3 → 1560. Tick labels at y 680, ≥ 48 px. End marks at -1 and 3 are thick. Axis stops at the ends (no arrows: nothing lives outside).
  Dot radius 28. Repeats stack upward: centre y = 580 - 62k (k = 0, 1, …); a stack of seven tops out at centre y 208, so keep totals and chips above y 150 or beside the stack.
  Dots at an end: green #0cc281. Dots inside: purple #7b61ff. A push = two orange arrows of EQUAL length in opposite directions.
- **Buckets B**: ten buckets, i = 0..9, left x = 180 + 160i, width 120, bottom y = 640, height 360 (90 px a liter, rim y 280). Water height = 90 × liters, blue. Amount label under each at y 700. The full mark reads "4".
- Variant line: v at px x = 880 + 260v: -2 → 360, 0 → 880, 3 → 1660, same axis y.

## Scenes (line indices 0-based)
- **intro** (0-1): from frame 0 two small rows of dots on L: row "1 and 1" and row "3 and -1". Line 0: "1 + 1 = 2", "3 + (-1) = 2". Line 1: "1² + 1² = 2", "3² + (-1)² = 10"; the 10 pops.
- **question** (0-3): full question card and choices A–E (26, 27, 30, 34, 90, all neutral) up from the first frame; L small under it. Line 0 highlights "at least -1 and at most 3"; line 1 "add up to 0"; line 2 "largest possible value of the sum of their squares". Line 3 = shared name line.
- **asked** (0-2): L large. Line 0: both ends pulse, chip "-1 ≤ each ≤ 3". Line 1: one dot at 1/2 (\dfrac), then two stacked at 0. Line 2: chips "sum = 0" and "squares: as big as possible".
- **try1**: pause card, `<Countdown seconds={5}>`, question card visible.
- **sol1-push** (0-4): two dots only on L; two readouts, "sum" and "sum of squares". Line 0: both at 1. Line 1: 1 + 1 = 2; 1² + 1² = 2. Line 2: step to 2 and 0; 2 + 0 = 2. Line 3: 4 + 0 = 4. Line 4: step to 3 and -1; 9 + 1 = 10; sum stays 2.
  Readouts change only when the dots land (no sliding decimals).
- **sol1-why** (0-3): line 0: dots b and a on an unlabelled line, b ≤ a. Line 1: equal arrows d; a + d and b - d; row (a + d) + (b - d) = a + b.
  Line 2, rows in order: (a + d)² + (b - d)²; = a² + 2ad + d² + b² - 2bd + d²; = a² + b² + 2d(a - b) + 2d². Line 3: tag 2d(a - b) "≥ 0 because a ≥ b", tag 2d² "> 0"; "always grows" pill.
- **sol1-ends** (0-3): a PRACTICE set of four dots on L (chip "practice: four numbers"; not the real ten): 2, 1, 0, 0.
  Line 0: push 2 and 1 → 3 and 0. Line 1: the dot at 3 turns green; counter "inside: 4 → 3".
  Line 2: push 0 and 0 → 1 and -1 (inside 2), then 1 and 0 → 2 and -1 (inside 1). Final 3, 2, -1, -1. The sum is 3 the whole time.
  Line 3: two tags "3" and "-1" on the ends, one purple tag "at most one inside". Say on screen "same for ten numbers", with no counts.
- **sol1-count** (0-4): table with columns "threes | negative ones | they make | t". Line 0: nine grey "3 or -1" chips + one purple chip t, note "sum = 0, -1 ≤ t ≤ 3".
  Line 1: 1 | 8 | 3 - 8 = -5 | t = 5, red "too high". Line 2: 3 | 6 | 9 - 6 = 3 | t = -3, red "too low". Line 3: middle row 2 | 7 | 6 - 7 = -1 | t = 1, green. Order the rows 1, 2, 3 threes; the middle row stays empty until line 3.
  Line 4: arrows "-4" between the t cells; side note "swap a -1 for a 3: +4, so t drops 4"; faint rows 0 → t = 9 and 4 → t = -7, both red.
- **sol1-add** (0-1): L with the ten dots: seven at -1, one at 1, two at 3. Line 0: 2 × 3² = 18, 7 × (-1)² = 7. Line 1: 1² = 1, then 18 + 7 + 1 = 26, Answer badge, choice A green, chime at END of the line.
- **sol2-shift** (0-2): line 0: L's tick labels all go up by one ("+1" arrows). Show the range only, no solved dots. Line 1: "0 ≤ each ≤ 4", "new sum = 0 + 10 × 1 = 10". Line 2: ten EMPTY buckets B, "4 L" rim mark, a jug "10 L".
- **sol2-pour** (0-3): line 0: two buckets with 2 and 2, pour arrow from one to the other. Line 1: they end at 4 and 0; 2² + 2² = 8 → 4² + 0² = 16.
  Line 2: ten buckets fill: 4, 4, 2, 0, 0, …; "4 + 4 + 2 = 10". Line 3: 16, 16, 4 over the buckets; 16 + 16 + 4 = 36, tagged "new squares" (not an answer badge).
- **sol2-back** (0-4): line 0: chips "new" → "old". Line 1: (x + 1)² = x² + 2x + 1. Line 2: ten copies as three columns: "all the x²: our total", "all the 2x: 2 × 0 = 0".
  Line 3: "all the 1s: 10"; 36 = total + 0 + 10; total = 36 - 10 = 26, Answer badge, chime at END. Line 4: tip card "Range starts at an awkward number? Slide it to 0."
- **traps** (0-5), one red card at a time. Line 0 C 30: 2½ × 9 + 7½ × 1 = 22½ + 7½ = 30. Line 1: 2½ × 3 - 7½ = 0 ✓, but "2½ numbers" ✗.
  Line 2 D 34: 3 × 9 + 7 × 1 = 34; sum 9 - 7 = 2, not 0. Line 3 E 90: 10 × 9 = 90; sum 10 × 3 = 30, not 0. Line 4 B 27: 3 × 9 = 27, seven empty dashed slots "?".
  Line 5: "needed: -9", "lowest: 7 × (-1) = -7".
- **variant** (0-1): card "Eight real numbers. Each is at least -2 and at most 3. They add up to 0. Largest possible sum of their squares?" + the variant line. Up from the first frame.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0-3): line 0: seven chips "3 or -2", one purple chip t. Line 1: 3 × 3 - 4 × 2 = 1, t = -1 (inside the range). Line 2: 2 threes, 5 negative twos: 6 - 10 = -4, t = 4 ✗; 4 threes, 3 negative twos: 12 - 6 = 6, t = -6 ✗.
  Line 3: 3 × 9 = 27, 4 × 4 = 16, (-1)² = 1; 27 + 16 + 1 = 44, badge, chime at END. (Shift check, not shown: buckets 5, 5, 5, 1 → 76 - 32 = 44.)
- **recap** (0-2): line 0: L with two dots pushed apart by equal arrows, "same sum, bigger squares". Line 1: ends green, one purple dot inside. Line 2: SignOff.

## Global rules
- 26 appears only in the neutral choices row before sol1-add line 1. The filling (two 3s, seven -1s, one 1) never appears before sol1-count line 3; the ten dots never before sol1-add.
- 36 never before sol2-pour line 3; buckets 4, 4, 2 never before sol2-pour line 2. 44 and the variant's t = -1 never before variant-sol.
- Both dots of a push always move by the same distance; never let a dot leave the range.
- Write halves as 2½ or \dfrac, never decimals. Every number the voice says is on screen at that moment, and squares of negatives keep their brackets: (-1)², (-2)².
- Stage above y 860; captions own the bottom.
- Chapters: The question / Solution 1: push them apart / Solution 2: fill the buckets / Common traps / Your turn: a variant / Recap. Their times replace the CHAPTERS line in meta.json.
