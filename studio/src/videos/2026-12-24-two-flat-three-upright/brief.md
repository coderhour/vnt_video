# Build brief: 2026-12-24-two-flat-three-upright
AMC 8-style explainer, `amc_practice_amc8_geometry_template:c1-270` (Level 4). Answer **88** (Choice C, index 2). Variant answer **116**.
Nearest video: 2026-10-31-five-rectangles (NEAR: same figure, but it gave the perimeter and asked for one small area).
Prompt (verbatim): "Five identical rectangles form the large rectangle shown: three stand upright along the bottom and two lie flat on top. The large rectangle has area 480. What is its perimeter?"
Choices in order: A 80, B 84, C 88, D 96, E 104.
## Global rules
- Line numbers are 1-based within each scene. `caption_digits` is on. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` only, one equation per row (never a chain).
- Shown == said: each number appears on the line that says it. All 5 choices are plain chips until the reveal line. Trap cards #ef4343, correct #21c45d.
- Badge / chips say "AMC 8-style". Pause cards: Countdown 5. Reveal lines: chime at the end of the line.
- Never show the variant answer 116 before its own line in variant-answer.
## Figure
Bank SVG, true proportions 6:5 (block unit u: big 6u × 5u; top row two flat 3u × 2u; bottom row three upright 2u × 3u). It has no length label, so
nothing can be used as a ruler, and any stretch would make the pieces non-identical: keep it true. Only chip: "area 480".
Before `blocks` never show a block grid, 2:3, 6 × 5, or any side length; before block-size L4 never show 88.
## Scenes
- intro L1: figure from frame 0; the two flat ones pulse, then the three upright ones, then the outline is traced with "?".
- question L2: number the pieces 1-5; L3: chips "area 480" and "perimeter = ?"; L4: choice chips.
- asked L1: all five pulse; L2: short side purple, long side green on one piece; L3: inside shades, outline glows.
- match: parent scene `match`. L1 braces above and below; L2 "2 long" / "3 short"; L3 row "2 long = 3 short".
- blocks: parent scene `blocks`. L2 one piece gets 2 × 3 blocks; L3 rows 2x3 = 6 and 3x2 = 6; L4 width "6 blocks"; L5 height "2 + 3 = 5 blocks".
- block-size L1: grid fills all, row "5 × 6 = 30 blocks"; L2: rows "480 / 30 = 16", "16 = 4 × 4", one block labelled 4 by 4; L3: rows "6 × 4 = 24", "5 × 4 = 20", "2 × (24 + 20) = ?"; L4: "= 88", chip C green.
- sol2 L1: "480 / 5 = 96" inside one piece; L2: "short × long = 96" and "2 long = 3 short"; L3: rows "8 × 12 = 96", "2 × 12 = 24", "3 × 8 = 24"; L4: ghost bigger and smaller copies of the piece; L5: a dot walks the outline, long parts green, short parts purple, tally; L6: "4 long + 5 short", "48 + 40 = 88"; L7: when-to-use pill.
- traps L1-L2 (A 80): only four block rows, "2 × (24 + 16) = 80", then the fifth row drops in. L3-L4 (B 84): "84 / 2 = 42", a 21 by 21 square "441 < 480". L5 (D 96): one piece shaded "area 96". L6-L7 (E 104): a long 40 by 12 bar, "40 × 12 = 480", "2 × (40 + 12) = 104"; a flat piece 20 long turned upright next to height 12.
- variant: nine pieces, 4 flat on top (5u × 4u) over 5 upright (4u × 5u), big 20u × 9u, true proportions, no length labels; chips "area 720", "perimeter = ?".
- variant-answer L1: "4 long = 5 short", piece 4 × 5 blocks; L2: 20 and 9; L3: "20 × 9 = 180", "720 / 180 = 4"; L4: block 2 by 2, sides 40 and 18, "2 × (40 + 18) = ?"; L5: 116.
- recap: L1 braces, L2 block grid, L3 SignOff "Keep stacking!".
## Traps
A made it 4 blocks tall (bank). B no rectangle with area 480 has it. D area of one piece. E a 40 by 12 rectangle.
## Thumb
Hook "Trace the Edge?" with the plain figure, chip "area 480", "?" on the outline. No grid, no sides, no 88.
