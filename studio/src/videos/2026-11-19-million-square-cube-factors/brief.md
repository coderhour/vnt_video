# Build brief: 2026-11-19-million-square-cube-factors

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-389` (difficulty 5). Answer **21, choice C**.
Variant (factors of one billion that are squares, cubes or both; choices 16, 25, 37, 41, 45) answer **37**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS,
and list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860. No bank figure: number theory, so the visuals are
prime tiles, a 7×7 exponent dot grid, and root lists (defined below). Nothing here is measurable, so no off-scale rule applies.

Bank prompt (verbatim on the question card): "How many positive factors of \(10^6\) are perfect squares or perfect cubes (or both)?"
Show `10^6` with a small grey `= 1{,}000{,}000` under/next to it (the voice says "ten to the sixth, one million").
Choices (letters fixed): A 9, B 16, C 21, D 25, E 29.

Hook pattern: **trap-first** (25 = squares + cubes with the overlap left in, the bank's tempting wrong choice). The hook line
names only 25 as wrong; it says nothing about the method or the overlap.

## Global rules
- Never show 21, a "C" badge, or a ✓ before `sol1-both` L5. Never show the variant's 37 (or a ✓ on it) before `variant-answer` L5.
- The question scene must NOT repeat the hook ("25") anywhere except the D chip.
- Exponents: the voice says "ten to the sixth" / "six twos". On screen use the big row `2 \times 2 \times 2 \times 2 \times 2 \times 2 \times 5 \times 5 \times 5 \times 5 \times 5 \times 5`
  (or tiles), with `2^6 \times 5^6` small in grey as a label "six twos, six fives". When `2^6` / `5^6` appears, it carries the words.
- No "d(n)", "τ", "∪", "∩", "|A|", "mod", "inclusion–exclusion" on screen. Words: "squares", "cubes", "both", "counted twice".
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px (`\dfrac` not needed; there are no fractions), longest row ends before x ≈ 1880.
- Shown == said: the "Numbers" listed per line are the full set of NEW numbers for that line. Don't put unsaid numbers on screen
  (e.g. don't label grid dots with their values 2^a·5^b; only the four overlap dots get values, on sol1-both L4).
- Answer reveals (sol1-both L5, variant-answer L5): chime at the END of the line.
- Every strike-through keeps the row true: if a row is struck, strike its result too.

## TTS notes
- "sixty-four", "fifteen thousand six hundred twenty-five": if `--check` drifts, give the noun ("the number sixty-four").
- "the root's twos" — if heard as "roots", reword to "the twos in the root" and report it.
- "ten to the ninth" / "ten to the sixth" — if heard as "tenth", reword ("ten, to the sixth power" is NOT allowed: no jargon; use "six tens multiplied").

## Colors (one meaning each, whole video)
- Blue = twos (tiles, grid x-axis), pink = fives (tiles, grid y-axis).
- Green `#0cc281`: square factors. Violet `#7b61ff`: cube factors. Amber ring: "both" (counted twice).
- Red `#ef4343`: traps / ✗. Success `#21c45d`: final ✓.

## Figure T (prime tiles)
Rounded squares (~90 px) with a big digit: blue "2", pink "5". One million = a row of six blue tiles + a row of six pink tiles.
Ten = one blue + one pink tile stuck together (a "10 pair").

## Figure G (exponent grid)
7×7 dots (r ≈ 22, spacing ~80 px), grid block x ≈ 260–740, y ≈ 230–710 (left half). x-axis "number of twos" 0…6 (blue labels,
48 px, below the grid), y-axis "number of fives" 0…6 (pink labels, left of grid; 0 at the bottom, 6 at the top, maths-style).
Each dot = one factor. Right half (x 900–1860) holds equation rows and chips.

## Scenes

**intro** (chapter "The question", 1 line, hold 0.3) — on screen from frame 0
- L1 the question card (compact) is already up with the five choice chips; the D chip "25" pulses, gets a red "?" tag, then a red
  sweep "It isn't." on the last words. Numbers: 25 (on the chip; also the `10^6` / 1,000,000 on the card). Don't show any method.

**question** (same chapter; full card + chips stay)
- L1 "Hi, I'm Vantee." nothing new.
- L2 Mark-sweep "\(10^6\)" (grey "= 1,000,000" appears), then "perfect squares", "perfect cubes", "(or both)". Numbers: 10^6, 1,000,000.
- L3 choice chips pulse as read: 9, 16, 21, 25, 29.

**asked** (card shrinks to a top strip with the choices)
- L1 chip "factor = divides 1,000,000, no remainder". Numbers: 1,000,000.
- L2 green chip `3 \times 3 = 9` "square". Numbers: 3, 9.
- L3 violet chip `2 \times 2 \times 2 = 8` "cube". Numbers: 2, 8.
- L4 two overlapping outlined bubbles "squares" (green) / "cubes" (violet), no numbers inside, tag "count each factor once". No numbers.

**try1** (pause, hold 5): PauseCard, question + choices visible, `<Countdown seconds={5}>`.

**sol1-grid** (chapter "Solution 1: a grid of factors")
- L1 six "10" tiles slide in one by one, `10 \times 10 \times 10 \times 10 \times 10 \times 10 = 1{,}000{,}000`. Numbers: 10, 6 (chip "six tens"), 1,000,000.
- L2 each 10 tile splits into a blue 2 and a pink 5 (`10 = 2 \times 5`); the twos gather into a row of six, the fives into a row of six.
  Chip "six twos × six fives" (+ small grey `2^6 \times 5^6`). Numbers: 10, 2, 5, 6.
- L3 a "factor" bracket picks 2 of the blue tiles and 1 of the pink tiles as an example (no product shown). No new numbers.
- L4 blue column labels 0…6 appear as "zero to six twos" (chip "7 options"); pink row labels 0…6 (chip "7 options"). Numbers: 0, 6, 7.
- L5 the 7×7 dots fill in row by row (a sweep, not a counter that passes 21 or 25), chip `7 \times 7 = 49 \text{ factors}`. Numbers: 7, 49.
  Grid stays for sol1-squares, sol1-cubes, sol1-both.

**sol1-squares**
- L1 a square factor's tiles drawn as matched pairs: two identical groups of tiles (e.g. [blue 2, pink 5] and [blue 2, pink 5]) joined
  by a "×", with pair brackets over the two blues and the two pinks (no product printed). Chip "pairs". No new numbers.
- L2 blue columns 0, 2, 4, 6 light green; chip "even: 0, 2, 4, 6 → 4 options". Numbers: 0, 2, 4, 6.
- L3 pink rows 0, 2, 4, 6 light green; the 16 intersection dots fill green; row `4 \times 4 = 16` "square factors". Numbers: 4, 16.

**sol1-cubes**
- L1 three identical tile groups (e.g. [blue 2] three times) joined by "×", bracketed as one group of three; chip "twos in groups of three". Numbers: 3.
- L2 columns 0, 3, 6 and rows 0, 3, 6 outline violet; the 9 dots get a violet ring (green fill stays); row `3 \times 3 = 9` "cube factors". Numbers: 0, 3, 6, 9.

**sol1-both**
- L1 the dots that are BOTH green-filled and violet-ringed pulse amber: the four corners (0,0), (6,0), (0,6), (6,6). Tag "counted twice". No numbers.
- L2 chip "even AND multiple of 3: 0 or 6" on both axes (columns 0 and 6, rows 0 and 6 highlighted). Numbers: 3, 6, 0.
- L3 row `2 \times 2 = 4` amber "counted twice". Numbers: 2, 4.
- L4 values appear on the four amber corners as said: (0,0) "1", (6,0) "64" with tag "six twos", (0,6) "15,625" with tag "six fives",
  (6,6) "1,000,000". Numbers: 1, 64, 6, 15,625, 1,000,000.
- L5 strong motion beat: row `16 + 9 - 4 = 21` (16 green, 9 violet, 4 amber), Answer badge "C: 21" (shotcraft reveal card), chime at END.
  Numbers: 16, 9, 4, 21.

**sol2** (chapter "Solution 2: shrink the million"; three columns: squares | cubes | both, left to right)
- L1 chip `\text{square factor} = \text{root} \times \text{root}`. No numbers.
- L2 tiles: root's tiles (blue/pink) duplicated → "doubled"; chip "doubled ≤ 6 → root has ≤ 3 twos, ≤ 3 fives". Numbers: 6, 3.
- L3 row `2 \times 2 \times 2 \times 5 \times 5 \times 5 = 1000`, tag "root divides 1000". Numbers: 3 (three twos/fives), 1000.
- L4 row "0 to 3 of each: `4 \times 4 = 16` roots → 16 squares ✓ (same as before)". Numbers: 0, 3, 4, 16.
- L5 cubes column: "root used 3 times; tripled ≤ 6 → ≤ 2 of each". Numbers: 3, 6, 2.
- L6 row `2 \times 2 \times 5 \times 5 = 100` (as "two twos times two fives" is said), tag "root divides 100"; then the nine roots appear one by one
  as said: 1, 2, 4, 5, 10, 20, 25, 50, 100; chip "9 cube factors". Numbers: 2, 5, 100, 1, 4, 10, 20, 25, 50, 9.
  (The "25" here is a root, not choice D: keep it violet in the root list, no choice styling.)
- L7 both column: chip "every count a multiple of 6 → root used 6 times". Numbers: 6.
- L8 "at most one 2 and one 5" → roots 1, 2, 5, 10 appear, chip "4". Numbers: 1, 2, 5, 10, 4.
- L9 row `16 + 9 - 4 = 21` again (green check, no chime); then chip "pick it when listing small factors beats a grid". Numbers: 16, 9, 4, 21.

**traps** (chapter "Common traps"; one red card per trap, choice chip on the left, small grid thumbnail on the right of each card)
- L1 card A 9: grid with only the violet rings; verdict "cubes only" ✗ (no product row). Numbers: 9.
- L2 card B 16: grid with only the green dots; verdict "squares only" ✗ (no product row). Numbers: 16.
- L3 card D 25: row `16 + 9 = 25`. Numbers: 25, 16, 9.
- L4 same card: the four amber corners pulse twice (once green, once violet), tag "4 counted twice" ✗ (strike `16 + 9 = 25` as a whole row,
  result included). Numbers: 4.
- L5 card E 29: row `25 + 4 = 29` ✗ "added the overlap". Numbers: 29, 25, 4.
- L6 habit card: two overlapping bubbles, "add both lists, then take away the overlap once". No numbers.

**variant** (chapter "Your turn: one billion")
- L1 card: "How many factors of \(10^9\) (one billion = 1,000,000,000) are perfect squares, perfect cubes, or both?";
  nine "10" tiles slide in as "nine tens" is said. Numbers: 10^9 / 1,000,000,000, 9, 10.
- L2 five choice chips as read: 16, 25, 37, 41, 45 (no letters, in this order). No ✓.

**try2** (pause, hold 5): PauseCard with the variant card visible, `<Countdown seconds={5}>`.

**variant-answer** (chapter "One billion: the answer"; a 10×10 dot grid, same layout and colors as Figure G, labels 0…9; spacing ~56 px so it fits y 200–720)
- L1 chip "nine twos × nine fives" (grey `2^9 \times 5^9`), axis labels 0…9 appear. Numbers: 9, 0.
- L2 columns/rows 0, 2, 4, 6, 8 green; 25 dots fill green; row `5 \times 5 = 25`. Numbers: 0, 2, 4, 6, 8, 5, 25.
- L3 columns/rows 0, 3, 6, 9 violet; 16 dots ringed; row `4 \times 4 = 16`. Numbers: 0, 3, 6, 9, 4, 16.
- L4 amber corners at (0,0), (6,0), (0,6), (6,6); row `2 \times 2 = 4`. Numbers: 3, 0, 6, 2, 4.
- L5 row `25 + 16 - 4 = 37`, chip 37 turns green ✓ (strong beat), chime at END. Numbers: 25, 16, 4, 37.

**recap** (chapter "Recap")
- L1 tiles row (six blue 2s, six pink 5s) under "break into primes, count each prime in a factor". No numbers.
- L2 three chips: green "squares: even counts", violet "cubes: multiples of 3", amber "subtract the overlap". Numbers: 3.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Picture the primes!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Squares or Cubes in 1,000,000?"** (if it wraps badly: "Square or Cube Factors?").
- Figure: the 7×7 dot grid (Figure G) with plain unlabeled axes (no 2/5 tiles, no 0–6 labels on the Thumb), a few dots green and a few violet-ringed but NOT the final
  count readable (no labels on dots, no "16", "9", "4" rows), plus a big "10⁶ = 1,000,000" tag. Never 21, a C badge, or a choice row.

## meta.json (videos/2026-11-19-million-square-cube-factors/meta.json)
- title (65 chars): `Square or Cube Factors of a Million? Not 25 | AMC 8 Number Theory`
- description:
  ```
  How many factors of one million are perfect squares or perfect cubes (or both)?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on counting perfect square and perfect cube factors, solved with prime factorization and a grid of factors. (Level 5 of 5)
  Vantee splits one million into twos and fives, counts the square and cube factors two ways, and explains every wrong choice.
  Then try the variant: the same question for one billion.

  <chapter lines from tts.py>
  ```
- pinned_comment: `How many positive factors of one million (10^6) are perfect squares or perfect cubes, or both: 9, 16, 21, 25 or 29? Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_mixed_template:c1-389`, posts `[]`, no status.
