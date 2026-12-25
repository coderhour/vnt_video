# Script review: twenty-dot-squares
Blind answer: 30 (E); variant 22. Agrees with the bank and the script.

1. **MUST** verify.py: box, spot and row phrases were typed literals, trap letters unchecked. Fix: derive the phrases from the enumerated boxes; assert the variant answer is not said before its reveal.
2. **NICE** tilted L2 (+ brief): "One plus one is two, so it fits": why the sides add up to the box width was never said. Fix: say the neighbouring side goes one across too; brief lights that side.
3. **NICE** tilted L7: "The steps only make three as…": "steps" is not introduced yet, and "only" leaves out zero steps. Fix: "A tilted side can only make three as…".
4. **NICE** intro: ends like the parent's hook ("How many squares can you make…"). Fix: "How many different squares can it stretch into?".

## Fixed
1. verify.py: done.
2. tilted L2 (+ brief): done.
3. tilted L7: done.
4. intro: done.

lint.py OK, verify.py OK after the fixes.
