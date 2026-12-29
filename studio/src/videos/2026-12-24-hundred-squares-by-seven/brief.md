# Build brief: 2026-12-24-hundred-squares-by-seven

AMC 8-style, Level 4. Question `amc_practice_amc8_number_theory_template:c1-472`. Answer **5** (choice D, index 3). Variant (1² + … + 33², divided by 5) **4**.
Bank prompt (verbatim): "What is the remainder when \\(1^2 + 2^2 + 3^2 + \\cdots + 100^2\\) is divided by \\(7\\)?"
Choices A–E: 0, 1, 2, 5, 6. No bank figure.
NEAR, new script. Sibling with the same plan: `2026-12-24-cubes-sum-by-seven` (cubes; its trap E is this question's answer). Its cycle and leftovers don't fit here.
Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before the first pause: no remainder of any square, no boxes filled with this question's tiles (asked L2 packs an unlabelled pile, no countable leftovers).
- Before sol1-add L6: no 5 as the result; L5 shows `1 + 4 = ?`. Chip D plain, no ✓.
- Before variant-answer L5: no 4 as the result; L4 shows `9 − 5 = ?`. The variant card has no choices.

## Shared visual
Squares drawn as n × n tiles (teal #0cc281). A box holds 7 tiles and turns violet #7b61ff when full; leftover tiles orange. Remainder strip: seven cells under 1²…7².

## Scenes
- intro L1: tile squares 1×1, 2×2, 3×3, 4×4 in a row, "⋯", then burst into loose tiles; an empty box of 7 slides in.
- question L2: `1^2 + 2^2 + 3^2 + ⋯ + 100^2`. L3: `÷ 7, remainder ?`. L4: chips A–E light one by one.
- asked L1: 1×1, 2×2, 3×3 with "1", "4", "9". L2: a big pile, boxes of 7, a "?" for the loose tiles.
- try1: PauseCard, countdown 5, prompt and choices visible.
- sol1-cycle: each square packs into boxes and its leftover drops into the strip. L2: 1, 4. L3: 2, 2 (`9 = 7 + 2`, `16 = 14 + 2`).
  L4: 4, 1 (`25 = 3 × 7 + 4`, `36 = 5 × 7 + 1`). L5: 0 (`49 = 7 × 7`).
- sol1-why L1: 1×1 tile in the corner of an 8×8 square. L2: a 7×1 strip on the side, a 7×1 strip below, the 7×7 block; each turns into full boxes.
  L3: same picture with side n and n + 7 (strips 7 × n); the strip `1, 4, 2, 2, 4, 1, 0` copies itself to the right.
- sol1-add L1: `1 + 4 + 2 + 2 + 4 + 1 + 0 = 14 = 2 × 7`. L2: `14 cycles × 7 squares = 98`. L3: 14 cycle blocks fade, tiles 99² and 100² stay. L4: they get 1 and 4.
  L5: `1 + 4 = ?`. L6: `5`, chip D green (one strong beat).
- sol2 L2: `n(n+1)(2n+1)/6`, `3 × 4 × 7 / 6`. L3: `= 14 = 1 + 4 + 9`. L4: `100 × 101 × 201 / 6`. L5: `338,350`.
  L6: `− 336,000` (7 × 48,000) `= 2,350`, `− 2,345` (7 × 335) `= 5`. L7: "When to use it" tag.
- traps, one red card each: L1 A stops at 98². L2 B 100² crossed out, 99² leaves 1. L3 C `1^3 + ⋯ + 100^3` leaves 2. L4 E `1 + 4`, a sixth tile with "from where?".
- variant L1–2: `1^2 + 2^2 + ⋯ + 33^2`, `÷ 5`. try2: PauseCard, countdown 5.
- variant-answer L1: strip `1, 4, 4, 1, 0`. L2: `= 10 = 2 × 5`. L3: `6 × 5 = 30`, then 31², 32², 33² get 1, 4, 4. L4: `9 − 5 = ?`. L5: `4`, green badge.
- recap L1: the seven-cell strip looping. L2: two lone squares pulse. L3: `<SignOff text="See you soon!" />`.

## Traps (one line each)
A 0: stops at 98. B 1: 100² dropped (bank note). C 2: cubes instead of squares. E 6: no natural slip, one too many.

## Thumb
Chip "AMC 8 Practice". Hook "Pack the Squares!". Figure: tile squares 1×1 to 4×4 pouring into a box "÷ 7 → ?". Never 5, the remainder strip, or loose tiles that can be counted.

## As built (where it differs from the plan above)
- A box is a row of 7 tiles, so strips and the 7 × 7 block are boxes already. Source of the helpers: `2026-12-24-cubes-sum-by-seven` (sum-by-seven sibling), not the parent.
- sol1-cycle: two panes that hand over one at a time (1², 3², 5² left; 2², 4², 6² right; 7² centred), so each packed square stays up while the next is said.
- Scenes hold their last picture 12-38 frames into the next line where the last result came late (asked 3² = 9, sol1-add, sol2, variant-answer).
- sol2 L6: 2,350 is shown but not spoken: violet, right after 336,000, then again as the start of the next row. sol1-why, sol1-add, sol2 and variant-answer swap by hard cut (texts share a place). sol1-add L5: five loose tiles appear with the spoken "five", never before. variant-answer L4: no tiles, `9 - 5 = ?`.
- traps L2: the red chip and the picture switch on "C". recap L1: `1 + 4 + ... = 14`, `14 cycles × 7 squares = 98`.
- variant L1: "Your turn!" stays below the sum until "divided by 5". sol2 L5: the "take out 7s" chip stays above the 7 × notes.
