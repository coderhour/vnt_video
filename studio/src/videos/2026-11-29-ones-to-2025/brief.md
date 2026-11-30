# Build brief: 2026-11-29-ones-to-2025

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-172` (difficulty 5). Answer **1613** (choice D,
index 3). Variant (count the digit 2 from 1 to 2025) answer **635**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (with caption overrides for 007 / 000 / "1s"). Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure, nothing to scale.** This is a digit-counting video: the visuals are number strips, a padded digit
column, lists and a place-value table. No lengths or areas, so the off-scale rule does not apply.

Bank prompt (verbatim on the question card): "Rosa writes all the whole numbers from \(1\) to \(2025\). How many times does
she write the digit \(1\)?"
Choices (A–E, in this order): 613, 1600, 1603, 1613, 1623. Letters A–E are fine here (no letter collision): the traps
scene says "Choice A/B/C/E".

Hook pattern: **guess-first**, worded as a question ("Guess first: how many ones do you write from one to 2025?"). No size
claim, no method, no choice ruled out. Not trap-first (the tempting 1603 / 1623 sit right next to the answer).

## Near-twins (same batch)
`2026-11-29-erase-zeros-and-ones` (c1-176) and `2026-11-29-printer-runs-out` (c1-173) also count digits by place. Keep
this video's look distinct: Solution 1 here is the **zero-padded 000–999 block** (not "sort numbers by length"), and the
key visual is the three-slot digit column.

## Global rules
- Full question card AND the five choice chips on screen by ~8 s: bring the card + chips in during intro / question L1
  ("Hi, I'm Vantee."). Question L2 highlights phrases; question L3 only highlights each chip as it is read.
- Never show 1613, a ✓ on choice D, "3 + 10", "13" or "1600" before their lines: 1600 first appears in sol1-second L3;
  13 / 1613 not before sol1-left L5 / L6 (1613 only on L6). The pre-pause scenes (intro, question, asked, try1) show no
  300, 1000, "by place", padded zeros or blocks.
- Never show the variant's answer 635, or its 600 / 26 / 6 / 3, or "2020–2025", before variant-answer. The variant and
  try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Write "+", "×", "=" and words.
- Every digit 1 being counted is drawn in primary `#0cc281` (bold) when it is "lit"; digit 2s in the variant in
  secondary `#7b61ff`.
- Answer reveals (sol1-left L6, variant-answer L6): chime at the END of the line, strong motion beat.
- Trap cards use error red `#ef4343`; the correct count success green `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a horizontal number strip scrolling slowly left: `1, 2, 3, … 10, 11, 12, … 2024, 2025` (show ~14 numbers with an
ellipsis gap, ending at 2025 on the right). Every digit 1 in it glows green. A "Guess first!" pill pops on "Guess first".
Numbers said: 1, 2025 (the strip is decoration; keep it light so it doesn't read as a list of said numbers).
During the line's last ~1 s the question card + choice row start sliding in (they must be fully up by ~8 s).

### question, 3 lines
Strip shrinks to the top (y ≈ 120, scale 0.6). Prompt card center, choice chips A–E under it (on screen from L1).
- L1 "Hi, I'm Vantee.": card + chips complete.
- L2: highlight "from 1 to 2025" and "the digit 1". Numbers: 1, 2025.
- L3: each chip pulses as it is read: 613, 1600, 1603, 1613, 1623. No chip is singled out after.

### asked, 1 line
Two big number tiles: `11` with both 1s lit green and a "×2" tag; then `111` with three lit and "×3". A small row
"count digits, not numbers". Numbers: 11, 111, 2, 3 (the tags).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-pad (chapter "Solution 1: blocks of a thousand"), 5 lines
Shared visual: **the padded column**, three digit slots per row (hundreds | tens | ones), headed "H T O".
- L1: label "every number below 1000 → 3 digits". Numbers: 1000, 3.
- L2: `7` morphs to `0 0 7` (the two zeros fade in grey); `42` morphs to `0 4 2`. Tag "zeros add no 1s". Numbers: 7, 0, 0,
  7, 42, 0, 4, 2.
- L3: the column becomes a tall scroll `000, 001, 002, … 998, 999` (show ~8 rows + ellipsis), label "1000 numbers × 3
  digits". Numbers: 000, 999, 1000, 3.
- L4: highlight one column at a time (ones column, then tens, then hundreds): in each, the 1s light green and a counter
  reads "100" beside it. Label "10 digits, equal turns". Numbers: 10, 100.
- L5: row `3 × 100 = 300`, tag "1 to 999". Numbers: 3, 100, 300, 999.

### sol1-second, 3 lines
- L1: the same column gets a `1` slot added in front (thousands column): rows `1000, 1001, … 1999`. The last three slots
  are the same 000–999 list (bracket over them: "same list"). Numbers: 1000, 1999, 3.
- L2: last-three-slots bracket → "300"; then the whole front column lights green → "1000". Numbers: 300, 1, 1000.
- L3: row `300 + 300 + 1000 = 1600`, tag "1 to 1999". Numbers: 300, 1000, 1600.

### sol1-left, 6 lines
Keep `1600` in a small box top-left. Show the 26 leftovers as a 2-row grid of tiles 2000…2025 (13 per row).
- L1: grid appears; the leading "20" of every tile dims grey. Numbers: 2000, 2025, 2, 0.
- L2: light the ones-place 1 in 2001, 2011, 2021; counter "3". Numbers: 2001, 2011, 2021, 3.
- L3: light the tens-place 1 in 2010–2019 (bracket over them); counter "10". Numbers: 2010, 2019, 10.
- L4: 2011 pulses: both its 1s are lit (one from each list), tag "2 ones". Numbers: 2011, 2.
- L5: row `1600 + 3 + 10 = ?` (the `?` waits). Numbers: 1600, 3, 10.
- L6: `?` flips to `1613` (green), choice D chip turns green with a ✓. Chime at the end. Numbers: 1613.

### sol2 (chapter "Solution 2: one place at a time"), 9 lines
A 4-row place table, filled row by row: Ones / Tens / Hundreds / Thousands | which numbers | count.
- L1: empty table. No numbers.
- L2: Ones row: "1, 11, 21, …, 2021", tag "1 in every 10". Numbers: 1, 11, 21, 2021, 10.
- L3: row `2021 − 1 = 2020 → 202 jumps of 10`, then `202 + 1 = 203` → count 203. Numbers: 2021, 1, 2020, 202, 10, 203.
- L4: Tens row: "10–19 in each full hundred", `20 × 10 = 200`. Numbers: 10, 19, 20, 200.
- L5: "+ 2010–2019" → `200 + 10 = 210` → count 210. Numbers: 2010, 2019, 10, 210.
- L6: Hundreds row: "100–199, 1100–1199" → count 200. Numbers: 100, 199, 1100, 1199, 200.
- L7: Thousands row: "1000–1999" → count 1000. Numbers: 1000, 1999.
- L8: sum row `203 + 210 + 200 + 1000 = 1613` with a "same answer" check. Numbers: 203, 210, 200, 1000, 1613.
- L9: pill "When to use it: the list stops at an awkward number, like 2025". Numbers: 2025.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card full opacity, others dimmed. Reuse the
sol2 table rows as small mini-tables where shown.
- L1–L2 (A, 613): the place table with the Thousands row struck → `203 + 210 + 200 = 613`. L2: the thousands column of
  `1000…1999` lights green with tag "1000 ones gone!". Numbers L1: 613. L2: 1000, 1999, 1, 1000.
- L3–L4 (B, 1600): row `1 to 1999 → 1600`, then the leftover grid 2000–2025 (mini) with its 13 lit 1s and a tag "26 numbers,
  13 ones". Numbers L3: 1600, 1999. L4: 26, 13.
- L5 (C, 1603): `1600 + 3 = 1603`, with the 2010–2019 tens bracket shown red-dashed ("missing"). Numbers: 1603, 2010, 2019.
- L6 (E, 1623): `1600 + 3 + 20 = 1623`, the "10" tens bracket drawn twice ("20 ones, only 10 there"). Numbers: 1623, 20, 10.
(All trap arithmetic is asserted in verify.py; B is not in the bank's choice_notes, so it is worded "what you'd get if".)

### variant (chapter "Your turn: count the twos"), 2 lines
Variant card: "Rosa writes 1 to 2025 again. How many times does she write the digit 2?" with a small strip whose 2s glow
purple. L1 numbers: 1, 2025. L2 numbers: 2. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Count the twos: the answer"), 6 lines
- L1: padded column 000–999 with 2s lit purple → count "300" (no `3 × 100`: it isn't said); then the 1000–1999 block
  → "+ 300". Numbers: 999, 2, 300, 1000.
- L2: the thousands column of 1000–1999 shows 1s (no purple), tag "no 2s here"; row `300 + 300 = 600`, tag "1 to 1999".
  Numbers: 1999, 600.
- L3: leftover grid 2000–2025: every leading 2 lights purple → "26". Numbers: 26, 2000, 2025, 2.
- L4: tens 2s in 2020–2025 → "6"; ones 2s in 2002, 2012, 2022 → "3". Numbers: 2020, 2025, 6, 2002, 2012, 2022, 3.
- L5: row `600 + 26 + 6 + 3 = ?`. Numbers: 600, 26, 6, 3.
- L6: `?` → `635`, green badge "635 twos". Chime at the end. Numbers: 635.

### recap (chapter "Recap"), 2 lines
- L1: card "Count each place. Full blocks give every digit equal turns. Then check the leftovers." (text only, no numbers).
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Try your birth year: count the ones up to it. Happy tallying!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"11 Counts Twice!"**. Figure: the number strip `1 … 11 … 111 … 2025` big, every 1
glowing green, with a "?" tally badge. Never 1613, no choice row.

Title + thumb pairs considered:
1. **Rosa Writes 1 to 2025: How Many 1s? | AMC 8 Counting** + "11 Counts Twice!" (picked: a name and the year number
   lead, and the thumb adds a new idea instead of repeating "how many")
2. How Many 1s From 1 to 2025? | AMC 8 Counting + "Guess Before Counting!"
3. Count Every Digit 1 Up to 2025 | AMC 8 Counting + "Tally Them Up?"
4. 1 to 2025: How Often Is 1 Written? | AMC 8 Counting + "111 = Three!"
5. Writing 1 to 2025: Count the 1s | AMC 8 Counting + "Guess the Tally"
Pair 1 beat pair 2: the name makes it a story, and "11 Counts Twice!" names the twist the trap choices hinge on.
Query test: "AMC 8 digit counting 1 to 2025", "how many times is the digit 1 written from 1 to 2025" → title has 1s,
2025, Counting; description line 1 has "digit 1" and "1 to 2025".

## meta.json
Written to `videos/2026-11-29-ones-to-2025/meta.json` (chapters to be added by the builder after tts.py).
