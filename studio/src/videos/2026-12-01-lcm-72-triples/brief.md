# Build brief: 2026-12-01-lcm-72-triples

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c1-010` (difficulty 5). Answer **70**
(choice C, index 2). Variant (every pair has LCM 100 = 2²·5²) answer **49**. App-first: `meta.json` has
`"mp4": "pending"`; replace its `CHAPTERS` placeholder line with the tts.py chapter list.
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list
every reworded line). `caption_digits` is on; `captions` overrides the lines with maths. Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates: px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "How many ordered triples \((a, b, c)\) of positive integers satisfy
\(\operatorname{lcm}(a, b) = \operatorname{lcm}(b, c) = \operatorname{lcm}(c, a) = 72\)?" Choices A–E: 54, 63, 70, 84, 108.

Hook pattern: **which is bigger / guess first** (assigned; fits: 35 ordered pairs have LCM 72, verified in verify.py; it
is the question of the older video 2026-10-30-lcm-72-pairs). The hook never shows 70.
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="You have got this!" />`.
Title: "Every Pair LCM 72: How Many Triples? | AMC 10 Number Theory" (59 chars). Thumb hook: **"More Than 35?"**
(shares no word with the title). Pairs considered: (1) chosen; (2) "Pairwise LCM 72: Count the Triples | AMC 10 Number
Theory" / "More or Fewer?"; (3) "Think It's 54? Triples With LCM 72 | AMC 10 Number Theory" / "Pairs vs Triples?";
(4) "35 Pairs Have LCM 72. Triples? | AMC 10 Number Theory" / "Guess First!"; (5) "LCM 72, Three Pairs at Once | AMC 10
Number Theory" / "Count Them All". (1) beat (2): "every pair", "LCM 72" and "triples" are the words a searcher types, and
"pairwise" is jargon for a kid.

## Visual vocabulary
- **Triangle of three boxes** (the core figure): rounded boxes 200 × 140, white fill, 4 px border `#333`, value at
  72 px (or "a", "b", "c" in italics when generic), centres a = (960, 260), b = (720, 560), c = (1200, 560). Edges a–b,
  b–c, c–a as 6 px lines between box edges, each with an edge pill at its midpoint ("lcm = 72", 44 px): a–b pill at
  (790, 400), c–a pill at (1130, 400), b–c pill at (960, 560) (on the b–c line, which runs x 820–1100 at y = 560).
  An edge lit green `#21c45d` = that pair's LCM is 72; red `#ef4343` = it isn't. It is a plain triangle; no angle or
  length is meant (don't add marks).
- **Score chips** (sol1): circle r = 44 under each box (a chip at (960, 380), b at (720, 680), c at (1200, 680) when the
  triangle is up; in the strip layout below, cells instead). Twos chips purple `#7b61ff`, threes chips green `#0cc281`,
  digit white 56 px. "On top" (score = top power) gets a gold ring `#f59e0b`.
- **Strips** (pattern lists): a strip = three cells 84 × 70 in a row (the scores of a, b, c), 48 px digits; top-power
  cells gold-tinted, the one below-top cell purple (twos) or green (threes).
- **Divisor table** (sol2): 4 columns × 3 rows, cell 150 × 110, columns = 2⁰ 2¹ 2² 2³ at x = 690, 860, 1030, 1200,
  rows = 3⁰ 3¹ 3² at y = 300, 430, 560. Values row 1: 1 2 4 8; row 2: 3 6 12 24; row 3: 9 18 36 72. Headers 2⁰…2³ and
  3⁰…3² at 44 px. "Full 8" column (8, 24, 72) purple tint, "full 9" row (9, 18, 36, 72) green tint; 72 gold.

## Scenes
- **intro** (from frame 0, no question card yet). L1: left half: two boxes "a", "b" (x = 330, 630, y = 400) joined by
  one green edge "lcm = 72"; under it a big counter "35 pairs" (64 px). L2: right half: the triangle figure scaled 0.7
  centred at x = 1350 with all three edges pulsing "72", a big "?" in the middle and a pill "More or fewer than 35?".
- **question**: full question card (prompt + choice chips 54, 63, 70, 84, 108) by ~8 s. L3 "Hi, I'm Vantee.": no change.
- **asked**: L1 triangle a, b, c; the three edges light one at a time (a–b, b–c, c–a) with "lcm = 72" pills. L2 fill
  the boxes 72, 8, 9: edges stay green (lcm(72,8) = 72, lcm(8,9) = 72, lcm(9,72) = 72); then a and b swap
  (step, not tween) to 8, 72, 9, edges still green, tag "a different triple".
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-split**: L1 factor 72 = 2³ × 3² (KaTeX 64 px, top). L2 row `a | lcm(a, b) = 72` → "a, b, c all divide 72".
  L3 example row `lcm(8, 18) = lcm(2³·3⁰, 2¹·3²) = 2³·3² = 72`, with the kept bigger power of each prime circled.
  L4 two rule chips: "every pair: someone has 2³", "every pair: someone has 3²". L5 split the board into two lanes,
  "2s" (purple, left) and "3s" (green, right) with a big "×" between them.
- **sol1-twos**: triangle with purple score chips. L1 chips show "?" then example scores. L2 set a = 1, b = 2, c = 3:
  the a–b edge turns red. L3 its pill reads `max(1, 2) = 2 → 2² only` in red. L4 boxed rule "At most one score below 3".
  L5 strip (3, 3, 3) appears at left (x ≈ 330, y = 300) with "1". L6 three columns "a below", "b below", "c below"
  at x ≈ 760, 1110, 1460, each grows three strips (y = 300, 390, 480) with the low cell stepping 0, 1, 2; counter
  "3 × 3 = 9". L7 total `1 + 9 = 10` (gold).
- **sol1-threes**: same layout in green: (2, 2, 2) then 3 columns × 2 strips (low cell 0, 1); L2 `3 × 2 = 6`;
  L3 `1 + 6 = 7`.
- **sol1-answer**: L1 a 10 × 7 grid of small cells (cell 60, step 70; x from 610 to 1240, y from 240 to 660): columns =
  the 10 twos strips (tiny), rows = the 7 threes strips. L2 highlight one column (3, 3, 0) and one row (2, 0, 2); their
  cell glows. L3 the cell pops out a card: a = 2³·3² = 72, b = 2³·3⁰ = 8, c = 2⁰·3² = 9 → (72, 8, 9). L4 the strong
  beat: `10 × 7 = 70`, choice C chip turns green, chime at line end.
- **sol2-pigeon**: L1 divisor table appears (12 cells). L2 every cell except 72 gets a small tag.
  L3 tint the "full 8" column and the "full 9" row. Tags: every cell outside the 8 column says "no 8"
  (1 2 4 3 6 12 9 18 36); the two cells in it below 72 (8, 24) say "no 9". Only 72 has no tag.
  L4 two bins "misses the 8", "misses the 9" (x = 760, 1160, y = 700); tokens a, b, c drop in. L5 two tokens land in
  the same bin (circled). L6 their pair pill: "lcm misses it too" in red, then the 72 cell pulses gold: "someone = 72".
- **sol2-cases**: three rows left (x from 160), y = 250, 420, 590, total at y = 760.
  L1 `(72, 72, 72)` → "1". L2 `(72, 72, ?)`: ? steps through the 11 other divisors (1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36).
  L3 "× 3 spots = 33". L4 `(72, ?, ?)`. L5 chips 8, 24 (purple, "has 8"). L6 chips 9, 18, 36 (green, "has 9").
  L7 a 2 × 3 mini grid of pairs (8,9) (8,18) (8,36) (24,9) (24,18) (24,36) → "6 × 2 orders = 12". L8 "× 3 spots = 36".
  L9 total `1 + 33 + 36 = 70` green. L10–11 side note card: "2 primes → pigeonhole works; 3 primes → go prime by prime".
- **traps**: four red trap cards (2 × 2, cards 760 × 230 at (520, 330), (1400, 330), (520, 600), (1400, 600)), one per
  line group, each with its sum: A `54 = 9 × 6` (strip list with the (3,3,3) strips crossed out); B `63 = 9 × 7`
  (only the twos' (3,3,3) crossed); E (L3–4) `108 = 12 × 9`, with `12 = 3 × 4` and the (3,3,3) strip shown 3 times
  with a "×3" badge; D `84 = 12 × 7`. Each card ends with a red ✗ stamp. Choice C stays the only green one.
- **variant**: L1 triangle with all three edge pills "lcm = 100". L2 `100 = 2² × 5²`.
- **try2**: pause card, `<Countdown seconds={5}>`, variant still visible.
- **variant-answer**: L1 strips for 2s: (2,2,2) + 3 columns × 2 → `1 + 3 × 2 = 7`. L2 same for 5s: `7`. L3 `7 × 7 = 49`
  green with chime at line end. L4 check row `1 + 24 + 24 = 49` (small labels: "three 100s", "two 100s", "one 100").
- **recap**: L1 rule card "For each prime, at least two of the three numbers reach the top power." L2 formula chip
  `1 + 3 × (top power)` per prime, then `×`. L3 SignOff.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280 × 720)
Chip "AMC 10 Practice". Hook "More Than 35?" at 96 px (left half, two lines: "More Than" / "35?", "35?" in purple).
Figure on the right half: the triangle of three boxes a, b, c (box 170 × 120, centres (930, 210), (760, 500),
(1100, 500)) with all three edges green and each pill "lcm 72". No 70, no choice row, no captions.
