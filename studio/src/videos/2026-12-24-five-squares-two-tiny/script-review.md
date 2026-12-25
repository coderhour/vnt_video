# Script review: 2026-12-24-five-squares-two-tiny

Blind answer 40 (C), variant 160: both agree. Every side, area, running total and trap checked against the figure's coordinates.
1. MUST, variant:0 "same five squares": untrue, every square is twice as big (2, 2, 4, 6, 10). Only the arrangement is the same.
2. NICE, captions: the "one block" override dropped the spoken "Let's"; with it the caption is 94 characters, so it fits.
3. NICE, verify.py: check the variant a second way, by adding its square areas.

## Fixed
1. variant:0 is now "Your turn! Five squares, arranged the same way. But now the smallest sides are a mystery."
2. Caption starts with "Let's" again.
3. Assert added.
