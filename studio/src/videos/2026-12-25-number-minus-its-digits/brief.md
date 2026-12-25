# Builder brief: 2026-12-25-number-minus-its-digits

Question `amc_practice_amc10_mixed_template:c1-176` (AMC 10-style, level 4, number theory).
Prompt: How many integers \(k\) with \(1 \le k \le 500\) can be written as \(n\) minus the sum of the digits of \(n\) for some positive integer \(n\)?
Choices: A 45 | B 50 | C 51 | D 55 | E 56. Answer **B, 50** (index 1). Variant (1 ≤ k ≤ 900) → **91**.
Core trick: n minus its digit sum is the same for a whole block of ten and always climbs from block to block, so count the blocks. (k = 9(11a + b).)
Contract: `narration.json` (56 lines, `caption_digits: true` + `captions` map: if TTS forces a reword, change its `captions` key too) and `verify.py` (asserts every number below).
Hook pattern: **surprise** (any number in the twenties gives 18). Sign-off "Keep that pencil moving!".
Duplicate check: none. Nearest: `2026-11-30-double-it-digit-sum`, `2026-12-14-nineteen-times-digit-sum`, `2026-12-01-flip-subtract-99`: different questions, different counts.

## Packaging
Title: "Subtract the Digits: Why Is 189 Missing? | AMC 10 Digit Sum" (59). **Thumb hook: "Think It's 55?"** (trap D).
Pairs considered: (1) chosen; (2) "20 to 29 All Give 18. How Many Results? | AMC 10 Digit Sum" / "Think It's 55?" (runner-up); (3) "n Minus Its Digits: How Many k? | AMC 10 Number Theory" / "Not 55!" (dry);
(4) "Every Multiple of 9? Not Quite! | AMC 10 Number Theory" / "Who Skipped 189?" (hides the question); (5) "Subtract Your Own Digits | AMC 10 Number Theory" / "Always 18?" (sounds like a magic trick).
(1) beat (2): one odd number to wonder about, and it fits the 40-character feed cut.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook at 96 px, "55" in `#ef4343`. Figure: a row of four big tiles, 171, 180, 189, 198; 189 is a dashed red outline with "?" above it, the others solid green.
Never 50, "50 blocks" or a choice row.

Lines are 0-based within a scene (L0 = first). Coordinates are px on 1920×1080, y down.

## Global rules
- Never show 50 as a count or a ✓ on B before `sol1-count` L4 (chime at the END of that line). "10 × 50" appears only on `sol1-count` L3. The neutral choice row on the question card is fine.
- Never show 91 before `variant-sol` L3 ("10 × 91"), or as the answer before L4 (chime at the end). No counters that tick through a choice value; totals appear whole.
- Before `sol1-climb` L4 don't draw a result track that shows 189 missing. Before Solution 2 don't say or show "multiple of 9".
- Colours: starting numbers n = purple `#7b61ff`; results k = green `#0cc281`; digit sum = orange `#f59e0b`; skipped or wrong = `#ef4343`; correct = `#21c45d`.
- Maths ≥ 48 px, one idea per row, stage above y = 860, rows end before x = 1880. Every spoken number is on screen on its line.

## Recurring widgets
- **Block strip**: ten purple tiles 130…139, 140×90 px, centre x = 150 + 180i (i = 0..9, so 150…1770), y = 300. Under each: its digit sum in orange (4, 5, …, 13) at y = 420, and its result in green (126 each) at y = 540.
- **Jump track**: results as points on a horizontal line, x = 200 + 20(k − 120), to scale: 126 → 320, 135 → 500, 180 → 1400, 189 → 1580, 198 → 1760. Line at y = 700.
- **a-b table** (Solution 2): rows a = 0…5, columns b = 0…9, cell 120×80, cell centre x = 560 + 120b, y = 260 + 100a. Cell value 11a + b.
  Row 0: a dash in the b = 0 cell (it would give 0), then 1–9. Row 1: 11–20. Row 2: 22–31. Row 3: 33–42. Row 4: 44–53. Row 5: 55 only (56 to 64 are greyed out, too big).
  Skipped numbers sit in red dashed bubbles at x = 1780, centred between the rows: 10 (y 310), 21 (410), 32 (510), 43 (610), 54 (710). Row 5's label is "a = 5".

## Scenes
**intro**: from frame 0, ten tiles 20…29. L0: arrow "− its digits" under the row. L1: every tile drops the same green 18 (20 − 2 − 0, 24 − 2 − 4 and 29 − 2 − 9 written under three of them). ≤ 8 s for both lines.

**question**: the full question card with the choice row is up from the scene start. L1: highlight "n minus the sum of the digits of n". L2: highlight "1 ≤ k ≤ 500" and "How many".

**asked**: L0 `137`, then `1 + 3 + 7 = 11`. L1 `137 − 11 = 126`, tag "k = 126 ✓". L2: two columns "n" (greyed) and "different k" (ringed, "count these").

**try1**: PauseCard, question and choices visible, `Countdown seconds={5}`.

**sol1-block**:
- L0: block strip, purple tiles only. L1: "+1" arcs between neighbours on the tiles and the digit sums (orange row appears). L2: the two "+1"s cancel (strike both), then the green row fills with 126.
- L3: the last digit of every tile pulses; the leading "13" stays still. Pill "same block → same result".
- L4: small strip 1…9, all giving 0, then greyed out with "k starts at 1".

**sol1-climb** (rows left, jump track below):
- L0: two empty block outlines with "same k?" between them.
- L1: `130 → 140`: "number +10", "digit sum 4 → 5: +1". L2: `126 → 135`, "+9" arc on the track (10 − 1 = 9).
- L3: clear the rows. `190 → 200`: "number +10", "digit sum 10 → 2: −8". L4: `180 → 198`, "+18" arc on the track (10 + 8 = 18). Put a faint empty ring at 189, no label yet.
- L5: two mini cards: "13_ → 14_ : digit sum +1" and "19_ → 20_ : 9 rolls over to 0, digit sum drops".
- L6: rule card "result climbs by at least 9 → no ties". Strong teaching beat.

**sol1-count**:
- L0: `500 − 5 = 495` ✓, under a wall labelled 500. L1: `510 − 6 = 504` ✗ past the wall; an arrow to the right, "still climbing".
- L2: block starts `10, 20, 30, …, 500` as purple chips. L3: under them `10 × 1, 10 × 2, 10 × 3, …, 10 × 50`.
- L4: "50 blocks → 50 results", Answer badge "B) 50", chime at the end.

**sol2-place** (algebra, one row per line, keep the earlier rows):
- L0: three digit boxes a, b, c; note "a = 0 is allowed: 42 = 042". L1: `1000 − 1 = 999 > 500`, tag "three digits are enough".
- L2: `n = 100a + 10b + c`. L3: `(100a + 10b + c) − (a + b + c)` → `99a + 9b`; 100a − a, 10b − b and c − c pair up by colour and c fades out.
- L4: `k = 9(11a + b)`; ring 11a + b, "smaller number".

**sol2-list** (a-b table):
- L0: `9 × 55 = 495` and small `9 × 56 = 504 ✗`; card "11a + b: from 1 to 55". L1: row a = 0. L2: row a = 1, then red bubble 10.
- L3: arrow from the cell 9 (b = 9, end of row 0) to the cell 11 (start of row 1), "skips 10". L4: rows 2–5 fill, bubbles 21, 32, 43, 54 land on their words.
- L5: `55 − 5 = 50` ✓. L6: two cards "Blocks: fast count" and "Place value: shows what's missing".

**traps** (choice row on top, the spoken one lit; sums in red). Order is D, E, C, A:
- L0 D: `9 × 1, 9 × 2, …, 9 × 55` → 55. L1: circle "multiples of 9" with a smaller circle "results" inside it.
- L2: jump track again, 180 and 198 solid, 189 now labelled in red "9 × 21, skipped" (the empty ring from Solution 1 pays off).
- L3 E: `55 + 1 = 56`, "0 counted". L4 C: `50 + 1 = 51`, "0 counted", with "1 ≤ k" underlined.
- L5 A: `50 − 5 = 45`, chips 100, 200, 300, 400, 500 hollow, "forgotten blocks".

**variant**: card "n minus the sum of its digits", L1 `1 ≤ k ≤ 900` with 900 highlighted, "How many k?". No choices.
**try2**: PauseCard with the variant card, `Countdown seconds={5}`.
**variant-sol**: L0 `900 − 9 = 891` ✓. L1 `9 + 1 + 0 = 10`, `910 − 10 = 900` ✓ "exactly on the limit". L2 `9 + 2 + 0 = 11`, `920 − 11 = 909` ✗.
L3 `10 × 1, …, 10 × 91`. L4 "91 blocks", Answer badge "91", chime at the end. (Check, optional: 100 multiples of 9 minus 9 skipped = 91.)

**recap**: L0 strip 130…139 → 126. L1 track 180, (189), 198. L2 chips `500 ✓ 510 ✗` and `910 ✓ 920 ✗`, "test the next block". L3 `<SignOff start={at(scene, 3, 0.1)} text="Keep that pencil moving!" />`.
