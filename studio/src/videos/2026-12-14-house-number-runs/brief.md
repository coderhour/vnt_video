# Build brief: 2026-12-14-house-number-runs

AMC 8-style explainer (app-first, `"mp4": "pending"`), question `amc_practice_amc8_number_theory_template:c1-922`
(difficulty 5). Answer **45** (choice A, index 0). Variant (exactly SEVEN ways) answer **105**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (topic only): `2026-11-17-consecutive-sum-150`, `2026-11-15-consecutive-sum-2025`, `2026-10-30-consecutive-sums`.**
Keep visuals different: NO block staircases, NO "lift the steps", NO block-levelling. This video's visuals are a house door
number plate, number ROWS (forward row over backward row), "split cards" (count × ends), a divisor-count table grid.

**No bank figure.** Nothing is a length or area, so there is no off-scale concern. Just never show 45 / "3²×5" anywhere
before sol1-hunt L7.

Bank prompt (verbatim on the question card): "What is the smallest positive integer that can be written as the sum of
two or more consecutive positive integers in exactly five ways?"
Choices (in this order): A 45, B 63, C 75, D 90, E 243.

Hook pattern: **real-world setup** (Delphine's house number), one line, ≤ 14 words. No size claim, no method named.

## Global rules
- Never show 45 as an answer, a ✓ on chip A, "3²·5", or the runs of 45 before sol1-hunt L7 ("which makes…"); the 45
  appears in the reveal on L8. (45 is visible only as a plain choice chip before that.)
- Never show 105, "3·5·7 = 105" or its runs before variant-answer L4. Line 3 shows `3 × 5 × 7` with NO product; L4 adds
  `= 105`. The variant and try2 cards show only the variant question (no choices; the bank has none).
- The pre-pause scenes (intro, question, asked, try1) show no divisors, no "odd", no "twice", no 30.
- Shown == said: numbers per line below are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction (none planned), never `\tfrac`.
- Never write chained equations (`2×15=30=...`); one `=` per row, or two short rows.
- Answer reveals (sol1-hunt L8, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`. Odd numbers styled in secondary `#7b61ff`,
  even numbers in primary `#0cc281` wherever odd/even matters (split cards, table).

## Colour code for runs
Each run = a rounded bar of number tiles (tile 84×84 px, 48+ px digits, gap 6). Use a fixed palette per run so the
kid can track them: run of 2 = teal, 3 = violet, 5 = orange `#f59e0b`, 6 = pink `#ec4899`, 9 = blue `#3b82f6`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a simple front door (flat illustration: door, small window) centre-left, with a number plate showing **"?"** in
big type. To its right, five empty dashed run-bar slots stacked (x 900–1800, y 160–700), outlined, empty: they mean
"five ways". On "five ways" the slots pulse once. No numbers inside the slots. Numbers on screen: 5 (as "5 ways" label).

### question, 4 lines
The door shrinks to the top-left corner (scale 0.45). The full prompt card appears on L1 ("Hi, I'm Vantee."), at
~5 s, and the choice row (A 45 · B 63 · C 75 · D 90 · E 243) is on screen by L2, i.e. **full question + choices by ~8 s**.
L4 reads the choices: highlight each chip as it is said.

### asked, 2 lines
L1: a run of three tiles **4 5 6** builds left to right, then "= 15" beside it. Label "run".
L2: two chips: "2 or more numbers", "all positive"; and the goal pill "exactly 5 runs". Prompt card stays visible (small).

### try1 (pause), 1 line, hold 5
`PauseCard` with `<Countdown seconds={5}>`, the question and choices still visible, calm.

### sol1-rows (chapter "Solution 1: twice the total"), 5 lines
L1: row `4 5 6` (top, y ≈ 240, centred x ≈ 760), then the same row written backwards `6 5 4` slides in under it (y ≈ 340).
L2: each column gets a vertical bracket and a sum chip "10" (three chips), then a total "3 × 10 = 30" and a second row
"30 = 2 × 15". Label the first and last tiles "first", "last".
L3: rule card (right panel, x 1000–1880): `count × (first + last) = 2 × total`. Keep it on screen through sol1-splits.
L4: second row of the rule card: `first + last = 2 × first + (count − 1)`. Then two small examples underneath:
   `count 3 (odd) → ends 10 (even)` and `count 2 (even) → ends 15 (odd)` (the 7, 8 run; show it as a tiny bar).
   Colour odd violet, even green.
L5: a third row `first + last ≥ count + 1`, and a pill "count = the SMALLER factor".

### sol1-splits, 5 lines
Left: "30" big, at x ≈ 260. Right: a column of split cards, each `count × ends` with the run bar it makes:
L1: title "30 = odd × even".
L2: three cards appear one by one, each with its run bar: `2 × 15 → 7, 8` (teal), `3 × 10 → 4, 5, 6` (violet),
    `5 × 6 → 1, 2, 3, 4, 5` (orange). In each card the odd factor is violet, the even green.
L3: a fourth card `1 × 30 → 15` greyed and struck through ("too short"). Counter "15 has 3 runs".
L4: circle the odd factor in each card (15, 3, 5, 1) and collect them into a row "odd divisors of 15: 1, 3, 5, 15".
    Rule pill: `runs = (odd divisors) − 1`. Keep the rule pill visible to the end of sol1-hunt.
L5: "30 = 2 × 15": the 2 shown faded / "×2" tag; "odd divisors of 30: 1, 3, 5, 15" (same row, a "=" check), pill
    "twos never add a run". (Do not draw 30's runs; just say same.)

### sol1-hunt, 9 lines
Top: `5 runs → 6 odd divisors` (L1). Also on L1 a formula card: `n = p^a × q^b → (a + 1)(b + 1) divisors`.
L2: two branches: `6 = 6` and `6 = 3 × 2`.
L3: under `6`: `p⁵` → `3⁵ = 243`.
L4: under `3 × 2`: `p² × q`.
L5: candidates appear under `p² × q`: `3² × 7 = 63`, `3 × 5² = 75` (two rows).
L6: a note: "even number = 2s × (odd part)" → "at least 2 × odd part".
L7: a third candidate row `3² × 5` appears at the top of the p²q list with a "?" (no product yet), smallest-marker arrow.
L8 ("Forty-five! Choice A."): `= 45` lands with the strong reveal beat (shotcraft reveal card), chip A in the choice
    row (bring a small choice row back at the bottom, y ≈ 800) turns green ✓. Chime at the END of the line.
L9: the five runs of 45 as colour bars (stacked, x 900–1860): `22 + 23` (teal), `14 + 15 + 16` (violet),
    `7 … 11` (orange), `5 … 10` (pink), `1 … 9` (blue). Each bar shows all its tiles (9-tile bar: tiles 80 px fits) or,
    if tight, first tile, "…", last tile, plus a "= 45" end tag. Count badge "5 runs ✓".

### sol2-table (chapter "Solution 2: a divisor table"), 5 lines
L1: title "anything below 45?".
L2: grid of the odd numbers 1, 3, 5, …, 43 (22 cells, 2 rows of 11, cells ~140 px, y 220–520). Cells fill in left to
    right, coloured by divisor count: 1 → grey, 2 → light green, 3 → yellow, 4 → violet. Legend underneath.
L3: highlight the 2s (primes), then 9 and 25 (3), then the 4s (15, 21, 27, 33, 35, 39); a "max = 4" badge.
L4: a row "even n < 45 → odd part ≤ 21 → ≤ 4 odd divisors".
L5: verdict "below 45: at most 3 runs", and a pill "small numbers? just list them".

### traps (chapter "Common traps"), 6 lines
Choice row at top. Each line a red-bordered trap card (B–E) with the factorization, and a small "5 runs ✓" tag that
shows each IS valid but too big. 45 stays green.
L1: all five chips get a "5 runs" tag together. Text "every choice: 5 runs!" → question word "SMALLEST" underlined.
L2: B `63 = 3² × 7` (7 in red, with "5" ghosted beside it).
L3: C `75 = 3 × 5²` (the square on the 5 in red).
L4: D `90 = 2 × 45`.
L5: E `243 = 3⁵`.
L6: side card: "forgot the − 1?" → "5 divisors → 81 = 3⁴ → only 4 runs" (red X).

### variant (chapter "Your turn: seven ways"), 2 lines
Card: "Smallest positive integer that is a sum of two or more consecutive positive integers in exactly **seven** ways?"
Keep the door icon with "?" plate. No choices.

### try2 (pause), 1 line, hold 5
`PauseCard` with `<Countdown seconds={5}>`, variant card visible.

### variant-answer, 4 lines
L1: `7 runs → 8 odd divisors`; branches `8 = 8`, `8 = 4 × 2`, `8 = 2 × 2 × 2`.
L2: under `8`: `p⁷` with a "huge" tag (may show `3⁷ = 2187` small); under `4 × 2`: `3³ × 5 = 135`.
L3: under `2 × 2 × 2`: `3 × 5 × 7` (NO product), smallest arrow.
L4: `= 105` reveal; door plate "?" turns to 105. Chime at the END of the line.

### recap (chapter "Recap"), 3 lines
L1: rule card `runs = (odd divisors) − 1`.
L2: "twos add nothing → smallest ODD number with the right divisor count".
L3: `<SignOff start={at(scene, 2, 0.1)} text="Count the runs in your own house number tonight. Until next time!" />`

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Which House Number?"**. Figure: the door with a "?" number plate and five
colour run bars beside it, each bar showing ONLY "…" tiles or generic tiles (no 45, no runs of 45; use blank tiles).
No answer, no choice row, no captions.

## Title / thumb pairs (picked #1)
1. "Exactly 5 Consecutive Sums: Smallest? | AMC 8 Number Theory" / "Which House Number?"  ← picked
2. "5 Ways to Add Numbers in a Row: Smallest? | AMC 8 Number Theory" (61 chars, too long) / "Delphine's Door?"
3. "Sum of Consecutive Integers 5 Ways? | AMC 8 Number Theory" / "How Low Can It Go?"
4. "Smallest Number With 5 Runs | AMC 8 Number Theory" / "Five Ways Exactly"
5. "Five Consecutive Sums, One Number | AMC 8 Number Theory" / "Find the First"
#1 beat #3: it says "Smallest?" (the puzzle) and "Consecutive Sums" (the search words) inside 40 chars; #3 hides the goal.

## TTS notes
- "Choice A." on L8 of sol1-hunt: if heard as "choice a", fine; if dropped, reword to "That's choice A."
- "three to the fifth", "three squared", "three cubed": if misheard, add a noun ("three to the fifth power").
- Sign-off has no hyphen.
