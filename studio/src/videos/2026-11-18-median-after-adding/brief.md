# Build brief: 2026-11-18-median-after-adding

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-209` (difficulty 5). Answer **16, choice C**.
Variant answer **18** (never shown or said before `variant-answer` L4).
`narration.json` (49 lines) and `verify.py` are the contract. Don't change the maths or the meaning. Reword a line only for TTS,
and list every reworded line. `caption_digits` is on. Line numbers below are 1-based within each scene. Coordinates are px on
the 1920×1080 frame (y down). Keep the stage above y ≈ 860.
Hook pattern: **trap-first** (15 is the tempting choice; the hook says "the total says no", paid off in sol2 L5 and traps L2: the total tops out at 82, not 84). Never put a bare "2 short" next to the 15 in the intro: it reads as 15 + 2 = 17.

The bank has **no figure**. Choices (letters fixed): **A 14, B 15, C 16, D 17, E 18**.
Question card text: "A list of seven positive whole numbers has median 10 and mean 12. Two new numbers, both equal to 3, are added to
the list, and the new median is 9. What is the smallest possible value of the largest number in the original list?"

Different from the cousins (`2026-11-17-mean-median-up-2`: budget + test the choices; `2026-11-18-mean-90-median-88`: score tiles +
balance point): here the core picture is **numbered seats** (chairs) that shift when two numbers join, and solution 2 is
**dealing blocks onto three towers**. Don't reuse the score-tile look of mean-90-median-88; make the seats read as seats
(rounded seat cards with a seat number plate under each).

## Core visual: the seat row
- 7 seat cards in one row, sorted small → large left to right, plate under each `seat 1` … `seat 7` (≥ 36 px), value inside ≥ 56 px.
  Card ≈ 170 wide, gap 24, row x ≈ 260–1660, y ≈ 380–540. Unknown values show `?`.
- For 9 numbers: the row re-spaces to 9 cards (card ≈ 150, gap 18, x ≈ 140–1780). The two new 3s are **orange** cards that slide in
  from the left; the old cards slide right **two seats** with a short stagger, so the kid SEES old seat 3 land in new seat 5.
- Middle seat marker: a violet ▼ + label `middle` over the middle seat (seat 4 of 7; seat 5 of 9).

## Colours (one meaning each, whole video, shapes AND KaTeX)
- **median / middle seat** = violet `#7b61ff` (old 10 and new 9 when they are "the middle").
- **new numbers (the two 3s; the two 25s in the variant)** = orange `#f59e0b`.
- **front numbers we push up (9, 9, 9 and the 10 as part of the 37)** = blue-grey `#64748b`.
- **back three / the largest** = primary green `#0cc281`; the largest turns success `#21c45d` on the reveal.
- **total 84** = dark text `#333333` chip, top-right from sol1-total L1 to the end of traps.
- Traps = error `#ef4343` card border + ✗.

## Secrets
- Never show 16 as the filled largest seat, the answer badge or the list `15, 16, 16` before `sol1-share` L2 (16 as choice C in the choice row is fine). 47 and 15 ⅔ first appear on their own lines.
- In the variant scenes (`variant`, `try2`), the card shows only 7, 8, 11, 25, 25, 9: no 18, 36, 41 or filled seats there. (18 as choice E and 41 in trap A, in the main problem, are fine.)
- Every number the voice says is on screen on that line (listed below). Shown == said.
- No figure before the pause can be measured for the answer (seats are all the same size; values are `?`). Sol2 towers come after the pause and may be to scale.

## Scenes

**intro** (chapter "The question"; 1 line, 11 words, ≤ 5 s; picture from frame 0)
- Frame 0: the 7-seat row with `?` in every seat except a violet `10` in seat 4, chips `median 10` and `mean 12` above.
- On "Fifteen on top looks big enough here.": seat 7 shows a red-outlined `15?`. On "The total says no.": a `total` chip
  with a red ✗ (no number in it). Shown: 15 (plus 10, 12 on the chips).

**question** (no chapter; full card on screen by ~7 s)
- L1 seats shrink to a strip at the top (y ≈ 140–230); question card centre (x 200–1720, ≥ 48 px). Mark-sweep `seven positive whole numbers`,
  `median 10` (violet), `mean 12` (dark). Shown: 7, 10, 12.
- L2 Mark-sweep `both equal to 3` (orange) and `new median is 9` (violet). Shown: 3, 9.
- L3 Mark-sweep `smallest possible value of the largest number in the original list` (green).
- L4 choice row `(A) 14  (B) 15  (C) 16  (D) 17  (E) 18` (≥ 56 px), each chip lighting as it's read. Shown: 14, 15, 16, 17, 18.
- L5 name line; nothing new.

**asked** (no chapter, 1 line)
- L1 three goal chips: `old middle: 10` (violet), `new middle: 9` (violet), `old largest: as SMALL as possible` (green ↓ on seat 7). Shown: 10, 9.
  The choice row stays visible (small).

**try1** pause card `<Countdown seconds={5}>`, question card + choice row visible.

**sol1-seats** (chapter "Solution 1: find the middle seat")
- L1 the 7-seat row returns full size, all `?`, plates seat 1…seat 7; chip "Strategy 1: seats in order". Shown: 1–7 plates.
- L2 the violet `middle` ▼ over seat 4; seat 4 fills with violet **10**. Shown: seat four, 10.
- L3 two orange **3** cards slide in from the left, the row re-spaces to 9 seats (old cards slide right), plates renumber seat 1…seat 9,
  the ▼ moves to seat 5 and seat 5 shows violet **9**. Hold the slide so it lands on "the fifth". Keep the old cards' identity visible:
  each old card keeps a small grey tag `old 1st` … `old 7th` above it. Shown: 2 (threes), 9 (seats), 5th, 9.
- L4 a bracket over seats 1–4 labelled `two 3s + two old numbers`; the 3s are drawn in front of seat 5 (whatever exact seats). Shown: 3, 3, 5, 2.
- L5 seat 5's tag `old 3rd` pulses; row `old 3rd = 9` (violet). Strong-ish beat on "The middle moved". In the old 7-row (small inset, or
  remember for next scene): seat 3 = 9, seat 4 = 10. Shown: 3rd, 9.

**sol1-total** (no chapter) — back on the 7-seat row: `?, ?, 9, 10, ?, ?, ?`
- L1 row `7 \times 12 = 84` → chip `total 84` top-right (stays). Shown: 7, 12, 84.
- L2 seats 5–7 get green bracket `back: keep small`, seats 1–2 blue-grey ↑ arrows `front: make big`. No numbers.
- L3 a dashed ceiling from seat 3's top across seats 1–2 (`≤ 9`), seats 1–2 fill with **9**; row `9 + 9 + 9 + 10 = 37` under seats 1–4. Shown: 9 ×3, 10, 37.
- L4 row `84 - 37 = 47`; bracket over seats 5–7 `share 47`. Shown: 84, 37, 47.

**sol1-share** (no chapter)
- L1 row `\dfrac{47}{3} = 15\tfrac{2}{3}` (use `\dfrac`, digits ≥ 48 px; mixed number with \dfrac{2}{3} is fine too); note "biggest ≥ average". Shown: 47, 3, 15 ⅔.
- L2 `15\tfrac{2}{3}` → arrow `round UP: 16` (largest is whole); then seats 5–7 fill **15, 16, 16** (green) with row `15 + 16 + 16 = 47` ✓. Shown: 16, 15, 16, 16, 47.
- L3 full old row `9 9 9 10 15 16 16`, ✓ `middle 10` (seat 4 violet) and ✓ `total 84`. Shown: 9, 9, 9, 10, 15, 16, 16, 10, 84.
- L4 orange 3s slide in again → 9-seat row `3 3 9 9 9 10 15 16 16`, seat 5 ✓ `9`; seat 9 (the largest, 16) turns success green, choice C
  lights green — the one strong motion beat (Answer + chime at the END of the line). Shown: 9, 16, C.

**sol2** (chapter "Solution 2: deal the blocks")
- Key visual: front strip `9 9 9 10 = 37` small on the left (blue-grey); three green block towers on the right (unit blocks, to scale;
  a faint y-scale with gridlines 10 and 15, NO line at 16 before L6).
- L1 chip "Strategy 2: deal like cards"; three empty tower bases labelled seat 5, 6, 7.
- L2 a dashed floor line `≥ 10` (after the median 10); each tower jumps to 10 blocks; row `10 + 10 + 10 = 30`. Shown: 10, 30.
- L3 row `37 + 30 = 67`, then `84 - 67 = 17`; a pile counter `17 blocks left`. Shown: 37, 67, 84, 17.
- L4 one block flies to the shortest tower (leftmost on ties), arrow "shortest first". Counter → 16. Shown: (counter).
- L5 five fast rounds (3 blocks each, a soft tick per round), round counter `round 1…5`; towers at **15, 15, 15**; counter `2 left`;
  row `37 + 15 + 15 + 15 = 82` and red chip `84 - 82 = 2 short`. Shown: 5, 3, 15, 15 (each tower), 82, 2.
- L6 last two blocks → towers 16, 16 (two towers), the tallest tops at **16** (green). Shown: 16, 16.
- L7 chip "pick it when: you'd rather see it than divide". No numbers.

**traps** (chapter "Common traps") — one red-bordered card per wrong choice, choice letter + value big.
- L1 card **B 15**: `15\tfrac{2}{3} \to 15` ✗ (rounded down). Shown: 15, 15 ⅔.
- L2 under it: `37 + 15 + 15 + 15 = 82` (said "fifteen three times"), `82 < 84`, chip `2 short`. Shown: 37, 15 ×3, 82, 84, 2.
- L3 card **A 14**: "took the 3s out of 84". Shown: 14, 3, 3, 84.
- L4 row `84 - 37 - 6 = 41`, `\dfrac{41}{3} = 13\tfrac{2}{3} \to 14`. Shown: 84, 37, 6, 41, 3, 13 ⅔, 14.
- L5 strike the WHOLE L4 row (the `- 6` and every result after it, so no false equation is left); note "the 3s came later, not in 84". Shown: 84, 3.
- L6 card **D 17**: "first two below 9" → seats 1–2 show **8, 8**. Shown: 17, 9, 8, 8.
- L7 row `8 + 8 + 9 + 10 = 35`, `84 - 35 = 49`, `\dfrac{49}{3} = 16\tfrac{1}{3} \to 17`. Shown: 8, 8, 9, 10, 35, 49, 3, 16 ⅓, 17.
- L8 seats 1–3 show `9 9 9` with a ✓ "ties OK". Shown: 9, 9.
- L9 card **E 18**: "all seven different". Shown: 18, 7.
- L10 front seats `7 8 9 10`, row `7 + 8 + 9 + 10 = 34`, `84 - 34 = 50` with label `back three ≥ 50`. Shown: 7, 8, 9, 10, 34, 50.
- L11 row `15 + 16 + 17 = 48 < 50` ✗ (with 17 on top) → `so 18`; then a ✗ stamp "nothing says different". Shown: 17, 15, 16, 17, 48, 18.

**variant** (chapter "Your turn: a variant")
- L1 variant card: "Seven positive whole numbers: median 8, mean 11." + a 7-seat row `? ? ? 8 ? ? ?` (seat 4 violet). Shown: 7, 8, 11.
- L2 two orange **25** cards appear at the right end ("join the list"), chip `new median 9`. Do NOT animate them into seats or show which
  old seat becomes the middle. Shown: 25, 25, 9.
- L3 Mark-sweep "smallest possible value of the largest number in the original list".

**try2** pause card `<Countdown seconds={5}>`, the variant card visible.

**variant-answer** (no chapter)
- L1 9-seat row: orange 25s slide in from the RIGHT into seats 8–9; ▼ middle on seat 5 = violet **9**; chip `25 > 9`. Shown: 5, 9 (and the 25 cards).
- L2 seats 1–5 tagged `old 1st … old 5th`; seat 5 tag `old 5th` pulses; row `old 5th = 9`, arrow ↑ "middle moved UP". Shown: 1, 5, 5th, 9.
- L3 7-seat row `8 8 8 8 9 ? ?` with a dashed ceiling `≤ 8` from seat 4 over seats 1–3; rows `7 \times 11 = 77`, `4 \times 8 = 32`, `32 + 9 = 41`. Shown: 7, 11, 77, 8 (×4), 32, 9, 41.
- L4 row `77 - 41 = 36`, `\dfrac{36}{2} = 18`; seats 6–7 fill **18, 18**, success green; small check `8+8+8+8+9+18+18 = 77` ✓ is fine.
  Chime at END of line. Shown: 77, 41, 36, 18.

**recap** (chapter "Recap")
- L1 two rule cards: ① "find which OLD number lands in the NEW middle" (mini seat-shift icon, violet), ② "make the front as big as the rules allow" (blue-grey ↑).
- L2 `<SignOff start={at(scene, 1, 0.1)} text="Find the middle seat!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"The Middle Moved!"**
- Figure: the 9-seat row, big: two orange `3` cards at the front, the rest `?` except a violet `9` in seat 5 under a ▼ `middle`, and a green
  `?` with a ↓ on seat 9 ("how small?"). A small ghost arrow shows the old middle (`10`, seat 4 of 7) sliding right. Never 16, no choice row, no captions.

## meta.json (step 7)
- **title**: `Two 3s Join and the Middle Moves | AMC 8 Mean and Median` (56 chars)
- **description** (then the chapter lines from `tts.py` after a blank line):
  ```
  Seven whole numbers have median 10 and mean 12. Add two 3s, and the median drops to 9. How small can the biggest number be?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on mean and median: find the smallest possible largest number after new values shift the median, solved by tracking the middle seat and by dealing blocks evenly. (Level 5 of 5)
  Vantee lines the numbers up in seats, shares out the total two ways, and explains every wrong choice.
  Then try the variant: this time the new numbers are big, and the middle moves the other way.
  ```
- **pinned_comment**: `Seven positive whole numbers have median 10 and mean 12. Add two 3s, and the new median is 9. What is the smallest possible value of the largest number in the original list? Comment your answer before you watch the solution!`
- `created`: 2026-11-18, `question_id`: `amc_practice_amc8_mixed_template:c1-209`, `posts`: [].

TTS notes: watch "fifteen three times" (traps L2) and the many "nine, nine, nine" runs in `--check`; a `captions` override or a small reword is fine, listed in your report.
