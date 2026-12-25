# 2026-12-24-ball-ring-hundred-passes (amc_practice_amc8_arithmetic_template:c1-924)
**Answer:** kid 11, choice D (index 3). **Variant answer:** kid 4 (8 kids, 50 passes)

**Prompt (verbatim):** Twelve kids sit in a circle, numbered \(1\) to \(12\) in order. Kid \(1\) holds a ball. On the first pass the ball moves \(1\) seat forward, on the second pass \(2\) seats, on the third pass \(3\) seats, and so on. Which kid holds the ball after \(100\) passes?
**Choices:** A \(1\), B \(5\), C \(10\), D \(11\), E \(12\)

**Parent:** 2026-10-31-clock-hand-moves (TWIN: hour hand, start 3, moves 1 to 20). Scene ids match except the shorter intro. Lines are scene:line, counted from 0.

## Figure
The parent's clock dial becomes a ring of 12 kids (round tokens 1 to 12, clockwise, kid 1 at the top). Replace the hour hand with a green #0cc281 ball that
hops seat by seat. No clock face, no hands, no "hours": every label says seats, laps, passes.

## Not on screen before
- 5050, 420 and the leftover 10: total:3, turns:0, turns:1. The ball resting at kid 11: turns:3. Variant numbers: variant-answer:0; kid 4 as the answer: variant-answer:4.
- intro and question may show passes 1, 2 and 3 only (ball at kids 2, 4, 7).

## Scenes
- intro:0 ball hops 1 seat (kid 2), 2 seats (kid 4), 3 seats (kid 7), then "?" in the middle.
- question:1 ring of 12; :2 ball at kid 1, hop to 2; :3 hops to 4 and 7, "pass 3: 3 seats"; :4 "after 100 passes?"; :5 choice chips.
- asked:0 bars of length 1, 2, 3 ... 100; :1 one full lap from kid 1 to kid 1, "12 seats = 1 lap". try1 pause card.
- total (parent total): :1 1 + 2 + 3 + ... + 100; :2 pairs 1 + 100, 2 + 99; :3 50 x 101 = 5050.
- turns (parent turns): :0 5050 = 420 x 12 + 10, the 10 stays as "?" until :1; :2 ball counts ten seats from kid 1, stops moving with the glow off; :3 reveal kid 11, badge D.
- throw (parent throw): :0 title; :1 1 + ... + 12 = 78 = 6 x 12 + 6; :2 pass 13 = 12 + 1, pass 14 = 12 + 2, the 12s fade;
  :3 ball at kid 1, kid 7, kid 1; :4 96 = 4 x 24, ball at kid 1; :5 passes 97 to 100 shown as 1, 2, 3, 4 = 10; :6 ball on kid 11; :7 tip card.
- traps (C, A, B, B, E): :0 "10 left over" against kid 1 + 10; :1 5050 / 12 not whole; :2 100 = 8 x 12 + 4; :3 1 + 4 = 5, "seats, not passes"; :4 ten seats counted from kid 2.
- variant:0 ring of 8 kids; :1 hops 1, 2, 3; :2 "after 50 passes?". No choices. try2 pause.
- variant-answer:0 25 pairs of 51; :1 1275; :2 1275 = 159 x 8 + 3, the 3 as "?"; :3 ball counts 3 seats; :4 reveal kid 4.
- recap:0 "add, take out laps, keep the remainder"; :1 "count from the start"; :2 SignOff "See you next time!".

## Traps
- C 10 (bank note): the leftover itself, not counted from kid 1. A 1: full laps only. B 5: 100 passes / 12 leaves 4. E 12: counted the ten seats from kid 2.

**Thumb:** chip "AMC 8 Practice", hook "Who has it now?" (last word red); ring of 12 kids, ball in the middle, "pass 100". No ball at a kid other than 1.
