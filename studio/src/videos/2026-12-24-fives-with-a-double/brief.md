# 2026-12-24-fives-with-a-double (amc_practice_amc8_counting_template:c1-401)
**Answer:** 848, choice C (index 2). **Variant answer:** 122.

**Prompt (verbatim):** How many four-digit multiples of \(5\) have at least two digits that are the same?
**Choices:** A 504, B 792, C 848, D 952, E 1296

**Parent:** 2026-11-17-odd-digit-multiples-9 (NEAR: format only, all scenes are new).

Conventions: line refs are scene:line, counted from 0. Digit tiles are rounded cards, one digit each.
Traps red (#ef4343), correct success green (#21c45d). Numbers at 48 px or more, stage above y = 860. No bank figure; nothing is drawn to scale.

## Scenes
Here tiles are neutral white; matching digits (twins) glow amber, a digit that is used up or banned is struck out in red.
- intro:0 tiles 2 2 1 5, the two 2s glow.
- question:0 card up; :1 underline "multiples of 5", "at least two digits that are the same"; :2 and :3 chips pulse.
- asked:0 last slot shows 0 or 5; :1 outline shapes for twins / triplets / all four (no numbers), twins apart; :2 tiles 5 2 3 5 with the 5s glowing and a tick, 3 7 2 0 with a cross.
- try1 pause card.
- opposite:0 the outline shapes pile up; :1 bar "all multiples of 5" split into "a repeat" and "all different", the second lights up (unlabelled sizes, drawn half and half, tagged "not to scale");
  :2 slots with 9, 10, 10, 2 under them; :3 `9 × 10 × 10 × 2 = 1800`.
- ends-zero:0 split "ends in 0" / "ends in 5"; :1 slots _ _ _ 0 with 9, 8, 7; :2 `= 504`.
- ends-five:0 slots _ _ _ 5, 0 and 5 struck out for slot 1, 8; :1 slot 2, 0 comes back, 8; :2 slot 3, 7; :3 `8 × 8 × 7 = 448`.
- total:0 504 + 448 = 952 "no repeats"; :1 `1800 − 952 = ?`; :2 reveal 848, C.
- sol2:0 four slots, first and last lit; :1 5 _ _ 5, `10 × 10 = 100`; :2 first ≠ last: 9 with ending 0, 8 with ending 5, 9 + 8 = 17; :3 slot 2 copies an end, slot 3 free, 2 × 10 = 20;
  :4 slot 2 new, slot 3 copies one of three, 8 × 3 = 24; :5 20 + 24 = 44, 17 × 44 = 748; :6 748 + 100 = 848; :7 card "at least" → "count the opposite".
- traps, one red card each: :0 D, 952 = the "all different" part; :1 A, 504 = ends in 0 only; :2 E, 1800 − 504 = 1296; :3 B, 1800 − 504 − 504 = 792; :4 slots _ _ _ 5 with 0 banned in front, 448 < 504.
- variant:0 three empty slots, last slot even. try2 pause.
- variant-answer:0 9 × 10 × 5 = 450; :1 _ _ 0, 9 × 8 = 72; :2 endings 2 4 6 8, 8 × 8 = 64, 4 × 64 = 256; :3 `450 − 72 − 256 = ?`; :4 reveal 122.
- recap:0 the split bar; :1 the two endings; :2 `<SignOff text="Catch you next time!" />`.

## Traps
- A 504: all-different numbers ending in 0 only (bank).
- B 792: 504 taken away for both endings.
- D 952: the opposite count (bank).
- E 1296: only the 504 taken away.

## Not on screen before
The "all different" idea: opposite. 1800: opposite:3. 504 and 952 as counts: ends-zero:2, total:0. 848 as the answer: total:2. 122: variant-answer:4. The choice chips themselves are always fine.

## Thumb
Chip "AMC 8 Practice", hook **"Spot the Twins!"**, figure: tiles 2 2 1 5 with the 2s glowing. No answer, no choices, no list, no count.
