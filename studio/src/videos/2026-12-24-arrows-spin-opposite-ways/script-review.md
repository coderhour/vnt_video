# Script review: 2026-12-24-arrows-spin-opposite-ways

Blind answer 9 (E): agrees with the bank, the script and verify.py. Variant recomputed: 10. Every spoken number and trap checked.

1. **MUST** variant L2: "how often do they match?" can be answered "every 24 seconds". Fix: ask "how many times do they match?".
2. **MUST** variant L1: "turns clockwise every sixty seconds" dropped the "once". Fix: "once every sixty seconds".
3. **MUST** brief, not on screen: "no second pose" before the pause contradicted asked L1 (two posed dials). Fix: name the grey generic dials as the exception; verify.py asserts 90° and 230° are not real matches.
4. **NICE** sol1-meet L1: the two friends were never said to start together. Fix: say so.
5. **NICE** recap L1: "make a full circle" was loose. Fix: "each time their turns add another full circle".
6. **NICE** verify.py: no check for answer leaks or for the variant match at exactly 4 minutes. Fix: add asserts.

## Fixed

- 1. variant L2: done.
- 2. variant L1: done.
- 3. brief, not on screen: done.
- 4. sol1-meet L1: done.
- 5. recap L1: done.
- 6. verify.py: done.

Nothing open.
