# Builder brief: 2026-12-22-falling-digits-nine

Question `amc_practice_amc10_mixed_template:c4-081` (AMC 10, level 4). Answer **44 (D)**. Variant answer **72**.
`verify.py` asserts every number below. 59 narration lines, `caption_digits: true`. Hook pattern: real-world setup ("Leo collects staircase numbers").
Overlap note: two older videos (`2026-11-18-multiples-9-increasing`, `2026-12-01-sofia-climbing-digits`) use the same "rising digits = digit sets" idea for 4-digit numbers with no zero. This one is different enough to make: falling digits let 0 in, it covers lengths 1–4, and the key idea is new: 0 and 9 are "free digits" you set aside and add back.

## Packaging
- Title: "Falling Digits, Divisible by 9: How Many? | AMC 10 Counting" (59 chars).
  Pairs considered: (1) this + thumb "Zero Counts Too?"; (2) "Staircase Numbers That 9 Divides | AMC 10 Counting" + "Under 10,000?";
  (3) "Not 29! Falling Digits and the Nine Test | AMC 10 Counting" + "Count Them All?"; (4) "Digits Step Down, 9 Divides: Count Them | AMC 10 Counting" + "Is 0 Allowed?";
  (5) "Why 0 and 9 Are Free Digits | AMC 10 Counting" + "How Many?". I chose (1) because "falling digits" and "divisible by 9" are the words people search for, and the thumb hook names the real trap (choice A, 29, comes from leaving zero out). (3) came second, but it puts a choice value in the title.
- **Thumb hook: "Zero Counts Too?"** (red on "Zero"). It shares no word with the title. Chip "AMC 10 Practice".
  Figure: one big digit staircase for **9 8 1 0**. Four rounded tiles left to right, each a column whose height is proportional to (digit + 1): 9 tallest, 0 a short stub.
  Labels are ≥ 120 px digits on top of each tile. The 0 tile is outlined in red with a small "?" beside it. A purple pill "÷ 9" floats top right of the staircase.
  Leave out the answer 44, the choice row and any count. Read it at 0.25 scale and make sure the hook can still be read.

## Global rules
- Line numbers in this brief are 0-indexed (as in `at(scene, i)`).
- Never show 44 (or "forty-four" as a count) before sol1-eighteen line 6, the last line. Never show 72 before variant-answer line 4.
- No running total may pass through 44 early. Running totals in sol1 show only the per-length counts (1, 5, 14, 24) as each one is reached.
- Every number is written big to small (falling). In Solution 1 each digit set is shown as its falling number, e.g. {4,5,9} → 954. The exception is the Solution 2 pair and triple cores: show them as tile sets in the order the voice speaks them (see sol2-cores).
- Keep "sum" badges next to every list group (sum 9 / 18 / 27), so the kid sees the multiple of nine.
- Stage above y ≈ 860. Long lists use columns of chips (≥ 48 px), never one long row.
- Colours: zero tiles purple `#7b61ff`, nine tiles green `#0cc281` (the "free digits" in Solution 2; use the same colours from sol1 on, so the pattern is visible before it's named), other digits neutral `#333`.

## Scenes
**intro** (chapter "The question"; figure from frame 0): the staircase visual for 954. Three tiles step down (heights ∝ digit+1) with the digits on top.
Line 0: tiles build left to right. Line 1: a "÷ 9 ✓" badge pops next to it ("9+5+4 = 18"), then a big "How many under 10,000?".

**question**: line 0 = shared name line (no "Vantee" anywhere else). Lines 1–2: the full question card (prompt text, "(One-digit numbers count.)").
Line 3: choice chips A 29, B 36, C 40, D 44, E 48 (each appears as it is read). The full question is up by ~8 s.

**asked**: three key-fact chips under the question. Line 0: "strictly decreasing → no repeats" (show 9 5 4 ✓, 9 5 5 ✗ with the repeat in red).
Line 1: "< 10,000 → 1, 2, 3 or 4 digits". Line 2: "divisible by 9 ⇔ digit sum is a multiple of 9" (example 954: 9+5+4 = 18).

**try1** (pause, hold 5): `<Countdown seconds={5}>`, with the question card still visible.

**sol1-key** (chapter "Solution 1: list by length"): line 0: three loose tiles 5, 9, 4. Line 1: they snap into the one falling order 9 5 4. Show crossed-out
orders 459 and 549 faint, then "1 set = 1 number". Line 2: a 0 tile can only drop to the end ("90" built: 9 then 0). Then a lone "0" tile, crossed out: "not positive".

**sol1-short**: a 4-column board with headers "1 digit | 2 digits | 3 digits | 4 digits". Line 0: "9" fills column 1, count 1.
Line 1: "9+9 = 18 ✗ repeat" note. Line 2: column 2 fills 90, 81, 72, 63, 54 one by one as spoken, count 5.

**sol1-three**: column 3. Line 0: note "9+9+9 = 27 ✗". Lines 1–2: sub-group "sum 9" with 810, 720, 630, 540 (zero in purple), then 621, 531, 432; count 7.
Lines 3–4: sub-group "sum 18": 981, 972, 963, 954 (nine in green), then 873, 864, 765. At the end of line 4 the column total reads 14.

**sol1-four**: column 4 (or a new panel if space is tight; then keep a mini summary "1 · 5 · 14" in a corner).
Line 0: "9+8+7+6 = 30 < 36", so the sums are 9, 18, 27. Line 1: "sum 9" with 6210, 5310, 4320. Line 2: "sum 27" with 9873, 9864, 9765. Line 3: "sum 18" header with an empty 4-row grid labelled by first digit 9 / 8 / 7 / 6.

**sol1-eighteen**: line 0: row "9…": the seven sum-9 three-digit numbers from sol1-three fly over and get a 9 in front: 9810, 9720, 9630, 9540, 9621, 9531, 9432 (count 7).
Line 1: row "8…": 8730, 8640, 8721, 8631, 8541, 8532 (6). Line 2: row "7…": 7650, 7641, 7632, 7542 (4).
Line 3: row "6…": 6543 (1), then a struck-out "5432: 5+4+3+2 = 14 < 18". Line 4: "7+6+4+1 = 18". Line 5: "3+18+3 = 24" (column-4 count 24).
Line 6: summary row "1 + 5 + 14 + 24 = 44" and the answer badge **44 (D)**, with the chime at the END of the line.

**sol2-free** (chapter "Solution 2: free digits"): line 0: a digit-sum meter beside the sample number 81 (sum 9).
Line 1: add a purple 0 → 810, and the sum stays 9. Add a green 9 → 9810, and the sum becomes 18 (still ×9 ✓). All three are valid answers, so there is no invalid state.
Line 2: the 0 and 9 tiles move to a side tray labelled "free digits". A "core: digits 1–8" box appears.

**sol2-cores**: line 0: "core sum: 0, 9 or 18", plus a note "8+7+6+5 = 26 < 27".
Line 1: rows "empty core: 1", "singles: none", "pairs (4)". The voice says "one eight, two seven…", so show each core as a group of digit tiles in the SPOKEN order (1 8, 2 7, 3 6, 4 5) inside set braces. The digits must match the voice.
Line 2: "triples (6)": tile groups in spoken order {1 2 6}, {1 3 5}, {2 3 4} | {3 7 8}, {4 6 8}, {5 6 7}. Line 3: "4-digit cores (8)" (spoken big-first, so show them falling): 8721, 8631, 8541, 8532, 7641, 7632, 7542, 6543 (highlight 8721 as it is spoken).

**sol2-add**: line 0: a "≤ 4 digits" cap bar. Line 1: take the pair {1 8} and show its 4 versions as falling numbers 81, 810, 981, 9810 (falling order), then "4 × 4 = 16".
Line 2: the triple {1 2 6} → 621, 6210, 9621 ("room for one more"), then "6 × 3 = 18". Line 3: "8 × 1 = 8"; empty core → 9, 90 (with 0 crossed out as not positive) = 2.
Line 4: "2 + 16 + 18 + 8 = 44" with a ✓ "matches Solution 1". Line 5: a takeaway card: "Digits that don't change the test: set aside, add back last."

**traps** (chapter "Common traps"): four red trap cards, one per line, each with its sum.
- A 29: "44 − 15 = 29". Show the 15 numbers ending in 0 struck through (small chips or just "15 numbers end in 0").
- B 36: "44 − 8 = 36". The eight 4-digit cores (8721 … 6543) are missing.
- C 40: "44 − 4 = 40". Lost: 9810, 9720, 9630, 9540.
- E 48: "48 > 44". Both methods give 44, so 4 extras would break a rule (a repeat or a 5th digit).
The D card stays green: "44 ✓".

**variant** (chapter "Your turn: a variant"): card "Strictly falling digits, divisible by 9, under **100,000** (up to 5 digits)". Cap bar now "≤ 5 digits".
**try2** (pause, hold 5): Countdown 5, with the variant card visible.
**variant-answer**: line 0: empty core → 9, 90 = 2. Line 1: pairs 4 × 4 = 16; triples 6 × 4 = 24 (now 621 → 621, 6210, 9621, 96210).
Line 2: 4-digit cores 8 × 3 = 24. Line 3: "1+2+…+8 = 36": show 1–8 in a row, grey out a left-out triple (e.g. 1,2,6 → the core 87543, sum 27). Leave-out sum 9 or 18 → core sum 27 or 18.
Line 4: "6 cores", then "2 + 16 + 24 + 24 + 6 = 72" with the answer badge 72 (chime at the end of the line).

**recap** (chapter "Recap"): two takeaway cards: "Falling digits: count digit SETS" (954 ← {4,5,9}) and "Free digits (0 and 9): set aside, add back if they fit".
Last line: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Checks for figure coordinates
Staircase tile heights must be proportional to (digit + 1), so a 0 still shows as a small stub. Keep the bars strictly decreasing, because equal heights would suggest a repeat.
