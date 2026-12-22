# Builder brief: 2026-12-22-lamps-flipped-by-squares

Question `amc_practice_amc10_number_theory_template:c2-024` (AMC 10, level 4): lamps 1–100, all off; for each perfect
square m = 1, 4, …, 100 flip every multiple of m. How many are on? Answer **67 (choice D)**. Lamp n is flipped once per
square divisor of n; those are the squares dividing its **square part** (biggest square factor); the count is odd only
for square parts 1, 16, 81. Count: square part 1 = 61 (100 − 39, inclusion-exclusion), square part 16 = 5
(16, 32, 48, 80, 96; NOT 64), square part 81 = 1. Variant: 50 lamps → **34** (31 + 3). `verify.py` brute-forces both and
asserts every number in the narration. 60 narration lines, `caption_digits: true`. App-first (`"mp4": "pending"`): no full render.

Hook pattern: **real-world setup** (assigned), 2 lines: lamps in a row + a helper flipping switches.
Title: "100 Lamps, a Locker Puzzle Twist | AMC 10 Number Theory" (55 chars). **Thumb hook: "Think It's 10?"**
Pairs considered: (1) chosen (names the famous puzzle people search, "lamps" + "locker"; trap rides on the thumb);
(2) "100 Lamps, Flipped by Squares | AMC 10 Number Theory" / "Which Stay On?" (no searchable puzzle name);
(3) "Think It's 10? 100 Lamps | AMC 10 Divisors" / "Squares Flip Them" (trap in title, weaker thumb);
(4) "How Many Lamps Stay Lit? | AMC 10 Number Theory" / "Only Squares Flip" (vague);
(5) "Not the Locker Puzzle Answer! | AMC 10 Number Theory" / "Not 10!" (thumb hints the answer is not 10, too negative).
Chosen beats (2): "locker puzzle" is what parents/kids type, and "Think It's 10?" names the real trap (choice A).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />` on the last recap line.

## Global look
- The "figure" = **the lamp strip**: 100 lamps as a 10 × 10 grid of small bulbs (circle r ≈ 26 px, pitch 68 px, grid
  origin x ≈ 330, y ≈ 150, so it spans x 330–942, y 150–762). The bulbs carry NO printed numbers (they could not be
  48 px); every lamp the voice names gets a 48 px number callout pointing at its bulb (lamp n = row ⌊(n−1)/10⌋, column (n−1) mod 10).
  Off = grey `#d6d6d6` outline; on = warm yellow `#ffd23f` fill with soft glow. Right panel (x 1000–1880) for maths rows.
- Colours: square part 1 = primary green `#0cc281`; square part 16 = secondary purple `#7b61ff`; square part 81 = orange
  `#ff9f1c`; trap cards red `#ef4343`; correct = success `#21c45d`.
- Keep everything above y ≈ 860 (captions).
- Line numbers in this brief are 0-based (as in `at(scene, i, t)`).
- **Never show 67 before sol1-count line 10 ("Sixty-one plus five plus one…")**. Never show the full lit pattern of all
  100 lamps before sol1-count line 9 (a viewer could count it). Never show 61 before sol1-count line 9, 39 before line 8.
  Never show 34 before variant-sol line 3. The pause cards show only the question + choices.
- Never animate all 10 rounds of flipping with the end state visible before the answer; in the intro only show round 1
  (all on) and round 4 starting (see below).

## Scenes
- **intro** (0:00, ≤ 8 s): the 10 × 10 lamp grid on screen from frame 0, all off. Line 0: a small "hand"/cursor chip
  "helper" sweeps along row 1; lamps light one by one for the m = 1 round (all 100 turn on quickly, left to right, row
  by row, ~1.5 s). Line 1: the multiples of 4 blink off (25 lamps) then freeze with a big "?" badge (the end state is
  NOT shown). Do not proceed past the m = 4 round.
- **question**: grid shrinks left (scale ~0.75); right panel shows the question text and a round chip row
  `1, 4, 9, 16, 25, 36, 49, 64, 81, 100` (48 px chips) — line 1 highlights the chips in turn. Line 2: chip "4" active,
  the 25 multiples of 4 pulse. Line 3: tiny off ↔ on toggle icon. Lines 4–5: choice row A 10 · B 61 · C 66 · D 67 · E 68
  (`Choices`), each chip pops as named. Line 6: name line (no extra visual).
- **asked**: line 0 "odd number of flips → ON" rule card (ON in yellow). Line 1: `flips(n) = # of perfect squares dividing n`.
  Line 2: goal card "count lamps with an ODD number of square divisors".
- **try1**: pause card, question + choices visible, `<Countdown seconds={5}>`.
- **sol1-split**: line 0 lamp 12 callout: squares 1 and 4 tick in. Line 1: "2 flips → off",
  lamp 12 grey. Line 2: definition row `n = (biggest square) × (rest)`, label the first box "square part". Line 3:
  `12 = 4 × 3`, `48 = 16 × 3` (square part boxed: 4 in plain text colour, 16 in purple). Line 4: "rest = 3: no square factor except 1" — 3 underlined.
  Line 5: rule card `flips(n) = # squares dividing its square part`.
- **sol1-table**: a 2 × 5 table of the ten square parts 1, 4, 9, …, 100, each cell with its square divisors listed small
  (≥ 48 px for the count badge). Line 1: cells 4, 9, 25, 49 get "2" badges (lists {1,4}, {1,9}, {1,25}, {1,49}).
  Line 2: 16 → {1,4,16} "3", 81 → {1,9,81} "3" (badges purple / orange). Line 3: 36 → {1,4,9,36}, 64 → {1,4,16,64},
  100 → {1,4,25,100} "4" each; 1 → {1} "1" (green). Line 4: the odd cells 1, 16, 81 glow; the others dim. Rule card
  "ON ⇔ square part is 1, 16 or 81".
- **sol1-count**: right panel three running groups.
  Line 0: purple row `16 × 1, 2, 3, 5, 6` → `16, 32, 48, 80, 96` (5 lamps) — those 5 lamps light purple on the grid.
  Line 1: `16 × 4 = 64` appears then gets a red strike: "square part = 64"; lamp 64 stays grey.
  Line 2: orange `81` — lamp 81 lights orange.
  Line 3: green "square part 1 = no square > 1 divides it". Line 4: "count the others, subtract".
  Line 5: chips 4, 9, 25, 49; ghost chips 16, 36, 64, 81, 100 with small arrows "= multiple of 4 / 9".
  Line 6: rows `÷4: 25`, `÷9: 11`, `÷25: 4`, `÷49: 2` (each as the voice says it).
  Line 7: overlap chips `36 = 4·9`, `72 = 4·9·2`, `100 = 4·25` (red "counted twice").
  Line 8: `25 + 11 + 4 + 2 − 3 = 39`. Line 9: `100 − 39 = 61`; the 61 green lamps light.
  Line 10: `61 + 5 + 1 = 67`, Answer badge **D 67** with chime at END of line. Only now the full lit grid is visible.
- **sol2** (pairing): Line 1: lamp 72 callout, `72 = 36 × 2`, squares 1, 4, 9, 36 as four tokens in a row.
  Line 2: arcs pair 1–36 and 4–9, each arc labelled "× = 36". Line 3: "all paired → even → OFF" (lamp 72 grey).
  Line 4: lamp 48, `48 = 16 × 3`, tokens 1, 4, 16; arc 1–16 "× = 16". Line 5: token 4 loops to itself
  (`4 × 4 = 16`), lonely token glows → "odd → ON" (lamp 48 yellow). Line 6: rule "square part = (perfect square)²".
  Line 7: `1 × 1 = 1`, `4 × 4 = 16`, `9 × 9 = 81` (the same three colours as sol1). Line 8: "When to pick it" card: "many lamps".
- **traps**: one red card per choice, the correct D greyed aside.
  A 10: lines 0–2: "locker puzzle: every number flips → only squares stay on"; then lamp 2 callout "flipped by 1 only → ON",
  "2 is not a square" ✗.
  B 61: line 3: "only square part 1" with 16-group (5) and 81 (1) shown missing.
  C 66: line 4: `61 + 5 = 66`, lamp 81 missing.
  E 68: lines 5–6: `61 + 6 + 1 = 68` with 64 included; then `1, 4, 16, 64 | 64` → "4 flips → OFF", lamp 64 grey.
- **variant**: 5 × 10 grid of 50 lamps (all off), chips 1, 4, 9, 16, 25, 36, 49. Question card "50 lamps: how many on?".
- **try2**: pause card, variant question visible, `<Countdown seconds={5}>`.
- **variant-sol**: line 0 `16, 32, 48` (purple), "81 > 50" crossed. Line 1 rows `÷4: 12`, `÷9: 5`, `÷25: 2`, `÷49: 1`.
  Line 2: `36` counted twice; `12 + 5 + 2 + 1 − 1 = 19`. Line 3: `50 − 19 = 31`, `31 + 3 = 34` → green badge **34**.
- **recap**: key idea card "flips = squares dividing the square part", "ODD ⇔ square part = (perfect square)²"; SignOff on line 2.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook **"Think It's 10?"** at 96 px, "10" in red `#ef4343`. Figure: a big row of 10 bulbs numbered
1–10 (numbers ≥ 48 px), in their TRUE final states: on = 1, 2, 3, 5, 6, 7, 10; off = 4, 8, 9 (asserted in verify.py), plus
a small chip strip "flip by 1, 4, 9, 16, …". No 67, no choice row, no captions. (Lamps 4 and 9 being off while
squares, and 2 being on, quietly shows the "squares stay on" idea is wrong.) Check at 0.25 scale.
