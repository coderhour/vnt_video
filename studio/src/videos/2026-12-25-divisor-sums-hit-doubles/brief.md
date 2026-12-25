# Builder brief: 2026-12-25-divisor-sums-hit-doubles

Question `amc_practice_amc10_mock_test_template:c4-065` (AMC 10, level 4).
Prompt: Let \(\sigma(n)\) be the sum of all positive divisors of \(n\); for example, \(\sigma(6)=1+2+3+6=12\). For how many integers \(n\) with \(2\le n\le100\) is \(\sigma(n)\) a power of \(2\)?
Core trick: divisor sum multiplies over coprime parts, so each prime-power part must itself give a power of 2; only primes one below a power of 2 (3, 7, 31), each used once.

Choices A 3, B 4, **C 5** (correct_index 2), D 6, E 8. Answer **5 (C)**: n = 3, 7, 21, 31, 93 with sums 4, 8, 32, 32, 128.
Variant (n from 100 to 400): **3** (127, 217, 381 with sums 128, 256, 512).
`verify.py` asserts every number. 59 lines (max 60: don't split any), `caption_digits` + `captions` map.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the chapter lines from tts.py.
Hook pattern: **real-world setup**, as assigned (a knockout tournament with no empty spots). Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="See you at the next one!" />`.
Duplicate check: same problem not found. Nearest relatives: `2026-12-01-divisors-sum-to-168` (split one fixed sum), `2026-11-30-odd-divisor-sums` (parity only), `2026-11-19-sum-of-divisors` (the formula).

Title: "Divisors That Sum to a Power of 2? | AMC 10 Number Theory" (57). Thumb hook: **"Will 15 Work?"** ("15" in red `#ef4343`).
Pairs considered: (1) chosen; (2) "Sum of Divisors = Power of 2: Only 3? | AMC 10 Practice" / "Will 15 Work?" (names the trap, but "Only 3?" can be read as "only n = 3");
(3) "Can Divisors Fill a Tournament? | AMC 10 Number Theory" / "4, 8, 16...?" (never says what the maths is);
(4) "Sigma of n Is a Power of 2: How Often? | AMC 10" / "Think It's 3?" (sigma is jargon in a feed);
(5) "One Bad Prime Spoils It | AMC 10 Number Theory" / "Will 21 Work?" (gives away the method and a hit).
(1) beat (2): it is the whole puzzle in plain words, and the thumb adds a number the viewer can test at once.

## Global rules
- Never show 5 as the count (or a list of all five hits) before `sol1-count` L4. Exceptions: the choices in `question` / `try1`, and 5 as a prime factor.
- Never mark a number as a hit before its line. 21 → 32 appears in `sol1-grid` as the example of the shortcut: no tick, no "hit" label there.
- Never show 217, 93 or 651 before `sol1-count`; never show the variant's 3, or 127 / 217 / 381 as its answers, before their `var-sol` lines. (217 as "too big" in sol1-count and 127 as "over 100" are fine.)
- "Bracket" means the maths bracket `(1 + 3)`. Never label the tournament picture "bracket".
- On screen, the bracket of a prime power is always the full sum: `9 → 1 + 3 + 9 = 13`, never `1 + 9`.
- Colours, everywhere: prime 3 = green `#0cc281`, 7 = purple `#7b61ff`, 31 = amber `#f59e0b`; fails red `#ef4343`, passes `#21c45d`.
- Maths >= 48 px, main rows >= 60 px, stage above y = 860, rows end before x = 1880. Lines below are 1-based; `at()` is 0-indexed.

## Reused pieces
- **Draw16**: knockout draw drawn left to right: 16 round spots in one column at x = 300, y = 120 + 44·i (i = 0..15, last y = 780, radius 16),
  joined in pairs by elbow lines into 8, 4, 2, 1 (x = 520, 740, 960, 1180). Filled spot = green, empty = dashed grey. Only in `intro` and `asked`.
- **Prime tile**: 150×150 rounded tile, prime 72 px, its bracket sum under it (`1 + 3 = 4`).
- **Hits shelf**: row at y = 760 (x from 260, step 300), 5 empty places must NOT be drawn; chips simply append as found.

## Scenes
**intro** (figure from frame 0): Draw16, all spots empty at frame 0. L1: on "four", "eight", "sixteen" the first 4, 8, 16 spots fill. At right (x 1300..1840) chip `4, 8, 16`.
L2: spots empty, dashed; right side `1 + 2 + 3 + 6 = ?` over the question "divisors → perfect fit?". Don't show 12 yet.

**question**: full question card from L1 (y 110..420, 54 px): "σ(n) = the sum of all positive divisors of n. For how many integers n with 2 ≤ n ≤ 100 is σ(n) a power of 2?"
L1 Mark on "sum of all positive divisors". L2 row `σ(6) = 1 + 2 + 3 + 6 = 12` at y = 520, terms land on the words. L3 Mark sweeps "2 ≤ n ≤ 100" and "a power of 2". L4-L5 choices row at y = 700, each on its word. L6 name line: no change.

**asked**: L1 doubling chain `1 → 2 → 4 → 8 → 16 → …` with ×2 arrows, on the words. L2 small Draw16 at right with 12 filled spots and 4 dashed; `σ(6) = 12` with a red cross, 6 struck.

**try1**: question + choices + `<Countdown seconds={5}>`.

**sol1-grid** (chapter): L1 `n = 21`, big. L2 `21 = 3 × 7`, then divisor chips 1, 3, 7, 21.
L3 chips fly into a 2 × 2 grid (cells 180×130): column heads 1, 3; row heads 1, 7; cells `1 3 / 7 21`. Row 1 lights, side label `1 + 3`; row 2 lights, label `7 × (1 + 3)`.
L4 `σ(21) = (1 + 3) × (1 + 7)`, then `= 4 × 8 = 32`. L5 pattern row `σ(n) = bracket × bracket × …`, small example `12 = 2^2 × 3 → (1 + 2 + 4) × (1 + 3)`: it shows that a repeated prime has a longer bracket (needed next).

**sol1-rule** (aha): L1 `32 = 2 × 2 × 2 × 2 × 2`; nothing but 2s. L2 the five 2s split into two groups, `(2 × 2) × (2 × 2 × 2) = 4 × 8`; each group glows.
On "One bad bracket": `4 × 6 = 24`, `6 = 2 × 3`, the 3 turns red. Don't name n = 15 here.

**sol1-two**: L1 `2: 1 + 2 = 3`. L2 rows `4: 1 + 2 + 4 = 7`, `8: 1 + 2 + 4 + 8 = 15`; the 1 stays grey, the rest tagged "even". L3 a 2..100 strip (99 little cells, 11 rows of 9) loses its even cells; tag "n is odd".

**sol1-repeat**: L1 row `9: 1 + 3 + 9 = 13` with a cross. L2 rows `25: 1 + 5 + 25 = 31`, `49: 1 + 7 + 49 = 57`, `81: 1 + 3 + 9 + 27 + 81 = 121`, each crossed; tag "3 or 5 odd numbers → odd".
L3 row `27: 1 + 3 + 9 + 27 = 40`, `40 = 8 × 5` with the 5 red; tag "each prime once". Small note "these are all the odd repeats up to 100".

**sol1-primes**: L1 `prime p → bracket 1 + p`. L2 `1 + p = 4, 8, 16, 32, 64`. L3 under each target its candidate on its word: 3, 7, 15, 31, 63; then grey `128 − 1 = 127 > 100`.
L4 15 and 63 struck with `3 × 5` and `7 × 9`; 3, 7, 31 become Prime tiles in their colours.

**sol1-count**: tiles 3, 7, 31 at the top (y = 170..320). L1 the three chips drop onto the Hits shelf. L2 lines join two tiles: `3 × 7 = 21`, sum `4 × 8 = 32`; `3 × 31 = 93`, sum `4 × 32 = 128`; both chips join the shelf.
L3 `7 × 31 = 217 > 100` and `3 × 7 × 31 = 651 > 100`, crosses. L4 `3 + 2 = 5`, Answer badge "5 (C)", chime at the END of the line.

**sol2-cap** (chapter): L1 arrow `n → σ(n)` flips to `σ(n) → n`. L2 tags "odd", "no repeated prime"; `3 × 5 × 7 = 105 > 100`, cross. L3 `n = p` or `n = p × q`; `σ(n) = (1 + p)` or `(1 + p)(1 + q)`.
L4 two-row check: `p = 3: 4 = 4/3 × 3`; `p = 7: 8 < 4/3 × 7 = 28/3`; then `1 + p ≤ 4/3 p` ("adding 1 is at most a third of p"). Use `\dfrac`.
L5 `4/3 × 4/3 = 16/9 < 2`, then `σ(n) < 2n ≤ 200`.

**sol2-targets**: table, one row per target 4, 8, 16, 32, 64, 128 (row height 105, from y = 130), columns `sum | one bracket | two different brackets | n`.
L1 the six targets appear; note "smallest bracket: 1 + 3 = 4". L2 rows 4 → 3, 8 → 7, ticks. L3 row 16: `15 = 3 × 5` cross, `4 × 4` cross ("3 twice"). L4 row 32: `31` tick, then `4 × 8 → 3 × 7 = 21` tick.
L5 row 64: `63` cross, `4 × 16` cross (15), `8 × 8` cross ("7 twice"). L6 row 128: `127 > 100` cross, `8 × 16` cross (15). L7 `4 × 32 → 3 × 31 = 93` tick (motion beat).
L8 the last column's five numbers pulse, `1 + 1 + 0 + 2 + 0 + 1 = 5`.

**traps** (chapter): one card per choice. L1 A: `3, 7, 31` → 3; ghost cards "3 × 7", "3 × 31". L2 B: `3, 7, 21, 31` → 4, dashed slot 93.
L3 D: `5 + 1 = 6`; `σ(1) = 1`, with `2 ≤ n` marked in red. L4 E: `5 + 3 = 8`; chips 1, 15, 63 in red, labels `2 − 1`, `16 − 1`, `64 − 1` ("one less than a power of 2").
L5 `σ(15) = 4 × 6 = 24` and `63 = 9 × 7: σ(63) = 13 × 8 = 104`, crosses.

**variant** (chapter): question card, Mark on "100 to 400". **try2**: same card + Countdown 5. Don't show 127.

**var-sol**: L1 four small rows `27 → 40`, `125 → 156`, `243 → 364`, `343 → 400`, all crossed; grey note "squares and fourth powers: odd sums".
L2 `127 + 1 = 128`, 127 tick. L3 `255 = 5 × 51` cross; `511 > 400` cross. L4 `7 × 31 = 217` tick, `3 × 127 = 381` tick.
L5 small grey: `3 × 7 = 21` and `3 × 31 = 93` "too small"; `3 × 7 × 31 = 651` and `7 × 127 = 889` "too big"; then chips 127, 217, 381 and `3`, chime at the end of the line.

**recap** (chapter): L1 `32 = 4 × 8` with both pieces glowing, then "test one prime at a time" with tiles 3, 7, 31. L2 SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Will 15 Work?" at 96 px, "15" in red. Figure: a big tile `15` with its four divisor chips 1, 3, 5, 15 joined by plus signs, ending in a purple "?" tile.
No 24, no 5-as-answer, no choices, no 3 / 7 / 31 list. (15 is a decoy: it fails, so nothing is given away.)
