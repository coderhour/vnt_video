# Build brief: 2026-12-24-six-pair-sums-10-to-19

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-798` (level 4). Answer **11 (choice C, index 2)**. Variant answer **14**.
Parent: none (NEAR only, new scenes). No bank figure unless stated below.

Bank prompt (verbatim on the card): "Four different positive whole numbers are added in pairs. The six sums are \(10, 11, 14, 15, 18\) and \(19\). What is the largest of the four numbers?"
Choices in order A–E: 9, 10, 11, 12, 13.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change maths. Line numbers are 1-based per scene. Stage above y ≈ 860 (1920×1080).
- Question card (bank prompt, verbatim) + choice row A–E appear at question L2 or earlier and stay through try1.
- Shown == said: a line's numbers are on screen while it is spoken, no extra numbers. Numbers ≥ 48 px, KaTeX ≥ 56 px, one equation per row.
- Reveal lines are their own lines: green #21c45d + chime at the line's start. Trap cards red #ef4343.
- Pause scenes: `<Countdown seconds={5}>`, the question (or variant) card still visible.

## Not before
- Which pair owns which sum: not before sol1-sort. The values 3, 7, 8, 11 on the seats: not before sol1-odd L3/L5/L6. (11 and 14 are given SUMS: always draw sums as round tags and
  numbers as square seats, so the sum 11 never looks like the answer.) 14 as the variant's answer: not before variant-answer L5.
- The bank's own wording "3, 7, 8, 11" must not appear on any pre-pause frame.

## Shared visual: four seats and six arcs
Four square seats (170 px, y ≈ 560, x centres 420, 780, 1140, 1500) labelled 1st, 2nd, 3rd, 4th, contents "?". Six arcs join every pair, each ending in a round sum tag at its top:
neighbours 1–2, 2–3, 3–4 low arcs; 1–3, 2–4 middle arcs; 1–4 the highest arc. Seats are equal and evenly spaced: spacing means nothing.
Before the pause the six sum tags float loose in a row above, joined to nothing.

## Scenes
- intro: four "?" seats and six blank clue tags. No numbers.
- question L3: tags fill 10, 11, 14, 15, 18, 19. L4: goal "largest = ?". L5: choice chips.
- asked L1: the six pairs flash one after another. L2: loose tags with "?" lines to the arcs.
- sol1-sort L1: seat labels 1st–4th. L2: tag 10 flies to arc 1–2. L3: 11 to arc 1–3. L4: arc 2–3 glows, then arcs 1–4, 2–4, 3–4 (all with the 4th).
  L5: 19 to arc 3–4, 18 to arc 2–4. L6: 14 and 15 hover between arcs 1–4 and 2–3 with "?".
- sol1-odd L1: rows "1st + 2nd = 10", "1st + 3rd = 11", then "3rd = 2nd + 1". L2: example 4 + 5 = 9 is NOT said as a sum: show only the pair 4, 5 and the word "odd".
  L3: 15 lands on arc 2–3, 14 on arc 1–4; seats fill 7 and 8. L4: 19 − 8 = ?. L5: seat 4 = 11, C ticks. L6: 10 − 7 = 3, seat 1 = 3; 3 + 11 = 14; all six tags tick.
- sol2 (seats "?" again): L1 row of all six sums = 87. L2: three arcs glow at one seat. L3: 87 ÷ 3 = 29. L4: arcs 1–2, 1–3, 2–3 only. L5: "each twice → even".
  L6: 10 + 11 + 14 = 35 ✗, 10 + 11 + 15 = 36 ✓, 36 ÷ 2 = 18. L7: 29 − 18 = 11.
- traps: red cards, small seats filled left to right. L1: 3rd + 4th = 19, 2nd = 3rd − 1. A: 3rd = 10 > 9. B: 2, 8, 9, 10 and 2 + 10 = 12 ✗. D: 4, 6, 7, 12 and 4 + 12 = 16 ✗. E: 5, 5, 6, 13, "same number twice" ✗.
- variant: seats "?", loose tags 9, 12, 16, 17, 21, 24.
- variant-answer: L1 9 on 1–2, 12 on 1–3, "3rd = 2nd + 3". L2: 17 on 2–3 (16 on 1–4). L3: seats 7, 10. L4: 24 on 3–4, 24 − 10 = ?. L5: 14. L6: 9 − 7 = 2, 2 + 14 = 16 (21 lands on 2–4 quietly).
- recap L1: arcs with the two smallest and two largest tags glowing. L2: "middle sums: odd or even?". L3: `<SignOff text="See you at the next puzzle!" />`.

## Thumb
Hook "Crack the Four" (last word red). Figure: four "?" seats with arcs and the loose tags 10 and 19 only. No seat values.
