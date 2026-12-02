# Build brief: 2026-12-01-ones-side-by-side

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-397` (difficulty 5). Answer **94** (third
choice, C, index 2). Variant (8 digits instead of 7) answer **201**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are digit-tile strings, a growing table, brick strips and equation rows.
Nothing is a length or area, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "A string of \(7\) digits uses only \(0\) and \(1\). How many such strings
have at least two \(1\)s next to each other?"
Choices (in this order, lettered A–E): 34, 64, 94, 107, 120.

Hook pattern: **guess-first** ("Guess first: how many seven-digit strings of zeros and ones have two ones touching?").
No size claim, no method named, no choice ruled out.

Near-twins on the channel (keep the look distinct): `2026-11-29-no-three-heads` (streak table, tails-as-walls slots) and
`2026-11-29-lea-shelf-books`. Here the table has only 2 columns (ends in 0 / ends in 1) and Solution 2 is "1-0 bricks",
not slots between walls.

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (question L1–L2 at the latest; the choice chips may
  highlight one by one on question L4, but the row is visible from ~8 s).
- Never show 94, a ✓ on the 94 chip, or "128 − 34" before sol1-reveal L1. "34 safe" first appears at sol1-grow L7.
  Never show the Fibonacci list (2, 3, 5, 8, 13, 21, 34) or "safe strings" before sol1-flip.
- Never show the variant's answer 201, 55, or 256 before variant-answer. The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac`, never `\tfrac`.
  Never chain false equations (write `128 − 34` then `= 94` on the same true row, never `128−34=94−…`).
- Answer reveals (sol1-reveal L2, variant-answer L4): the reveal lines are
  standalone ("Ninety-four. Choice C!", "Two hundred one!"); the number appears WITH its own line, chime at that line's start.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`.
- A "touching pair" = two adjacent 1-tiles; highlight it with one rounded green outline around both tiles.

## Shared visual: digit tiles
A 7-digit string = 7 square tiles (~110 px, 12 px gap) in a row. 0-tiles: light grey fill, dark digit. 1-tiles: primary
`#0cc281` fill, white digit. Small string rows (in tables) use ~44 px tiles.
Brick (Solution 2): a 1-tile and a 0-tile fused into one rounded 2-wide block in secondary `#7b61ff` outline.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 7-tile strip `0 1 1 0 1 0 0`, big, center stage, the touching 1-1 pair pulsing with the green outline.
A "Guess first!" pill fades in on "Guess first". Numbers: 7 (a small "7 digits" label under the strip).

### question, 4 lines
Strip slides up to y ≈ 180 (scale 0.6); the prompt card appears under it on L1 ("Hi, I'm Vantee."), choice row under the
card at the same time (full question + choices by ~8 s).
- L2: highlight "string of 7 digits" and "only 0 and 1". Numbers: 7, 0, 1.
- L3: highlight "at least two 1s next to each other". Numbers: 2, 1.
- L4: choice chips pulse one by one as said: 34, 64, 94, 107, 120.

### asked, 2 lines
- L1: the strip `0 1 1 0 1 0 0` returns big; tiles light up left to right as read. Numbers: those digits.
- L2: green outline round the 1-1 pair, tag "counts ✓"; a pill "one touching pair anywhere is enough". No new numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-flip (chapter "Solution 1: count the safe strings"), 4 lines
- L1: 7 empty tiles each showing "0/1", a "×2" under each tile; then the row `2^7 = 128`. Numbers: 2, 7, 128.
- L2: three example strings flash with touching pairs in different places (`1 1 0 0 0 0 0`, `0 0 0 1 1 0 0`,
  `1 1 1 0 1 1 0` with several outlines) and a "messy" scribble tag. No new numbers.
- L3: a box split in two: big box "128 strings" → left part "touching pair" (?), right part "safe: no two 1s touch"
  (green). Numbers: none new.
- L4: row `answer = 128 − safe`. Numbers: 128.

### sol1-grow, 7 lines
A 4-column table on the left/center: columns "length", "ends in 0", "ends in 1", "total". Right side: a small
string tree for lengths 1–2 only.
- L1: table headers appear. No numbers.
- L2: two rule cards: `+0` "always safe" (green), `+1` "only after a 0" (with a red ✗ example `1 → 1 1`). Numbers: 0, 1.
- L3: row length 1: strings `0`, `1`; cells `1 | 1 | 2`. Numbers: 1, 0, 1, 2 (the 1s are the counts).
- L4: tree: `0→00`, `1→10` (both get a 0, cells "ends in 0" = 2), and `0→01` only (the `1→11` branch drawn faint red ✗).
  Numbers: 2.
- L5: row length 2 complete: `2 | 1 | 3`, row `2 + 1 = 3`; the struck `11` tile pair flashes. Numbers: 2, 1, 3.
- L6: arrows in the table: total of row n−1 → "ends in 0" of row n; total of row n−2 → "ends in 1" of row n
  (show with rows 1–3: row 3 = `3 | 2 | 5`). Numbers: 2 (the "2 lengths back" label), plus the row-3 cells 3, 2, 5.
- L7: the totals column fills fast down to length 7: 2, 3, 5, 8, 13, 21, 34 (each appearing as said; the "ends in"
  columns may fill silently in faint grey: z/o = 1/1, 2/1, 3/2, 5/3, 8/5, 13/8, 21/13). A small "+" bracket shows
  `a + b → next` on two neighbours. 34 in green. Numbers: 2, 3, 5, 8, 13, 21, 34.
  (If the faint cells feel like unsaid numbers, drop them: only the totals column is required.)

### sol1-reveal, 2 lines (hold 1.2)
- L1: row `128 − 34` (no "= ?" result yet). Numbers: 34, 128.
- L2: `= 94` completes the row; the 94 chip in the choice row turns green with ✓ (C). Strong motion beat. Chime at line start.
  Numbers: 94.

### sol2-bricks (chapter "Solution 2: one-zero bricks"), 4 lines
Example safe string `1 0 1 0 0 0 1` (7 tiles) center.
- L1: title "sort by number of 1s". No numbers.
- L2: arrows from each 1 to the tile after it: first two 1s point at a 0; the last 1 at the end has nothing after it
  (amber "?"). Numbers: none.
- L3: an 8th tile, a dashed-outline 0, slides onto the end → `1 0 1 0 0 0 1 0`; now every 1 has a 0 behind it.
  Numbers: none.
- L4: each 1 fuses with its following 0 into a purple brick: `[10] [10] 0 0 [10]`; a ruler "8 spots" under it.
  Numbers: 8.

### sol2-count, 6 lines
A tally table: "bricks | pieces | ways".
- L1: row "no bricks → 1 way" (small strip of 8 zeros; write "no bricks", not "0 bricks");
  row "1 brick + 6 zeros = 7 pieces → 7 ways" with the brick sliding through its 7 places (ghosts + ×7 counter).
  Numbers: 1, 6, 7.
- L2: row "2 bricks + 4 zeros = 6 pieces", then `\dfrac{6 × 5}{2} = 15`. Numbers: 2, 4, 6, 5, 15.
- L3: row "3 bricks + 2 zeros = 5 pieces", then `\dfrac{5 × 4}{2} = 10` (labelled "pick the 2 zeros"). Numbers: 3, 2, 5, 4, 10.
- L4: row "4 bricks = 8 spots → 1 way" (strip `[10][10][10][10]`). Numbers: 4, 8, 1.
- L5: row `1 + 7 + 15 + 10 + 1 = 34` (34 green). No 128 or 94 here (not said).
  Numbers: 1, 7, 15, 10, 34.
- L6: two "When to use it" pills: "Table: long strings" / "Bricks: sorted by number of 1s". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by the choice value; voiced card full opacity, others dimmed.
- L1 (34): card "34 = safe strings only" + `128 − 34` arrow "subtract!". Numbers: 34.
- L2–L3 (107): L2 shows the table's length-6 row highlighted (21) with "6 digits?" tag. Numbers L2: 107, 21, 6.
  L3: row `128 − 21 = 107` (true; tag "one row too early"). Numbers: 128, 21, 107.
- L4–L6 (120): L4 card title. Numbers: 120, 2.
  L5: the all-zeros strip + 7 single-1 strips (tiny), `1 + 7 = 8`, then `128 − 8 = 120`. Numbers: 7, 8, 128, 120.
  L6: strip `1 0 1 0 0 0 0` with two 1s and a red "not touching ✗" tag. Numbers: those digits, 2.
- L7 (64): row `128 ÷ 2 = 64`, tag "a guess: too few" (94 > 64). Numbers: 64, 128.

### variant (chapter "Your turn: eight digits"), 2 lines
An 8-tile strip (blank "0/1" tiles), "8 digits" label. L2: "at least two 1s next to each other?" + "How many?".
Numbers: 8, 2. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Eight digits: the answer"), 4 lines
- L1: row `2^8 = 256`. Numbers: 2, 8, 256.
- L2: the totals column from Solution 1 returns (…, 21, 34) and adds a row: `21 + 34 = 55`. Numbers: 21, 34, 55.
- L3: row `256 − 55` (no result yet). Numbers: 256, 55.
- L4: `= 201`, green badge. Chime at line start. Numbers: 201.

### recap (chapter "Recap"), 3 lines
- L1: card "Pattern can be anywhere? Count the strings that AVOID it, then subtract." No numbers.
- L2: card "Grow safe strings digit by digit: each count = the two before it added". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy coding!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Side by Side?"**. Figure: the big 7-tile strip `0 1 1 0 1 0 0`
with the 1-1 pair outlined in green. Never 94, no choice row, no table.

## Title + thumb pairs (picked #1)
1. `7-Digit 0/1 Strings: How Many Have 11? | AMC 8 Counting` + "Side by Side?" (picked)
2. `Two 1s Side by Side: How Many Strings? | AMC 8 Counting` + "7 Digits, 0 or 1"
3. `0s and 1s, 7 Long: Any Touching 1s? | AMC 8 Counting` + "Count the Pairs?"
4. `Binary Strings With Two 1s Together | AMC 8 Counting` + "11 Somewhere?"
5. `How Many 7-Digit Strings Hide 11? | AMC 8 Counting` + "Touching Ones?"
#1 beat #2: "11" is the search-friendly picture of the pattern and "7-Digit" is the problem's number up front; #2's
"Side by Side" works better on the thumb.

## meta.json
Written at `videos/2026-12-01-ones-side-by-side/meta.json`. Builder appends the chapter lines from tts.py to the
description (after a blank line) plus "Sound effects: Freesound (CC0)." if used.
