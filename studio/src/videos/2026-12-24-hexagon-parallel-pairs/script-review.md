# Script review: 2026-12-24-hexagon-parallel-pairs

Blind solve (own code, before opening the script): 118 (C), variant 147: both agree.

1. MUST brief.md Prompt / Choices: quoted another question (food tax, 75.15 ...). Fix: this question's prompt and choices.
2. NICE verify.py: did not check the brief. Fix: assert the brief's choices and prompt.
3. NICE brief.md sol2 L7: 76 + 42 = 118 is a sum of turns that happens to look like x. Fix: neutral ink, show 180 - 118 = 62.

## Fixed
- brief.md: bank prompt and choices A 104, B 112, C 118, D 120, E 138.
- verify.py: asserts the choices row and prompt of the brief.
- brief.md sol2 L7: neutral ink note and the extra row.
