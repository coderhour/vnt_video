# Script review: seven-by-five-point-squares
Blind answer: 90 (D); variant 110. Agrees with the bank and the script.

1. **MUST** verify.py: typed literals; "forty tilted" and "fifty tilted" not tied to the lines. Fix: derive the phrases from the enumerated boxes; assert the variant answer is not said before its reveal.
2. **MUST** traps L1-L2 (+ brief): B and C shared one line, though B has a natural slip: six columns instead of seven gives exactly 70. Fix: B gets that story; C keeps "already eighty-one".
3. **MUST** brief.md: did not say that the assigned parent (parallelograms-on-16-dots) is not the one used. Fix: both named.
4. **NICE** upright L1 (+ brief): "Six across times four down" had no where-from. Fix: seven dots leave six spaces, five leave four.
5. **NICE** boxtrick L8: "and three four by four boxes" is easy to mishear. Fix: "The three biggest boxes hold four each: twelve".
6. **NICE** tilted L2 (+ brief): "One plus one is two, so it fits": why the sides add up to the box width was never said. Fix: say the neighbouring side goes one across too; brief lights that side.
7. **NICE** tilted L7: "steps" used before the box trick introduces it. Fix: "tilted sides go…".

## Fixed
1. verify.py: done.
2. traps L1-L2 (+ brief): done.
3. brief.md: done.
4. upright L1 (+ brief): done.
5. boxtrick L8: done.
6. tilted L2 (+ brief): done.
7. tilted L7: done.

lint.py OK, verify.py OK after the fixes.
