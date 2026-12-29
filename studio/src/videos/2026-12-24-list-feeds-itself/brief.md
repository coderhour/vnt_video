# 2026-12-24-list-feeds-itself (amc_practice_amc8_arithmetic_template:c1-923, Level 4)
**Answer:** 488, choice C (index 2). **Variant** (start 9, 50th number): 258.
**Parent:** nearest by wording 2026-11-29-list-adds-its-place (NEAR). The real sibling is 2026-12-24-adds-own-units-digit (same rule, start 3, 494; variant start 7): its scene plan fits here, but every number differs and the loop starts at the 2nd number, not the 3rd.

**Prompt (verbatim):** A list starts with \(1\). Each next number is the number before plus its own ones digit, so the list goes \(1, 2, 4, 8, 16, 22, \ldots\) What is the \(100\)th number?
**Choices:** A 480, B 484, C 488, D 492, E 500

Colours: ones digits / loop violet #7b61ff, jumps of 20 green #0cc281, traps red #ef4343. No bank figure. Lines are scene:line, counted from 0. Pause scenes: PauseCard over the question card, countdown 5.

## Not on screen early
- Before loop: only 1, 2, 4, 8, 16, 22, ...; no loop wheel, no 20. On asked:1 the 32 is struck out in red.
- 488 or a lit C: jump:4 (on :3 "484 + 4 = ?").
- Variant: list after 9 only from variant-answer:0; 258 only at :4 (on :3 "18 + 240 = ?").

## Scenes
- intro:0 a tile 16 whose last digit 6 lifts off and drops back on it as "+6"; tile "100th = ?".
- question: :0 name; :1 tile 1; :2 rule card "+ own ones digit"; :3 tiles 1, 2, 4, 8, 16, 22; :4 "100th = ?"; :5 choices light in turn, none green.
- asked: :0 16 + 6 = 22, the 6 marked; :1 1, 2, 4, 8, 16, then 32 struck out, 22; :2 "99 steps".
- loop: :0 tiles 22, 24, 28, 36, 42; :1 ones digits marked from tile 2 on: 2 4 8 6 2 4 8 6; :2 wheel 2 -> 4 -> 8 -> 6 -> 2; :3 "2 + 4 + 8 + 6 = 20"; :4 hops 2 -> 22 -> 42, "+20"; :5 tile 1 greyed, place labels "1st, 2nd, ...".
- jump: :0 "2nd -> 100th: 98 steps"; :1 "98 = 24 x 4 + 2"; :2 "24 x 20 = 480", "2 + 480 = 482" (98th); :3 "482 + 2 = 484" (99th), "484 + 4 = ?"; :4 REVEAL 488, badge C, chime.
- sol2: :0 every 4th tile lifted; :1 8, 28, 48 with places 4, 8, 12; :2 "+20" arcs; :3 "100 = 25 x 4", "24 jumps"; :4 "8 + 480 = 488"; :5 "When?" card.
- traps: :0 B, "99th"; :1 A, "24 x 20" with "2" and "+2, +4" greyed; :2 D, "98 x 5 + 2 = 492"; :3 488 -> 496, 492 struck out; :4 E, "25 x 20 = 500"; :5 wheel, no 0 on it.
- variant: :0 tile 9 and the rule card; :1 "50th = ?". No choices.
- variant-answer: :0 9, 18, 26, 32, 34, 38, ones digits 8 6 2 4; :1 "+20"; :2 "2nd -> 50th: 48 = 12 x 4"; :3 "12 x 20 = 240", "18 + 240 = ?"; :4 REVEAL 258, chime.
- recap: :0 the wheel and a "+20" arc; :1 "start of the loop" and "left over" tags; :2 SignOff "See you next time!".

## Traps
- B 484 (bank): the 99th number. A 480: only the 24 loops. D 492: 98 average steps of 5 from 2; not in the list. E 500: 25 loops of 20; no number ends in 0.

**Thumb:** chip "AMC 8 Practice", hook "It eats its last digit", figure: tile 16 with the 6 curling back as "+6" and tile 22. No 20, no wheel, no 488.

## As built
Composition copied from 2026-12-24-adds-own-units-digit (same rule) and re-keyed to words.json. Changes from the plan: the question card and the choices stay on screen from the first frame of `question`
(and in `asked`, `try1`); `asked` also shows the 1, 2, 4, 8, 16, 22 trail with a struck "32" tile; `jump` has three tiles 482 (98th) -> 484 (99th) -> 488 (100th); `traps` strikes only the D chip (the equation 98 x 5 + 2 = 492 is true),
then shows tile 496 and "no 492 here"; recap tags "start of the loop" / "left over" on :1. Thumb: "It Eats Its Last Digit", tile 16 with the 6 arcing as "+6" to tile 22.
Voice: line "One hundred is twenty-five fours…" reworded to "The number one hundred is twenty-five fours…" (transcriber heard an extra "one").
Review: traps:5 chip now reads "never ends in 0"; the variant's "18 + 240 = ?" resolves to 258 at the reveal.
