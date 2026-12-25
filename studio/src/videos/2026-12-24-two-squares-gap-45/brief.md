# Build brief: 2026-12-24-two-squares-gap-45

Question `amc_practice_amc8_number_theory_template:c1-990`. Answer **3** (choice C, index 2). Variant answer **4**.
Nearest video by wording: `2026-12-21-hypotenuse-sixty-five` (NEAR: new script; only stock lines shared).

Prompt (verbatim): "The areas of two squares with whole-number side lengths differ by \(45\). How many different side lengths are possible for the smaller square?"
Choices: A 1, B 2, C 3, D 4, E 6

## Global
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based inside each scene. Badge "AMC 8-style · Level 4", never a real-contest label.
- Pause cards: Countdown 5. Question card + choice row visible from question L2 on; choice chips light up as spoken in the last question line.
- Answer reveals get their own beat (chime at line end). Stage above y = 860; numbers at least 48 px.
- Traps: one red (#ef4343) card per wrong choice, headed letter + value; the spoken card is bright, the others dim.
- Variant card shows only the variant question: no choices, no hint, no answer before the reveal line.

## Figure before the pause (OFF-scale)
Two separate squares side by side: big 400 px, small 320 px, no side labels; between them "areas differ by 45".
Ratio 0.80 matches no real pair (22/23, 6/9, 2/7; asserted in verify.py). Never overlap them before sol1-cut.

## Scenes
- **intro**: the two squares, "+45" floats over the big one. **question / asked / try1**: figure left, card right. asked L1: `side × side`. L2: the small square's side glows with "?".
- **sol1-cut** L1: small square slides into the bottom-left corner of the big one; the L turns purple. L2: "45" on the L. L3: labels b (big side), s (small side), b − s (width of the L). L4: cut the L into the full-length top strip (b long) and the side strip (s long), both b − s wide. L5: the side strip turns and slides to the end of the top strip. L6: rectangle, width b − s, length b + s, area 45.
- **sol1-pairs** L1: `(b − s) × (b + s) = 45`. L2: rows 1 × 45, 3 × 15, 5 × 9. L3: 2, 4, 6 grey ✗, then "7 or more: width longer than length".
- **sol1-sides** L1: length bar = b + s, width bar = b − s, difference two copies of s. L2: 44 → 22. L3: 12 → 6; 4 → 2. L4: squares 7 and 2, `49 − 4 = 45`.
- **sol1-answer** L1: cards 22, 6, 2. L2: badge **3**. L3: chip C green.
- **sol2** L1–L2: same nested squares; this time the L is two equal strips (gap × s) and a corner square (gap × gap). L3: gap 1: 1, 44, 22, s = 22. L4: gap 3: 9, 36, 18, s = 6. L5: gap 5: 25, 20, 10, s = 2. L6: gaps 2, 4, 6 struck, "all pieces even". L7: gap 7: corner 49 > 45, stop.
- **traps** A: only 49 − 4 found. B: the row 1 × 45 greyed out, squares 22 and 23 return. D: factors 1, 3, 5, 9, 15, 45 joined in three arcs. E: the rows and their flipped copies; flipped ones struck.
- **variant / try2**: the off-scale squares, "areas differ by 105". **variant-answer** L1: `105 = 3 × 5 × 7`. L2: 1 × 105, 3 × 35, 5 × 21, 7 × 15. L3: 104 → 52, 32 → 16, 16 → 8, 8 → 4 (show the differences small). L4: badge **4**.
- **recap** L1: nested squares become the rectangle once more. L2: sign-off "See you at the next one!".

## Must not appear early
The L, b, s, any factor pair or 22 / 6 / 2 before sol1; the count 3 and chip C before sol1-answer L2 (the 3 in 3 × 15 is a width: no highlight).

## Thumb
Hook "Bigger By 45"; the two off-scale squares apart, "?" on the small side. No L shape, no factor pair.
