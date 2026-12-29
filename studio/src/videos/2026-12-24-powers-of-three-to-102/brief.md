# Build brief: 2026-12-24-powers-of-three-to-102

AMC 8-style explainer, badge "AMC 8-style · Level 4". Question `amc_practice_amc8_number_theory_template:c1-473`.
Answer **2** (choice B, index 1). Variant (2¹ + 2² + … + 2⁷⁵ divided by 10) answer **4**. NEAR `2026-12-21-fifth-powers-eleven` (partner pairs mod 11, a different idea); only the stock "go for it" line is shared.

Prompt (verbatim): "What is the remainder when \(3^1 + 3^2 + 3^3 + \cdots + 3^{102}\) is divided by \(10\)?"
Choices A to E: 0, 2, 3, 9, 12.

## Figure
No bank figure, nothing to scale. Main visual: a strip of power tiles; each tile shows 3^k on top and its ones digit in a round badge below. Badge colors follow the cycle 3, 9, 7, 1 (green, violet, amber, blue).

## Scenes
- intro: tiles 3¹, 3², 3³, … stream off to the right, last tile 3¹⁰²; no digits yet.
- question: L2-L3 the sum builds; L4 "÷ 10, remainder?"; L5 choices.
- asked: L1 47 = four full rows of 10 dots and 7 left (say only 47 and 7). L2 the long tile strip with a "shortcut?" tag; nothing about ones digits.
- sol1: L1 47 ÷ 10 leaves 7, the 7 of 47 ringed as the ones digit. L2 the big sum with only the ones place lit. L3 values 3, 9, 27, 81 with badges 3, 9, 7, 1. L4 81 × 3 = 243, badge 3. L5 a loop arrow 3 → 9 → 7 → 1 → 3, each arrow "× 3". L6 3 + 9 + 7 + 1 = 20, "leaves 0" on the cycle only.
- sol1-answer: L1 102 tiles, bracket of 4. L2 25 brackets = 100 tiles, two tiles 3¹⁰¹ and 3¹⁰² stay out. L3 brackets fade, badges 3 and 9. L4 12, a ten is lifted out, empty box. L5 2, chip B.
- sol2: L1 tiles 3 and 9 move aside. L2 25 groups. L3 27, 81, 243, 729. L4 the first tile is tagged P, the four become P, 3P, 9P, 27P. L5 1 + 3 + 9 + 27 = 40, then 40P. L6 "40P = 10 × 4P" under every group. L7 3 + 9 = 12 → 2. L8 pill "divide by 40? group!" (no result shown).
- traps: A only the brackets kept (0). C one leftover badge (3), the other greyed. D only the last tile 3¹⁰² (9). E 12 with a ten still boxed inside.
- variant: tiles 2¹ … 2⁷⁵, ÷ 10. variant-answer: 2, 4, 8, 16, 32, cycle 2, 4, 8, 6; sum 20; 18 brackets = 72, three left 2, 4, 8; 14; 4 on L5.

## Not before
"Remainder = ones digit": sol1 L1. The cycle 3, 9, 7, 1: sol1 L3. "25": sol1-answer L2. 12 as a sum: sol1-answer L4. 2 as the result: sol1-answer L5. Variant cycle: variant-answer L1; 4 as the result: L5.

## Thumb
Hook "102 Powers, ÷ 10" with the tile strip 3¹, 3², 3³, …, 3¹⁰². No ones-digit badges, no choices.

## Global rules
- Caption line numbers are 1-based in each scene. Shown == said: a number appears when it is spoken, not before.
- Numbers at least 48 px, one step per row, no chained equations. Trap cards red `#ef4343`, correct green `#21c45d`.
- Full prompt + choice row on screen by about 8 s and kept through `try1` (countdown 5 s). `try2`: only the variant question, countdown 5 s.
- Reveal chimes land at the END of the reveal line. `recap` last line = `<SignOff>` with that line's last sentence.

## As built (Composition.tsx)
- All scenes written fresh (the parent's partner-pair scenes did not fit); only the stock card/chip/row helpers were reused.
- question / asked / try1 / variant / try2 share one compact `QCard` (full prompt visible from the scene start, marks sweep as spoken); choices row under it; in question the tile strip builds below the choices as the sum is read.
- asked: the tile strip (no badges) sits at y 700 from frame 0 so the figure is always on screen; the "remainder" text is right of the choices, the L1 dots (47 = four rows of 10 + 7) and "47 leaves 7" between the two.
- sol1 L2 shows an abstract "ones place" picture (boxes, no digits) before the cycle is named. The 3, 9, 7, 1 badges and the x3 loop appear only when spoken.
- sol1-answer / variant-answer use a strip of 102 (75) small bars coloured by cycle position once bracketed; the last two (three) bars are outlined, then shown as big tiles with badges.
- traps: four panels under red chips; each panel stays until the next choice's number is spoken, so the card is never empty (A opens on the 102 bars and the tiles 3¹⁰¹, 3¹⁰²); chip strikes land on the reason being said. E shows 12 dots with the ten still boxed.
- Thumb: "102 / Powers / ÷ 10" with a column of tiles 3¹, 3², 3³, ⋮, 3¹⁰².
