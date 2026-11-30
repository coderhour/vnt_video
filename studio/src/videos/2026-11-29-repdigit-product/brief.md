# Build brief: 2026-11-29-repdigit-product

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-758` (difficulty 5). Answer **3** (second
choice, index 1). Variant (AB × CD = EEE, five different digits, AB the smaller) answer **4**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; lines with spaced letters ("A B", "D D D") have caption overrides.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are a letter-tile equation, factor rows, and case lists. Nothing is drawn to
scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card, KaTeX overlines): "In \(\overline{AB} \times C = \overline{DDD}\), each letter
stands for a digit. Different letters stand for different digits, and no number starts with \(0\). How many ways can
digits be chosen for \(A\), \(B\), \(C\) and \(D\)?"
Choices (in this order): 2, 3, 4, 5, 6.

Hook pattern: **claim + question** ("Every letter here hides a different digit. How many ways can this multiplication
work?"), not trap-first, no size claim, names no method (no 37, no 111, no "factor"). Hook is 1 line, ≤ 8 s, with the tile
equation on screen from frame 0. **The full question card AND the choice row must be on screen by ~8 s**: bring the
card in on question L1 ("Hi, I'm Vantee.") and the choice chips by the end of L2 at the latest, highlighted as read on L4.

## LETTER COLLISION (most important rule)
The puzzle's digits are A, B, C, D (variant: A–E), and choices are normally lettered A–E. The narration NEVER says
"choice A/B/C…". On the choice row show the five values as chips **without letters** (no A–E labels anywhere). The
reveal (sol1-check L5) highlights the **3** chip by value. Puzzle letters are always italic `#7b61ff` on pale purple tiles.

## TTS notes
- "A B", "D D D", "C D", "E E E" are spaced on purpose so the voice reads letters. If `--check` hears "a"/"be"/"see"/"sea"/
  "dee-dee-dee" wrongly or as a word, reword minimally (e.g. "the number A B") and list it. No line starts with a bare letter.
- Reveal lines end with `<short pause>`, then the answer has its own line ("Three!", "Four!").

## Global rules
- Never show 3 as the answer, a ✓ on the 3 chip, or "3 ways" before sol1-check L5 (the survivors list on L4 is fine; the
  count/✓ comes on L5). Never show 37, 74, "111 = 3 × 37", or any equation like 37 × 6 before sol1-factor L3/sol1-ab.
- Pre-pause scenes (intro, question, asked, try1) show only the prompt, the tile equation, the chips, and on asked L1 the two
  example repdigits 111 and 999. No 37, no factor rows, no "AB is a multiple of…".
- Never show the variant's answer 4, its "3 + 1", or any of 12, 18, 24, 888 before variant-answer. variant/try2 cards
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use "×", "=", words; no "mod".
- Answer reveals (sol1-check L5, variant-answer L7): chime at the END of the line, one strong motion beat.
- Trap cards / "Out!" rows use error red `#ef4343`; survivors and the correct count use success `#21c45d`.

## Shared visual: the tile equation
Big tiles: `[A][B] × [C] = [D][D][D]`, ~130 px tiles, purple letters on pale purple, "×" and "=" in dark text, centered.
Reuse it scaled ~0.55 at the top of the stage (y ≈ 120) in every solution scene. Variant: `[A][B] × [C][D] = [E][E][E]`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the tile equation, big (scale 1), center stage. Tiles gently shimmer with small "?" marks. A "How many ways?"
pill fades in on "How many ways". No numbers.

### question, 4 lines
Tile equation slides up (scale 0.7, y ≈ 180); full prompt card under it on L1. Choice chips (2, 3, 4, 5, 6, no letters) in by
L2's end.
- L2: highlight "\(\overline{AB} \times C = \overline{DDD}\)" in the prompt. L3: highlight "different digits" and "no number
  starts with 0" (number 0). L4: each chip pulses as its value is said: 2, 3, 4, 5, 6.

### asked, 2 lines
Right panel "What we know".
- L1: the three D tiles flash; row "DDD = three matching digits", with two example chips `111`, `999`. Numbers: 111, 999.
- L2: row "A, B, C, D: all different" (four tiles with ≠ marks). No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + chips still visible, calm.

### sol1-factor (chapter "Solution 1: find the thirty-seven"), 5 lines
Tile equation at top. Rows build in center:
- L1: zoom/glow on the DDD tiles. No numbers.
- L2: row `DDD = D × 111`; then example row `222 = 2 × 111`. Numbers: 111, 222, 2.
- L3: `111 = 3 × 37` (the 37 in a highlighted bubble), then `DDD = 3 × 37 × D`. Numbers: 111, 3, 37.
- L4: "37 is prime" tag on the bubble; two arrows from the 37 bubble: one to the AB tiles, one to the C tile. Number: 37.
- L5: C tile labelled "≤ 9"; the arrow to C turns red and breaks ("37 doesn't fit"); the AB arrow turns green, row
  "AB is a multiple of 37" (aha beat). Numbers: 9, 37.

### sol1-ab, 2 lines
- L1: rows `1 × 37 = 37`, `2 × 37 = 74`, `3 × 37 = 111` (red tag "3 digits, too big"). Numbers: 37, 2, 74, 3, 111.
- L2: two big option cards "AB = 37" and "AB = 74". Numbers: 37, 74.

### sol1-list, 5 lines
Two columns: left "AB = 37", right "AB = 74".
- L1 (left): row `37 × C = 3 × 37 × D` → `C = 3 × D` → C-chips 3, 6, 9. Numbers: 37, 3, 6, 9.
- L2 (left): rows `37 × 3 = 111`, `37 × 6 = 222`, `37 × 9 = 333`, one per spoken product. Numbers: 37, 3, 111, 6, 222, 9, 333.
- L3 (right): `74 = 2 × 37` → `2 × C = 3 × D` → C-chips 3, 6, 9. Numbers: 74, 2, 37, 3, 6, 9.
- L4 (right): rows `74 × 3 = 222`, `74 × 6 = 444`, `74 × 9 = 666`. Numbers: 74, 3, 222, 6, 444, 9, 666.
- L5: a counter "6 equations" spanning both columns, then a "different digits?" stamp. Number: 6.

### sol1-check, 5 lines
Each of the six rows becomes digit tiles A B | C | D D D (e.g. `3 7 × 3 = 1 1 1`) so clashes are visible.
- L1: row 37 × 3 = 111: the C tile 3 and A tile 3 ring red, row struck "Out!". Numbers: 37, 3, 111.
- L2: row 37 × 9 = 333: D 3 and A 3 ring red, struck. Numbers: 37, 9, 333, 3.
- L3: row 74 × 6 = 444: D 4 and B 4 ring red, struck. Numbers: 74, 6, 444, 4.
- L4: the three survivors glow green: 37 × 6 = 222, 74 × 3 = 222, 74 × 9 = 666 (each shows four different digits).
  Numbers: 37, 6, 74, 3, 9 (products already on screen).
- L5: big "3 ways" badge; the 3 chip turns green with ✓. Chime at line end. Number: 3.

### sol2 (chapter "Solution 2: work backwards"), 6 lines
A 3 × 3 grid of the nine repdigits 111 … 999 (all shown on L1 as the "nine numbers"; numbers: 9 plus the nine repdigits,
dimmed until each is spoken; this is the only place they appear together).
- L2: 111 cell → `37 × 3`; 222 cell → `37 × 6` and `74 × 3`. Numbers: 111, 37, 3, 222, 6, 74.
- L3: 333 → `37 × 9`; 444 → `74 × 6`; 666 → `74 × 9`. Numbers: 333, 37, 9, 444, 74, 6, 666.
- L4: 555, 777, 888, 999 cells grey out with "no digit partner" (no factor rows: none are spoken). Numbers: 555, 777, 888, 999.
- L5: the same three clashes (111, 333, 444) get red strikes, the three survivor rows go green. Number: 3.
- L6: "When to use it" pill: "The answer side can only be a few numbers (here 9)". Number: 9.

### traps (chapter "Common traps"), 6 lines
One red card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1–L2 (6): the six-equation list from sol1-list, all six with a "repeats allowed?" tag, `6`; then L2 the three clash rows
  flash red. Numbers L1: 6. L2: 3.
- L3 (5): the 333 and 444 rows (D clashes) un-strike and turn amber "D not checked", badge 5 (no sum row: none is spoken). Numbers: 5, 333, 444.
- L4 (4): the 111 row (C = A = 3) un-strikes amber "C not checked", badge 4. Numbers: 4, 111, 3.
- L5–L6 (2): two product chips 222 and 666, badge 2; then L6 the 222 chip splits into two rows `37 × 6 = 222`,
  `74 × 3 = 222` with different digit tiles, and the 2 card is struck. Numbers L5: 2, 222, 666. L6: 222, 2.
  (verify.py checks all of these counts: 6, 5, 4, 2.)

### variant (chapter "Your turn: two two-digit numbers"), 2 lines
Variant tile equation `[A][B] × [C][D] = [E][E][E]` big, center. L1: "5 different digits" tag (numbers: 5).
L2: "AB < CD" tag + "How many ways?". No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Two two-digit numbers: the answer"), 7 lines
- L1: `EEE = 3 × 37 × E`; arrows from 37 to AB and to CD. Numbers: 3, 37.
- L2: row `other ≤ 3 × 9 = 27 < 37`; the AB arrow breaks, CD arrow green ("bigger one"). Numbers: 3, 9, 27, 37.
- L3: "CD = 37" column: `AB = 3 × E` → chips 12, 15, 18, 21, 24, 27. Numbers: 37, 3, 12, 15, 18, 21, 24, 27.
- L4: 15 → `15 × 37 = 555` red (repeated 5); 21 and 27 red with the doubled 7 tiles ringed; 12, 18, 24 green.
  Numbers: 15, 555, 5, 21, 27, 7, 12, 18, 24. (Don't show 444/666/888 products here: not spoken.)
- L5: "CD = 74" column: `AB = 3 × E ÷ 2` (write it as `\dfrac{3 × E}{2}`), then `12 × 74 = 888` green. Numbers: 74, 3, 2, 12, 888.
- L6: `3 + 1`. Numbers: 3, 1.
- L7: `= 4 ways` green badge (chime at line end). Number: 4.

### recap (chapter "Recap"), 3 lines
- L1: card "DDD = D × 111 = D × 3 × 37". Numbers: 111, 3, 37.
- L2: card "Find where the big prime goes → list the few options → check different digits last" (no numbers).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy multiplying!" />`. Exact sign-off line:
  "Next time you see three matching digits, go find the hidden prime. Happy multiplying!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Crack the Code?"**. Figure: the tile equation `AB × C = DDD` big, purple tiles
with "?" marks. Never 3, no 37/111, no choice row.

## Titles (5 title + thumb pairs)
1. `AB × C = DDD: How Many Ways? | AMC 8 Number Theory` (50) / thumb "Crack the Code?" ← **picked**
2. `Letters to Digits: AB × C = DDD | AMC 8 Number Theory` (53) / "How Many Ways?"
3. `Two Digits Times One Makes DDD? | AMC 8 Number Theory` (53) / "No Repeats!"
4. `Crack AB × C = DDD, No Repeats | AMC 8 Number Theory` (52) / "How Many?"
5. `Every Letter a New Digit: AB × C = DDD | AMC 8 Number Theory` (60) / "Count the Ways?"
#1 beats #2: the equation itself is the hook and the search key, and "How Many Ways?" states the puzzle in 28 chars; #2's
hook says nothing about the question. Query test: "AMC 8 number theory problem", "AB × C = DDD", "letter digit puzzle
multiplication" → title + description line 1/3 ("cryptarithm", "letters", "digit").

## meta.json
Written at `videos/2026-11-29-repdigit-product/meta.json`. The builder appends the chapter lines from tts.py (and the usual
"Sound effects: Freesound (CC0)." line if SFX are used) to the description.
