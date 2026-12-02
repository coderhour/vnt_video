# Build brief: 2026-12-01-all-ones-sevens

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-579` (difficulty 5). Answer **16** (choice C,
index 2). Variant (1, 11, 111, … up to fifty ones: how many multiples of 13?) answer **8**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Number theory: the visuals are a "staircase" of all-ones numbers, a remainder
wheel/table, and equation rows. Nothing is to scale, so no off-scale concern.

Bank prompt (verbatim on the question card): "The numbers \(1, 11, 111, 1111, \ldots\) are written down, up to the number
made of \(100\) ones. How many of these \(100\) numbers are multiples of \(7\)?"
Choices (in this order, lettered A–E): 14, 15, 16, 17, 33.

Hook pattern: **guess-first / which is bigger** ("Dara's numbers are all ones. Guess: more multiples of three, or of
seven?"). No size claim, no choice ruled out, no method named. The comparison is answered in traps L9 (33 vs 16).
Dara is narration-only (the card keeps the bank text).

## Global rules
- Full question card AND the choice row (A 14, B 15, C 16, D 17, E 33) on screen by ~8 s (question L2–L4).
- Never show 16, a ✓ on choice C, "96 ÷ 6" or "6 × 16" before sol1-cycle L4 ("Count them with 96 divided by 6"), and the
  result 16 only on L5 ("Sixteen!"). Before the pause (intro, question, asked, try1): never show 6, "period", any
  remainder, 111111 = 7 × 15873, or 96.
- The remainder cycle (1, 4, 6, 5, 2, 0) is built one entry per line in sol1-chain; never pre-fill it.
- Never show the variant's answer 8, "48 ÷ 6", or the 13-remainders before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the new numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Never chain equations
  (`4×10+1 = 41` and `41 − 35 = 6` are two rows, never `4×10+1=41−35=6`). No "mod", no "≡". Use `\dfrac` for fractions.
- Long all-ones numbers: write them as digit strings in a monospace-ish tile row (e.g. `111111`); for 98 / 100 ones use
  `11…11` with a brace labelled "98 ones". No commas inside 111111 or 15873 (captions show them without commas).
- Answer reveals (sol1-cycle L5, variant-answer L6): chime at the END of the line; the reveal line has only the number.
- Trap cards use error red `#ef4343`; correct answer success `#21c45d`.

## Shared visual: the ones staircase
A left-aligned column of all-ones numbers, one per row: `1`, `11`, `111`, `1111`, `11111`, `111111`, each row one digit
longer (rows ~64 px tall, digits 52 px, x from 140). A small label to the right of each row: "1 one", "2 ones", …
Reuse it (scaled ~0.7, left third) in sol1-chain with a remainder column beside it.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the staircase rows `1`, `11`, `111`, `1111` big, centre-left, then "… 100 ones" in grey. To the right two
pills side by side: "÷ 3 ?" (purple `#7b61ff`) and "÷ 7 ?" (teal `#0cc281`), and a "Guess first!" tag on "Guess".
Numbers: 3, 7 (and the staircase).

### question, 4 lines
Staircase shrinks to the top-left; the full prompt card appears on L1 ("Hi, I'm Vantee.").
- L2: highlight "1, 11, 111, 1111, …" and "100 ones". Numbers: 1, 11, 111, 100.
- L3: highlight "multiples of 7". Numbers: 100, 7.
- L4: choice row slides in, one chip per value as said: A 14, B 15, C 16, D 17, E 33.

### asked, 2 lines
- L1: animate `111` → `1111`: a new "1" tile drops onto the right end (purple). Row label "add a 1 on the end".
- L2: a very long strip `111111111…1` sliding off the right edge, brace "100 digits", and a red "÷ 7 by hand?" tag.
  Numbers: 100.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible.

### sol1-chain (chapter "Solution 1: follow the remainders"), 7 lines
Left: staircase (scaled). Right of each staircase row: a remainder chip (teal) filled in on its line. Right panel:
the step rows for the current line (replace per line).
- L1: header chip "remainder ÷ 7". Numbers: 7.
- L2: rule card: "add a 1 on the end = × 10, + 1"; under it "do the same to the remainder". Numbers: 10, 1.
- L3: row 1 → chip `1`. Rows `1 × 10 + 1 = 11`, then row 2 chip `4` (show `11 = 7 + 4`). Numbers: 1, 7, 10, 11, 4.
- L4: rows `4 × 10 + 1 = 41`, `7 × 5 = 35`, `41 − 35 = 6`; row 3 chip `6`. Numbers: 4, 10, 1, 41, 7, 5, 35, 6.
- L5: rows `6 × 10 + 1 = 61`, `7 × 8 = 56`, `61 − 56 = 5`; row 4 chip `5`. Numbers: 6, 61, 7, 8, 56, 5.
- L6: rows `5 × 10 + 1 = 51`, `7 × 7 = 49`, `51 − 49 = 2`; row 5 chip `2`. Numbers: 5, 51, 7, 49, 2.
- L7: rows `2 × 10 + 1 = 21`, `21 = 3 × 7`; row 6 (`111111`) chip `0` in success green with a pop (aha beat). Tag
  "6 ones → multiple of 7". Numbers: 2, 21, 3, 7, 0, 6.

### sol1-cycle, 5 lines
- L1: row `0 × 10 + 1 = 1`; an arrow loops from the `0` chip back to the top `1` chip. Numbers: 0, 10, 1.
- L2: the six chips 1, 4, 6, 5, 2, 0 rearrange into a ring (a clock of six), then a second lap of ghost chips repeats
  them. Numbers: 1, 4, 6, 5, 2, 0.
- L3: a number strip 1…100 (tick per number, every 6th tick lit green). Labels appear on 6, 12, 18, then fast-forward
  lighting to 96; mark 100 at the end in grey with "last: 96". Numbers: 6, 12, 18, 96, 100.
- L4 (lead-in): row `96 ÷ 6` (no result yet). Numbers: 96, 6, 7.
- L5 "Sixteen!": complete `96 ÷ 6 = 16`, choice C (16) turns green with ✓ (strong motion beat), chime at line end.
  Numbers: 16.

### sol2 (chapter "Solution 2: blocks of six ones"), 7 lines
- L1: a block tile `111111` (teal outline). Numbers: 6, 111111.
- L2: row `111111 = 7 × 15873`. Numbers: 7, 15873.
- L3: column addition: `111111000000` over `+ 111111` = `111111111111` (12 ones); both addends tinted teal with a "÷ 7 ✓"
  tag each. Numbers: 12, 6 (zeros), 6.
- L4: blocks of six snap together left to right: 2, 3, 4 … blocks, counter "18 ones", "24 ones", then jump to "96 ones"
  (16 teal blocks in a row, small). Numbers: 18, 24, 96.
- L5: 98 ones = 16 teal blocks + a purple `11` tail; row `98 = 16 × 6 + 2`; tag "÷ 7 ✓" on the blocks; spotlight `11`.
  Numbers: 98, 16, 6, 2, 7, 11.
- L6: row `11 = 7 + 4` → remainder 4 chip red; tag "98 ones: not a multiple". Then "only whole blocks of 6 ones".
  Numbers: 11, 4, 98, 6.
- L7: "When to use it" pill: "you know a number made of ones that your divisor goes into". No numbers.

### traps (chapter "Common traps"), 9 lines
One red trap card per wrong choice (headed by letter + value); voiced card full opacity, others dimmed.
- L1 (D 17): the number strip from 0: tick at 0 lit red labelled "0 ones?", tag "not in the list". Numbers: 17, 0, 1.
- L2: row `100 ÷ 6` rounded up → 17 (show `17 × 6 = 102`, red tag "102 > 100"). Numbers: 17, 100, 6, 102.
- L3 (B 15): rows `96 − 6 = 90`, `90 ÷ 6 = 15` (two rows). Numbers: 15, 96, 6, 90.
- L4: blocks 6…96 with the gaps between them highlighted (15 gaps), then the first block glows green "+1". Numbers: 6.
- L5 (A 14): staircase with "repeats every 7?" in red. Numbers: 14, 7.
- L6: row `100 = 14 × 7 + 2`; then the six-chip ring from sol1 returns with "every 6". Numbers: 100, 7, 14, 2, 6.
- L7 (E 33): "test for 3: digit sum" card; `111` → `1 + 1 + 1 = 3`. Numbers: 33, 3.
- L8: number strip lighting 3, 6, …, 99 in purple; counter `33`. Tag "÷ 7: no digit sum test". Numbers: 3, 6, 99, 33, 7.
- L9: the two intro pills return: "÷ 3: 33" vs "÷ 7: 16", the ÷ 3 pill grows with a "wins" tag. Numbers: 3, 33, 16.

### variant (chapter "Your turn: multiples of thirteen"), 2 lines
Card: staircase `1`, `11`, `111`, … "50 ones". L1 numbers: 1, 11, 111, 50. L2: "÷ 13 ?" + "How many?". Numbers: 50, 13.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Multiples of thirteen: the answer"), 6 lines
Staircase with a remainder column "÷ 13" (purple chips).
- L1: chips 1, 11 on rows 1, 2. Numbers: 13, 1, 11.
- L2: rows `13 × 8 = 104`, `111 − 104 = 7` (chip 7); then `71` → chip 6 (show `71 = 65 + 6`). Numbers: 111, 13, 8, 104, 7, 71, 6.
- L3: `61` → chip 9 (`61 = 52 + 9`); `91 = 7 × 13` → chip 0 green on row 6. Numbers: 61, 9, 91, 7, 13, 0, 6.
- L4: number strip 1…50, every 6th lit: 6, 12, …, 48; 50 in grey. Numbers: 6, 12, 48, 50.
- L5: row `48 ÷ 6` (no result). Numbers: 48, 6.
- L6 "Eight!": complete `48 ÷ 6 = 8`, green badge "8 numbers", chime at line end. Numbers: 8.

### recap (chapter "Recap"), 3 lines
- L1: card "A giant number grows step by step → follow only its remainder" (words only, no numbers).
- L2: card "Remainder back to the start → it repeats. Count the full cycles." The six-chip ring spins once.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep those remainders rolling!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Sevens or Threes?"**. Figure: the ones staircase `1`, `11`, `111`, `1111`,
`11111` big (teal digits), "… 100 ones" brace, and a "÷ 7" badge. Never 16, no choice row, no remainders, no 111111 = 7 × ….

## Title + thumb pairs
1. `1, 11, 111…: How Many Divide by 7? | AMC 8 Number Theory` (56) + "Sevens or Threes?" ← picked
2. `100 Numbers of All 1s: Multiples of 7? | AMC 8 Remainders` (57) + "Only Ones!"
3. `Is 111…1 a Multiple of 7? | AMC 8 Number Theory` (47) + "100 Digits Long"
4. `1, 11, 111… to 100 Ones: How Many ÷ 7? | AMC 8 Number Theory` (60) + "Divide by Hand?"
5. `Only 1s, Up to 100 Digits: Which Divide by 7? | AMC 8 Remainders` (64, too long) + "Spot the Pattern"
Pick 1 over 2: the digits "1, 11, 111…" are the problem itself and read at a glance; "Number Theory" is the parent's
search term; the thumb hook matches the video's guess-first opener without repeating title words.
Query test: "AMC 8 number theory remainder", "111111 divisible by 7", "numbers made of ones multiple of 7": title + first
description lines cover 1/11/111, 7, ones, remainders, AMC 8.

## meta.json
Written at `videos/2026-12-01-all-ones-sevens/meta.json` (title, description without chapters, pinned_comment). Add the
chapter lines from tts.py + "Sound effects: Freesound (CC0)." to the description as usual.
