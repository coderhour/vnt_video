# Script review: five-by-five-dot-squares
Blind answer: 50 (D); variant 70. Agrees with the bank and the script.

1. **MUST** traps L1 (+ brief): "squares standing on a corner" describes every tilted square, so the story as heard does not give 40. Fix: "if your only tilted squares were diamonds: nine small, one big" (30 + 9 + 1).
2. **MUST** verify.py: no trap line was checked at all, box phrases were typed literals. Fix: derive the phrases from the enumerated boxes; assert the variant answer is not said before its reveal.
3. **NICE** tilted L2 (+ brief): "One plus one is two, so it fits": why the sides add up to the box width was never said. Fix: say the neighbouring side goes one across too; brief lights that side.
4. **NICE** tilted L7: "steps" used before the box trick introduces it. Fix: "tilted sides go…".

## Fixed
1. traps L1 (+ brief): done.
2. verify.py: done.
3. tilted L2 (+ brief): done.
4. tilted L7: done.

lint.py OK, verify.py OK after the fixes.
