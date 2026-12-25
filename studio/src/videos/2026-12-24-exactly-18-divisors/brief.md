# Builder brief: 2026-12-24-exactly-18-divisors

Question `amc_practice_amc10_mock_test_template:c1-538` (AMC 10, level 4): How many positive integers less than 1000 have exactly 18 positive divisors?
Choices A 13, B 15, **C 17** (correct_index 2), D 18, E 19. Answer **17 (C)**. Variant (less than 100, exactly 12 divisors): **5** (60, 72, 84, 90, 96).
`verify.py` asserts every number (brute force, both solutions, traps, variant, bank answer). 60 lines (the limit: don't split any), `caption_digits` + `captions` map.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Put the chapter lines from tts.py in place of `CHAPTERS` in meta.json.
Hook pattern: **trap-first**, as assigned. Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="You have got this!" />`.
Duplicate check: same problem not found. Nearest relatives: `2026-12-01-square-45-divisors` (divisors of n², so all exponents double) and
`2026-11-29-twos-threes-fives` (only primes 2, 3, 5; 24 factors). Same divisor rule, different problem and lists.

Title: "18 Divisors: Think It's 13? | AMC 10 Number Theory" (50). Thumb hook: **"Missed a Shape?"** ("Missed" in red `#ef4343`).
Pairs considered: (1) chosen; (2) "Exactly 18 Divisors Under 1000? | AMC 10 Number Theory" / "Not 13!" (plain, no puzzle in the title);
(3) "Only 13 Numbers? Look Again! | AMC 10 Number Theory" / "Missed a Shape?" (never says divisors, fails the query test);
(4) "3 Families of Numbers, 18 Divisors | AMC 10 Number Theory" / "Think It's 13?" (gives away the method);
(5) "Square Times Prime: 18 Divisors | AMC 10 Number Theory" / "How Many Fit?" (gives away solution 2).
(1) beat (2): it names both the topic and the trap in 28 characters, and the thumb adds the reason without repeating a word.

## Global rules
- Never show 17 as a count, or `1 + 3 + 13`, before `sol1-total` (exceptions: the choices row in `question` / `try1`; the exponent in `p^17` and `2^17`).
- Never show 768, 288, 800, 972 or any other listed number before the line that finds it. No "how many families work" hint before `sol1-total`.
- Never show the variant's 5, or 60, 72, 84, 90, 96 as its answers, before their `var-sol` lines. (72 does appear in `traps` L5, as 36 × 2.)
- Family colours, used everywhere: `p^8 q` = amber `#f59e0b`, `p^5 q^2` = purple `#7b61ff`, `p^2 q^2 r` = green `#0cc281`. Fails = red `#ef4343`, passes = `#21c45d`.
- Maths >= 48 px, main rows >= 60 px, stage above y = 860, rows end before x = 1880. Letters p, q, r always mean different primes.
- Lines below are 1-based; `at()` is 0-indexed.

## Reused pieces
- **Exponent towers**: one column of equal 90x90 rounded blocks per prime, height = exponent, prime letter under the column.
  All towers share the baseline y = 640. Used in `sol1-shapes`, `sol2-idea` and the Thumb.
- **Number chip**: rounded pill in the family colour, 52 px bold. **Scoreboard**: three family cards at the right edge, x 1440..1840,
  y 150 / 330 / 510, each 160 tall: shape on top, count below ("?" until found). It stays up from `sol1-eight` to `sol1-total`.

## Scenes
**intro** (from frame 0): card "less than 1000, exactly 18 divisors" at the top; big `13` at (960, 430). L1: red cross on 13 on "wrong".
L2: 13 shrinks into one green blob "one family"; two dashed grey blobs marked "?" appear beside it. No shapes or formulas yet.

**question**: full question at the top (y 150..330, 60 px) from L1; Mark sweep on "less than 1000" and "exactly 18" as they are spoken.
L2-L3: choices row at y = 620, each choice on its word. L4 name line: no change.

**asked**: L1: 12 with its six divisor chips 1, 2, 3, 4, 6, 12, popping in on the words, counter "6 divisors". L2: two goal chips, `n < 1000` and `exactly 18 divisors`.

**try1**: question + choices + `<Countdown seconds={5}>`.

**sol1-rule** (chapter): L1 `12 = 2^2 × 3^1` (show the exponent 1). L2-L3 build a 3 × 2 table: columns `2^0 = 1`, `2^1 = 2`, `2^2 = 4`; rows `3^0 = 1`, `3^1 = 3`.
L2 lights the 3 columns, L3 the 2 rows. L4: cells fill 1, 2, 4 / 3, 6, 12, then row `(2 + 1) × (1 + 1) = 3 × 2 = 6`. The +1s flash on "add one".

**sol1-shapes**: L1 big `18 = ?`. L2 four rows appear on the words: `18`, `9 × 2`, `6 × 3`, `3 × 3 × 2`.
L3 every factor drops by one and flies up to become an exponent: `18 → 17: p^17`, `9, 2 → 8, 1: p^8 q`, `6, 3 → 5, 2: p^5 q^2`, `3, 3, 2 → 2, 2, 1: p^2 q^2 r`.
L4 the letters pulse, note "p, q, r: different primes".

**sol1-eight**: L1 `2^17 = 131072 > 1000`, the p^17 row struck red. L2 `p^8 × q`, `2^8 = 256`. L3 `256 × 3 = 768`, amber chip.
L4 `256 × 5 = 1280` and `3^8 = 6561`, both with red crosses; scoreboard amber = 1.

**sol1-five**: two lanes. L1 left lane `2^5 = 32`. L2 on the words: `32 × 3^2 = 32 × 9 = 288` check, `32 × 5^2 = 32 × 25 = 800` check, `32 × 7^2 = 32 × 49 = 1568` cross.
L3 right lane, a swap arrow between p and q, `3^5 = 243`. L4 `243 × 2^2 = 243 × 4 = 972` check; small grey notes `243 × 25 = 6075` and `5^5 = 3125` with crosses. Purple = 3.

**sol1-squares**: table, columns `pair | square part | third prime r | how many`, one row per line, left of the scoreboard (x 120..1380).
L1 header with `p^2 × q^2 × r`. L2 row `2, 3 | 36`; side note `36 × 27 = 972`, `36 × 28 = 1008`, so `r ≤ 27`. L3 chips 2 and 3 struck ("used up"), then 5, 7, 11, 13, 17, 19, 23; count 7.
L4 `2, 5 | 100 | 3, 7 | 2`. L5 `2, 7 | 196 | 3, 5 | 2`, note `196 × 5 = 980`. L6 `3, 5 | 225 | 2 | 1`, note "next is 7: 1575".
L7 `3, 7 | 441 | 2 | 1`, note `441 × 2 = 882`. L8 grey struck rows `2, 11: 484 × 3 = 1452`, `3, 11: 1089`, `5, 7: 1225`.
L9 the count column adds: `7 + 2 + 2 + 1 + 1 = 13`; green = 13.

**sol1-total**: L1 scoreboard cards slide to the centre: `1 + 3 + 13`. L2 `= 17`, Answer badge "17 (C)", chime at the END of the line.

**sol2-idea** (chapter): towers for the four shapes. L1 the single odd-height tower in each shape glows (17; the 1 in 8, 1; the 5 in 5, 2; the 1 in 2, 2, 1). For p^17 draw a short tower with a "17" label.
L2 the top block of the glowing tower lifts off; every remaining tower has even height, tag "perfect square". (Aha beat.)
L3 row `n = square × prime`, then `square × 2 ≤ n < 1000`, so `square < 500`. L4 `22^2 = 484` check, `23^2 = 529` cross.

**sol2-scan**: L1 `16^2 × 3 = 2^8 × 3 = 768`, note "one prime: only p^8 q is left (2^17 was too big)". Count 1.
L2 chips `6 10 12 14 15 18 20 21 22` in a row at y = 330. L3 the chips 6, 10, 14, 15, 21 turn green with small counts 7, 2, 2, 1, 1 under them, then `13`.
L4 chips 12, 18, 20 turn purple: `12^2 × 2 = 144 × 2 = 288`, `18^2 × 3 = 324 × 3 = 972`, `20^2 × 2 = 400 × 2 = 800`; side note `12 = 2^2 × 3`, so `12^2 = 2^4 × 3^2` and one more 2 makes `2^5`. Count 3.
L5 chip 22 struck: `22^2 × 3 = 484 × 3 = 1452`. L6 `1 + 13 + 3 = 17`. L7 tags "shapes: build the list", "squares: check the list".

**traps** (chapter): one card per choice.
L1 A: `13`, with two empty slots `p^8 q` and `p^5 q^2`. L2 B: `13 + 2 = 15` (288, 800 shown; 768 and 972 appear greyed as "missing").
L3 D: `17 + 1 = 18`; `36 × 27 = 972`, `27 = 3 × 3 × 3` in red, arrow to the earlier `243 × 4 = 972` chip, tag "same number".
L4 E: `17 + 2 = 19`; the nine primes 2, 3, 5, 7, 11, 13, 17, 19, 23 beside `36 × r`, with 2 and 3 in red.
L5 `36 × 2 = 72 = 2^3 × 3^2`, `4 × 3 = 12 divisors`; quieter second row `36 × 3 = 108`, also 12 divisors.

**variant** (chapter): question card, Mark on "less than 100" and "exactly 12". **try2**: same card + Countdown 5.

**var-sol**: L1 four rows with their shapes: `12: p^11`, `6 × 2: p^5 q`, `4 × 3: p^3 q^2`, `3 × 2 × 2: p^2 q r`.
L2 `2^11 = 2048` cross; `32 × 3 = 96` check, `32 × 5 = 160` cross. L3 `8 × 9 = 72` check; `27 × 4 = 108` and `8 × 25 = 200` crosses.
L4 `4 × 3 × 5 = 60`, `4 × 3 × 7 = 84`, `9 × 2 × 5 = 90` on the words, small grey near misses `4 × 3 × 11 = 132`, `9 × 2 × 7 = 126`; then `1 + 1 + 3 = 5`, chime at the end of the line.

**recap** (chapter): L1 "find every shape → list from the smallest primes → stop at the limit", with the three family shapes in their colours. L2 SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Missed a Shape?" at 96 px, "Missed" in red. Figure: the green 2, 2, 1 exponent towers, big and solid,
beside two dashed grey tower outlines with "?" inside (same height, so they give no exponents away), and a tag "18 divisors". No 13, no 17, no choices, no listed numbers.
