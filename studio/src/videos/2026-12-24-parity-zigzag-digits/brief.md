# 2026-12-24-parity-zigzag-digits (amc_practice_amc8_counting_template:c1-115)
**Answer:** 1125, choice C (index 2). **Variant answer:** 225.

**Prompt (verbatim):** The digits of \(3470\) switch between odd and even. How many four-digit numbers have digits that switch between odd and even?
**Choices:** A 625, B 1000, C 1125, D 1250, E 1500

**Parent:** 2026-11-29-even-digit-sum-nine (NEAR: format only, all scenes are new).

Conventions: line refs are scene:line, counted from 0. Digit tiles are rounded cards, one digit each: odd digits violet (#7b61ff), even digits green (#0cc281).
Traps red (#ef4343), correct success green (#21c45d). Numbers at 48 px or more, stage above y = 860. No bank figure; nothing is drawn to scale.

## Scenes
- intro:0 tiles 3 4 7 0 drop in, colours take turns violet / green.
- question:0 name line, card up; :1 tiles 3 4 7 0 beside the prompt, tags odd / even; :2 underline "switch between odd and even"; :3 and :4 choice chips pulse.
- asked:0 two generic neighbour tiles, violet next to green, "never match"; :1 tile 0 is green (even), a 0 in the first of four slots bounces out; :2 tiles 3 4 3 4.
- try1 pause card.
- patterns:0 fork "first digit odd?" / "first digit even?"; :1 upper row of four empty slots O E O E; :2 lower row E O E O.
- odd-first:0 violet strip 1 3 5 7 9; :1 green strip 0 2 4 6 8; :2 a 5 under each slot of O E O E; :3 `5 × 5 × 5 × 5`; :4 `= 625`.
- even-first:0 E O E O, 0 struck out for the first slot, 2 4 6 8 left, a 4 under it; :1 a 5 under the other three, chip "place 3: 0 is OK"; :2 `4 × 5 × 5 × 5 = 500`;
  :3 `625 + 500 = ?`; :4 reveal 1125, C.
- sol2:0 four empty slots filling left to right; :1 slot 1 shows 1 to 9, "9 choices"; :2 two mini branches: odd to 0 2 4 6 8, even to 1 3 5 7 9, each "5"; :3 a 5 under slots 2, 3, 4;
  :4 `9 × 5 × 5 × 5 = 9 × 125`; :5 `= 1125` with a tick; :6 card "same number of choices every time".
- traps, one red card each: :0 A, only O E O E, tiles 4 7 2 1 left out; :1 D, 2 × 625 = 1250, tiles 0 3 4 7; :2 `1 × 5 × 5 × 5 = 125`, 1250 − 125 = 1125; :3 B, 4 under slot 1 of BOTH rows, 500 + 500;
  :4 first slot of O E O E gets its five digits; :5 E, 1500 > 1250.
- variant:0 three empty slots. try2 pause.
- variant-answer:0 O E O `5 × 5 × 5 = 125`; :1 E O E `4 × 5 × 5 = 100`; :2 `125 + 100 = ?`; :3 reveal 225; :4 `9 × 5 × 5 = 225`.
- recap:0 the two rows with a + between; :1 the banned 0 in the first slot; :2 `<SignOff text="See you soon!" />`.

## Traps
- A 625: odd-first pattern only (bank).
- B 1000: four choices for the first digit in both patterns, 500 + 500.
- D 1250: 625 doubled, zero leads (bank).
- E 1500: no natural slip; above 1250, the count even with zero allowed in front.

## Not on screen before
The two patterns O E O E / E O E O and any 5 or 4 under a slot: patterns. 9 choices: sol2. 1125 as the answer: even-first:4. 225: variant-answer:3. The choice chips themselves are always fine.

## Thumb
Chip "AMC 8 Practice", hook **"Who Goes Next?"**, figure: tiles 3 4 7 0 and a fifth tile with ?. No answer, no choices, no list, no count.

## As built
Pattern rows use the words "odd" / "even" in wide tiles (not O / E); the question card is 2 lines and the choices sit under it in every scene; Thumb = tiles 3 4 7 0 + a dashed red "?" tile with "Who Goes Next?". Trap chips (A·625 …) show when their value is spoken; B's two rows appear at "both patterns".
