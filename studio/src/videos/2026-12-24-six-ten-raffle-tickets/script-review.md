# Script review: 2026-12-24-six-ten-raffle-tickets

Blind solve: 200 (index 1), agrees; variant 71 by own enumeration.

1. MUST intro L1: 13 words (limit 12), and "six or ten wins" sounds like tickets number 6 and 10; the hook must also differ from raffle-remainder-one ("One thousand raffle tickets, three rules"). Fix: "A winning raffle ticket can still get kicked out. How many survive?"; brief intro changed to match.
2. MUST traps L1: "never removes the middle" is told as fact, and it is fuzzy: kicking out the fifteens would remove it and give 233. Fix: "is what you'd get if you added both circles and stopped there".
3. MUST variant-answer L3: "also means seventy" is not what is meant. Fix: "is a multiple of seventy".
4. NICE variant-answer L2: 78 appeared without its sum. Fix: says fifty plus thirty-five minus seven; verify.py updated.

## Fixed

1. "A winning raffle ticket can still get kicked out. How many survive?"; brief intro changed to match. Done.
2. "is what you'd get if you added both circles and stopped there". Done.
3. "is a multiple of seventy". Done.
4. says fifty plus thirty-five minus seven; verify.py updated. Done.
