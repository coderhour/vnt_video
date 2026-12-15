# Build brief: 2026-12-14-two-clue-digits

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-302` (difficulty 5). Answer **90** (third choice,
index 2). Variant (same two clues + the number is odd) answer **50**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (publish spacing, keep visuals different):** `2026-11-19-2a3b4c-by-9` (digit strip + divisibility count) and
`2026-11-18-palindromes-by-11` (palindromes and 11). Do NOT reuse the 2a3b4c grey/purple six-tile strip look or its number
line; use the four-slot "scale/split" look below.

**No figure.** The bank has no SVG. Visuals = four digit slots, two "split" brackets, equation rows. Nothing drawn to
scale, so no off-scale concern.

Bank prompt (verbatim on the question card): "A four-digit number \(ABCD\) has \(A + B = C + D\) and is divisible by
\(11\). How many such numbers are there?"
Choices (in this order): 45, 81, 90, 99, 100.

Hook pattern: **direct challenge** ("Bet you can't count every match!"), character Lev (on screen as a small name tag
"Lev's clues" only, no avatar needed). No size claim, no method named, no choice ruled out.

## LETTER COLLISION (most important rule)
The digits are A, B, C, D and choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- Choice row: five value chips **without letters** (no A–E labels anywhere).
- Reveal highlights the **90** chip by value.
- In equations A, B, C, D are always the digits: italic, brand secondary `#7b61ff`.

## TTS notes
- "A, B, C, D", "A, B, B, A", "zero, five, five, zero", "one, zero, zero, one" are read with commas on purpose. If
  `--check` hears "a"/"be"/"see"/"the" for a letter, reword minimally (e.g. "the digit A") and list the change.
- "zero seven" (traps L3–L4) = the front pair 07; if TTS says "oh seven" that's fine.
- "plus, minus test" (sol2 L1, L6): the comma is a short pause, keep it.
- "minus eighteen" in sol2 L4 is a negative number, show `−18`.

## Global rules
- Before sol1-match L2 never show `B = C`, `A = D`, the pattern A B B A, the word "palindrome" or any example number
  like 1221. Pre-pause scenes (intro, question, asked, try1) show no example numbers at all and no "even/odd".
- Never show 90, a ✓ on the 90 chip, or `9 × 10` before sol1-count L3 (L3 shows `9 × 10 =` with an empty box; 90 lands
  on L4 "Ninety!"). Chime at the end of L4.
- Never show the variant's answer 50, `5 × 10`, or the odd list 1, 3, 5, 7, 9 before variant-answer. The variant and
  try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `1/2` or `\dfrac`, never `\tfrac`.
- Never write a chained false equation; one equation per row. No "mod", no "≡".
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Full question card AND the choice row must be on screen by ~8 s (question L1–L2 at the latest; see below).

## Shared visual: the four slots
Four tall rounded slots in a row (~150 px wide, 190 px tall, 24 px gaps), white with a purple outline, letters A B C D in
purple italic. Two kinds of brackets used throughout:
- **Clue-one bracket** (teal `#0cc281`): a cap over A B and a cap over C D, joined by an `=` sign: "A + B = C + D".
- **Eleven-test bracket** (amber `#f5a623`): arcs UNDER the slots joining A–C and B–D (crossing pattern), labels `A + C`
  and `B + D`.
Slots reused at scale ~0.6 top-left (x ≈ 160–700, y ≈ 110) in every solution scene.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the four slots big, center, each with a shimmering "?" under the letter; a "Lev's clues" tag top-left with two
empty clue cards "Clue 1", "Clue 2" (blank text). On "Bet you can't count every match!" a pill "Count them all?" pops.
Numbers: 4 (the "four-digit" tag under the slots, optional). Nothing else.

### question, 4 lines
Slots slide up to scale 0.75 (y ≈ 200); the full prompt card appears under them on L1 ("Hi, I'm Vantee."), and the
choice row (45, 81, 90, 99, 100, no letters) appears at the same time, dimmed, so both are on screen by ~5 s.
- L2: highlight "four-digit number ABCD" in the prompt; slots pulse left to right.
- L3: clue cards fill: "Clue 1: A + B = C + D" (teal bracket draws on the slots), "Clue 2: divisible by 11". Numbers: 11.
- L4: the choice chips light up one by one as each value is said. Numbers: 45, 81, 90, 99, 100.

### asked, 3 lines
Right panel "What we know".
- L1: teal bracket on the slots; row "first two digits: same sum as last two".
- L2: amber eleven-test bracket draws (A–C, B–D arcs); row "Test for 11: (1st + 3rd) and (2nd + 4th)".
  Numbers: 11, 1, 3, 2, 4 (as ordinals in the row).
- L3: row "the two sums differ by a multiple of 11 (0 counts)"; then row "first digit ≠ 0" (A slot gets a small "≠ 0" tag).
  Numbers: 11, 0.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible, calm.

### sol1-splits (chapter "Solution 1: two fair splits"), 5 lines
Slots top-left. Two "balance" pans (simple seesaws) on the right: top seesaw = clue one (teal), bottom = eleven test (amber).
- L1: top seesaw: left pan "A + B", right pan "C + D", level. Row: `total = (A + B) + (C + D)` then a tag "two equal
  halves → total is even". No numbers.
- L2: bottom seesaw: left pan "A + C", right pan "B + D". No numbers.
- L3: rows `A + C ≤ 9 + 9 = 18` and `B + D ≤ 18`; then three option chips "differ by 0", "differ by 11",
  "differ by 22" with 22 struck red and a tag "22 > 18". Numbers: 9, 18, 0, 11, 22.
- L4: bottom seesaw tips with an "11" gap tag; pans tagged "odd" and "even"; row "odd + even = odd". Numbers: 11.
- L5: the row turns into "total: odd?" with a red ✗ against the green "total is even" from L1; strike the "differ by 11"
  chip; bottom seesaw levels: `A + C = B + D`. Numbers: 11.

### sol1-match, 7 lines
Both seesaws level, side by side.
- L1: highlight "A + B" (top) and "A + C" (bottom), both tagged "half the total". No numbers.
- L2: the A's fade/cancel → big row `B = C`; on the slots, B and C get the same color fill (purple). First allowed moment
  for `B = C`.
- L3: highlight "C + D" and "B + A" → row `D = A`; A and D slots get the same teal fill.
- L4: the slots now read `A B B A` (C relabelled B, D relabelled A, with a mirror-line through the middle); word chip
  "palindrome". No numbers.
- L5: row `A + B = B + A` with a green ✓ "always". No numbers.
- L6: row `ABBA = 1001 × A + 110 × B` (place value: optional small place-value labels 1000, 100, 10, 1 above the slots
  appearing as part of this row). Numbers: 1001, 110 (the place labels are part of it, fine).
- L7: rows `1001 = 11 × 91` and `110 = 11 × 10`, both with green ✓; tag "both multiples of 11". Numbers: 1001, 11, 91, 110, 10.

### sol1-count, 4 lines
- L1: A slot (both A slots linked) shows a digit wheel 1…9; label "9 choices". Numbers: 1, 9.
- L2: B slots show a wheel 0…9; label "10 choices". Numbers: 0, 9, 10.
- L3: row `9 × 10 =` with an empty answer box. Numbers: 9, 10.
- L4: box fills `90` (big pop), the 90 chip in the choice row turns green ✓, chime at line end. Numbers: 90.

### sol2 (chapter "Solution 2: the doubling trick"), 6 lines
Slots top-left with `+ − + −` signs popping above A, B, C, D (A +, B −, C +, D −).
- L1: row `A − B + C − D` and tag "a multiple of 11". Numbers: 11.
- L2: row `A + B = C + D` (teal), arrow down to row `A − D = C − B`. No numbers.
- L3: regroup animation: `A − B + C − D` → `(A − D) + (C − B)`; the (A − D) bracket morphs into (C − B) → row
  `2 × (C − B)`. Numbers: 2.
- L4: a number line from −18 to 18 with only −18, 0, 18 labelled; tag "even". Numbers: −18, 18.
- L5: ticks −11 and 11 appear on the line in red with tag "odd", struck; 0 glows green; rows `B = C` and `A = D`.
  Numbers: 11, −11, 0.
- L6: "When to use it" pill: "plus, minus test → look for a difference that doubles". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (100): row `10 × 10 = 100` with tag "first digit 0 too?"; then the slots show `0 5 5 0` with the first 0 red,
  tag "not four digits"; strike the `10 × 10 = 100` row. Numbers: 100, 10, 0, 5.
- L2 (99): front pair counter "01, 02, …, 99" → row "front pairs 1 to 99: 99". Numbers: 99, 1.
- L3: slots `0 7 7 0` with the 0 red; then "10 to 99" in green (it is 90 pairs, but don't say/show 90 here, it isn't
  spoken). Numbers: 0, 7, 10, 99.
- L4 (81): row `9 × 9 = 81` with tag "middle digit ≠ 0?". Numbers: 81, 9.
- L5: slots `1 0 0 1` green; rows `1 + 0 = 0 + 1` and `1001 = 11 × 91`; strike the `9 × 9 = 81` row.
  Numbers: 1, 0, 1001, 11, 91.
- L6 (45): row `90 ÷ 2 = 45`, with a picture of two number cards joined as "number ↔ reverse". Numbers: 90, 2, 45.
- L7: slots `A B B A` with a mirror flip animation that lands on itself; tag "its own reverse"; strike the `90 ÷ 2 = 45`
  row. No numbers.
(verify.py checks every trap number as spoken.)

### variant (chapter "Your turn: an odd twist"), 2 lines
Fresh four slots (green outline this time), clue cards "A + B = C + D" and "divisible by 11".
- L1: both clue cards. Numbers: 11.
- L2: third clue card "the number is odd" + "How many?". No numbers, no choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Odd twist: the answer"), 4 lines
- L1: slots become `A B B A`. No numbers.
- L2: last slot (A) highlighted "odd"; its wheel shows 1, 3, 5, 7, 9; the first slot mirrors it. Numbers: 1, 3, 5, 7, 9.
- L3: row `5 × 10 =` with empty box. Numbers: 5, 10.
- L4: box fills `50`, green badge, chime at line end. Numbers: 50.

### recap (chapter "Recap"), 3 lines
- L1: card "Line up the 11 test with the other clue: they force digits to match." Numbers: 11.
- L2: card "Then count only the free choices" with the slots `A B B A` and the two free digits glowing. No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep playing with digits!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Bet You Can't Count Them"**. Figure: the four purple slots `A B C D` with the teal
`A + B = C + D` bracket and a "÷ 11" badge. Never 90, no A B B A pattern, no "palindrome", no choice row.

## Title + thumb-hook options (picked #1)
1. `A+B = C+D, Divisible by 11: How Many? | AMC 8 Number Theory` (59) · thumb "Bet You Can't Count Them"
2. `ABCD: A+B = C+D, Divisible by 11 | AMC 8 Number Theory` (54) · thumb "Two Clues, One Count"
3. `A+B = C+D and a Multiple of 11 | AMC 8 Number Theory` (52) · thumb "How Many Fit Both?"
4. `Both Clues at Once: A+B = C+D, ÷11 | AMC 8 Digits` (49) · thumb "Can You Count Them?"
5. `Four Digits, Two Clues, One Count | AMC 8 Number Theory` (55) · thumb "Sums Match, ÷ 11?"
