# Build brief: 2026-11-29-erase-zeros-and-ones

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-176` (difficulty 5). Answer **1101** (second
choice, index 1). Variant (write 1 to 400, erase every 0 and every 5) answer **941**.
`narration.json` (49 lines, 11 caption overrides) and `verify.py` are the contract: don't change maths or meaning (reword
only for TTS, and list every reworded line). `caption_digits` is on; the `captions` overrides fix lone "one"/"zero" words
that the digit pass leaves as words. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals: a "number tape" (a long horizontal strip of the written numbers), a place-value
table (hundreds / tens / ones columns), and equation rows. Nothing has lengths, so there's no to-scale concern; the only
leak risk is numbers on screen (global rules).

Bank prompt (verbatim on the question card): "Leo writes all the whole numbers from \(1\) to \(500\). Then he erases every
digit \(0\) and every digit \(1\). How many digits are left?"
Choices (in this order, lettered A–E as usual): 1092, 1101, 1111, 1192, 1301. Narration names choices by value only.

Hook pattern: **real-world setup** (a person, Leo, and his eraser) ending in the question. No size claim, rules out no
choice, names no method.

## Global rules
- Frame 0: the number tape is on screen. The full question card AND the five-choice row are on screen by ~8 s (question L2–L3).
- Before the pause (intro → try1) show ONLY the prompt's numbers (1, 500, 0, 1), the five choices, and asked's 11, 10, 100, 2, 3.
  Never 1392, 91, 200, 291, 1203, 180, 400, 301, or "8 survivors" before sol1.
- Never show 1101 as a result, a ✓ on its chip, or "1392 − 291 =" with its result before sol1-answer L3. sol1-answer L2
  shows `1392 − 291 = ?` (the "?" box); L3 fills it.
- Never show the variant's 941, 320, 301 or its 8 survivors before variant-answer. The variant + try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use "+", "−", "×", "=" only.
- Answer reveals (sol1-answer L3, variant-answer L6): chime at the END of the line, the one strong motion beat.
- Trap cards use error red `#ef4343`; the correct count / survivors use success `#21c45d`. Erased digits fade to a
  pale grey strike, never vanish (the kid must see what was erased).
- The digit 0 and digit 1 get one colour each everywhere: zeros amber `#f5a524`, ones purple `#7b61ff`; survivors dark text.
  Variant: zeros amber, fives purple.

## Shared visual: the number tape
A strip of number chips, ~64 px Nunito, chips separated by small gaps: `1 2 3 … 9 10 11 12 … 99 100 101 … 499 500` with
ellipsis chips (only ~20 chips visible, never all 500). Erasing = the 0/1 digits inside each chip turn amber/purple and then
grey-strike. Reuse it (scale ~0.55, top of stage, y ≈ 110) in sol1 scenes.

## Shared visual: the place-value table
Three columns "hundreds | tens | ones" (sol2, variant-answer). Each column gets a result cell at its foot.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the number tape, big, scrolling slowly from 1 toward 500 (it ends at the "… 500" chip). On "erases every zero and
one" an eraser icon sweeps a few chips (10, 11, 100): their 0/1 digits go amber/purple → grey strike. "How many digits stay?"
pill fades in. Numbers on screen: 1, 500, 0, 1 (and the chip digits).

### question, 3 lines
Tape slides up (scale 0.55). Prompt card appears on L1 ("Hi, I'm Vantee.").
- L2: highlight "1 to 500", then "every digit 0 and every digit 1".
- L3: choice row slides in, each chip as it's said: 1092, 1101, 1111, 1192, 1301.

### asked, 2 lines
Right panel "What we know".
- L1: row "Count DIGITS, not numbers"; the chip 11 enlarges, both 1s purple, then both grey-struck. Numbers: 11, 2 (as
  "2 digits" tag).
- L2: chip 10: its 1 purple + 0 amber, struck. Chip 100: all three digits struck, tag "3 digits gone". Numbers: 10, 100, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-total (chapter "Solution 1: count, then erase"), 5 lines
Three stacked rows, one per length group, each a bracket over a short tape excerpt:
- L1: title "Step 1: all digits written". No numbers.
- L2: `1 to 9: 9 × 1 = 9`. Numbers: 1, 9.
- L3: `10 to 99: 90 × 2 = 180`. Numbers: 10, 99, 90, 2, 180.
- L4: `100 to 500: 401 × 3 = 1203`. Numbers: 100, 500, 401, 3, 1203.
- L5: `9 + 180 + 1203 = 1392`, the 1392 boxed (it stays in a corner "written: 1392" for the rest of Solution 1).

### sol1-zeros, 4 lines
- L1: "Step 2: zeros". Tape excerpt 10, 20, …, 90 with each 0 amber; counter `9`. Numbers: 10, 20, 90, 9.
- L2: a 10 × 10 grid of chips 100–199 (small, ~44 px). The ones-place zeros light amber one by one down the first column
  (100, 110, … 190); counter `10`. Numbers: 100, 199, 10, 110.
- L3: the tens-place zeros of the first row (100–109) light amber; counter `10`; row `10 + 10 = 20 per hundred`. Note 100
  has both, it is lit twice (two different digits). Numbers: 100, 109, 10, 20.
- L4: rows `4 × 20 = 80`, `500 → 2`, `9 + 80 + 2 = 91 zeros` (91 boxed amber). Numbers: 4, 20, 80, 500, 2, 9, 91.

### sol1-ones, 5 lines
Place-value mini table (H / T / O) on the right; one row per place.
- L1: "Step 3: ones, place by place". No numbers.
- L2: O row: tape excerpt 1, 11, 21, … with the last digit purple; `50`. Numbers: 1, 11, 21, 10, 50.
- L3: T row: chips 10–19 and 110–119 with the tens digit purple; `10 per hundred × 5 = 50`. Numbers: 10, 19, 110, 119, 5, 50.
- L4: H row: block "100 to 199", hundreds digit purple; `100`. Numbers: 100, 199.
- L5: `50 + 50 + 100 = 200 ones` (200 boxed purple). Numbers: 50, 100, 200.

### sol1-answer, 3 lines
- L1: a chip can't be amber and purple at once: show one digit slot with "0 or 1, never both". Then `91 + 200 = 291 erased`.
  Numbers: 91, 200, 291.
- L2: `1392 − 291 = ?` with a "?" box. Numbers: 1392, 291.
- L3: the box fills with **1101**; the 1101 choice chip turns green with ✓ (strong beat, chime at line end). Numbers: 1101.

### sol2 (chapter "Solution 2: count the survivors"), 8 lines
Place-value table H | T | O, center. Survivors strip `2 3 4 5 6 7 8 9` (green) at top.
- L1: table appears empty. No numbers.
- L2: digit strip 0–9, the 0 and 1 dim, 2–9 green; tag "8 of 10". Numbers: 2, 9, 8, 10.
- L3: O column: blocks of ten (1–10 shown, its endings 1,2,…,9,0 with 8 green); `50 × 8 = 400` at the foot.
  Numbers: 10, 1, 50, 8, 400.
- L4: T column: one hundred-block, tens digits 2–9 each ×10; `8 × 10 = 80 per hundred`. Numbers: 100, 2, 9, 10, 80.
- L5: tag "1 to 99 too: 80"; `5 × 80 = 400` at the T foot; the 500 chip's tens 0 amber, struck. Numbers: 1, 99, 80, 5, 400, 500, 0.
- L6: H column: block "200 to 499" → `300`, then 500's 5 green → `300 + 1 = 301`. Numbers: 200, 499, 300, 500, 5, 301.
- L7: `400 + 400 + 301 = 1101`, the three column feet slide together; "Same answer!" badge. Numbers: 400, 301, 1101.
- L8: "When to use it" pill: "the digits you keep repeat in the same pattern in every column". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (1192): `1392 − 200 = 1192`, tag "zeros forgotten". Numbers: 1192, 1392, 200.
- L2 (1301): `1392 − 91 = 1301`, tag "ones forgotten". Numbers: 1301, 1392, 91.
- L3–L5 (1092): L3 `100 zeros?` vs green `91`. Numbers: 1092, 100, 91. L4: row `5 × 20 = 100` (struck red as a whole: a
  trap product) beside the grid 1–99 with only 9 amber zeros, tag "only 9". Numbers: 5, 20, 1, 99, 9.
  L5: `100 + 200 = 300`, `1392 − 300 = 1092`. Numbers: 100, 200, 300, 1392, 1092.
- L6–L7 (1111): L6 chips 10–19 with their tens 1s, tag "missed: 10". Numbers: 1111, 10, 19. L7: `200 − 10 = 190`,
  `91 + 190 = 281`, `1392 − 281 = 1111`, tag "10 too few erased". Numbers: 190, 281, 10 (1392 may reappear).
(Everything here is checked in verify.py.)

### variant (chapter "Your turn: a new range"), 1 line
Variant card: "Leo writes 1 to 400 and erases every 0 and every 5. How many digits are left?" with a short tape
`1 2 … 400` (the 5 and 0 digits NOT yet coloured). Numbers: 1, 400, 0, 5. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "The new range: the answer"), 6 lines
Place-value table again, survivors strip `1 2 3 4 6 7 8 9`.
- L1: digit strip 0–9 with 0 and 5 dim; tag "8 survive". Numbers: 8, 1, 4, 6, 9.
- L2: O foot `40 × 8 = 320`. Numbers: 40, 10, 8, 320.
- L3: T foot `4 × 80 = 320`; 400's tens 0 struck. Numbers: 4, 80, 320, 400, 0.
- L4: H: block "100 to 399" → `300`, 400's 4 green → `300 + 1 = 301`. Numbers: 100, 399, 300, 4, 400, 301.
- L5: `320 + 320 + 301 = ?` "?" box. Numbers: 320, 301.
- L6: box fills **941**, green badge, chime at line end. Numbers: 941.

### recap (chapter "Recap"), 2 lines
- L1: card "Count everything → subtract what's erased → each erased digit once". No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy erasing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Many Survive?"**. Figure: the number tape big (`… 99 100 101 … 500`) with an
eraser mid-sweep, 0s amber and 1s purple half-erased. Never 1101, no choice row, no totals.

## Title / thumb pairs (≤ 60 chars)
1. **Erase Every 0 and 1 in 1–500: What's Left? | AMC 8 Counting** (59) / "How Many Survive?"  ← picked
2. Leo Erases Every 0 and 1: How Many Digits Stay? | AMC 8 Counting (64, too long) / "Eraser Time!"
3. Write 1 to 500, Erase Every 0 and 1 | AMC 8 Counting (52) / "What's Left?"
4. Zeros and Ones Vanish: How Many Digits Left? | AMC 8 Counting (61) / "Count the Survivors"
5. 1–500 Without Any 0s or 1s: Digits Left? | AMC 8 Counting (57) / "Erase Them All?"
#1 beats #3: it carries the question ("What's Left?") and the exact numbers a searcher types; #3 has no question.
Query test: "AMC 8 counting digits problem", "erase zeros and ones 1 to 500", "how many digits from 1 to 500" → title +
description line 1/3.
