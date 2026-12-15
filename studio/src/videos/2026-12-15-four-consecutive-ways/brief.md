# Builder brief: 2026-12-15-four-consecutive-ways

Question `amc_practice_amc10_number_theory_template:c4-067` (AMC 10, level 5): for how many n with 1 ≤ n ≤ 100 can n be written
as a sum of one or more consecutive positive integers in exactly 4 ways? (A single number counts as one way.)
Choices A 17, B 21, C 23, **D 25** (correct_index 3), E 29.
The 25 numbers: 15 21 27 30 33 35 39 42 51 54 55 57 60 65 66 69 70 77 78 84 85 87 91 93 95.
Variant: exactly 3 ways, 1 ≤ n ≤ 100 → **9** (9 18 36 72 · 25 50 100 · 49 98).
`verify.py` brute-forces every run for n ≤ 100 and asserts every number below. 60 lines, `caption_digits: true`.
Hook pattern: **which is bigger / guess first** (as assigned): "Fifteen or sixteen: which has more ways…?" (answered in sol1-list line 4).
Not a duplicate: related older videos (`2026-10-30-consecutive-sums`: which n have NO 2+-term run; `-consecutive-sum-150`,
`-consecutive-sum-2025`: longest/shortest run) ask different questions; this one is "count n with exactly 4 runs = odd part with 4 divisors".

Line refs below are `scene[i]` (i = index inside the scene, as in `at(scene, i, t)`).

## Packaging
- Title: `Consecutive Sums in Exactly 4 Ways? | AMC 10 Number Theory` (58 chars). Pairs considered:
  1. "Consecutive Sums in Exactly 4 Ways?" / thumb "15 or 16?"  ← chosen
  2. "Exactly 4 Ways to Be a Consecutive Sum?" / "15 or 16?" (62 chars: too long)
  3. "15 or 16: Which Has More Consecutive Sums?" / "Exactly 4 Ways?" (65 chars, and the hook duel reads weaker as text than as a picture)
  4. "Which Numbers Split 4 Ways Into Runs?" / "15 Beats 16?" ("runs" is not a search word)
  5. "Sum of Consecutive Integers, Exactly 4 Ways" / "15 or 16?" (66 chars)
  Chosen over #2: same promise and search words ("consecutive sums", "4 ways") in ≤ 60 chars; the 15-vs-16 duel lives in the thumb.
- **Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook **"15 or 16?"** (96 px; "16?" in error red `#ef4343`).
  Figure: left, a green block staircase of 4 + 5 + 6 (rows of 4, 5, 6 unit squares, left-aligned, a big "15" above it);
  right, a purple dashed outline of an empty staircase with a big "16" above and a "?" inside. No 25, no choice row, no
  "odd divisors". Shares no word with the title.
- meta.json description has a `CHAPTERS` placeholder line: replace it with tts.py's chapter lines.

## Global rules
- Never show 25 (or highlight D) before `sol1-count[3]` ("The answer is twenty-five!"). The plain choice row in `question[4]` is fine.
- NO running counter on the 1–100 board: a counter would pass through 23 (choice C) and 17/21 unspoken. Show the sum as terms
  "17 + 6 + 2" building up, and "= 25" only on `sol1-count[3]`. Same in sol2-tally: "3 + 3 + 8 + 11", "= 25" on `sol2-tally[4]`.
- Never show the rule "ways = odd divisors" before `sol1-pairs[5]`. Never show 16's single way before `sol1-list[4]` (intro is a pure guess).
- Variant: the count "9" not before `variant-answer[3]`; the try2 pause card shows only the variant question.
- Colours: odd sides/odd parts = primary `#0cc281`; even sides = secondary `#7b61ff`; traps/failures `#ef4343`; correct `#21c45d`.
- Captions show digits (`caption_digits`); keep "p × q" and "p³" in KaTeX on screen when spoken as "p times q", "a prime cubed".

## Scenes

**intro** (chapter "The question"). From frame 0: two big number cards "15" and "16" side by side (≥ 160 px), "or" between them,
small subtitle "sum of consecutive numbers: more ways?". [1] a "Guess!" pill pops under the cards. No runs shown.

**question**. [0] name line (cards shrink to top-left). [1]–[3] question card in full: "For how many n with 1 ≤ n ≤ 100 can n be
written as a sum of one or more consecutive positive integers in exactly 4 ways? (A single number counts as one way.)" — up by ~8 s.
[4] choice row A 17 · B 21 · C 23 · D 25 · E 29, each choice highlighted as read.

**asked**. Mark-sweep "exactly 4 ways" and "1 ≤ n ≤ 100"; side example "15 = 7 + 8 ← one run". Goal pill "count n with exactly 4 runs".

**try1** pause, `<Countdown seconds={5}>`, question card + choices still visible.

**sol1-list** (chapter "Solution 1: Staircases"). Left column "15", right column "16".
[1] rows appear: `15`, `7 + 8`, `4 + 5 + 6`. [2] `1 + 2 + 3 + 4 + 5`, then badge "4 ways" (green) under 15.
[3] under 16: `7 + 8 = 15` and `8 + 9 = 17`, with a small number line 15 · 16 · 17 where an arrow hops 15 → 17 over 16 (16 ringed red).
[4] `16` alone, badge "1 way" (purple). The hook answer: 15 wins.

**sol1-stair**. Block staircase, unit square ~60 px, origin left at x≈300, y≈300: rows of 4, 5, 6 green squares (left-aligned),
each row labelled 4, 5, 6 at the left. [1] a purple copy rotates 180° and slides in from the right so its rows (6, 5, 4) sit
flush right of the green rows: every row is now 10 squares. [2] outline the 3 × 10 rectangle; labels "3 rows" (left) and
"10" (top). [3] "10 = 4 + 6" under the top label (first + last), then KaTeX `2 \times 15 = 3 \times 10 = 30`.
Check: the rectangle really is 10 wide in every row (4+6, 5+5, 6+4).

**sol1-parity**. Keep the rectangle small top-left. Right panel KaTeX rows, one per line:
[0] `2n = \text{rows} \times \text{row length}`.
[1] `\text{row length} = \text{first} + \text{last} = 2\times\text{first} + (\text{rows}-1)`; with the example `10 = 2\times4 + (3-1)`.
[2] `\text{rows} + \text{length} = 2\times\text{first} + 2\times\text{rows} - 1` → tag "even − 1 = odd" (example 3 + 10 = 13).
[3] two chips "odd" / "even" on the rectangle's sides (3 odd green, 10 even purple); "rows = short side" (3 < 10).

**sol1-pairs**. [0] table for 2n = 30: rows `1 × 30`, `2 × 15`, `3 × 10`, `5 × 6`, odd factor green, even purple.
[1] each row gets a green check and an arrow to its run: `15`, `7 + 8`, `4 + 5 + 6`, `1 + 2 + 3 + 4 + 5` (optionally the 5 × 6
row redraws as staircase 1..5 + flipped copy = 5 rows of 6). "4 runs" badge.
[2] table for 2n = 32: `1 × 32`, `2 × 16`, `4 × 8`. [3] `2 × 16` and `4 × 8` get red ✗ "even × even"; `1 × 32` green ✓ → `16`. "1 run".
[4] arrow from each green odd side to the list "odd divisors of 15: 1, 3, 5, 15" (1 ↔ 1×30, 3 ↔ 3×10, 5 ↔ 5×6, 15 ↔ 2×15).
[5] the rule card (strong motion beat, shotcraft card): **"ways = number of odd divisors of n"**; under it "15: 1, 3, 5, 15 → 4".

**sol1-shape**. [0] "need: exactly 4 odd divisors". [1] odd-part machine: `60 → 30 → 15` with "÷2" arrows; label "odd part = 15".
[2] KaTeX `p \times q` (p, q different odd primes), example `15 = 3 \times 5`: divisors 1, 3, 5, 15.
[3] `p^3`, example `27 = 3^3`: divisors 1, 3, 9, 27. [4] red card `3 \times 3 \times 5 = 45`: 1, 3, 5, 9, 15, 45 → "6".

**sol1-count**. A 10 × 10 board 1–100 (cell ~56 px, left half of the stage, top ≤ y 140, bottom ≤ y 840).
[0] light up the 16 odd p×q numbers (15 21 33 35 39 51 55 57 65 69 77 85 87 91 93 95) in green one by one, then 27 in
green with a small "p³" tag; term chip "17". [1] doubling arrows m → 2m: 30 42 54 66 70 78 light purple (54 from 27); chip "+ 6".
[2] 60 and 84 light amber/teal (third colour, not red); chip "+ 2"; then a ghost "15 × 8 = 120" falls off the board edge, red ✗.
[3] "17 + 6 + 2 = 25" with `Answer` (chime at line END), choice D highlights green.

**sol2-middle** (chapter "Solution 2: Middle number"). [0] `4 + 5 + 6 = 3 × 5` with 5 circled as "middle".
[1] three tiles "5 5 5" → the left one gives 1 to the right one → "4 5 6" (one step at a time, no invalid in-between values).
[2] fifteen tiles each "1" in a row (tile ~64 px, row centred, fits 1880). [3] they relabel outward from the centre tile:
−6 … 0 … 8 (centre tile = 1), shown on a number line. [4] pairs −6/6, −5/5, … −1/1 link with arcs and fade, 0 fades; 7 and 8
stay and glow green: `7 + 8 = 15`. [4]–[5] small note "odd divisor 15 → 7 + 8".

**sol2-tally**. Ladder table, columns "× 1", "× 2", "× 4" (cells ≤ 100 green, > 100 greyed out with red strike):
[0] 15 → 15, 30, 60 (120 struck) "3". [1] 21 → 21, 42, 84 (168 struck) "3". [2] rows 27, 33, 35, 39 → m, 2m (4m struck) "2 each = 8".
[3] one row listing the eleven odd parts 51 55 57 65 69 77 85 87 91 93 95 (doubles > 100) "11".
[4] "3 + 3 + 8 + 11 = 25" (second, smaller confirm; no chime needed or a soft one at line end).

**traps** (chapter "Common traps"). One red trap card per line, each with its sum; the 25-number board small on the right.
[0] "A: 17 = odd numbers only" — the 8 even cells (30 42 54 60 66 70 78 84) flash, arrow "30 → odd part 15".
[1] "C: 23 = 25 − 2" — 27 and 54 flash red, tag `27 = 3^3`. [2] "B: 21 = 25 − 4" — 27, 54, 60, 84 flash red.
[3] "E: 29 = 25 + 4" — ghost cells 45, 63, 75, 99 added in red. [4] each of those ✗ with "6 odd divisors"
(45: 1, 3, 5, 9, 15, 45).

**variant** (chapter "Your turn"). Card: "How many n with 1 ≤ n ≤ 100 have exactly 3 ways?"
**try2** pause, `<Countdown seconds={5}>`, variant card only.
**variant-answer**. [0] "3 ways = 3 odd divisors → odd part = p²" (9: 1, 3, 9). [1] odd parts 9, 25, 49 chips.
[2] board/ladder: 9 18 36 72 · 25 50 100 · 49 98 light up in three colour groups. [3] "4 + 3 + 2 = 9" with chime at line end.

**recap** (chapter "Recap", hold 3 keeps the chapter ≥ 10 s). [0] key card: "ways to write n as a sum of consecutive numbers
= number of odd divisors of n" + mini rectangle 3 × 10. [1] `<SignOff start={at('recap', 1, 0.1)} text="Keep exploring!" />`.
