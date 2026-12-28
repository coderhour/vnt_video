# Build brief: 2026-12-24-spinner-four-paints

AMC 8-style, question `amc_practice_amc8_counting_template:c1-708` (difficulty 5). Answer **240** (choice B, index 1).
Variant (4 numbered sections, 5 paints, touching sections differ) answer **260**.
Parent slug: `2026-12-01-round-table-hats` (TWIN: 6 seats, 3 colors). `narration.json` and `verify.py` are the contract.
Lines are 1-based within a scene (`at()` is 0-indexed). Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "A spinner has \(5\) sections in a circle, numbered \(1\) to \(5\). Each section is painted one of \(4\) colors,
and sections that touch must be different colors. How many ways can the spinner be painted?"
Choices: A 180, B 240, C 243, D 324, E 972.

## Not on screen before its line
- 240, a ✓ on B, or "72 + 168 = 240": sol1-total L2. 72: sol1-match L4. 168: sol1-differ L6. (240 as a plain choice chip is fine.)
- The cut / row / glue pictures: sol2. "324 − 84 = 240": sol2-chain L4.
- Before the pause: no split, no choice counts, no "row". 260, 320, 60: only in variant-answer, on their own lines (260 on L5).

## Shared visual (replaces the parent's table and hats)
A game spinner: disc r 280 at (560, 470), five equal 72° sectors, section 1 centered at the top, numbered clockwise, numbers
≥ 56 px, dark arrow on a hub at the center (static). Small copy r 210 at (420, 470) for solution scenes, equations at x 820–1880.
Paint colors: parent's red, blue, green `HR HB HG` + yellow `HY`, as sector fills only, with a small letter R/B/G/Y. Unpainted = white.
Border 5–1 is the one to pulse. No lengths; sectors truly equal, nothing to draw off-scale.
Row strip (sol2): five rounded squares 120 px, x = 560 + 160·(k−1), y 335; the ring opens at the cut and flattens into the squares, pieces side by side (`CutFig`), and bends back (`GlueFig`).

## Scenes (parent scene → change)
- intro → big spinner, sectors fill 1 R, 2 B, 3 G, 4 Y, 5 B; the arrow may spin. No number.
- question → parent card + choice row (new prompt, choices). L2 pulse sectors 1–5; L3 four paint dots, "≠" on one border; L4 pulse each choice.
- asked L1: border 5–1 pulses. L2: the painted spinner next to the same one turned by one section, "2 different ways"; "skip a color: OK".
- try1 → PauseCard with card and choices.
- sol1-split L1: sections 1 and 3 ringed violet. L2: section 2 teal; sections 4 and 5 teal with their shared border pulsing.
- sol1-match (1 and 3 both red): L1 "4 ways"; L2 section 2 shows 3 option dots (B G Y); L3 section 4 shows 3 dots, then 4 = blue and
  section 5 shows 2 dots (G Y); L4 `4 × 3 × 3 × 2 = 72`.
- sol1-differ (1 red, 3 blue): L1 `4 × 3 = 12`; L2 sections 1 and 3 fill, then section 2: 2 dots (G Y); L3 section 4 red → section 5: 3 dots (B G Y), chip "3";
  L4 section 4 green → section 5: 2 dots (B Y), then yellow → (B G), `2 × 2 = 4`; L5 `3 + 4 = 7`; L6 `12 × 2 × 7 = 168`.
- sol1-total → two small spinners (match / differ) beside their counts; L1 "72 + 168 = ?"; L2 `= 240`, chip B green ✓, chime at line end.
- sol2-row → parent RowScene, 5 pieces: L1 cut at border 5–1, sectors unroll; L2 "4 3 3 3 3" under the pieces; L3 `4 × 3^{4} = 324`.
- sol2-glue → parent GlueScene: L1 example row R B G B R, both ends red, ✗; L2 ends merge into one, a 4-section circle R B G B
  closes; L3 card "circle(5) = row(5) − circle(4)".
- sol2-chain → parent ChainScene, one step shorter: L1 circle(3) `4 × 3 × 2 = 24`; L2 `4 × 3^{3} = 108`, `108 − 24 = 84`;
  L3 `324 − 84 = ?`; L4 `240` green.
- sol2-when → an 8-section spinner, pills "more sections", "too many cases".
- traps → parent TrapsScene cards. L1 D: row strip, border 5–1 missing, `4 × 3^{4} = 324`. L2–L3 C: `3^{5} = 243`, first factor
  red ("really 4"). L4 E: `4 × 3^{5} = 972`, the extra ×3 struck. L5 A: sections 1–4, `4 × 3^{3} = 108`. L6: section 5 "≥ 2 choices",
  `108 × 2 = 216`, "180 < 216".
- variant → 4 equal sectors (1 top, clockwise), 5 paint dots (add violet `#a06bff`). try2 → PauseCard.
- variant-answer: L1 `5 × 4^{3} = 320`; L2 ends glue into a 3-section circle; L3 `5 × 4 × 3 = 60`; L4 `320 − 60 = ?`; L5 `260` green, chime.
- recap: L1 card "row − rows with matching ends". L2 SignOff "Your turn to spin!".

## Traps
- 324 (D): counted as a row, sections 5 and 1 may match. 243 (C): 3 choices for all five sections. 972 (E): 4 × 3⁵, one factor 3 too many.
- 180 (A): no natural slip; fails because the count is at least 108 × 2 = 216.

## Thumb
Hook "Only Four Colors?" ("paint" is already in the title) (chip "AMC 8 Practice"). Figure: the spinner, section 1 red, section 2 blue, 3–5 white with "?", four paint pots.
Not the parent's hats or its hook. No number, no row, no fully painted spinner whose sections 5 and 1 match.
