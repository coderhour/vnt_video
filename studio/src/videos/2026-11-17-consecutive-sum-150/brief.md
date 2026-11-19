# Builder brief: 2026-11-17-consecutive-sum-150

Question `amc_practice_amc8_number_theory_template:c1-908` (no bank figure). Answer **D = 15** (3 + 4 + … + 17).
Variant (total 100) answer **8** (9 + 10 + … + 16). Hook pattern: which is bigger / guess first ("ten or twelve: which can?").
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 58 lines.

Choices (letters fixed): A 10, B 12, C 14, D 15, E 17.
Prompt on screen: "The number \(150\) is written as a sum of consecutive positive integers. What is the largest possible
number of integers in the sum?"

## Global rules
- Never show 15 as "the answer" (no D badge, no "15 numbers" highlighted as winner, no run 3…17) before `longest` L4.
  The run 3 + 4 + … + 17 appears first on `longest` L6; answer badge **D · 15** on `longest` L7 ("fifteen", after the pause).
  Never show 8 or the run 9…16 or "100 = …" sums before `variant-answer` L4. Never show 100 anywhere before `variant` L0.
- **Staircase** (central object of Solution 1): columns of unit blocks, column i has i blocks, bottom-aligned, columns
  left to right. Base blocks = white with grey outline. **Lift blocks** = one extra layer of blocks added UNDER every
  column (whole staircase rises), in secondary purple `#7b61ff` light tint, so a lift of m adds m layers of k blocks
  each. Each column carries its number (the column's height) under / on top at ≥ 48 px. For k = 15/16/17 the columns get
  narrow: fine to drop blocks and draw solid bars with a grid texture, but the number labels must stay ≥ 48 px (label
  only first, last and a few in the middle if needed: "1 2 3 … 16").
- **Pair arcs**: purple arcs joining first with last, 2nd with 2nd-last, … each labelled with the pair sum.
- **Run strip** (Solution 2, traps, variant): a row of rounded number tiles (≥ 56 px digits). Middle tile = primary
  green `#0cc281` fill, white digit. Pair arcs over the strip as above.
- Red `#ef4343` = fails / trap; green `#21c45d` check = works.
- A **count ledger** on the right side through `lift` and `longest`: rows "10 ✗", "12 ✓", "17+ ✗", "16 ✗", "15 ✓" added
  when each is settled (10 ✗ on `lift` L2, 12 ✓ on `lift` L5, "17 or more ✗" on `longest` L1, 16 ✗ on L3, 15 ✓ on L6).
- Stage above y ≈ 860. Maths ≥ 48 px; `\dfrac` for fractions. No decimals anywhere. No running counter sweeping through
  choice values (e.g. a sum ticking up past 150 is fine only as the listed values 136, 153; don't animate 10…17 counts).
- Every number listed per line below is exactly what the voice says; show nothing else numeric that the voice doesn't say
  except the column labels of a staircase/strip already on screen.

## intro (1 line, chapter "The question")
- L0: from frame 0 a big "150" in the center-right, and two question chips on the left that pop in on the words:
  "10 in a row?" (on "Ten") and "12 in a row?" (on "twelve"), each with a "?" (no ✓/✗ yet), an "or" between them. Optional
  decorative ghost strip of blank tiles. Shown numbers: 10, 12, 150.

## question (3 lines) — full prompt + choices on screen by ~8 s
- L0: prompt card; Mark-sweep "consecutive positive integers" and the \(150\).
- L1: Mark-sweep "largest possible number of integers".
- L2: choices row A–E: 10, 12, 14, 15, 17. Poster fallback: ~1 s into L2.

## asked (3 lines)
- L0: name line (shared clip). Keep the question card, shrink it to the top.
- L1: run strip 7, 8, 9 with label "consecutive = in a row"; then chip "positive: each number ≥ 1".
- L2: goal chip: "longest run that adds to 150" with "LONGEST" bold. Shown: 150.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## stairs — Solution 1: staircase and lift (3 lines)
- L0: tag "smallest run = staircase". Staircase columns 1, 2, 3 grow in on "one block, two, three", then extend to 10
  columns (labelled 1…10).
- L1: pair arcs 1–10 and 2–9 drawn on the words ("one with ten, two with nine"), labels 11.
- L2: remaining arcs 3–8, 4–7, 5–6 (each 11); `5 \times 11 = 55`; chip "1 to 10 = 55". Shown: 11, 5, 55.

## lift (6 lines)
- L0: one purple layer of 10 blocks slides in under all 10 columns (columns now 2…11); chip "+10". Shown: 10.
- L1: readouts stepping (discrete, no tween): `55` → `65` → `75` each with one more purple layer (on the words);
  the last digit 5 of each in green-highlight; then `55, 65, 75, \ldots` with caption chip "always ends in 5".
- L2: `150` with its 0 highlighted red vs the 5s; ledger row "10 ✗". Intro chip "10 in a row?" gets a red ✗.
- L3: new staircase of 12 columns (1…12), pair arcs 1–12 … 6–7, each 13; `6 \times 13 = 78`. Shown: 12, 6, 13, 78.
- L4: `150 - 78 = 72`, then `72 = 12 \times 6`.
- L5: 6 purple layers lift the 12 columns; labels become 7, 8, …, 18 (show 7, 8 and 18 clearly). Chip
  `7 + 8 + \cdots + 18 = 150` ✓; ledger row "12 ✓"; intro chip "12 in a row?" gets a green ✓. Shown: 12, 6, 7, 8, 18.

## longest (8 lines)
- L0: staircase of 16 columns (labels 1 … 16); arcs grouped, label "8 pairs of 17": `8 \times 17 = 136`.
- L1: a 17th column (17 blocks) appends; `136 + 17 = 153`; `153 > 150` in red; ledger "17 or more ✗".
- L2: back to 16 columns: `150 - 136 = 14`, chip "14 blocks left".
- L3: one purple lift layer outline of 16 dashed blocks under the staircase with only 14 filled; "1 lift = 16 blocks";
  `14` ✗ "not a multiple of 16". Ledger "16 ✗". Shown: 16, 14.
- L4: remove the 16th column (fade it out, labelled −16): `136 - 16 = 120`, chip "1 to 15 = 120". Shown: 136, 16, 15, 120.
- L5: `150 - 120 = 30`, `30 = 15 \times 2`; two purple lift layers slide under the 15 columns. Shown: 30, 15, 2.
- L6: column labels morph: 1 → 3 and 15 → 17 (highlight these two); `3 + 4 + \cdots + 17 = 150` ✓; ledger "15 ✓".
  Shown: 1, 3, 15, 17, 150.
- L7: ledger glows (17+ ✗, 16 ✗, 15 ✓); answer badge **D · 15** appears on "fifteen" (after the pause), chime at the END
  of the line. Strong motion beat #1.

## middle — Solution 2: the middle number (7 lines)
- L0: run strip 3, 4, 5, middle 4 green; `3 + 4 + 5 = 3 \times 4` (no "= 12": the voice doesn't say 12). Arrows from 3 and 5 meeting at 4 ("borrow one, give one") optional.
- L1: rule card: "odd count: sum = count × middle".
- L2: chip "count must divide 150"; odd-divisor chips appear one by one: 1, 3, 5, 15, 25, 75.
- L3: chip 15 highlighted: `\dfrac{150}{15} = 10`; strip of 15 tiles, middle tile 10 green.
- L4: brace "7" over the left 7 tiles and "7" over the right 7; tiles read 3 … 17 (label 3, 10, 17 clearly); green ✓.
  Shown: 7, 3, 17, 15.
- L5: chip 25 → "middle 6" chip (no fraction: the voice doesn't say it), strip of 25 tiles with middle 6 green; brace "12" over the left side; `6 - 12 < 1`
  in red ✗ (no −6: the voice says "below one"). Shown: 25, 6, 12, 1.
- L6: chip 75 struck red ("even worse"); chip 15 gets "best odd count". Chips 1, 3, 5 stay neutral (they work but are
  short; don't add counts).

## pairs (8 lines)
- L0: tag "even count: no middle". Run strip 7 … 18 (12 tiles) with no green tile; arcs first↔last drawn inward.
- L1: arcs 7–18 and 8–17 labelled 25 (on the words), then the rest 9–16, 10–15, 11–14, 12–13 all 25.
- L2: tiles get small "odd"/"even" tags alternating (7 odd, 8 even, …, 18 even); ends 7 (odd) and 18 (even) highlighted.
- L3: `\text{odd} + \text{even} = \text{odd}`; rule card: "pairs × pair sum = 150".
- L4: table "pair sum | pairs": 75 | 2 pairs, 25 | 6 pairs (row links to the 7…18 strip),
  under a "pairs × pair sum = 150" header (no fractions, no "4 numbers": not said). Shown: 150, 75, 2, 25, 6.
- L5: row 15 | 10 pairs → "20 numbers"; mini note "last number ≥ 20 > 15" ✗. Shown: 15, 10, 20.
- L6: rows 5, 3, 1 greyed with ✗ ("even worse", no pair counts shown); "best even: 12" vs "best odd: 15", 15 wins (green).
- L7: tag "use it when: big total → list odd factors".

## traps (6 lines, chapter "Common traps"). One red-bordered card per wrong choice.
- L0: card A **10**: `\dfrac{150}{10} = 15` with "middle?" tag. Shown: 10, 150, 15.
- L1: same card: strip of 10 blank tiles with 5 pair arcs; `\dfrac{150}{5} = 30`, "30 is even ✗ — pair sum must be odd".
  Shown: 10, 5, 30.
- L2: card B **12**: `7 + 8 + \cdots + 18 = 150` ✓ but "not the longest" (small "15 > 12" is NOT said: show only the ✓
  and the tag). Shown: 12, 7, 18.
- L3: card C **14**: "14 numbers = 7 pairs", `150 \div 7` ✗ "not whole". Shown: 14, 7, 150.
- L4: card E **17**: mini staircase of 17 columns near a "150" line. Shown: 17, 150.
- L5: same card: `1 + 2 + \cdots + 17 = 153 > 150` ✗; habit chip "Check the smallest run first!". Shown: 17, 153.

## variant (2 lines, chapter "Your turn: one hundred")
- L0: prompt card "Write 100 as a sum of consecutive positive integers." (the first 100 shown here).
- L1: second line "What is the largest possible number of integers?" No choices. No 8.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt visible.

## variant-answer (6 lines, chapter "One hundred: the answer")
- L0: two labelled slots "odd counts" | "odd pair sums", the same chips 1, 5, 25 under both ("divide 100"). Shown: 100, 1, 5, 25.
- L1: odd-count chip 25: `\dfrac{100}{25} = 4`; strip with middle tile 4 green, brace "12" below it (to the left),
  red ✗ "no room". Shown: 25, 100, 4, 12.
- L2: odd-count chip 5: `\dfrac{100}{5} = 20`; strip 18, 19, 20, 21, 22 (20 green) ✓. Shown: 5, 100, 20, 18, 22.
- L3: pair-sum chip 25: `\dfrac{100}{25} = 4` pairs → "8 numbers" (8 is first shown here). Shown: 25, 4, 8.
- L4: strip of 8 tiles: middle two 12, 13 appear first with an arc "25"; then three tiles grow out each way to 9 … 16
  ("+3 each way"), all 4 arcs labelled 25 ✓. Shown: 25, 12, 13, 3, 9, 16.
- L5: pair-sum chips 5 → "20 pairs", 1 → "100 pairs", both struck red "way too many"; then answer badge **8** ("longest
  run: 8 numbers") on "eight" (after the pause), chime at the END of the line. Strong motion beat #2. Shown: 5, 1, 20, 100, 8.

## recap (3 lines, chapter "Recap")
- L0: two rule cards side by side: "odd length: sum = count × middle" | "even length: sum = pairs × pair sum".
- L1: mini staircase with a "start here" arrow; tag "test counts long → short".
- L2: `<SignOff start={at(recap, 2, 0.1)} text="Keep adding!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Longest run to 150?"** ("150" in primary green or "Longest" in red).
- Figure: the staircase (e.g. 12 columns, purple lift layers under it) with a big "?" count badge, or a run strip
  "? + ? + ? + … = 150". Never 15 (and avoid showing 15 columns/tiles), no choices, no captions.

## meta.json
- title (≤ 70 chars): `AMC 8 Practice: Sum of Consecutive Integers — How Long Can It Get?` (66 chars)
- description:
  ```
  AMC 8 practice problem on writing 150 as a sum of consecutive positive integers, solved with a staircase and with the middle-number trick. (Level 5 of 5)
  Can ten numbers in a row add to 150? Twelve? Vantee builds the smallest run of each length as a staircase, lifts it into place, then checks every count a second way by pairing the ends.
  Then try the twist: the same question for 100.

  <chapter lines from tts.py>
  ```
  (Line 2 mentions the hook guesses 10 and 12, not the answer. Keep 15 out of the description.)
- pinned_comment: `150 is written as a sum of consecutive positive integers. What is the largest possible number of integers in the sum? Comment your answer before you watch the solution!`
- created `2026-11-17`, question_id `amc_practice_amc8_number_theory_template:c1-908`, posts `[]`.
