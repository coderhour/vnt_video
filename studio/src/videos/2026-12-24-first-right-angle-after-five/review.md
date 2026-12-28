# Review: 2026-12-24-first-right-angle-after-five
Maths, scene numbers, clock positions and trap stories all check out (verify.py passes); no parent leftovers, no early answer.

1. MUST — sol1-solve L6–L7: the `× 2/11` pill cuts its own digits, `10 10/11` touches its box, and the box touches the `11t/2` row. Fix: tighter rows, taller boxes.
2. MUST — variant-answer L6: `21 9/11` touches the edges of its box. Fix: taller box.
3. MUST — sol1-solve L2: "90° = first right angle" stays only 1.7 s, and the lead bar has reached 90 long before "ninety". Fix: keep the rows until "the hour hand" of L3; shrink the bar from "the lead reaches".
4. NICE — sol1-solve L5, sol2 L2: `11/2` comes from `6 − 1/2` with no step between. Fix: show 5 1/2.
5. NICE — sol1-hands: `= 150°` and the hour hand's "° per min" leave in under 2 s. Fix: hold both a little into the next line.
6. NICE — question: 5:00 / first / right angle are thinner than the rest of the sentence until marked, and the line shifts. Fix: same weight from the start.
7. NICE — recap L2: the grey note sits on the bottom edge of its card. Fix: taller card.
8. MUST — every scene with the choices (question, asked, try1, sol1-solve, sol1-check): the fractions fill their chips edge to edge and the row touches the caption; the trap cards sit just as close to it. Fix: padding in the chips, everything higher.

## Fixed
1. Equation rows moved left and up; `× 2/11` and the answer sit in taller boxes, nothing touches.
2. Box is 174 px tall, clear of the row above.
3. The lead rows stay until "the hour hand" (3 s); the bar lands on 90 with the word.
4. `5 1/2` shown before `11/2` in both solutions.
5. `= 150°` and the per-minute rows held into the next line.
6. Key words are bold from the start; the line no longer shifts.
7. Card is 30 px taller.
8. Chips have 14 px padding (fractions at 50 px) and end about 27 px above the caption; the clock and boxes moved up to make room; trap cards are shorter and end 22 px above it. The recap shows no choices.
