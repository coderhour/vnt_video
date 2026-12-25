# Script review: 2026-12-24-thirty-cents-three-stamps

Blind answer 7 (C) = bank and script; variant recoded: 9.

1. NICE sol2 L3: "That means zero, five or ten" jumps from "the threes make a multiple of five" to the number of stamps. Fix: "Threes only do that five at a time: ...".
2. NICE verify.py: the 0, 5, 10 rule was only read off the solutions. Fix: derive it, also for the fours.

## Fixed
- 1: line and its caption reworded.
- 2: asserts added.
