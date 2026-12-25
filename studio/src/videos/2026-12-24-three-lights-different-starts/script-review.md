# Script review: 2026-12-24-three-lights-different-starts

Blind answer (own code) agrees with correct_index, the script and the variant.

1. MUST traps L3: "That works if all three lights start at zero" is not true for this question: they would first blink together at 0, and 252 is the NEXT meeting.
2. NICE recap L3: a red traffic light does not blink, so "count the blinks" makes no sense.

## Fixed
1. traps L3 now says "the next meeting if all three start at zero"; verify.py checks the line and the 252.
2. recap L3 now talks about two blinking lights; same sign-off words.
