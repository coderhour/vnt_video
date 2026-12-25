# Script review: 2026-12-24-car-c-joins-both

Blind answer: 75 (C) agrees with bank and script; variant 72 recomputed.

1. MUST variant L1: "leaves at one o'clock at forty-eight" sounds like a clock time, has no unit, and the same town and road are never said. Split it into two lines that say all of it.
2. NICE verify.py: compare the typed choices with the bank.

## Fixed
1. variant is now three lines: A with town, noon and 36 mph; B with same town, same road, 48 mph; C unchanged. Caption override and verify.py updated.
2. verify.py loads the bank question.
