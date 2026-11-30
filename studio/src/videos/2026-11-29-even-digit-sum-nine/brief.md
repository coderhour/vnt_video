# Build brief: 2026-11-29-even-digit-sum-nine

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c1-023` (difficulty 5). Answer **95** (Choice C,
index 2). Variant (four-digit even numbers whose digits add to 6) answer **34**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides. Line numbers below are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Counting video: the visuals are a 4-slot digit strip, case tables, staircase dot rows
and a dots-and-dividers row. Dot rows show exactly the count being said, so they are not "rulers" and nothing needs to be
off-scale; but before the pause show NO dot rows, tables or counts at all.

Bank prompt (verbatim on the question card): "How many four-digit even numbers have digits that add up to 9?"
Choices (in this order, lettered A–E): 45, 70, 95, 125, 165.

Hook pattern: **real-world setup** (one line, a person: "Grace's number: four digits, even, digits adding to nine. How
many could it be?"). No size claim, rules out no choice, names no method.

## Global rules
- Full question card AND the choice row on screen by ~8 s (question L2–L3 at the latest).
- Never show 95, a ✓ on choice C, or the sum row `45 + 28 + 15 + 6 + 1` before sol1-total. 95 first appears on
  sol1-total L3 ("Ninety-five!"), the green ✓ on C then.
- Pre-pause scenes (intro, question, asked, try1) show no case counts (45, 28, 15, 6, 1 as counts), no "9 − last digit"
  totals list (9, 7, 5, 3, 1), no dots. The digits 0, 2, 4, 6, 8 (asked L1) are fine.
- Never show the variant's answer 34 or its counts 21, 10, 3 before variant-answer. The variant and try2 cards show only
  the variant question (no choices).
- Shown == said: the numbers per line below are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. No Σ, no "C(n,2)", no "choose" notation: write
  `10 × 9 ÷ 2 = 45`.
- Answer reveals (sol1-total L3, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`.

## Shared visual: the digit strip
Four big tiles `□ □ □ □` (~150 px each). First tile tagged "1–9" (not 0), last tile tagged "even" in primary `#0cc281`.
A badge `sum = 9` to the right. Reuse it scaled ~0.6 at the top (y ≈ 120) in solution scenes, with the last tile filled
by the current case's digit.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the digit strip, big, center, with "?" in each tile. On "even" the last tile glows green; on "adding to nine"
the `sum = 9` badge pops. A "How many?" pill on the last words. Numbers: 4 (as "four digits" label), 9.

### question, 3 lines
Strip slides up (scale 0.7); the full prompt card appears on L1 ("Hi, I'm Vantee.").
- L2: highlight "four-digit", "even" and "add up to 9".
- L3: the five choice chips A 45, B 70, C 95, D 125, E 165 slide in one per value as said.

### asked, 2 lines
"What we know" panel.
- L1: row "first digit: not 0" (red 0 struck under tile 1); row "last digit: 0, 2, 4, 6 or 8" (chips under tile 4).
  Numbers: 4, 0, 2, 6, 8.
- L2: row "all four digits add to 9" with `□ + □ + □ + □ = 9`. Numbers: 4, 9.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices visible.

### sol1-split (chapter "Solution 1: fix the last digit"), 3 lines
A 5-row case table, one row per last digit: `last digit | first three add to`.
- L1: five empty rows with last digits 0, 2, 4, 6, 8 in the left column. Numbers: 5 (a small "5 cases" tag).
- L2: rows `0 → 9` and `2 → 7` (show `9 − 0 = 9`, `9 − 2 = 7`). Numbers: 0, 3 ("first 3 digits"), 9, 2, 7.
- L3: rows `4 → 5`, `6 → 3`, `8 → 1`. Numbers: 4, 5, 6, 3, 8, 1.
Leave a third column "count" empty; it fills in later scenes.

### sol1-nine, 5 lines
Left: table "total 9" with columns `first digit | other two add to | ways`.
- L1: header; first-digit column 1…9 fades in. Numbers: 9, 1.
- L2: row `1 | 8 | 9`, and beside it the pairs (0,8), (1,7), … (8,0) stepping in as a row of 9 small dots/chips
  (show only first two and last pair as labels: 0 & 8, 1 & 7, 8 & 0, the rest as dots). Numbers: 1, 2, 8, 0, 7, 9.
- L3: row `2 | 7 | 8`, its dot row one shorter. Tag "each step: one fewer". Numbers: 2, 7, 8.
- L4: rows 3…9 fill: ways 7, 6, …, 1 (dot rows forming a staircase). Numbers: 9, 8, 7, 1 (the column shows 7…1).
- L5: row `9 + 8 + 7 + … + 1 = 45`; "45" goes into the case table's count column for last digit 0. Numbers: 9, 8, 7, 1, 45.

### sol1-rest, 4 lines
Small staircases for each remaining case, count column filling.
- L1: total 7: staircase 7…1, `7 + 6 + … + 1 = 28` → count for last digit 2. Numbers: 7, 6, 1, 28.
- L2: total 5: `5 + 4 + 3 + 2 + 1 = 15` → last digit 4. Numbers: 5, 4, 3, 2, 1, 15.
- L3: total 3: `3 + 2 + 1 = 6` → last digit 6. Numbers: 3, 2, 1, 6.
- L4: total 1: the strip shows `1 0 0 8` (only number), `= 1 way` → last digit 8. Numbers: 1, 1008.

### sol1-total, 3 lines
- L1: the count column glows; row `45 + 28 + 15 + 6 + 1`. Numbers: 5, 45, 28, 15, 6, 1.
- L2: lead-in, nothing new ("= ?" placeholder).
- L3: `= 95` in green, choice C chip turns green with ✓ (strong motion beat), chime at line end. Numbers: 95.

### sol2 (chapter "Solution 2: dots and dividers"), 7 lines
- L1: first tile shows `a → a − 1` (tag "now 0–8"). Numbers: 1, 0.
- L2: case last digit 0: `□ + □ + □ = 8`; a row of 8 dots. Numbers: 0, 3, 8.
- L3: two purple dividers drop into the dot row (`●●● | ●● | ●●●`), then three braces under the groups labelled
  "1st", "2nd", "3rd" (no numbers: none are spoken). Then slide the dividers to `| ●●●●● | ●●●` to show a group may be
  empty. No new numbers.
- L4: the 10 spots numbered as slots (no digits on them, just 10 boxes), row `8 + 2 = 10`, `10 × 9 ÷ 2 = 45` (green, matches
  the table's 45). Numbers: 8, 2, 10, 9, 45.
- L5: mini table: spots 8, 6, 4, 2 → 28, 15, 6, 1 (each matching the sol1 counts with a ✓ tick). Numbers: 8, 6, 4, 2, 28, 15, 6, 1.
- L6: note card "at most 8 dots → no digit over 9". Numbers: 8, 9.
- L7: "When to use it" pill: "big totals, long tables". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter + value; voiced card full opacity.
- L1 (A, 45): case table with only row 0 lit, rows 2/4/6/8 flash green "forgot". Numbers: 45, 0, 2, 4, 6, 8.
- L2 (B, 70): strip with last tile "odd: 1, 3, 5, 7, 9". Numbers: 70, 1, 3, 5, 7, 9.
- L3: rows totals 8, 6, 4, 2, 0 → 36, 21, 10, 3, 0 ("none" for 0); `36 + 21 + 10 + 3 = 70`. Numbers: 8, 6, 4, 2, 0, 36, 21, 10, 3.
- L4 (D, 125): first tile tag changes to "0–9"; `95 + 30 = 125` is NOT said; show only "+30 too short" tag. Numbers: 125, 0, 30.
- L5: strip `0 3 6 0` then the leading 0 fades away, leaving `360` with tag "3 digits". Numbers: 0360 digits, 360, 3.
- L6 (E, 165): last tile tag "even or odd". Numbers: 165, 4, 9.
- L7: `95 + 70 = 165` (95 green, 70 red label "odd"). Numbers: 95, 70, 165.

### variant (chapter "Your turn: digits that add to six"), 1 line
Strip again with badge `sum = 6`. Card: "How many four-digit even numbers have digits that add up to 6?" Numbers: 4, 6.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Digits that add to six: the answer"), 5 lines
- L1: case table rows `0 → 6`, `2 → 4`, `4 → 2`. Numbers: 0, 2, 4, 6, 3.
- L2: `6 + 5 + … + 1 = 21`, `4 + 3 + 2 + 1 = 10` (show it), `2 + 1 = 3` (show it). Numbers: 6, 5, 1, 21, 4, 10, 2, 3.
  (The sums for 10 and 3 aren't spoken in full; show only `→ 10` and `→ 3` to keep shown == said.)
- L3: rows `6 → 0` with the first tile red "0 ✗", `8 → too big` (8 > 6) struck. Numbers: 6, 0, 8.
- L4: `21 + 10 + 3 =` lead-in. Numbers: 21, 10, 3.
- L5: `34` in green, "34 numbers" badge, chime at line end. Numbers: 34.

### recap (chapter "Recap"), 3 lines
- L1: card "Fix the last digit first → count how the other digits share what's left". No numbers.
- L2: card "First digit ≠ 0" (or the strip with a struck 0 under tile 1). Numbers: 0, 3.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Next time you see a house number, add up its digits. Happy counting!" />`

## Title + thumb pairs (picked: 2)
1. "Even 4-Digit Numbers, Digits Add to 9: How Many? | AMC 8 Counting" / "Like 1008?" (65 chars: too long)
2. **"Digits Add to 9, Number Is Even: How Many? | AMC 8 Counting"** / **"1008, 3600, …?"** (59)
3. "Four-Digit Even Numbers With Digit Sum 9 | AMC 8 Counting" / "Count Them All?" (no puzzle hook up front)
4. "Grace's Even Number: Digits Add to 9 | AMC 8 Counting" / "How Many Fit?" (name means nothing in search)
5. "How Many Even Numbers Like 1008? | AMC 8 Counting" / "Digits Sum to 9" (misses "digit sum" search words)
Pick 2 over 1: same search words ("digits add to 9", "even") within 60 chars; the thumb's examples promise a list
without repeating title words.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"1008, 3600, …?"**. Figure: the four-tile digit strip with "?" tiles, first tile tag
"1–9", last tile glowing green "even", badge `sum = 9`. Never 95, no choice row, no case counts.

## meta.json
Written at `videos/2026-11-29-even-digit-sum-nine/meta.json` (builder appends chapters + "Sound effects: Freesound (CC0).").
