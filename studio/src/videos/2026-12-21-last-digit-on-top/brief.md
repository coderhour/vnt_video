# Build brief: 2026-12-21-last-digit-on-top

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-120` (difficulty 5). Answer **120** (choice E,
index 4). Variant (three-digit numbers whose FIRST digit is greater than the sum of the other two) answer **165**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-12-14-hidden-sum-digit` (one digit = sum of the other two; bus-number
hook "Bus 253", place-by-place + inclusion-exclusion) and `2026-11-15-first-digit-sum` (first digit = sum of other three; a
triangular-rows table and stars-and-bars). Do NOT use a stars-and-bars picture, a bus/house/locker number, or a "boss digit" here. Our
visuals: an arcade scoreboard, a staircase of row bars (Solution 1) and a three-step "code" ladder (Solution 2).

**No figure from the bank.** Counting video: arcade scoreboard, digit tiles, row bars, equation rows. The row-bar staircase
appears only AFTER the pause, so there is no off-scale concern before the pause.

Bank prompt (verbatim on the question card): "How many three-digit numbers have a units digit that is greater than the
sum of the other two digits?"
Choices (in this order): A 36, B 45, C 84, D 100, E 120.

Hook pattern: **real-world setup** (one story line: Marcus's arcade, where a three-digit score wins if its last digit beats the other two combined; then the question). No size claim, no
choice ruled out, no method named.

## Global rules
- Never show 120, a ✓ on E, "20 + 36 + 64", "10 × 9 × 8" or "÷ 6" before sol1-add L4. Never show the row values
  10, 15, 21, 28, 36 before sol1-rows L7/L8 (each appears when spoken), except 36 on the choice-A chip.
- Before the pause (intro, question, asked, try1): no row bars, no triangular numbers, no "choose", no 3-digit code.
- Never show the variant answer 165 or its row 45 before variant-answer (165 on L4 only; 45 on L2; the choice-B chip 45 is not on screen in these scenes). The variant and try2
  cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction (never `\tfrac`).
  Never write chained equations (no `10 × 9 × 8 = 720 ÷ 6 = 120`: two separate rows).
- Answer reveals (sol1-add L4, sol2-back L7, variant-answer L4): the answer line is its own line; chime at the END of
  that line. The lead-in line (…"comes to…", "you get…") shows the sum row WITHOUT its result.
- Digit colors throughout: first digit `#7b61ff` (purple), middle digit amber `#f5a524`, units (last) digit `#0cc281`
  (green). Traps red `#ef4343`; the correct count success green `#21c45d`.
- "<" signs: always strict. Write `2 + 1 < 7`, never "≤".

## Shared visual: the scoreboard / digit tiles
An arcade scoreboard: dark navy `#1f2a44` panel, rounded, with three big digit tiles (colored by place as above), a
small "SCORE" label over them and a "WIN" lamp to the right. Re-used scaled 0.5 at the top-left (x ≈ 260, y ≈ 130) to
hold each example number (109, 213, 217, 329, 412, 100) when it is spoken.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a simple flat arcade cabinet, center, its screen = the scoreboard with three EMPTY tiles `? ? ?` and a name tag
"Marcus". Under it, on "a score wins if its last digit beats the other two combined", the rule row writes in:
`first + middle < last → WIN` (words, place-colored); the WIN lamp blinks once. No digits are shown (none are spoken).

### question, 4 lines
The arcade cabinet shrinks to the top-left; the full prompt card appears on L1 ("Hi, I'm Vantee."), at ~5 s, WITH the five choice
chips (A 36 … E 120) underneath from that moment, so question + choices are on screen by ~6–8 s.
- L2: highlight "three-digit numbers". L3: highlight "units digit" (green) and "greater than the sum of the other two
  digits". L4: the choice chips pulse one by one as read: 36, 45, 84, 100, 120.

### asked, 3 lines
Right panel "What we know" rows; three empty slots `□ □ □` labelled "first", "middle", "units".
- L1: row `first + middle < units`. Slots light up in their colors. No numbers.
- L2: first slot tag "1 to 9", middle slot tag "0 to 9". Example tiles `1 0 9` with `1 + 0 < 9` ✓ (green). Numbers:
  1, 0, 9, 109.
- L3: example tiles `2 1 3` with `2 + 1 = 3` and a grey "tie ✗" tag (red ✗). Numbers: 213, 2, 1, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-rows (chapter "Solution 1: one last digit at a time"), 8 lines
Left: a column of "last digit" labels 0–9 (green chips, top to bottom), built as spoken. Right of each label, the count
for that row. The "staircase": each row's count also drawn as a horizontal bar of small unit squares (one square = one
number), so the bars grow 1, 3, 6, … (draw squares at 14 px with 3 px gap so the 36-row fits: 36 × 17 ≈ 612 px).
- L1: the column header "last digit" and empty label column. No numbers.
- L2: rows 0 and 1 get "0" (grey, "nothing fits"); row 2 gets the tile chip `102` and the count 1. Numbers: 0, 1, 2, 102.
- L3: row 3: small note `front sum = 1 or 2`. Numbers: 3, 1, 2.
- L4: chips `103`, `113`, `203` step in one at a time; count 3. Numbers: 103, 113, 203, 3.
- L5: a side card: "front sum 1 → 1 way" and "front sum 2 → 2 ways", each way drawn as a small dot (1 dot, 2 dots),
  no digit pairs. Numbers: 1, 2.
- L6: row 4: `1 + 2 + 3 = 6`; the bar fills with 6 squares in three color-bands (1, 2, 3). Numbers: 4, 1, 2, 3, 6.
- L7: rows 2–6 show counts 1, 3, 6, 10, 15 (10 and 15 new, bars grow). Numbers: 1, 3, 6, 10, 15.
- L8: rows 7, 8, 9: 21, 28, 36 (bars grow; row 9 highlighted). Numbers: 21, 28, 9, 36.

### sol1-add, 4 lines (hold 1.5)
The staircase stays (scaled 0.7, left). Sum rows on the right:
- L1: bracket rows 2–5: `1 + 3 + 6 + 10 = 20`. Numbers: 1, 3, 6, 10, 20.
- L2: `15 + 21 = 36` and `28 + 36 = 64` (two rows). Numbers: 15, 21, 36, 28, 64.
- L3: `20 + 36 + 64 =` with an empty result box. Numbers: 20, 36, 64.
- L4: the box fills `120`; the E chip turns green with ✓ (strong motion beat; chime at line end). Numbers: 120.

### sol2-code (chapter "Solution 2: three different digits"), 5 lines
A "code ladder": three boxes left to right, labelled under them "first − 1", "first + middle", "last".
- L1: the scoreboard (empty tiles) center-top; an arrow down to the three empty boxes. No numbers.
- L2: the three labels write in one by one. Numbers: 1 (in "first − 1").
- L3: the scoreboard shows `2 1 7`; boxes fill `1`, `3`, `7` (with small calc rows `2 − 1 = 1`, `2 + 1 = 3`); then green "<" signs between them:
  `1 < 3 < 7` and a "strictly up" tag. Numbers: 217, 1, 3, 7, 2.
- L4: under the first "<", the rows "middle = 0 → front sum = first" and "first − 1 < first" (words + the numbers 0
  and 1 only); the first "<" glows. Label "first − 1 < front sum". Numbers: 0, 1.
- L5: the second "<" glows: "front sum < last digit (our rule)". No new numbers.

### sol2-back, 8 lines (hold 1.5)
- L1: three loose digit chips `2`, `5`, `9` (sorted), arrow going backwards into the ladder. Numbers: 2, 5, 9.
- L2: two rows: `2 + 1 = 3` (tag "first") and `3 + 2 = 5` (the 2 tagged "middle"). Numbers: 3, 2, 5.
- L3: scoreboard `3 2 9`, row `3 + 2 < 9` ✓. Numbers: 329, 3, 2, 5, 9.
- L4: a two-way arrow "number ⇄ 3 different digits from 0–9". Numbers: 0, 9, 3.
- L5: row `10 × 9 × 8 = 720` (one row). Numbers: 10, 9, 8, 720.
- L6: row `720 ÷ 6 =` with an empty box, small note "6 orders of the same 3 digits". Numbers: 720, 6.
- L7: box fills `120`, matches the green E chip (chime at line end). Numbers: 120.
- L8: "When to use it" pill: "Long rows → one choice of 3 digits". Numbers: 3 (only if shown; else no numbers).

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its choice letter and value; the voiced card full opacity, others dimmed.
None of these stories come from the bank (it has no choice_notes), so they are worded "what you'd get if".
- L1 (A 36): mini staircase with only row 9 lit, `36`. Numbers: 36, 9.
- L2 (B 45): example `2 1 3` with `2 + 1 = 3` "tie"; tag "ties only → 45". Numbers: 45, 213.
- L3 (C 84): tiles `1 0 9` with the middle 0 struck red, tag "no middle zero → 84". Numbers: 84, 109.
- L4 (D 100): staircase rows 6–9 lit, rows 2–5 greyed. Numbers: 100, 6, 9.
- L5: row `36 + 28 + 21 + 15 = 100`, then strike the whole card (trap). Numbers: 36, 28, 21, 15, 100.

### variant (chapter "Your turn: the first digit wins"), 2 lines
Big card: "How many three-digit numbers have a FIRST digit greater than the sum of the other two digits?"
- L1: the FIRST slot glows purple; row `first > middle + units`. No numbers.
- L2: example scoreboard `4 1 2` with `1 + 2 < 4` ✓. Numbers: 412, 4, 1, 2. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "First digit wins: the answer"), 4 lines
- L1: tiles `1 0 0` with `0 + 0 < 1` ✓. Numbers: 100, 0, 1.
- L2: a new staircase with first-digit labels 1–9 and counts 1, 3, 6, …, 45 (bars, same square style but purple).
  Show only 1, 3, 6 and 45 as numbers; the middle rows (first digits 4–8) are bars WITHOUT count labels, with a "⋯"
  between rows 3 and 9. Labels: first digits 1, 2, 3 and 9 only. Numbers: 1, 3, 6, 45, 9.
- L3: `1 + 3 + 6 + … + 45 =` with an empty box. Numbers: 9 ("nine rows" tag), 1, 3, 6, 45.
- L4: box fills `165` (green badge, chime at line end). Numbers: 165.

### recap (chapter "Recap"), 2 lines (hold 1.0)
- L1: two cards: "Fix the winning digit → count each row → add" and "Trade each number for 3 different digits". No other
  numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Thanks for counting with me today!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Which Scores Win?"**. Figure: the arcade scoreboard `2 1 7` big, WIN lamp lit, with
`2 + 1 < 7` under it (7 green). Never 120, no choice row, no staircase.

## Title + thumb options (picked #1)
1. `Last Digit Beats the Other Two: How Many? | AMC 8 Counting` (58) / thumb "Which Scores Win?"
2. `Score 217: 7 Beats 2 + 1. How Many More? | AMC 8 Counting` (57) / "Winning Last Digit?"
3. `Units Digit > Sum of the Others: How Many? | AMC 8 Counting` (59) / "Beat 2 + 1?"
4. `Like 217: Last Digit Bigger Than the Rest? | AMC 8 Counting` (59) / "Count the Winners"
5. `Last Digit Bigger Than the Rest Combined? | AMC 8 Counting` (58) / "Top the Sum?"
#1 beats #2: it states the rule a searcher types ("last digit … other two") in the first 40 chars; #2's "How Many More
Like It" shape was just used by another video in this batch.

## meta.json
Already written at `videos/2026-12-21-last-digit-on-top/meta.json` (builder adds chapter lines from tts.py).
