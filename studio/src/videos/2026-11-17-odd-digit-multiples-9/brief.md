# Build brief: 2026-11-17-odd-digit-multiples-9

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-052` (difficulty 5). Answer **81, choice C**.
`narration.json` (52 lines) and `verify.py` are the contract: don't change the maths or meaning (reword only for TTS, and list it).
`caption_digits` is on: captions write digits (9999, 18, 5 × 5 × 5). "nine nine nine nine" is spoken digit by digit and is
the number **9999** on screen (same for "nine nine nine" = **999**, and the groups "seven, one, one" = chips `7 1 1`).
Line numbers are 1-based within each scene. Coordinates are px on 1920×1080 (y down). Keep the stage above y ≈ 860 (captions).
The bank has no figure. Hook pattern: trap-first (80).

Choices (letters fixed): A 45, B 80, C 81, D 90, E 125.

## Colors (one meaning each, whole video, shapes AND KaTeX)
- odd digits / digit tiles = primary blue `#3c83f6`; sum 18 = green `#0cc281`; sum 36 / 9999 = amber `#f59f0a`
  (the "sneaky" number: give it amber everywhere it appears, so the eye learns it).
- candies = amber dots; dividers = dark grey bars `#4b5563`; the "greedy" reserved 5 candies = red outline.
- ruled-out things (odd sums 9 and 27, impossible digits 6 and 15) = grey `#9aa3ad`, struck.
- traps red `#ef4343`; the correct answer success green `#21c45d`.

## Figure A: the four digit slots (intro, question, asked, Thumb)
Four rounded tiles ~150×180, gap 24, centered x = 960, y ≈ 560 (under the question card), each holding a blue odd
digit at 110 px. Frame 0 shows `9 7 1 1`; under it a small `+` row reading `9 + 7 + 1 + 1 = 18` and a tag
`multiple of 9 ✓`. Above the tiles a strip of the five allowed digits `1 3 5 7 9` (blue chips, 56 px).

## Scenes

**intro** (frame 0: question card across the top — prompt KaTeX ≥ 48 px "How many four-digit multiples of 9 have only
odd digits?", the 5 choice chips under it, Figure A below.)
- L1 chip B **80** pulses red with a small red tag "tempting"; then a faint amber `?` tile peeks out beside Figure A
  ("what it skips"). Do NOT mark C, and never show 9999 or 81 here.

**question** (card stays; don't repeat the hook)
- L1 name line: no extra visual.
- L2 `Mark` "four-digit", "multiples of 9", "only odd digits" in the prompt, in turn.
- L3 chips A 45, B 80, C 81, D 90, E 125 light up in turn.

**asked** (card shrinks to a strip at the top)
- L1 the `1 3 5 7 9` strip grows; `0 2 4 6 8` appear in grey and get struck ("no zeros, no evens").
- L2 rule pill: `digit sum is a multiple of 9  ⇔  number is a multiple of 9`; then the goal pill "Which sums can we make?"

**try1** pause card (`hold: 5`, `<Countdown seconds={5}>`), question strip + choices visible.

**sums** (number line from 4 to 36, x 260–1660, y ≈ 520, ticks every 2 — only even ticks)
- L2 `odd + odd = even`, then `odd + odd + odd + odd = even` (two rows, left panel).
- L3 `1 + 1 + 1 + 1 = 4` at the left end, `9 + 9 + 9 + 9 = 36` at the right end of the number line.
- L4 markers 9, 18, 27, 36 drop onto the line (9 and 27 fall BETWEEN even ticks, grey, then struck with the label "odd");
  18 (green) and 36 (amber) stay.
- L5 on 36: four amber tiles `9 9 9 9` → label `just 1 number: 9999`. Park 9999 (amber card, top right) for the rest of Solution 1.

**list** (organized list, left column of rows, each row = 4 small tiles; header "sum = 18, biggest digit first")
- L1 header appears.
- L2 group header `9 + ? + ? + ? → the other three add to 9`; rows `9 7 1 1`, `9 5 3 1`, `9 3 3 3` (with `7+1+1 = 9`,
  `5+3+1 = 9`, `3+3+3 = 9` faint beside them).
- L3 a ghost row `9 9 _ _` with `9 + 9 = 18`, `0 left for two odd digits` → red ✗ (strike the whole row and its equation).
- L4 rows `7 7 3 1`, `7 5 5 1`, `7 5 3 3`.
- L5 row `5 5 5 3`; ghost row `5 5 5 5 = 20` struck ("too big"); then `3 + 3 + 3 + 3 = 12` grey ("can't reach 18").
- L6 a bracket around the 7 rows: `7 groups`.

**orders** (the 7 rows stay; an "orders" column appears on the right of each row)
- L1 highlight `9 5 3 1`: four slots filling `4 × 3 × 2 × 1 = 24`; write **24** next to the row.
- L2 highlight the four pair rows `9 7 1 1`, `7 7 3 1`, `7 5 5 1`, `7 5 3 3` together. On `9 7 1 1`: the 9 picks one of
  4 slots, the 7 one of the 3 left, the 1s fill the rest → `4 × 3 = 12`; write **12** next to all four rows.
- L3 highlight `9 3 3 3`: the 9 picks one of 4 slots → **4**; then **4** next to `5 5 5 3`.
- L4 sum row `4 × 12 = 48`, then `48 + 24 + 4 + 4 = 80` (green).
- L5 `80 + 1 = 81` (the 1 = the amber 9999 card flying in); chip C goes success green. "Choice C".

**shift** (equation rows, center; Figure A tiles reused)
- L1 tiles `9 7 1 1` shown as `1+8 | 1+6 | 1+0 | 1+0`.
- L2 table: `1 = 1+0, 3 = 1+2, 5 = 1+4, 7 = 1+6, 9 = 1+8`; the even parts `0 … 8` highlighted.
- L3 `18 − 4 = 14` (the four 1s slide out of the tiles).
- L4 `14 ÷ 2 = 7`; the even parts `0 2 4 6 8` → halves `0 1 2 3 4`.
- L5 four kid icons (simple circles labelled digit 1–4), 7 amber candies, a tag `at most 4 each`.

**dividers** (one row of slots across x 300–1620, y ≈ 460; equations below)
- L1 row of `● ● ● ● ● ● ● | | |` shuffled into e.g. `● ● | ● ● ● ● | ● |` → "7 candies + 3 dividers = 10 spots";
  the dividers cut the candies into 4 groups under the 4 kid icons (no per-kid numbers: the narration doesn't say them).
- L2 `\dfrac{10 × 9 × 8}{3 × 2 × 1} = 120` (no binomial symbol, no "!").
- L3 one kid with 5 candies: digit `1 + 2 × 5 = 11` → red ✗ "too big".
- L4 the greedy kid's 5 candies boxed in red outline, set aside; new row `● ● | | |` → "2 candies + 3 dividers = 5 spots".
- L5 `\dfrac{5 × 4 × 3}{3 × 2 × 1} = 10`.
- L6 `4 × 10 = 40`; then `5 + 5 = 10 > 7` → "no overlap".
- L7 `120 − 40 = 80`, then `80 + 1 = 81` (the 1 = 9999 card again). 
- L8 a small card "pick it when the list gets long: 5 or 6 digits". No counts for those.

**traps** (choice chips in a row on top; one trap card each)
- L1 B **80** red: `80` with the amber `9999` card circled: "forgot sum 36".
- L2 E **125** red: three free slots `5 × 5 × 5 = 125` + a 4th slot `?` "fixes the sum".
- L3 example `1 1 1 ?`: `1 + 1 + 1 + 6 = 9` and `1 + 1 + 1 + 15 = 18`; strike each WHOLE equation (6 = even, 15 = not a digit).
- L4 A **45** red: `9-groups: 12 + 24 + 4 = 40`, `no-9 groups: 12 + 12 + 12 + 4 = 40`, then `40 + 40 = 80 > 45`.
- L5 D **90** red: `80 + 1 = 81 < 90`.
- L6 habit card: "Check every possible sum, even the biggest one."

**variant** card: "How many **three-digit** multiples of 9 have only odd digits?" Three empty slots. Tag "Check the sums first!"
**try2** pause card (`hold: 5`, `<Countdown seconds={5}>`). Nothing about 10, 11 or 999 before variant-answer L3.

**variant-answer**
- L1 `odd + odd + odd = odd`; range `1 + 1 + 1 = 3` to `9 + 9 + 9 = 27`.
- L2 markers 9, 18, 27; 18 struck grey "even".
- L3 `999` (amber) for 27; for 9: `9 − 3 = 6`, `6 ÷ 2 = 3` → 3 candies, 3 kids.
- L4 tag "3 candies: nobody goes over 4"; row `● ● ● | |` → "3 + 2 = 5 spots".
- L5 `\dfrac{5 × 4}{2 × 1} = 10`, then `10 + 1 = 11` (success green).

**recap**
- L1 card: `odd digit = 1 + 2 × (0 to 4)` → "digit sum becomes candies to share".
- L2 card: "First find which sums can happen."
- L3 `<SignOff start={at(scene, 3, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook at 96 px "Think it's **80**?" (80 in red); Figure A big: four blue tiles `? ? ? ?` with the
small `1 3 5 7 9` strip and a `÷ 9` badge. Never 81, never 9999, no choice row, no captions.

## meta.json
- **title**: `AMC 8 Practice: Multiples of 9 with Only Odd Digits — Think It's 80?` (68 chars)
- **description**:
  ```
  AMC 8 practice problem on four-digit multiples of 9 with only odd digits, solved by checking digit sums, an organized list and a shift-to-candies counting trick. (Level 5 of 5)
  Which digit sums can four odd digits even make? Vantee checks them, lists every group of digits, and counts the orders.
  Then a slicker way: shift each odd digit and share candies with dividers. Plus the traps behind every wrong choice and a three-digit challenge for you.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `How many four-digit multiples of 9 have only odd digits? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_number_theory_template:c1-052`
