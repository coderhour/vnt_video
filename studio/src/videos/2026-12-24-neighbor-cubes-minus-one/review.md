# Review: 2026-12-24-neighbor-cubes-minus-one

Blind answer: (n + 1)³ − n³ − 1 = 3n(n + 1), so 3 (C); variant 3 × 40 = 120. Bank, script and scenes agree.
Pieces drawn: 3 × 49 + 3 × 7 + 1 = 169 = 8³ − 7³.

1. MUST: sol2 L3, the four piece chips overlap each other. Fix: 2 × 2 layout, larger cube.
2. MUST: sol1-peel L4–L6 and recap, the upright rod sits against the front square, not between the pair. Fix: every rod moves equally away from both its squares.
3. MUST: traps L3–L4, the E chip touches the wire cube, "our shell" looks like a full solid cube, and D / E vanish while E is explained. Fix: smaller cubes, shell pulled apart, chips held.
4. MUST: sol2 L1, variant-answer L1 and recap L1 are empty for 3–4 s. Fix: the fraction (or 2024, 2025) from frame 0.
5. MUST: sol1-match, "not drawn to scale" is squeezed between the choices and the logo; loose rods sit nearer the wrong square; "the bottom of the fraction" shows for 1.5 s. Fix: move, smaller gap, hold.
6. MUST: asked and pause cards, exponents are the smallest in the video. Fix: larger cards; intro exponents larger too.
7. MUST: intro and recap cubes lack the "not drawn to scale" note.
8. NICE: sol2 check, 27 and 8 come from nowhere. Fix: show 3³ − 2³ − 1 first.
9. NICE: traps L5, the extra block is 3 rods wide. Fix: exactly one rod wide.
10. NICE: "side" label shows for under 1 s. Fix: hold the names through the next line.
11. NICE: recap keeps the corner block the − 1 removed. Fix: it fades out.
12. NICE: 120 touches its badge edge; uneven gaps and baselines in equation rows; question chips off-centre; +1 in trap red.
13. NICE: verify.py, assert that the drawn boxes fill the shell exactly.

## Fixed
- 1. sol2 L3: chips 2 × 2, cube larger.
- 2. `pieces(d, k)`: rods and corner end exactly between their squares (peel, sol2, recap).
- 3. traps: smaller cubes, shell pulled apart, D and E chips held through L4.
- 4. sol2, variant-answer and recap open with the fraction or 2024 / 2025.
- 5. sol1-match: note moved right, rod gap 60, "the bottom of the fraction" held through L3.
- 6. asked and pause cards 56/60 → 72/76, larger intro exponents.
- 7. notes added to intro and recap.
- 8. sol2 check row: 3³ − 2³ − 1 = 27 − 8 − 1 = 18.
- 9. extra block is 1 × 1 rod width.
- 10. top / front / side held through L4.
- 11. recap corner fades out.
- 12. badge text, row spacing and baselines, centred chips, +1 in ink.
- 13. verify.py: slabs and pieces each fill the shell with no overlap.
- Left: caption exponents (³ in the shared caption font) are small; each one is also on screen in large KaTeX.
