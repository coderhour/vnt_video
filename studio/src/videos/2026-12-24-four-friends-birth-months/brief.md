# 2026-12-24-four-friends-birth-months (amc_practice_amc8_counting_template:c1-390)
**Answer:** 41/96, choice C (index 2). **Variant** (3 friends, 7 weekdays): 19/49.
**Nearest:** 2026-11-15-spinner-four-colors (NEAR, only the topic). New drawings.

**Prompt (verbatim):** Four friends each tell their birth month. Assume each of the \(12\) months is equally likely for each friend. What is the probability that at least two of them share a birth month?
**Choices:** A \(\frac{1}{12}\), B \(\frac{1}{4}\), C \(\frac{41}{96}\), D \(\frac{1}{2}\), E \(\frac{55}{96}\)

Badge "AMC 8-style · Level 4". Line numbers are 0-based within each scene.

Main visual: a strip of 12 month tiles (Jan to Dec) and four friend tokens (gold, silver, green, purple). No names: "friend 1" to "friend 4".

## Scenes
- intro:0 month strip, four tokens hovering above it. question:0 name; 1 tokens; 2 the 12 tiles pulse; 3 card and choice row, "at least two" marked.
- asked:0 four mini pictures: a pair, two pairs, three together, all four; 1 "month only" chip. try1 pause card.
- sol1-flip:0 the four mini pictures again; 1 one picture "all different", label "opposite".
- sol1-walk:0 token 1 lands on any tile (draw March); 1 token 2 on a free tile, 11/12; 2 token 3, 10/12; 3 token 4, 9/12. Taken tiles get shaded before each next token.
- sol1-multiply:0 11/12 × 10/12 × 9/12, 10/12 → 5/6; 1 9/12 → 3/4; 2 165/288; 3 55/96 "all differ"; 4 full bar of 96 parts, take away 55; 5 REVEAL 41/96, chime; 6 choice C green.
- sol2:0 heading "first match?"; 1 friend 2: 1/12; 2 and 3 friend 3: 11/12 × 2/12 = 22/144; 4 and 5 friend 4: 11/12 × 10/12 × 3/12 = 330/1728; 6 the three chances rewritten: 144/1728, 264/1728, 330/1728; 7 sum 738/1728; 8 divide by 18, 41/96, check mark.
- traps: A (0), D (1–2: six pair links between four tokens; then three tokens on one tile, 3 links lit), B (3–4), E (5).
- variant:0 seven weekday tiles, three tokens; 1 question. try2 pause. variant-answer:0 6/7; 1 5/7, 30/49; 2 1 − 30/49; 3 REVEAL 19/49.
- recap:0 "P(at least one match) = 1 − P(no match)"; 1 sign-off.

## Traps
- A 1/12: only two named friends (bank note). B 1/4: only the last friend's 3 taken months out of 12. D 1/2: 6 pairs × 1/12, overlaps counted again.
- E 55/96: all four differ, not taken from 1 (bank note).

## Not on screen early
No 55/96 before sol1-multiply:3 and no 41/96 before sol1-multiply:5, except in the choice row. No "1 −" before sol1-multiply:4. 19/49 only at variant-answer:3.

## Thumb
Hook "Birthday Twins?"; four tokens above the month strip, none landed. No fractions. Chip "AMC 8 Practice".
