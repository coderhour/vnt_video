# Build brief: 2026-12-24-two-marked-angles-cut
Question `amc_practice_amc8_mixed_template:c1-969`. Answer **5** (index 3). Variant answer **16**. NEAR (new script; no parent scenes to reuse).
Prompt (verbatim): "In triangle \(ABC\), \(AB = 6\) and \(BC = 9\). Point \(D\) is on \(BC\) so that angle \(BAD\) equals angle \(BCA\), as marked. What is \(DC\)?" Choices: 2, 3, 4, 5, 6.

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers are 1-based within a scene. Numbers on screen = numbers spoken in that line.
- Full prompt card + five choice chips on screen by ~8 s. Value chips WITHOUT letters (A, B, C are points here, and the voice names choices by value).
- Pixels: 1920×1080 frame, y down; stage above y ≈ 860; figure on the left (x < 800), equation rows on the right (x 860–1880), one equality per row, KaTeX ≥ 56 px, `\dfrac` only.
- Colours: triangle / rectangle `#333333`, known or matching pieces `#0cc281`, unknown piece `#7b61ff`, traps `#ef4343`, correct `#21c45d`.
- Reveal lines: chime at the END of the line, the one strong motion beat. Pause cards: `<Countdown seconds={5}>`, question still visible.
- Chip "AMC 8-style · Level 4". Tag "not drawn to scale" on every pre-pause figure and on the variant card.
- Marked angles: one green arc each, at A (between AB and AD) and at C (between CB and CA), from frame 0.
- Never before sol1: "similar", 2/3, BD = 4. Never DC = 5 before sol1-finish L2 (5 is only a choice chip). Variant: never 9 or 16 before variant-answer.

## Figures (B bottom-left, C bottom-right, A on top)
**P (intro → try1) and V-P (variant, try2), OFF scale:** B = (160, 780), C = (660, 780), A = (360, 433.6), D = (480, 780).
(BA 400, BC 500, BD 320 px: the marked angles are truly equal in the drawing; AB or BC as a ruler puts DC nearest 3; for the variant far from 16.)
P labels: "6" on AB, "9" under BC (bracket), "?" on DC. V-P labels: "15", "25", "?".
**S (sol1 → traps, recap), TRUE, 60 px per unit:** B = (160, 780), C = (700, 780), A = (340, 468.2), D = (400, 780). Morph P → S at the start of sol1-same.
**Flipped copy (sol2), on S:** A lands at A' = (520, 780) on BC, D lands at D' = (280, 572.2) on BA. D'A' is parallel to AC. (Mirror line = the bisector of angle B.)
**V-S (variant-answer), TRUE, 22 px per unit:** B = (160, 780), C = (710, 780), A = (325, 494.2), D = (358, 780).

## Scenes
- intro: P draws, both arcs pop, "?" on DC pulses.
- question: L2 pulse 6 and 9; L3 pulse D, then the two arcs; L4 DC glows, chips pulse 2, 3, 4, 5, 6.
- asked: L1 arcs pulse in turn; L2 brackets BD and DC, 9 pulses; L3 tag "not drawn to scale".
- sol1-same: L1 the small triangle BAD is copied out beside the whole one; L2 angle B arc (purple) on both; L3 green arcs on both; L4 pill "same shape = similar".
- sol1-match: L1 side from B to the green arc glows in both; L2 labels 6 and 9; L3 `\dfrac{6}{9} = \dfrac{2}{3}`; L4 the sides opposite the green arcs glow purple; L5 BD ↔ AB, 6; L6 `BD = \dfrac{2}{3} × 6`, `BD = 4`.
- sol1-finish: L1 `9 − 4`, no result; L2 `DC = 5` green, chip 5 ✓.
- sol2: figure S without the 5. L1 the small triangle flips (3D turn over the bisector) onto D'BA'; L2 BA' on BC, label 6 of 9, `\dfrac{6}{9} = \dfrac{2}{3}`; L3 arcs at A' and C match, D'A' ∥ AC arrows;
  L4 BD' on BA, 2/3 tick; L5 `BD = \dfrac{2}{3} × 6 = 4`, then `9 − 4 = 5` as its own row; L6 "when to use it" pill.
- traps: L1 chip 4, BD red; L2 chip 6, AB red; L3 chip 3, `9 − 6 = 3`; L4 `BD = 9 − 3 = 6`, red ✗ "not shorter than 6"; L5 chip 2, `BD = 9 − 2 = 7`, red ✗; L6 "B A D ↔ B C A" letters line up in columns.
- variant / try2: V-P + card "angle BAD = angle BCA, AB = 15, BC = 25. DC = ?". No choices.
- variant-answer: V-S. L1 15 and 25 glow; L2 `\dfrac{15}{25} = \dfrac{3}{5}`, `BD = \dfrac{3}{5} × 15`, `BD = 9`; L3 `25 − 9`, no result; L4 `DC = 16`.
- recap: L1 shared angle + green pair; L2 matching sides pulse in pairs; L3 `<SignOff text="Happy hunting!" />`.

## Traps
4 = BD · 6 = AB · 3 = 9 − 6 · 2 = no natural slip: it needs BD = 7, but BD must be shorter than 6.

## Thumb
Hook "Where Does D Land?" (last word red). Figure P with 6, 9, the two green arcs and "?" on DC. No flipped copy, no 4, no answer.
