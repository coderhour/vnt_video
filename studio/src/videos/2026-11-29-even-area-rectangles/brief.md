# Build brief: 2026-11-29-even-area-rectangles

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-580` (difficulty 5). Answer **64** (choice D,
index 3). Variant (5 by 5 grid, rectangles with even area) answer **144**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with a `captions` map for lines that say "one"/"zero" as numbers.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A \(4\) by \(4\) grid of small squares is drawn. How many rectangles (squares
count) with sides on the grid lines have an area that is an even number?"
Choices (in this order): A 36, B 50, C 60, D 64, E 70.

Hook pattern: **real-world setup / person** ("Wes traces rectangles along this grid's lines. How many have an even
area?"). No size claim, no choice ruled out, no method named.

Near-twin note: this batch also has three other 4×4-grid rectangle videos (rectangles-dodge-corners, cover-middle-squares,
corner-cut-grid). Keep this one's look distinct: the parity colours (blue/orange lines) and the even/odd buckets are its
signature visuals.

## Off-scale rule
Not applicable: it is a unit grid with no labelled lengths, sums or areas used as a ruler, and nothing on screen before the
pause is near 64. Draw the grid square (it IS a 4×4 grid of squares).

## Global rules
- **By ~8 s** the full question card AND all five choice chips (A–E with values) are on screen: bring both in at the
  start of the `question` scene (on "Hi, I'm Vantee."). Question L4 only highlights each chip as its value is spoken.
- Never show 64, a ✓ on the D chip, "40 + 24" or "100 − 36" before sol1-cases L7. Sol1-cases L6 shows `40 + 24` with no
  result.
- **Pre-pause (intro, question, asked, try1): no method leak.** No line numbers 0–4, no blue/orange line colouring, no
  "10 widths", no 100, no width/height tallies, no 36. The blue/orange colouring first appears in sol2 L4.
- Never show the variant's answer 144, 81 or 225 before variant-answer. The variant and try2 cards show only the variant
  question and a plain 5×5 grid (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use "×", "+", "−", "=" and words. No "mod".
- Answer reveals (sol1-cases L7, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Parity colours: even lines blue `#3b82f6`,
  odd lines orange `#f59e0b` (only from sol2 L4 on).

## Shared visual: the grid
A 4×4 grid of unit squares, ~520 px square (130 px cells), stroke 4 px, dark on light. Upright lines are where widths
live; level lines are where heights live. A "sample rectangle" is a translucent purple `#7b61ff` fill with a thicker
border, snapped to grid lines. Reuse at ~0.7 scale on the left of each solution scene; equations on the right
(x ≈ 900–1860).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 4×4 grid, big, center. On "traces rectangles" one purple rectangle (2 wide × 3 tall, cols 1–2, rows 0–2)
traces itself along the grid lines (pen-draw stroke), then a second one (1 wide × 3 tall, elsewhere) traces in amber, both
with a small "even?" tag (no area numbers). No other numbers. Numbers: none.

### question, 4 lines
Grid slides left (scale 0.7). On L1 ("Hi, I'm Vantee.") the full prompt card and the five choice chips (A 36, B 50,
C 60, D 64, E 70) appear together (by ~8 s).
- L2: highlight "4 by 4 grid of small squares". Numbers: 4.
- L3: highlight "sides on the grid lines", "area that is an even number", "(squares count)". A 1×1 and a 2×2 square
  flash on the grid on "Squares count too". Numbers: none new.
- L4: each chip pulses as its value is said: 36, 50, 60, 64, 70. No chip is singled out.

### asked, 2 lines
Right panel "What we know".
- L1: a 3-wide × 2-tall sample rectangle on the grid with braces "width" and "height" (no numbers on the braces; keep
  them as words), row `area = width × height`, and a tiny "1 by 1" tag on one cell. Numbers: 1.
- L2: row "Want: width × height is even (2, 4, 6, …)". Numbers: 2, 4, 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-widths (chapter "Solution 1: split by the width"), 4 lines
- L1: a "width" bracket hovers over the grid's top edge. Numbers: none.
- L2: the five upright lines glow one after another (no numbering yet); then two of them turn purple and a rectangle's
  left/right sides snap onto them. Numbers: 2, 5.
- L3: a tally table builds row by row as said: `width 4: 1`, `width 3: 2`, `width 2: 3`, `width 1: 4`. For each row,
  briefly slide a bracket of that width across the top through its spots (width 1 hops 4 times). Numbers: 4, 1, 3, 2.
- L4: row `1 + 2 + 3 + 4 = 10 widths`; then the table rotates/copies to the left edge: `10 heights`. Numbers: 1, 2, 3,
  4, 10.

### sol1-parity, 2 lines
- L1: a small parity table: even × even = even, even × odd = even, odd × even = even, odd × odd = odd (words only), with
  the three "even" results in green appearing on "at least one of them is even". Numbers: none.
- L2: the odd × odd row lights orange; example row `1 × 3 = 3` ("odd"). Numbers: 1, 3.

### sol1-cases, 7 lines
Two side-by-side buckets on the right: "Case 1: width even" (left bucket) and "Case 2: width odd, height even" (right
bucket). They never overlap (a rectangle's width is even or odd, so it falls in exactly one).
- L1: bucket 1 header; tally rows `width 2: 3`, `width 4: 1`, then `3 + 1 = 4 even widths` (keep "4 even widths"
  as the result chip). Numbers: 2, 3, 4, 1.
- L2: row `4 × 10 = 40` in bucket 1. Numbers: 10, 4, 40.
- L3: bucket 2 header "width odd → height must be even". Numbers: none new (the word "two" in "Case two" = header "2").
- L4: tally rows `width 1: 4`, `width 3: 2`, result chip `6 odd widths`. Numbers: 4, 1, 2, 3, 6.
- L5: chip `4 even heights` (reuse the even-width chip, turned sideways) and row `6 × 4 = 24` in bucket 2. Numbers: 4, 6, 24.
- L6: a "no overlap" divider pulses between the buckets; row `40 + 24` (no result yet). Numbers: 40, 24.
- L7: `= 64` completes the row, big green; the D chip turns green with a ✓ (strong motion beat; chime at line end).
  Numbers: 64.

### sol2 (chapter "Solution 2: count the odd ones"), 10 lines
- L1: a header "Count the odd ones, then subtract". Numbers: none.
- L2: row `10 × 10 = 100 rectangles`. Numbers: 10, 100.
- L3: row "odd area ⇔ width odd AND height odd". Numbers: none.
- L4: label the upright lines 0, 1, 2, 3, 4 along the bottom; lines 0, 2, 4 turn blue, lines 1, 3 turn orange (the
  signature visual). Numbers: 0, 4 (the labels 1, 2, 3 are part of the "zero to four" numbering).
- L5: a bracket from line 0 to line 3 on top, row `3 − 0 = 3`. Numbers: 3, 0.
- L6: the bracket ends glow blue (0) and orange (3); tag "blue + orange → odd". Optional quick second example: 0 to 2
  (blue + blue) tagged "even" without a number row. Numbers: none.
- L7: three blue dots × two orange dots → six connecting brackets fan out; row `3 × 2 = 6 odd widths` and a small
  "same as before" check back to sol1's 6. Numbers: 3, 2, 6.
- L8: row `6 × 6 = 36 odd rectangles`. Numbers: 6, 36.
- L9: row `100 − 36 = 64` (64 green, D chip already ✓; small re-pulse). Numbers: 100, 36, 64.
- L10: "When to use it" pill: "The odd case is one narrow case → count it and subtract". Numbers: none.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card is full opacity, the others dimmed.
- L1 (A 36): card "36 = the ODD-area rectangles" with `6 × 6 = 36`, then a "reread: we want EVEN" tag. Numbers: 36.
- L2 (B 50): card `100 ÷ 2 = 50`, label "half even, half odd?". Numbers: 50.
- L3: under it, mini parity table: odd needs odd × odd (1 cell of 4), even needs just one even side (3 cells of 4); strike
  the `100 ÷ 2 = 50` row (it's the trap guess, so the strike is right). Numbers: none.
- L4 (C 60 and E 70): two rows `100 − 60 = 40 odd?` and `100 − 70 = 30 odd?`. Numbers: 60, 40, 70, 30.
- L5: green row `odd = 6 × 6 = 36`; the "40 odd?" and "30 odd?" tags turn red and are struck (both 60 and 70 cards
  struck). Numbers: 6, 36.

### variant (chapter "Your turn: a 5 by 5 grid"), 2 lines
A plain 5×5 grid (~560 px), center-left; a card "5 by 5 grid: how many rectangles with sides on the grid lines have an
even area?" L1: grid draws in. L2: card highlights "even area". Numbers: 5. No choices, no hints, no line numbers.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "5 by 5 grid: the answer"), 5 lines
- L1: label the upright lines 0–5 along the bottom; 0, 2, 4 blue, 1, 3, 5 orange; chips "3 even", "3 odd". Numbers: 6, 0,
  5, 3.
- L2: rows `3 × 3 = 9 odd widths`, `9 odd heights`, `9 × 9 = 81 odd`. Numbers: 3, 9, 81.
- L3: rows `1 + 2 + 3 + 4 + 5 = 15`, `15 × 15 = 225`. Numbers: 1, 2, 3, 4, 5, 15, 225.
- L4: row `225 − 81` (no result). Numbers: 225, 81.
- L5: `= 144` completes the row, green badge "144 even-area rectangles" (chime at line end). Numbers: 144.

### recap (chapter "Recap"), 3 lines
- L1: card "A product of whole numbers is odd only when EVERY factor is odd." Numbers: none.
- L2: card "Count the small odd case → subtract it from the total." Numbers: none.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy rectangle hunting!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Divisible by 2?"**. Figure: the 4×4 grid big, with two traced rectangles
(a purple 2×3 and an amber 1×3, as in the intro) each with a "?" tag. No area numbers, no 64, no choice row, no blue/orange
line colouring (that's the method). Distinct from the sibling 4×4 thumbs (they use shaded cells; this one uses traced
outlines).

Title + thumb pairs considered:
1. "How Many Grid Rectangles Have Even Area? | AMC 8 Counting" (57) + "Divisible by 2?"  ← picked
2. "Even or Odd Area? Rectangles in a 4×4 Grid | AMC 8 Parity" (58) + "Count Them All?"
3. "Wes's 4×4 Grid: How Many Even Areas? | AMC 8 Counting" (54) + "Width × Height?"
4. "Even Areas Only: Count the Grid's Rectangles | AMC 8 Parity" (59) + "Squares Too?"
5. "Width × Height Is Even: How Many Ways? | AMC 8 Counting" (56) + "4×4. Guess First?"
Pick 1: the plain question reads on its own in ~40 chars and holds the search words ("grid rectangles", "even area");
#2 is shaped like this batch's sibling "…Rectangles in a 4×4 Grid" title.

## meta.json
Written at `videos/2026-11-29-even-area-rectangles/meta.json` (title, description without chapters, pinned_comment,
created, question_id, posts, mp4 pending). The builder adds the chapter lines from tts.py.
