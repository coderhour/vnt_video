# Build brief: 2026-12-21-same-digit-sums

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-742` (difficulty 5). Answer **24**
(choice D, index 3). Variant (three-digit n, ones digit not 0, n + reverse = 1332) answer **7**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-30-carry-or-no-carry`** (same setup, "sum is a palindrome", answer 188; its 1111 case is the same
8 numbers). Keep visuals different: that video used a plain stacked column addition with "outer pair" labels. Here the
look is a **bus number plate** + **coloured digit tiles** (ends green, middle purple) and an **evenly-spaced staircase**
for the no-carry case. Both solution routes (columns/carries and 101 × ends + 20 × middle) are the same two as that video, so the
difference must come from the visuals and the "evenly spaced" angle. Also related: `2026-11-29-reverse-sum-8778`, `2026-12-21-plus-reverse-99` (space them when publishing).

**No figure / no lengths.** Pure digits, so there is no to-scale concern.

Bank prompt (verbatim on the question card): "How many three-digit numbers with ones digit not \(0\), when added to the
number formed by reversing their digits, give a sum whose digits are all the same, like \(123 + 321 = 444\)?"
Choices (in this order): A 16, B 20, C 23, D 24, E 32.

Hook pattern: **real-world setup** (one story line: Tyler's bus number 123, plus its reverse, is 444). The example is the
bank's own; no size claim, no method named, no choice ruled out.

## LETTER RULE
The digits are NEVER called A, B, C (the choices are lettered). The narration says "end digits / ends' total" and
"middle digit". On screen: digit tiles with no letters. Ends tiles green `#0cc281` (fill pale green), middle tile violet
`#7b61ff` (pale violet fill). Where a formula needs symbols, write words in KaTeX: `101 \times (\text{ends}) + 20 \times (\text{middle})`.

## Global rules
- Never show 24, a ✓ on the D chip, "16 + 8" or "8 numbers" before sol1-carry L6/L7 (the 16 first appears in sol1-nocarry L8;
  "8 numbers" in sol1-carry L6; 24 only on sol1-carry L8). Pre-pause scenes (intro, question, asked, try1) show no 1111,
  no 222/666/888, no 16/8 (except the 16 on choice chip A).
- Never show the variant's 12, 6, 7, 1212 or 120 before variant-answer; variant and try2 cards show only the variant
  question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
  Use `\dfrac` if any fraction (none expected), never `\tfrac`. No chained false equations: one `=` claim per row.
- Answer reveals (sol1-carry L8, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Full question card AND the choice row must be on screen by ~8 s (both appear on question L1).

## Shared visual: the add-stack
Three digit tiles (~130 px squares, digits 80 px) for the number, the same three mirrored below, a "+" at left, a bar,
and the sum row. Ends tiles green, middle tile violet. Reused (scale ~0.7, left half, x ≈ 200–760) in sol1 scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a yellow bus-side number plate reading **123** (big, centered top, y ≈ 260). On "Plus its reverse": a mirrored
copy **321** flips out under it (a 3D card flip, one strong beat), "+" appears, bar, and **444** writes in on "four hundred
forty-four" with a soft pop. Numbers: 123, 321, 444. "Tyler" as a small name tag on the bus.

### question, 4 lines
L1 ("Hi, I'm Vantee."): the plate stack shrinks to the top-left corner; the full prompt card + choice row (A 16, B 20,
C 23, D 24, E 32) appear together.
- L2: highlight "three-digit numbers with ones digit not 0" and "reversing their digits".
- L3: highlight "digits are all the same".
- L4: each chip pulses as it is said.

### asked, 2 lines
- L1: two example numbers appear as chips: `444` and `555` with a small "all digits equal" label (no claim these are
  reachable sums). Numbers: 444, 555.
- L2: add-stack `112 + 211 = 323`, the 3 in the middle red, a red ✗ "fails". Numbers: 112, 211, 323.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choices still visible, calm.

### sol1-columns (chapter "Solution 1: column by column"), 2 lines
- L1: the add-stack with blank tiles (no digits); the lower row is the mirror (arrows show first↔last swap).
- L2: column brackets: ones and hundreds columns glow green, each labelled "ends' total"; tens column violet, labelled
  "middle × 2". No numbers.

### sol1-nocarry, 8 lines
Left: add-stack. Right panel: notes / the staircase table.
- L1: chip "no carry"; the sum row shows three labels: `ends' total | 2 × middle | ends' total`.
- L2: the two outer sum tiles get a green ✓ link ("already match").
- L3: row `ends' total = 2 × middle`. A small number-line sketch: two green dots (ends) with a violet dot exactly halfway.
- L4: the staircase: tiles 1, 2, 3 drawn as three steps of equal height (this is the visual aha). Numbers: 1, 2, 3.
- L5: rows `ends' total ≤ 9` then `middle ≤ 4`. Numbers: 9, 4.
- L6: right panel table builds: row "middle 1: 111" (1 number); row "middle 2: ends total 4: 123, 222, 321" (3 numbers).
  Numbers: 1, 2, 4, 3 (show the list as the visual for "three ways").
- L7: rows "middle 3: 5 numbers" and "middle 4: 7 numbers", with NO example lists (a partial list reads as a miscount).
  Numbers: 3, 5, 4, 7.
- L8: `1 + 3 + 5 + 7 = 16` row, the 16 boxed in neutral dark (not success green yet). Numbers: 1, 3, 5, 7, 16.

### sol1-carry, 8 lines
- L1: add-stack with a carry "1" flying from tens to hundreds; the hundreds sum tile shows "ends' total + 1" and the ones
  tile "ends' total", a red ≠ between them. Numbers: 1.
- L2: carry "1" from the ones column; sum grows to four tiles. Row `ends' total ≥ 10`. Numbers: 10, 4 (4 tiles).
- L3: row `sum < 2000`, then the only four-digit candidate `1111` appears big. Numbers: 2000, 1111.
- L4: last tile "1" highlighted → row `ends' total = 11`; tens column label `2 × middle + 1`. Numbers: 1, 11.
- L5: two small branches: `middle 0 → 1` ✓ and `middle 5 → 11`; for 5 the carry flies to the hundreds and the hundreds
  tile becomes `2` in red with ✗ (`11 + 1 = 12`, show the 12 as the hundreds-column total: that's what "turns the hundreds
  digit into a two" means). Numbers: 1, 0, 5, 11, 2 (12 may appear as the column total).
- L6: list of the 8 numbers in a strip: 209, 308, 407, 506, 605, 704, 803, 902 (209 slightly bigger with its stack
  `209 + 902 = 1111`). Label "8 numbers". Numbers: 11, 2, 9, 8, 209.
- L7: row `16 + 8 =` (lead-in, no answer).
- L8: `24` lands in success green; D chip lights ✓. Chime at line end.

### sol2 (chapter "Solution 2: test each target"), 8 lines
Equation rows centered-right; a target list on the left.
- L1: row `sum = 101 × (ends' total) + 20 × (middle)` (words in KaTeX `\text{}`). Numbers: 101, 20.
- L2: target `333`; note "20 × anything ends in 0" → "ends' total ends in 3"; `13 → 1313, too big` struck through in red.
  Numbers: 333, 20, 0, 3, 13 (1313 ok as the "too big" proof).
- L3: rows `101 × 3 = 303` and `333 − 303 = 30`, then `30 ÷ 20` ✗ "not a multiple of 20". Numbers: 3, 303, 30, 20.
- L4: rows `20 × (middle) = 111k − 101k` then `= 10 × k` (two rows, k = "the repeated digit", label it in words).
  Numbers: 20, 10.
- L5: "k even, middle = k ÷ 2" (in words). No new numbers.
- L6: target list keeps 222, 444, 666, 888 (green), with the odd ones 111, 333, 555, 777, 999 struck grey. No counts next
  to them (not said). Numbers: 222, 444, 666, 888.
- L7: `1111` joins the list: "ends 11, middle 0"; then total `24` in green. Numbers: 1111, 11, 0, 24.
- L8: pill "Few targets? Test them." No numbers.

### traps (chapter "Common traps"), 4 lines
Four red trap cards, one per line, in the spoken order (A, C, B, E):
- L1: A 16: "leaves out 1111". Numbers: 16, 1111.
- L2: C 23: "leaves out 222 (just 111)". Numbers: 23, 222, 111.
- L3: B 20: "2 and 9 = 9 and 2 counted once → 16 + 4". Show `(2, 9) (9, 2)` merging into one. Numbers: 20, 2, 9, 16, 4.
- L4: E 32: "8 numbers for 1111 counted twice → 24 + 8". Numbers: 32, 8, 1111 (and 24 is fine here, already revealed).

### variant (chapter "Your turn"), 2 lines
Card: "Three-digit number, ones digit not 0, plus its reverse = 1332. How many?" with a blank add-stack `□□□ + □□□ = 1332`.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer, 5 lines
- L1: last digit 2 highlighted → "ends' total = 2 or 12"; "2 → sum ≤ 382 < 400" ✗. Numbers: 2, 12, 400 (382 optional as proof).
- L2: row `101 × 12 = 1212`. Numbers: 12, 101, 1212.
- L3: rows `1332 − 1212 = 120` and `120 = 20 × 6` → middle tile violet 6. Numbers: 120, 20, 6.
- L4: list 369, 468, 567, 666, 765, 864, 963 builds (only the ends coloured; do NOT write a count) — lead-in has no answer.
  Numbers: 12, 3, 9 (the list is the visual).
- L5: `7` in success green. Chime at line end.

### recap (chapter "Recap"), 2 lines
- L1: two-step card: "1. Split by carries" / "2. Count digit pairs in each case".
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Keep those digits in step. Until we meet again!" />`

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook **"Every Digit Equal?"** (96 px); figure: the big add-stack `123 + 321 = 444` with ghost
tiles `??? + ??? = ????` beside it. No answer, no choices.

## Title + thumb pairs (picked #1)
1. "123 + 321 = 444: How Many Work? | AMC 8 Number Theory" — thumb "Every Digit Equal?"  ← picked
2. "Flip It, Add It, Get 444: How Many? | AMC 8 Number Theory" — thumb "Same Digits Only?"
3. "Number + Reverse = 444, 666…: How Many? | AMC 8 Number Theory" — thumb "One Digit Repeated" (61 chars, too long)
4. "Sums Like 444 From a Flip: How Many? | AMC 8 Number Theory" — thumb "Matching Digits?"
5. "Tyler's Bus: 123 + 321 = 444 | AMC 8 Number Theory" — thumb "Find Them All" (no question in the title)
#1 beat #2: the concrete sum is the puzzle itself, and "How Many Work?" makes it a count (not "How Many More?", whose
literal answer would be 23 = choice C), matching "number reversed sum"
searches without reusing this batch's "Reverse and Add" title.

## Captions
`narration.json` has a `captions` override map for lines whose auto digit captions mixed words and digits; keep it.
Recap scene `hold` is 2.5 so the Recap chapter lasts ≥ 10 s.

## TTS notes
- "ends' total" may be heard as "end's total" / "ends total": acceptable; if `--check` flags it, reword to "the total of the ends".
- "Choice D" / "Choice A" at the start of a line are fine (not a bare letter).
