# 2026-12-24-ten-flips-mostly-heads (amc_practice_amc8_counting_template:c1-907)
**Answer:** 7/128, choice C (index 2). **Variant** (8 flips, at least 6 heads): 37/256.
**Nearest:** 2026-11-18-coin-no-two-heads (NEAR: coin lists, another condition). Borrow its row of coins; H gold, T silver.

**Prompt (verbatim):** A fair coin is flipped \(10\) times. What is the probability of getting at least \(8\) heads?
**Choices:** A \(\frac{45}{1024}\), B \(\frac{55}{1024}\), C \(\frac{7}{128}\), D \(\frac{1}{8}\), E \(\frac{3}{11}\)

Badge "AMC 8-style · Level 4". Line numbers are 0-based within each scene.

Main visual: a row of ten numbered slots (flips 1 to 10) with coins.

## Scenes
- intro:0 ten coins spinning in a row, none landed. question:0 name; 1 row; 2 card, choice row, "at least 8 heads" marked.
- asked:0 chips "8 H", "9 H", "10 H"; 1 a sample list begins H T T, rest blank. try1 pause card.
- sol1-all:0 "2" under every slot; 1 2 × 2 × … × 2 = 2^10 = 1024; 2 "all equally likely".
- sol1-count:0 all H, silver coins waiting; 1 all H, "1"; 2 one T slides along slots 1 to 10, "10"; 3 two T; 4 10 × 9 = 90; 5 T at slots 3 and 7, labels first/second swap, the row stays the same; 6 90 ÷ 2 = 45.
- sol1-add:0 45 + 10 + 1 = 56; 1 56/1024, divide by 8; 2 REVEAL 7/128, chime; 3 choice C green.
- sol2:0 row, "first T?"; 1 all H, 1; 2 T at slot 1, nine slots after it glow; 3 9 + 1 = 10; 4 T at slot 2, eight glow, 9; 5 staircase of bars 10, 9, 8, …, 1; 6 sum 55, + 1 = 56, check mark.
- traps: A (0), B (1), E (2–3: number line 0 to 10, 8 to 10 lit; then bars 1 and 45), D (4).
- variant:0 eight slots; 1 question. try2 pause. variant-answer:0 256, "at most 2 T"; 1 1, 8, 28; 2 28 + 8 + 1 = 37; 3 REVEAL 37/256.
- recap:0 the three cases added; 1 sign-off.

## Traps
- A 45/1024: exactly 8 (bank note). B 55/1024: leaves out all 10 heads (bank note). D 1/8: no natural slip, needs 128 lists. E 3/11: head counts 0 to 10 taken as equally likely.

## Not on screen early
No 1024 before sol1-all:1 except in choices A and B. No 56 before sol1-add:0, no 7/128 before :2 except in the choice row. 37 only at variant-answer:2.

## Thumb
Hook "Almost All?"; ten coins, seven H showing and three still spinning (so no answer count is drawn). No fractions. Chip "AMC 8 Practice".
