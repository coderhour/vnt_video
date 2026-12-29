# Build brief: 2026-12-24-height-cuts-thirty-triangle
AMC 8-style, `amc_practice_amc8_geometry_template:c1-521` (level 4). Answer **2√3** (choice B, index 1). Variant (AC = 28) **7**.
Prompt (verbatim): "In triangle \(ABC\), \(\angle B = 90^\circ\), \(\angle A = 30^\circ\) and \(AB = 12\). Point \(E\) is on \(AC\) with \(BE\) perpendicular to \(AC\). What is \(EC\)?"
Choices: A √3, B 2√3, C 3√3, D 4√3, E 6√3. NEAR parent: `2026-11-19-angle-chase-44` (style only).

## Figure (redrawn; the bank SVG is exactly to scale, don't use it)
Both right angles are true; angle A is drawn 36° (labelled 30°), so EC against the 12 reads about 5.1 (nearest choice C 3√3 = 5.2, not 3.5).
Frame px, y down: A (250, 750), B (1050, 750), C (1050, 168.8), E (773.6, 369.6). Triangle ABC + segment BE. Square corners at B and E, arc "30°" at A, "12" under AB, "?" beside EC.
"Not to scale" note from asked L2. Colors: short side green `#0cc281`, middle side amber, long side purple `#7b61ff`, the same in every triangle.

## Not on screen too early
- 60°, the 30° at B, any side length besides 12: not before the line that says it. 2√3 or a check on choice B: not before sol1-close L2.
- Before the pause no part is tinted as "the same shape". Variant: 14 at variant-answer L1, 7 at L3; "a quarter" only at L4.

## Scenes (lines 1-based)
- intro: triangle ABC, then BE drops, EC pulses with "?".
- question: figure left, card right; L2 square corner at B, 30°; L3 12, E, square corner at E; L4 "?" on EC; L5 choice chips (KaTeX).
- asked: L1 a dot slides B → E. L2 EC glows; note.
- try1: Countdown 5 s, question visible.
- sol1-tool: L1 60° at C. L2 a mirror copy of ABC flips across AB: an equilateral triangle, all sides equal, side C to its mirror image is halved by B; the mirror copy fades. (Draw this step with true 30-60-90 angles.) L3 small card triangle: sides 1 and 2. L4 row middle² = 4 − 1 = 3, middle √3. L5 card: short × √3 = middle.
- sol1-bc: L1 BC green "short", AB amber "middle". L2 row BC × √3 = 12. L3 12 = 4 × √3 × √3, BC = 4√3 on the figure.
- sol1-small: L1 fill BEC, 60° at C, 30° at B. L2 BEC turns and lines up beside a copy of ABC (shrunk): same shape; BC purple "long".
- sol1-close: L1 row EC = ½ × 4√3. L2 reveal EC = 2√3, chip B green, chime at line end.
- sol2: fresh figure; L1 fill ABE. L2 BE = 12 ÷ 2 = 6. L3 fill BEC, row EC × √3 = 6. L4 6 = 2 × √3 × √3, EC = 2√3. L5 tip card.
- traps (red cards): D 4√3 = BC (L1); E 6√3 = AE (L2); A √3 = 4√3 halved twice (L3); C 3√3: row 6 ÷ 2 × √3 = 3√3 (L4), that treats BE as the longest side; BC glows, facing the square corner at E (L5); L6 habit card.
- variant / try2: same figure, no 12, "28" along the whole of AC (bracket from A to C), "?" on EC, no choices, note stays.
- variant-answer: L1 BC = 28 ÷ 2 = 14. L2 EC = 14 ÷ 2. L3 reveal 7. L4 AC bar cut in four equal parts, EC is one of them (redraw E true here).
- recap: L1 card short = ½ long. L2 BEC glows inside ABC. L3 smaller and smaller cuts, `<SignOff text="See you at the next puzzle!" />`.

## As built (differs from the plan above)
- Source of the helpers: `2026-12-24-halfway-up-find-bn` (geometry sibling, no review.md at build time). Nothing imported from it.
- Off-scale (angle A drawn 36°) only up to each pause: `G_BIG`, `G_Q` (130,740 w700), `G_PAUSE`, `G_VAR_PAUSE`. After a pause the figure is true (30°), so halves and quarters look right; sol1-tool and variant-answer morph to it from the off-scale figure (sol1-tool also says "now drawn to scale").
- sol1-tool: 1, 2 and √3 go on the same triangle (no extra card triangle); the mirror copy fades in below AB with its angles (60°, 30°); equal-side ticks, the one for the third side on a measure line beside it.
- sol1-small: BEC is a MIRROR copy of ABC, so it turns and flips above the figure, then slides into the slot next to it, clear of 4√3; the shrunk ABC (exactly half size) stands to its right.
- traps: one big figure + four cards; "BE isn't the longest side" is a chip under the cards, so 3√3 stays readable.
- Captions write side names without spaces (BC, not B C) so they can't break across lines.

## Thumb
Hook "How Long Is It?"; chip "AMC 8 Practice"; the figure with 12, 30°, both square corners, red "?" on EC. No 60°, no other lengths.
