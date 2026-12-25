# Script review: 2026-12-24-five-team-missing-score

Blind answer 1 (B), variant 4 (brute force over all 3^10 seasons): both agree.
1. MUST sol1-teamd L2: the voice said ties 1, 2, 1, 4; teams A to D have 1, 1, 2, 4 (caption and brief were right). Fix the spoken line.
2. MUST traps L4: the story never gave zero. Say four tied games (30 - 4 - 26 = 0).
3. NICE verify.py: tie, win and loss lists were typed constants, so it missed item 1. Derive them from the records.
4. NICE intro: 13 words, limit 12.
5. NICE sol1-check L1: "a real season" sounds like a real event. Say "a full set of results that fits".

## Fixed
1. Spoken line now A, B, C, D, E order; caption re-keyed.
2. Trap line reworded; brief tag "four ties" added.
3. Lists come from rec().
4. Intro ends "Can we find it?".
5. Line reworded.
