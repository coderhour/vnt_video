# 2026-12-24-rising-odd-even-mix (amc_practice_amc8_counting_template:c1-699)
**Answer:** 120, choice B (index 1). **Variant answer:** 70.

**Prompt (verbatim):** How many four-digit numbers have each digit larger than the digit to its left and contain at least one odd digit and at least one even digit?
**Choices:** A 115, B 120, C 121, D 125, E 126

**Parent:** 2026-11-16-digits-2-and-5 (NEAR: format only). The "one set, one rising number" picture is as in 2026-12-24-even-climbing-digits.

Conventions: line refs are scene:line, counted from 0. Digit tiles are rounded cards, one digit each: odd digits violet (#7b61ff), even digits green (#0cc281).
Traps red (#ef4343), correct success green (#21c45d). Numbers at 48 px or more, stage above y = 860. No bank figure; nothing is drawn to scale.

## Scenes
- intro:0 four empty tiles set as rising steps, one violet and one green tile glow.
- question:0 card up; :1 underline "larger than the digit to its left"; :2 underline "at least one odd digit and at least one even digit"; :3 and :4 chips pulse.
- asked:0 rising steps 2 5 6 9, violet and green, tick; :1 steps 1 3 5 9 all violet, cross; :2 a 0 tile tries slot 1 and is struck out.
- try1 pause card.
- sets:0 the odd / even tags fade out; :1 strip 1 to 9, tiles 8 3 6 1 lift out and sort into 1 3 6 8; :2 "1 set = 1 number"; :3 slots 9, 8, 7, 6, `= 3024`; :4 tiles shuffle, 4 × 3 × 2 × 1 = 24;
  :5 3024 ÷ 24 = 126.
- remove:0 two red bins "all odd", "all even"; :1 strip 1 3 5 7 9, one tile dims at a time, 5; :2 tiles 2 4 6 8, 1; :3 5 + 1 = 6, `126 − 6 = ?`; :4 reveal 120, B.
- sol2:0 "1, 2 or 3 odd digits", violet strip of 5, green strip of 4; :1 1 odd + 3 evens, 5 × 4 = 20; :2 odd pairs 4 + 3 + 2 + 1 = 10 as a triangle of pairs; :3 even pairs 3 + 2 + 1 = 6, 10 × 6 = 60;
  :4 3 odds + 1 even, a pair of odds dims, 10 × 4 = 40; :5 20 + 60 + 40 = 120; :6 card "few numbers break the rule → remove them".
- traps, one red card each: :0 E, 126 with nothing removed; :1 C, 126 − 5 = 121, 2 4 6 8 still inside; :2 D, 126 − 1 = 125, five all-odd still inside; :3 A, 126 − 1 − 5 − 5 = 115.
- variant:0 and :1 three empty rising steps, tags "at least one odd", "at least one even". try2 pause.
- variant-answer:0 (9 × 8 × 7)/6 = 84; :1 all odd 10; :2 all even 4; :3 10 + 4 = 14, `84 − 14 = ?`; :4 reveal 70.
- recap:0 126 with the two red bins sliding off; :1 "1 set = 1 number"; :2 `<SignOff text="Have a great day!" />`.

## Traps
- A 115: the five all-odd numbers taken away twice (and 2468 once).
- C 121: 2468 forgotten (bank).
- D 125: the five all-odd forgotten (bank).
- E 126: the odd / even rule ignored (bank).

## Not on screen before
1 set = 1 number: sets:1. 126 as a count: sets:5. The all-odd / all-even bins: remove. 120 as the answer: remove:4. 84, 10, 4: variant-answer. 70: variant-answer:4. The choice chips themselves are always fine.

## Thumb
Chip "AMC 8 Practice", hook **"Mix and Climb?"**, figure: rising steps with four `?` tiles, two violet and two green. No answer, no choices, no list, no count.
