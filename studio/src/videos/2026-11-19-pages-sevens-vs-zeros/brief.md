# Builder brief: 2026-11-19-pages-sevens-vs-zeros

Question `amc_practice_amc8_counting_template:c1-168` (no bank figure). Pages 1 to 999: how many more times is the digit 7
printed than the digit 0? Choices A 9, B 99, C 100, D 111, E 120. Answer **111, choice D** (index 3).
`verify.py` checks every number below (`python3 verify.py`). Do not change any maths or line meaning. 49 lines.
Hook pattern: guess-first ("Guess the gap"), specific to this problem.
`caption_digits` is on, plus a `captions` override map (digits like `007`, `000`, `1 to 99`, `10 × 29`). If you reword a line
that has an override, update its key in `captions` too. TTS notes: "zero zero seven" / "nine nine nine" are digit strings,
said digit by digit; if `--check` mishears one, reword (e.g. "page seven, written zero zero seven") and keep the meaning.

Sibling to avoid looking like: `2026-10-30-page-digits` (counted ALL digits of a book). This one is a duel of two digits:
make the visual language "sevens vs zeros", not "digit totals".

**Nothing in this video can be measured for the answer** (no lengths or areas), so no figure needs drawing off-scale.

**Never show early:** 111 (or `300 − 189 = …` with any result) before sol1-answer L2; 11 before variant-answer L6.
No running tally may pass through a choice value or the answer on its way (counters jump straight to the said number:
the 7-tally shows 100 → 200 → 300 only on the words, the 0-tally 99 → 189). Never show 189 − anything or 60 − 49 with a
result before its reveal line. Chime at the END of each reveal line (sol1-answer L2, variant-answer L6) — the `<short pause>`
lines are already split from their setup lines.

## Visual language (all scenes)
- **Two digit "teams"**: the digit **7** in secondary purple `#7b61ff`, the digit **0** in primary green `#0cc281`. Every 7
  and 0 that is counted is tinted its team color in page numbers; other digits stay ink `#333333`.
- **Fake zeros** (Solution 2 + traps L5–L6): amber `#f59f0a`, dashed outline, slightly faded — visibly "not real ink".
- **Page tiles**: page numbers shown as little page corners/tiles (white, rounded, soft shadow), digits ≥ 56 px, Nunito.
- **Place-value board** (Solution 1 and variant): three columns labeled `hundreds | tens | ones` (left → right, labels 44 px+),
  x ≈ 200–1300, y ≈ 180–700. Each column has two slots: a purple 7-count and a green 0-count (KaTeX ≥ 56 px). A scoreboard on
  the right (x ≈ 1400–1860): `7s: …` (purple) and `0s: …` (green), filled only on the words that say a total.
- Trap marks: `#ef4343` ✕ / strike only. Stage above y ≈ 860. `\times` on screen for "times".

## Scenes (L = line, 1-based within the scene; "Shown" = every number that must be on screen in that line, and nothing else numeric besides the choice row where noted)

**intro** (chapter "The question"; ONE line, 14 words)
- Frame 0: an open book, two big page corners: left page `500` (both 0s glow green), right page `707` (both 7s glow purple).
  On "Guess the gap!" a big `?` chip pops between the two teams (a tug-of-war rope or a "7s ↔ 0s" gap bracket).
  Shown: 500, 707, 2 (as "two 0s"/"two 7s" labels under each page, or no label: the glows show "two"). No other numbers.

**question** (full question card + choice row from the scene's first frame)
- Card: the bank prompt "Pages of a book are numbered from 1 to 999. How many more times is the digit 7 printed than the
  digit 0?" Choice row: A 9, B 99, C 100, D 111, E 120 (all ≥ 56 px). Book stays small at the side.
- L1 `1` and `999` in the card pulse. Shown: 1, 999 + choices.
- L2 the 7 (purple) and the 0 (green) in the card pulse. Shown: 7, 0 + choices.
- L3 "Hi, I'm Vantee." Nothing new.

**asked**
- L1 a page tile `77` with both 7s purple and a small `= two 7s` tag. Shown: 77, 2.
- L2 goal chip: `(number of 7s) − (number of 0s) = ?` Shown: 7, 0.

**try1** pause card, `<Countdown seconds={5}>`, question card + choices still visible.

**sol1-sevens** (chapter "Solution 1: place by place") — place-value board appears empty on L1.
- L1 board draws (three columns). Shown: none (labels only).
- L2 in the **ones** column a stream of page tiles: `7, 17, 27, …, 997`, the last 7 of each purple. Shown: 7, 17, 27, 997.
- L3 the part in front of the 7 highlights: "nothing" (on tile 7), then `1 … 99` (a bracket over the front digits of
  17 … 997); chip "nothing, or 1 to 99 → 100 sevens" (no `1 + 99` sum: it isn't said). Ones-column 7-slot = `100`.
  Shown: 7, 1, 99, 100.
- L4 **tens** column: a block of ten tiles `70 71 … 79` (the tens 7 purple), labeled "block of 10"; then a strip of ten
  hundred-groups appears, each with one small block. Shown: 70, 79, 10.
- L5 the ten groups light one by one: "first hundred" (pages 1–99, small), `100s`, `200s`, … `900s` (ten chips), counter
  `10` hundreds, then `10 \times 10 = 100` in the tens 7-slot. Shown: 10, 900 (as "900s"), 10, 10, 100.
- L6 **hundreds** column: tiles `700 … 799` (first digit purple), hundreds 7-slot `100`. Shown: 700, 799, 100.
- L7 the three 7-slots fly to the scoreboard: `100 + 100 + 100 = 300` → `7s: 300`. Shown: 100, 100, 100, 300.

**sol1-zeros** (same board; 7-slots stay, dimmed)
- L1 a blank page tile with a leading `0` slot struck in red, tag "never STARTS with 0". Shown: 0 (the struck digit) only.
- L2 ones column: tiles `10, 20, 30, …, 990`, the 0 green. Shown: 10, 20, 30, 990.
- L3 rows `10 \times 1, \; \dots, \; 10 \times 99` → ones 0-slot `99`; a ghost tile `0` struck red, tag "no page 0".
  Shown: 10, 1, 10, 99, 99, 0.
- L4 tens column: tile `105` with the middle 0 green and the 1 underlined "digit before it". Shown: 105.
- L5 `\_\,0\,\_` template: first slot "1–9" → `9` choices, last slot "0–9" → `10` choices; `9 \times 10 = 90` in the tens
  0-slot. Shown: 9, 10, 9, 10, 90.
- L6 hundreds 0-slot shows `0` with a "never leads" tag; scoreboard `99 + 90 = 189` → `0s: 189`.
  Shown: 0 (hundreds slot), 99, 90, 189.

**sol1-answer**
- L1 scoreboard row `300 - 189` (no result yet). Shown: 300, 189.
- L2 row completes `= 111`; choice D chip goes success green; answer reveal (the one strong motion beat) + chime at END.
  Shown: 111, D.

**sol2-pad** (chapter "Solution 2: fake zeros")
- L1 page tile `7` gets two amber dashed fake zeros slid in front: `007`. Shown: 3 ("three digits" chip), 7, 007.
- L2 a new tile `000` (all three amber) drops in front; then a long strip of tiles `000, 001, 002, …, 998, 999` (fake
  zeros amber, real digits ink / team colors). Shown: 000, 999 (+ the visible start/end of the strip).
- L3 strip summary chip `1000 pages`, then a 10-bar mini histogram per place (ten equal bars, digits 0–9 under them, each bar
  labeled `100`; or one row "each digit: 100 per place"). Shown: 1000, 10, 100.
- L4 a balance with `7s: 300` (purple) and `0s: 300` (green, part of it amber) level. Tag "every 7 is real". Shown: 300, 300.

**sol2-fakes**
- L1 on the balance the amber part of the 0s pan is lifted off as "fake zeros"; tile `000` → `3` fake. Shown: 000, 3.
- L2 tiles `001 … 099` with their front amber 0 highlighted, count `99`. Shown: 1, 99, 99.
- L3 tiles `001 … 009` with the second (tens) amber 0 highlighted, count `9`. Shown: 1, 9, 9.
- L4 row `3 + 99 + 9 = 111` (111 already revealed: fine), green check "same answer". Shown: 3, 99, 9, 111.
- L5 chip "last page all 9s → every digit fair" with the tile `999`. Shown: 9 (as "9s"), 999 optional.

**traps** (chapter "Common traps"; one card per wrong choice, choice chip red with ✕ after its explanation)
- L1 card E: ones column showing a WRONG `90` in the ones 0-slot (red outline), copied from the tens `90` (arrow).
  Shown: 120 (E chip), 90.
- L2 row `90 + 90 = 180`, `300 - 180 = 120`. Shown: 90, 90, 180, 300, 120.
- L3 the true ones list `10 … 990` → `99`; ✕ on E. Shown: 10, 990, 99, 90 (the struck wrong 90).
- L4 card C: board with a wrong `100` in the ones AND tens 0-slots (red outline), next to the 7-slots' `100`s ("like seven").
  No `300 - 200` row (not said). Shown: 100 (C chip), 100, 100.
- L5 the two wrong 100s correct to `99` and `90` with small red `-1` and `-10` tags ("no page 0", "0 never leads"); ✕ on C.
  Shown: 0, 1, 10 (and 99 / 90 as the corrected slots; these are back-references to sol1, fine).
- L6 card B: the padded strip from sol2 with only the front fake zeros of `001 … 099` removed; the `000` and `001 … 009`
  second fakes still amber (red "?" on them). B chip `99`. Shown: 99, 1, 99.
- L7 card A: same strip, only the second fakes of `001 … 009` removed, the rest still amber. A chip `9`; ✕ on B and A.
  Shown: 9, 1, 9.

**variant** (chapter "Your turn: a shorter book")
- A thinner book, last page `299`. Question text: "A shorter book has pages 1 to 299. How many more 7s than 0s?"
  Shown: 1, 299, 7, 0. No board yet, no answer.

**try2** pause card, `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (chapter "A shorter book: the answer") — the place-value board again, empty.
- L1 one hundred-group chip "each 100 pages": ones 7-slot `10`, tens 7-slot `10`. Shown: 100, 10, 10.
- L2 three group chips `1–99`, `100s`, `200s` (the line says "three hundreds"), a struck `700`-tile ghost ("no page reaches
  700"), hundreds 7-slot empty; scoreboard `30 + 30 = 60` → `7s: 60`. Shown: 3, 700, 30, 30, 60.
- L3 ones 0-slot: tiles `10, 20, …, 290`, rows `10 \times 1, \dots, 10 \times 29` → `29`. Shown: 10, 20, 290, 10, 1, 29, 29.
- L4 tens 0-slot: tile ranges `100–109` and `200–209` → `20`. Shown: 100, 109, 200, 209, 20.
- L5 scoreboard `29 + 20 = 49` → `0s: 49`, then row `60 - 49` (no result). Shown: 29, 20, 49, 60, 49.
- L6 row completes `= 11`; reveal + chime at END. Shown: 11.

**recap** (chapter "Recap")
- L1 the place-value board small, hundreds 0-slot glowing with "0 never leads". Shown: 0.
- L2 a `000 … 999` strip with amber fakes being plucked off; chip "last page all 9s". Shown: 000, 999, 9.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Spot some sevens!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
- Chip "AMC 8 Practice". Hook (96 px): **"7s vs 0s: Guess the Gap"**.
- Figure: the open book from the intro, big: page `707` (7s purple) on one side and page `500` (0s green) on the other,
  a "VS" or gap bracket between them. Never 111, no choices, no tallies, no 300 / 189.

## meta.json (write as is; add chapter lines from tts.py)
- title: `Sevens vs Zeros on 999 Pages: Guess the Gap | AMC 8 Counting` (60 chars)
- description:
  ```
  A book's pages are numbered 1 to 999. How many more times is the digit 7 printed than the digit 0?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on which digit gets printed more, solved place by place and with a fake-zeros trick. (Level 5 of 5)
  Vantee solves it two ways, explains every wrong choice, and gives you a shorter book to try.

  <chapter lines>
  ```
- pinned_comment: `A book's pages are numbered from 1 to 999. How many more times is the digit 7 printed than the digit 0? Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_counting_template:c1-168`, `posts: []`.
