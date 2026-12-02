# Build brief: 2026-12-01-seventh-plus-thirteenth

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-153` (difficulty 5). Answer **17** (choice C,
index 2). Variant (first 40 digits of 1/7 + 1/11, how many are 3s) answer **14**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for the digit-string lines (decimals, blocks,
fractions): keep those overrides. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are fraction cards, digit strips (one tile per decimal digit), block
brackets and equation rows. Nothing is a length or area, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "How many of the first \(100\) digits after the decimal point in
\(\frac{1}{7} + \frac{1}{13}\) are \(9\)?" (render the fractions with `\dfrac`).
Choices (in this order, lettered A–E): 1, 16, 17, 18, 33.

Hook pattern: **surprise claim** ("One seventh has no nines at all. Diego adds one thirteenth, and nines appear!").
True (verify.py checks 10 000 digits of 1/7), no size claim, names no method, rules out no choice.

## TTS notes
- Digit strings ("one four two eight five seven", "zero seven six nine two three", "zero nine zero nine zero nine") must
  keep every digit. If `--check` drops or merges one ("zero seven" → "oh seven" is fine; "seventy-six" is not), reword
  minimally (e.g. "the digits one, four, two, …") and list the change.
- "nines" / "threes" must be heard as the digit names, not "nine's".

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (question L2 at the latest).
- Never show 17, a ✓ on the 17 chip, "16 + 1", or the sum's decimal / block (0.219780…, 219780, 20/91) before the pause
  ends. No decimal digits at all before the pause: 0.142857… and 0.076923… first appear in sol1-decimals.
- Never show 17 or a ✓ on choice C before sol1-count L5 ("Seventeen!"). The lead-in line L4 shows `16 + 1 =` with a
  blank box, no 17.
- Never show the variant's answer 14, "12 threes", or 233766 before variant-answer. The variant and try2 cards show only
  the variant question (no choices).
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears. Digit tiles count as
  shown numbers: only show a decimal's tiles on the line that says those digits.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac` or `1/7` text, never
  `\tfrac`. No chained false equations (each row one true equation).
- Answer reveals (sol1-count L5, variant-answer L5): chime at the END of the line, the one strong motion beat.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Every 9 tile, once found, gets a gold/amber
  ring (`#f5a623`) so the nines pop out of the strips.

## Shared visual: digit strip
A row of square tiles (~64 px, 6 px gap), one digit each, grouped in blocks of 6 with a thin bracket under each block.
A decimal strip starts with a "0." prefix tile. Long strips (100 digits) are shown compressed: blocks as small bracketed
pills `[219780]` × n, never 100 individual tiles.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a big card `1/7` (dfrac, ~140 px) center-left, with a "9" badge crossed out in red beside it ("no 9s").
On "Diego adds one thirteenth": `+ 1/13` slides in to its right; on "nines appear!": three small "9" sparkles pop above
the `+` (no positions, no count). A small "Diego" name chip with a pencil icon at the top left. Numbers: 1/7, 9, 1/13.

### question, 4 lines
On L1 ("Hi, I'm Vantee.") the intro cards shrink to the top (y ≈ 160) and the full prompt card appears under them with
the A–E choice row (all five chips visible from L1, so both are up by ~7 s).
- L2: highlight "\(\frac{1}{7} + \frac{1}{13}\)" in the prompt. Numbers: 1/7, 1/13.
- L3: highlight "first 100 digits after the decimal point" and "are 9". Numbers: 100, 9.
- L4: the five choice chips pulse one by one as said: A 1, B 16, C 17, D 18, E 33.

### asked, 2 lines
Right panel "What we know".
- L1: row "Sum as a decimal → digits 1 to 100" with a strip `0. _ _ _ _ _ …` (blank tiles, a "100th" tag at the far end).
  Numbers: 100.
- L2: row "Count the 9s" with a magnifier icon. Numbers: 9, 100.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-decimals (chapter "Solution 1: add the repeating blocks"), 3 lines
- L1: row `1/7 = 0.142857 142857…` as a digit strip, two blocks bracketed, "repeats" arrow over the first block.
  Numbers: 1/7, the digits 1 4 2 8 5 7.
- L2: under it, `1/13 = 0.076923 076923…`, same style, its 9 tile gets the gold ring. Numbers: 1/13, 0 7 6 9 2 3.
- L3: both strips slide so their blocks sit exactly under each other (column-aligned); a "6 digits" bracket label on
  each block. Numbers: 6.

### sol1-add, 5 lines
- L1: column addition, whole-number style: `142857` over `+ 076923`, a rule line. Numbers: those digits.
- L2: the result `219780` writes in right to left with small carry marks (the carries inside the block are real:
  7+3=10, 5+2+1=8, 8+9=17, 2+6+1=9, 4+7=11, 1+0+1=2; show the carry 1s small, no extra spoken numbers needed).
  Numbers: 219780.
- L3: a row `219780 < 1,000,000` and a "no carry out" tag on the left edge of the block (arrow to the previous block
  crossed out). Numbers: 1,000,000.
- L4: the sum strip `0.219780 219780 219780…` with block brackets. Numbers: the digits 2 1 9 7 8 0.
- L5: the 9 tile in every visible block gets the gold ring, and a tag "1 nine per block". Numbers: 6, 1, 9.

### sol1-count, 5 lines
- L1: the 100-digit strip as block pills: `[219780] [219780] … ` with a ruler underneath ending at "100". Numbers: 100.
- L2: row `6 × 16 = 96`; the pills fill to 16 with a ×16 counter (slide one pill along, leave ghosts, `slideCount`
  style); a tag "16 nines" and a short 4-tile stub after the last pill labelled "4 left". Numbers: 6, 16, 96, 4.
- L3: the stub's tiles fill in `2 1 9 7` (digits 97 to 100), the 9 gets the gold ring + a "+1" pop. Numbers: 4, 2, 1, 9, 7.
- L4: row `16 + 1 =` followed by an empty answer box. Numbers: 16, 1. (No 17 yet.)
- L5: the box fills with **17** (big, green), choice C chip turns green with ✓ (strong beat, chime at line end).
  Numbers: 17.

### sol2 (chapter "Solution 2: one fraction, then the nines' spots"), 7 lines
- L1: row `7 × 13 = 91`. Numbers: 7, 13, 91.
- L2: row `13/91 + 7/91 = 20/91` (dfrac). Numbers: 13, 91, 7, 20.
- L3: a compact long-division ladder of 20 ÷ 91: the quotient digits `2 1 9 7 8 0` appear one by one (the remainders
  18, 89, 71, 73, 2 may show small and grey in the ladder; they are not spoken, so keep them ≤ 40 px and grey as working).
  Numbers: 20, 91, 2, 1, 9, 7, 8, 0.
- L4: the last remainder `20` circles back to the start with a loop arrow; tag "Same block!" over `219780`. Numbers: 20, 6.
- L5: a position ruler 1…100 under the compressed strip; gold pins at 3, 9, 15 labelled, then "every 6" hops, and a
  last pin at 99. Numbers: 3, 9, 15, 6, 99.
- L6: row `99 − 3 = 96`, row `96 ÷ 6 = 16` (jumps), then row `16 + 1 = 17` ("count the first spot"). Numbers: 99, 3, 96,
  16, 6, 17.
- L7: "When to use it" pill: "Don't know the decimals? Make one fraction, then long divide." Text only.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed.
- L1 (A, 1): one block `219780` with its single gold 9 and a "×1" tag; then a "need 100, not 6" note. Numbers: 1, 100, 6.
- L2 (B, 16): row `16 blocks → 16 nines`; the 4-digit stub `2 1 9 7` flashes with its 9 un-counted (red outline).
  Numbers: 16, 2, 1, 9, 7.
- L3 (D, 18): 17 block pills labelled "rounded up", then row `17 + 1 = 18` ("+1" = the leftover 9). No `16.7` or other
  decimal (not spoken). Numbers: 18, 17, 9.
- L4: row `17 × 6 = 102` with "102 > 100" in red, then strike the `17 + 1 = 18` row; tag "only 16 fit".
  Numbers: 17, 102, 100, 16.
- L5 (E, 33): a strip with a 9 every 3rd tile (pale, dashed: "imagined"). Numbers: 33, 9, 3.
- L6: row `100 ÷ 3 = 33 R 1`; then the real strip with 9s 6 apart replaces the dashed one. Numbers: 100, 3, 33, 1, 6.
- L7: amber warning card (not red): `1/13 = 0.076923…`, its 9s ringed, tag "17 nines in 100 digits too: luck!". Numbers:
  1/13, 17.

### variant (chapter "Your turn: a variant"), 2 lines
Variant card: `1/7 + 1/11` (dfrac), then "First 40 digits after the decimal point: how many 3s?". L1 numbers: 1/7, 1/11.
L2: 40, 3. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "The variant: the answer"), 5 lines
- L1: `1/11 = 0.090909…` strip; bracket the 6-digit block `090909`. Numbers: 1/11, 0, 9, 6.
- L2: column addition `142857 + 090909 = 233766` (single equation row, plus the column version). Numbers: those digits.
- L3: the two 3 tiles in the block get rings; rows `6 × 6 = 36` and `6 × 2 = 12`. Numbers: 2, 3, 6, 36, 12.
- L4: 4-tile stub `2 3 3 7`, its two 3s ringed, "+2"; row `12 + 2 =` with an empty box (no 14). Numbers: 4, 2, 3, 7.
- L5: box fills with **14**, green badge (chime at line end). Numbers: 14.

### recap (chapter "Recap"), 3 lines
- L1: card "Add repeating decimals block by block. Count full blocks + the leftover digits." No numbers.
- L2: the leftover stub with a magnifier: "Check the leftover!" No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Hunt Them Down!"**. Figure: big `1/7 + 1/13` (dfrac) above a digit strip
`0. ? ? ? ? ? ? …` (blank "?" tiles) with a magnifier over it. Never 17, no sum digits, no choice row.

## Title + thumb pairs (picked: 1)
1. `1/7 + 1/13: How Many 9s in 100 Digits? | AMC 8 Decimals` (55) / "Hunt Them Down!"
2. `Add 1/7 and 1/13: Count the 9s | AMC 8 Repeating Decimals` (57) / "100 Digits Deep?"
3. `First 100 Digits of 1/7 + 1/13: How Many 9s? | AMC 8 Decimals` (61, too long) / "Spot Them All?"
4. `1/7 Has No 9s. Add 1/13, Then Count | AMC 8 Decimals` (52) / "100 Digits Deep?"
5. `Nines in 1/7 + 1/13, First 100 Digits | AMC 8 Repeating Decimals` (64, too long) / "Hunt Them Down!"
Pick 1 over 2: it carries both search phrases ("1/7 + 1/13", "9s in 100 digits") and reads as a question within 40 chars.

## meta.json (videos/2026-12-01-seventh-plus-thirteenth/meta.json): written; the builder adds the chapter lines.
