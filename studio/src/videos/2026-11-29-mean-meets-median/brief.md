# Build brief: 2026-11-29-mean-meets-median

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-659` (difficulty 5). Answer **34** (choice D,
index 3). Variant (list 1, 7, 12, 12, x; x positive; mean = median) answer **39** (3 + 8 + 28).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (plus a few `captions` overrides). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure.** Visuals: a number line with the list's dots, a sorted "list strip" of 5 tiles, equation rows, and a
seesaw for Solution 2.

Bank prompt (verbatim on the question card): "The list \(1, 5, 11, 11, x\) has a mean equal to its median, and \(x\) is a
positive number. What is the sum of all possible values of \(x\)?"
Choices (in this order, lettered A–E): A 7, B 27, C 31, D 34, E 41.

Hook pattern: **question opener** ("Where can x go, so this list's average lands right on its middle number?"). No size
claim, no choice ruled out, no method named (it doesn't say "cases").

Near-twin note: `2026-11-15-lemonade-mean-median` is the same kind of problem (different numbers, bar graph). Its
chapters were "split into cases" / "draw the graph"; this one uses "three possible middles" / "the balance point (seesaw)".
Don't draw a mean-vs-median graph here.

## Global rules
- Full question card AND the choice row on screen by ~8 s: both appear on question L1 (chips dimmed), and each chip
  lights up as it is read on question L5.
- **Pre-pause (intro, question, asked, try1): never show 28, 28 + x, any total, −3, 7 (except as choice chip A), 27
  (except chip B), or x placed on the number line.** 28 sits nearest choice B (27), so the total must not appear before
  sol1-setup L1 (checked in verify.py). x is a floating purple "?" tile ABOVE the line, never on it.
- Never show 34, a ✓ on the D chip, or "7 + 27" as a sum before sol1-sum L1 ("7 and 27" may appear as two green pills on
  L1; the "= 34" and the chip ✓ come on L2).
- Never show the variant's answers 3, 8, 28 or 39 before variant-answer; variant/try2 cards show only the variant question
  (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- x is always italic in the brand secondary `#7b61ff` (KaTeX `\textcolor{#7b61ff}{x}`), everywhere.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Fractions with `\dfrac`.
- Answer reveals (sol1-sum L2, variant-answer L6): chime at the END of the line; strong motion beat.
- Trap cards use error red `#ef4343`; correct values success `#21c45d`. Negative three rows are red (rejected), never
  struck as false maths (the equation is right; x just isn't positive): use a red "x must be positive" tag.

## Shared visuals
**Number line** (pre-pause and Solution 1): from 0 to 12 before the pause (ticks every 1, labels at 0, 5, 10 only plus the
dot labels). Dots: 1, 5, and a double dot (stacked, two discs) at 11. Positions to scale are fine (the values are given), but
no value outside 0–12 appears before the pause. After the pause it may extend to 0–30 (sol1-eleven) and to −5 (sol1-five).
**List strip**: five rounded tiles in sorted order, x tile purple. Used in the sol1 "Check" lines.
**Seesaw** (Solution 2): a horizontal beam = number line 0–30 on a triangular pivot that slides to the trial middle;
weights (discs) at each value; distance brackets below the beam (red for "below", green for "above").

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: number line 0–12 with dots 1, 5, 11, 11 (labels 1, 5, 11, "11" stacked) and the purple "?" tile labelled *x*
hovering above the line (gentle bob, not moving along the line). Two small labels: "average" and "middle" pills fade in on
those words, both pointing at empty air above the line (no position). Numbers: 1, 5, 11.

### question, 5 lines
Number line shrinks to top (y ≈ 180, scale 0.7); question card appears under it on L1 ("Hi, I'm Vantee.").
- L2: card text 1st sentence; highlight "1, 5, 11, 11, x". Numbers: 1, 5, 11.
- L3: highlight "mean equal to its median" and "x is a positive number".
- L4: highlight "sum of all possible values of x".
- L5: the choice chips (already on screen, dimmed, since L1) light up one per value as said: A 7, B 27, C 31, D 34,
  E 41. Numbers: 7, 27, 31, 34, 41.

### asked, 2 lines
Right panel "What we know", two rows.
- L1: row "Mean = total ÷ how many" and row "Median = middle number, once sorted". No example numbers.
- L2: row "Goal: every positive *x* with mean = median → add them". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice chips still visible.

### sol1-setup (chapter "Solution 1: three possible middles"), 4 lines
- L1: row `1 + 5 + 11 + 11 = 28`. Numbers: 1, 5, 11, 28.
- L2: row `total = 28 + x`, then `mean = \dfrac{28 + x}{5}`. Numbers: 28, 5.
- L3: ONE sorted strip `1 · 5 · ? · 11 · 11` with the middle slot glowing, and three pills under the middle slot:
  **5**, ***x***, **11** (pop in as said). Numbers: 5, 11.
- L4: plan card: "mean = middle → solve → sort, check the middle". No numbers.

### sol1-five, 3 lines
Pill **5** active. Number line extends left to −5.
- L1: rows `mean = 5` and `total = 5 × 5 = 25`. Numbers: 5, 25.
- L2: row `28 + x = 25 → x = −3`; a purple dot drops at −3 on the number line. Numbers: 28, 25, −3.
- L3: red tag "x must be positive" on the −3 dot; the pill **5** turns red (rejected). Numbers: −3.

### sol1-x, 3 lines
Pill ***x*** active.
- L1: row `total = 5x`. Numbers: 5.
- L2: rows `28 + x = 5x`, then (x moves from both sides: the left x fades, the right 5x becomes 4x) `28 = 4x`, then
  `x = 7`. Numbers: 28, 5, 4, 7.
- L3: sorted list strip `1, 5, 7, 11, 11` with the 7 tile purple and a "middle ✓" marker; pill turns green. Numbers: 1, 5,
  7, 11.

### sol1-eleven, 3 lines
Pill **11** active. Number line extends right to 30.
- L1: row `total = 5 × 11 = 55`. Numbers: 5, 11, 55.
- L2: row `28 + x = 55 → x = 27`. Numbers: 28, 55, 27.
- L3: list strip `1, 5, 11, 11, 27` (27 purple, middle 11 marked) + row `\dfrac{55}{5} = 11`; pill green. Numbers: 1, 5,
  11, 27, 55.

### sol1-sum, 2 lines
- L1: the two green pills `x = 7` and `x = 27` side by side, a "+" between them. Numbers: 7, 27. (No "= 34" yet.)
- L2: `= 34` lands (strong motion beat), the D chip (34) turns green with ✓. Chime at line end. Numbers: 34.

### sol2 (chapter "Solution 2: the balance point"), 7 lines
Seesaw (see shared visuals), beam 0–30.
- L1: beam with weights at 1, 5, 11, 11; pivot slides along and the beam tips, then sits level at the pivot labelled
  "mean". No new numbers (beam ticks unlabelled except the weights).
- L2: card "distance below the middle = distance above". No numbers.
- L3: pivot at 11: red brackets 1→11 "10" and 5→11 "6", then sum `10 + 6 = 16` below. Numbers: 11, 10, 6, 16.
- L4: the two 11 weights glow "0"; green bracket 11→27 "16" and the purple x weight drops at 27; beam levels. Row
  `11 + 16 = 27`, tag "Same answer!". Numbers: 16, 11, 27.
- L5: pivot slides to x (purple pivot): the four weights 1, 5, 11, 11 balance → row `x = \dfrac{28}{4} = 7`; x weight sits
  on the pivot at 7. Numbers: 4, 28, 7.
- L6: pivot at 5: one green brace over both 11 weights labelled "12 above" (no separate 6 labels: six isn't said); red
  bracket 1→5 "4 below"; then a red bracket "8 below" from 5 down to −3 where the x weight lands (beam extended a little
  left), red tag "not positive". Numbers: 5, 12, 1, 4, 8, −3.
- L7: "When to use it" pill: "the distances to the middle are small and quick to add". No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed.
- L1 (A 7, B 27): two cards: "only the middle-x case" (7) and "only the middle-11 case" (27). Numbers: 7, 27.
- L2 (B 27 again): unsorted strip `1, 5, 11, 11, x` with its middle tile 11 circled red, tag "not sorted!"; then the x tile
  slides left to its sorted spot. Numbers: 27, 11.
- L3 (C 31): row `7 + 27 − 3 = 31`. Numbers: 31, 7, 27, 3.
- L4: the −3 term turns red with tag "x must be positive". Numbers: −3.
- L5 (E 41): row `7 + 27 + 7 = 41`, the second 7 red with tag "counted twice". Numbers: 41, 7, 27.

### variant (chapter "Your turn: a new list"), 2 lines
Number line 0–13 with dots 1, 7, 12, 12 and the purple "?" x tile above (not on the line), variant card under it.
- L1: card "The list 1, 7, 12, 12, x has a mean equal to its median." Numbers: 1, 7, 12.
- L2: "x is positive. Sum of all possible values of x?" No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A new list: the answer"), 6 lines
Three pills under a middle slot: **7**, ***x***, **12** (all appear on L1).
- L1: row `1 + 7 + 12 + 12 = 32`. Numbers: 1, 7, 12, 32.
- L2: pill 7: `total = 35 → x = 3`; tag "positive, below 7 ✓" (green). Numbers: 7, 35, 3.
- L3: pill x: `x = \dfrac{32}{4} = 8`, tag "between 7 and 12 ✓". Numbers: 4, 32, 8, 7, 12.
- L4: pill 12: `total = 60 → x = 28` ✓. Numbers: 12, 60, 28.
- L5: banner "All 3 cases work!" and row `3 + 8 + 28` (no "=" yet). Numbers: 3, 8, 28.
- L6: `= 39` lands, green badge, chime at line end. Numbers: 39.

### recap (chapter "Recap"), 3 lines
- L1: card "One unknown in a list → the middle can only be a few numbers. Try each one." No numbers.
- L2: card "Solve for x → sort, then check the middle → keep every value that fits." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy balancing!" />`
  (spoken: "Line up your family's ages, and see if the mean and median match. Happy balancing!").

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Average = Middle?"**. Figure: the number line 0–12 with big dots 1, 5, 11, 11 and
a large purple "?" x tile hovering above it with a dashed arrow sweeping along the line (no landing spot). Never 34, 7, 27 or
any total; no choice row.

## Title + thumb pairs (picked: 1)
1. `1, 5, 11, 11, x: Mean = Median? | AMC 8 Mean and Median` / "Average = Middle?"  ← picked: the problem's own numbers
   are the hook and the query words ("mean", "median", "AMC 8") are all in it.
2. `Mean Equals Median: Find Every x | AMC 8 Statistics` / "1, 5, 11, 11, ?" (runner-up: "Find Every x" hints at multiple
   answers less clearly than the numbers; "Statistics" is a weaker search word than "Mean and Median").
3. `Average Lands on the Middle: Find x | AMC 8 Mean and Median` / "Slide x Where?"
4. `One Missing Number, Mean = Median | AMC 8 Statistics` / "Sum Them All?"
5. `Where Does x Go in 1, 5, 11, 11? | AMC 8 Mean and Median` / "Slide It Along?"
