# Build brief: 2026-11-19-2a3b4c-by-9

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-053` (difficulty 5). Answer **84** (third
choice, index 2). Variant (7A5B, A and B different digits, divisible by 9) answer **10**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. This is a number-theory/counting video: the visuals are a digit-slot strip, digit-set
lists built line by line, and equation rows. Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "In the six-digit number \(2A3B4C\), the letters \(A\), \(B\) and \(C\) are
three different digits. The number is divisible by \(9\). How many such numbers are there?"
Choices (in this order): 42, 72, 84, 90, 126.

Hook pattern: **guess-first**, worded for this problem ("Three hidden digits… Guess first: how many numbers work?"). It
makes no size claim and names no method, so it can't eliminate a choice.

## LETTER COLLISION (most important rule)
The puzzle's digits are A, B, C, and the choices are normally lettered A–E. The narration NEVER says "choice A/B/C…".
- On the choice row, show the five values as chips **without letters** (hard rule: no A–E labels anywhere, so no caption or chip ever reads
  "C" next to the digit C).
- The reveal (sol1-orders L3) highlights the **84** chip by value.
- In equations the letters A, B, C are always the puzzle's digits; style them italic in the brand secondary color
  `#7b61ff` everywhere, so they read as "the hidden digits".

## TTS notes
- "two, A, three, B, four, C" is read with commas on purpose. If `--check` hears "a" for A or "see"/"sea" for C, or "be"
  for B, reword minimally (e.g. "the letter C") and list the change. Never start a line with a bare "A".
- Lists of triples ("Zero, one, eight. Zero, two, seven.") must keep every digit; if a digit drops, give the set a noun
  ("the set zero, one, eight").

## Global rules
- Never show 84, a ✓ on the 84 chip, "14 sets", or "× 6" before sol1-orders L3. "7 sets for nine" first appears in
  sol1-nine L5; "7 sets for eighteen" in sol1-eighteen L4.
- Never show the variant's answer 10, its "5 pairs", or the targets 6 / 15 before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- The pre-pause scenes (intro, question, asked, try1) must not show "9 or 18", "two totals", 18 or 27 anywhere.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac` if any fraction.
- No "mod", no "≡", no "!", no Σ. Write "+", "×", "=", and words.
- Answer reveals (sol1-orders L3, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.

## Shared visual: the digit strip
Six big tiles in a row, centered, ~140 px wide each, 64 px gap-free border style:
`2 | A | 3 | B | 4 | C`. Fixed tiles (2, 3, 4) in dark text on light grey; letter tiles in `#7b61ff` on a pale purple
fill. Reuse it (scaled ~0.6, top of stage, y ≈ 120) in every solution scene so the kid always sees the number.
Variant strip: `7 | A | 5 | B`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the digit strip, big (scale 1), center stage, and a small "÷ 9 ?" chip to its right. The letter tiles gently
pulse/shimmer (hidden digits). A "Guess first!" pill fades in on "Guess first". Numbers on screen: 2, 3, 4, 9.
No choices yet (they come in by the question scene, by ~8 s).

### question, 4 lines
Strip slides up to y ≈ 200 (scale 0.75); the full prompt card appears under it on L1 ("Hi, I'm Vantee.") so the full
question is on screen by ~5–8 s.
- L2: highlight "six-digit number 2A3B4C" in the prompt.
- L3: highlight "three different digits" and "divisible by 9".
- L4: the five choice chips slide in, one per value as it's said: 42, 72, 84, 90, 126 (no letters, see above).

### asked, 2 lines
Right panel "What we know" with two rows.
- L1: row "Test for 9: add all the digits → the total must be a multiple of 9". No worked example (it would add unsaid
  numbers). Numbers: 9.
- L2: row "A, B, C: no repeats". Then a second row "Zero is allowed (the number starts with 2)": show the strip with a 0
  dropped in the A tile for a moment, then removed. Numbers: 0, 2.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-totals (chapter "Solution 1: list the digit sets"), 4 lines
Strip at top. Equation rows on the right/center:
- L1: under the fixed tiles, an underline bracket joining 2, 3, 4 with the row `2 + 3 + 4 = 9`. Then `+ A + B + C` grows
  on the end of the row in purple. Numbers: 2, 3, 4, 9.
- L2: two rows: `smallest: 0 + 1 + 2 = 3` and `biggest: 9 + 8 + 7 = 24` (letters' sum). Numbers: 0, 1, 2, 3, 9, 8, 7, 24.
- L3: a horizontal number line from 12 to 33 (only 12 and 33 labelled first), with rows `9 + 3 = 12` and
  `9 + 24 = 33`. Numbers: 9, 3, 12, 24, 33.
- L4: on the number line, mark 18 and 27 with green dots (labels 18, 27). Then two target pills appear:
  `18 − 9 = 9` → pill `A + B + C = 9`, and `27 − 9 = 18` → pill `A + B + C = 18` (the "aha": a small motion beat on
  "or eighteen!"). Numbers: 18, 27, 9.

### sol1-nine, 5 lines
A column titled "A + B + C = 9" on the left half. Each set appears as a row of three small digit chips exactly when it is
said, grouped by starting digit with a color per group (start 0 = teal `#0cc281`, start 1 = purple `#7b61ff`,
start 2 = amber). Keep the column compact (7 rows max, each ≤ 70 px tall).
- L1: column header + a "start with 0" group label with the note "other two add to 9". Numbers: 9, 0.
- L2: rows {0,1,8}, {0,2,7}, {0,3,6}, {0,4,5}, one per spoken set. Numbers: the digits of each set.
- L3: group label "start with 1: other two add to 8, both bigger than 1"; rows {1,2,6}, {1,3,5}. Numbers: 1, 8, 2, 6, 3, 5.
- L4: row {2,3,4}. Then a red row `3 + 4 + 5 = 12` with a tag "12 > 9, too big" (no strike: the sum is true).
  Numbers: 2, 3, 4, 5, 12, 9.
- L5: group brackets "4", "2", "1" appear beside the three groups, then the total row `4 + 2 + 1 = 7 sets`.
  Numbers: 4, 2, 1, 7.

### sol1-eighteen, 4 lines
Second column titled "A + B + C = 18" on the right half, written **biggest digit first** so each row sits beside its
mirror in the nine column (row k of one list mirrors row k of the other; don't point this out yet, just align them).
Same group colors by biggest digit (9 / 8 / 7).
- L1: header + group label "biggest 9: other two add to 9", rows {9,8,1}, {9,7,2}. Numbers: 18, 9, 8, 1, 7, 2.
- L2: rows {9,6,3}, {9,5,4}, then {8,7,3}, {8,6,4}. Numbers: 6, 3, 5, 4, 8, 7.
- L3: row {7,6,5}; then a red row `6 + 5 + 4 = 15` with a tag "15 < 18, too small" (no strike). Numbers: 7, 6, 5, 4, 15.
- L4: total `7 sets`, then a center row `7 + 7 = 14 sets`. Numbers: 7, 14.

### sol1-orders, 3 lines
- L1: take the set {0,1,8}; show the three letter tiles (A, B, C) empty. Numbers: 0, 1, 8.
- L2: fill the tiles step by step: 3 choices for A (show 0/1/8 fanned), 2 for B, 1 for C; then list the 6 orders
  (018, 081, 108, 180, 801, 810) as small chips, stepping in one at a time, and the row `3 × 2 × 1 = 6`.
  Numbers: 3, 2, 1, 6 (the six orders are made of the digits already shown).
- L3: big row `14 × 6 = 84`; the 84 chip in the choice row turns green with a ✓ (strong motion beat). Chime at line end.
  Numbers: 14, 6, 84.

### sol2 (chapter "Solution 2: the mirror trick"), 5 lines
Bring back both columns side by side (nine left, eighteen right), already aligned by row.
- L1: a row `digit → 9 − digit`. Numbers: 9.
- L2: animate {0,1,8}: each chip flips (card-flip) into 9−d: 0→9, 1→8, 8→1, giving {9,8,1}; it flies to the first row
  of the eighteen column. Under it: `0 + 1 + 8 = 9` → `9 + 8 + 1 = 18`. Numbers: 0, 1, 8, 9, 18.
- L3: row `(9 − A) + (9 − B) + (9 − C) = 27 − 9 = 18`. Build it in two steps: first the brackets, then
  `= 27 − 9`, then `= 18`. Numbers: 9, 27, 18.
- L4: draw a double arrow between each of the 7 row pairs (left ↔ right), one after another, quickly. A small note
  "swap twice → back to the start". No new numbers.
- L5: a "When to use it" pill: "3 different digits, and the two totals add to 27 (like 9 and 18)". Numbers: 3, 27, 9, 18.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, each headed by its choice value. Cards in a 2×2 grid, or one at a time; the voiced
card is full opacity, others dimmed.
- L1–L2 (42): row `7 × 6 = 42`; then the eighteen column (miniature) slides in with a green "forgotten!" tag and the row
  `9 + 18 = 27` (digit total). Numbers L1: 42, 7, 6. L2: 18, 9, 27.
- L3–L4 (126): row `42 × 3 = 126` with three target pills 9 / 18 / 27; then the 27 pill is struck red together with the
  whole `42 × 3 = 126` row, and the row `9 + 8 + 7 = 24` appears ("max"). Numbers L3: 126, 27, 42, 3. L4: 9, 8, 7, 24, 27.
- L5–L7 (90): row `10 × 9 = 90` labelled "A: 10 choices, B: 9, C forced?".
  L6: digit strip example A = 1, B = 4: rows `1 + 4 + 4 = 9` (the second 4 red, tag "repeat") and
  `1 + 4 + 13 = 18` (13 red, tag "not a digit"). Numbers L6: 1, 4, 9, 18, 13.
  L7: A = 4, B = 5: C tile shows two options, 0 and 9 (green), rows `4 + 5 + 0 = 9` and `4 + 5 + 9 = 18`. Then strike
  the whole `10 × 9 = 90` row (a trap product, so the strike is right). Numbers L7: 4, 5, 0, 9, 18, 10, 90.
- L8 (72): row `9 × 8 = 72` with a note "A ≠ 0?"; then a green row "A = 0 is allowed: the number still starts with 2" and strike
  the `9 × 8 = 72` row. Numbers: 72, 9, 8, 0.
(Everything these stories claim is checked in verify.py: 14 of the 90 (A, B) pairs give no C, 8 give two Cs.)

### variant (chapter "Your turn: two hidden digits"), 2 lines
Variant strip `7 | A | 5 | B` big, center. L1: highlight "two different digits"; L2: "÷ 9 ?" chip + "How many?".
Numbers: 7, 5, 9. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Two hidden digits: the answer"), 5 lines
- L1: rows `7 + 5 = 12`; `smallest: 0 + 1 = 1`; `biggest: 9 + 8 = 17`. Numbers: 7, 5, 12, 0, 1, 9, 8, 17.
- L2: number line 13 to 29 with rows `12 + 1 = 13` and `12 + 17 = 29`. Numbers: 12, 1, 13, 17, 29.
- L3: mark 18 and 27 on the line; rows `18 − 12 = 6` → pill `A + B = 6`, `27 − 12 = 15` → pill `A + B = 15`.
  Numbers: 18, 27, 12, 6, 15.
- L4: column "6": pairs {0,6}, {1,5}, {2,4}, then a red pair {3,3} struck with tag "repeat" (a pair, not an equation).
  Numbers: 6, 0, 1, 5, 2, 4, 3.
- L5: column "15": {6,9}, {7,8}; then `3 + 2 = 5 pairs`, `5 × 2 = 10` and a green "10 numbers" badge (chime at line end).
  Numbers: 15, 6, 9, 7, 8, 3, 2, 5, 10.

### recap (chapter "Recap"), 3 lines
- L1: card "Find EVERY multiple of 9 the digit total can reach. Each one is a target." Numbers: 9 only (no other
  numbers: the recap lines say none).
- L2: card "List the digit sets for each total → × the number of orders" (text only, no numbers).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy digit hunting!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"3 Hidden Digits. How Many?"**. Figure: the digit strip `2 A 3 B 4 C` big (purple letter
tiles with "?" shimmer marks), and a "÷ 9" badge. Never 84, no choice row, no "9 or 18".

## meta.json (videos/2026-11-19-2a3b4c-by-9/meta.json)
- `title`: `Guess First: How Many Numbers Fit 2A3B4C? | AMC 8 Number Theory` (63 chars)
- `description`:
  ```
  The six-digit number 2A3B4C uses three different digits A, B and C, and it is divisible by 9. How many such numbers are there?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on the divisibility rule for 9 and counting digit sets, solved with an organized list, a digit-swap shortcut and counting orders (Level 5 of 5)
  Vantee uses the rule for 9 to pin down the hidden digits, lists every set of digits, then shows a faster way and explains every wrong choice.
  Then try the variant: two hidden digits in 7A5B.

  <chapter lines from tts.py>

  Sound effects: Freesound (CC0).
  ```
- `pinned_comment`: `The six-digit number 2A3B4C has three different digits A, B and C and is divisible by 9. How many such numbers are there: 42, 72, 84, 90 or 126? Comment your answer before you watch the solution!`
- `created`: `2026-11-19`, `question_id`: `amc_practice_amc8_number_theory_template:c1-053`, `posts`: [].
