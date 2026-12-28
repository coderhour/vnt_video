# Build brief: 2026-12-28-five-squaring-terms-product

Question `amc_practice_amc10_mock_test_template:c4-054` (AMC 10, level 5). Answer **C = (2/3)(2³² − 2⁻³²)** (index 2). Variant (start 26/5, first four terms) answer **(5/24)(5¹⁶ − 5⁻¹⁶)**.
Parent: `2026-11-30-square-minus-two-button` (same sequence, a different question).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px (`\dfrac`),
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question (or variant) card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A sequence has \(a_1=\frac52\) and \(a_{n+1}=a_n^2-2\) for every \(n\ge1\). What is the product \(a_1a_2a_3a_4a_5\)?"
Choices: A \(\frac23\left(2^{16}-2^{-16}\right)\), B \(\frac25\left(2^{32}-2^{-32}\right)\), C \(\frac23\left(2^{32}-2^{-32}\right)\), D \(2^{32}-2^{-32}\), E \(\frac23\left(2^{64}-2^{-64}\right)\).

## What differs from the parent
- Asked: the plain product of FIVE terms. No ratio, no eleventh term, no "minus four", no 4/9 or 2/3-as-square-root, no "600 digits".
- Reused: the calculator with one `x² − 2` button and the term tape (intro, question, asked, variant). New: the squaring box, the folding chain, the size bars, all traps, the variant.
- The voice calls 1/x the "flip" of x. The parent used "flip" for turning a fraction over at the end; no flip arrow here.

## Not on screen too early
- 2 + 1/2: not before sol1-split L0. The helper 2 − 1/2: not before sol1-chain L0. 2/3 as a result: not before sol1-undo L1. Chip C singled out: not before sol1-undo L2.
- Tape in intro/question/asked: at most 5/2, 17/4 (as plain fractions), then "?" slots. Never the split form there.
- Chain rows always start with the helper, so they read "helper × product = …"; never write "product = 2³² − 2⁻³²" (that is trap D).
- Variant: 5 + 1/5 not before variant-answer L0; 24/5 on L1; 5¹⁶ − 5⁻¹⁶ on L2; 5/24 only on L4 (L3 shows `÷ 24/5 = ?`).

## Figures
- **Calculator + tape**: body x 140→620, y 170→760, button `x² − 2` (#0cc281); five tape slots at x 700→1820, y ~ 300, four arrows between them.
- **Squaring box** (to scale, 200 px per unit): square with side 2 + 1/2 = 500 px, corner (240, 200). Cut at 400 px each way: pieces 400×400 (area 4), 400×100 and 100×400 (area 1 each), 100×100 (area 1/4). Put the small piece's 1/4 label outside with a leader line. Equations at x >= 900.
- **Folding chain**: five green carriages in a row (y ~ 380, each ~ 270 wide): `2 + 1/2`, `4 + 1/4`, `16 + 1/16`, `256 + 1/256`, `65536 + 1/65536` (last two may show `2⁸ + 2⁻⁸`, `2¹⁶ + 2⁻¹⁶` underneath). The violet helper (#7b61ff) couples on at the left and swallows one carriage per fold. A tag "extra × (2 − 1/2)" stays pinned top right until sol1-undo L2.
- **Size bars** (to scale, 600 px = 2³¹, left edge x = 400): 2³¹ 600 px; A a hairline (it is under 1/1000 of 2³¹); B 480 px; C 800 px; D 1200 px; E runs off the right edge with a break mark and "far off screen".

## Scenes
- **intro**: calculator from frame 0. L0 button pulses. L1 display 5/2, five empty slots joined by × signs, "= ?".
- **question**: full card and five choice chips by ~8 s. L1 marks a₁ = 5/2. L2 marks the rule. L3 marks a₁a₂a₃a₄a₅. L4 the brackets of all chips glow, "power of 2 − 1/(same power)". L5-L7 each chip pulses as read: its fraction, then its exponent.
- **asked**: L0 `(5/2)² = 25/4`. L1 `25/4 − 8/4 = 17/4 = a₂`. L2 tape: start + 4 arrows, five slots. L3 `2⁻¹⁶ = 1/2¹⁶`.
- **try1**: pause.
- **sol1-split**: L0 `5/2 = 2 + 1/2`, the box's side splits. L1 corner pieces 4 and 1/4 fill. L2 the two strips fill, `2 × 1/2 = 1` each, `1 + 1 = 2`. L3 the strips lift off with "− 2"; `4 + 1/4 = 17/4 ✓` (matches a₂). L4 `x · 1/x = 1`, so the strips are always 1 and 1 (areas; do not draw a second box). L5 `a₃ = 16 + 1/16`. L6 `a₄ = 256 + 1/256`. L7 `a₅ = 65536 + 1/65536`.
- **sol1-chain**: L0 helper `2 − 1/2` couples on, tag appears. L1 `(2 − 1/2)(2 + 1/2) = 2² − (1/2)² = 4 − 1/4`. L2 `(4 − 1/4)(4 + 1/4) = 16 − 1/16`. L3 `256 − 1/256`. L4 `65536 − 1/65536`. L5 `65536 = 2¹⁶`, then `(2¹⁶ − 2⁻¹⁶)(2¹⁶ + 2⁻¹⁶) = 2³² − 2⁻³²`.
- **sol1-undo**: L0 `(3/2) × product = 2³² − 2⁻³²`, with `2 − 1/2 = 3/2`. L1 `÷ 3/2 = × 2/3`. L2 answer `(2/3)(2³² − 2⁻³²)`, brackets shown, chip C ticks.
- **sol2**: L0 each term's big part: 2, 4, 16, 256, 65536; the small parts dim. L1 `2¹, 2², 2⁴, 2⁸, 2¹⁶`, `1 + 2 + 4 + 8 + 16 = 31`. L2 the 2³¹ bar with a small "a bit more" arrow at its right end. L3 bars A and B, crossed (`2/5 × 2 = 4/5`). L4 `5/2 = 2 × 5/4`. L5 `17/4 = 4 × 17/16`, `5/4 × 17/16 = 85/64 ≈ 1⅓`. L6 `257/256, …` tiny; target line at `≈ 1⅓ × 2³¹` (x = 1200). L7 bars D and E, crossed. L8 bar C ends on the target line, `2/3 × 2 = 4/3`, tick. L9 "pick this when" card.
  Use ≈ for every bar: the choices also subtract a tiny flip.
- **traps** (red cards): L0 A, tape stops at a₄, `(2/3)(2¹⁶ − 2⁻¹⁶)`. L1 E, a sixth slot, `(2/3)(2⁶⁴ − 2⁻⁶⁴)`. L2 D, tag "extra × 3/2" still on. L3 B, `÷ 5/2` crossed, `÷ 3/2` green. L4 `(2/3)(4 − 1/4) = 2/3 × 15/4 = 5/2 = a₁ ✓`.
- **variant**: calculator shows 26/5; card `a₁ = 26/5`, same rule, `a₁a₂a₃a₄ = ?`. **try2**: pause.
- **variant-answer**: L0 `26/5 = 5 + 1/5`, helper `5 − 1/5`. L1 `= 24/5`; four carriages. L2 exponents 2, 4, 8, 16 tick up, `5¹⁶ − 5⁻¹⁶`. L3 `÷ 24/5 = ?`. L4 `(5/24)(5¹⁶ − 5⁻¹⁶)`.
- **recap**: L0 `(x + 1/x)² − 2 = x² + 1/x²`. L1 the chain folds once more, helper `x − 1/x` comes off. L2 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A: only four terms · B: divided by a₁ = 5/2 instead of the helper 3/2 · D: helper never divided out · E: six terms.

## Thumb
Chip "AMC 10 Practice", hook **"Square. Minus 2. Repeat."** ("Repeat." red). Figure: the calculator with the big `x² − 2` button, tape 5/2 → 17/4 → ? → ? → ?. No split form, no helper, no choices.

## As built (differences from the plan above)
- Choices are a 3+2 chip grid (2 columns on the pause cards); the tag reads "power − 1/power".
- Chain: the violet helper sits in a box above the carriage row (carriages fly up into it), not coupled at the left.
- sol1-split: after L3 the box and the right-hand rows fade out; L4-L7 show `x·1/x = 1` and the a₁…a₅ ladder in two columns.
- Bars: 48 px high, 60 px pitch; the 2³¹ reference bar is at y 470; D and E labels are inside their bars; wrong rows are dimmed with a red ✗.
- Traps: each card strikes the wrong chip value (`\cancel`); the check line shows after the cards fade.
- Intro: the question card and the five chips stand beside the calculator from line 2 (complete by frame 240); no tape there.
- Bars: B's label is inside its bar; 2³² = 2 × 2³¹ shows with choice B; a₃ = 16 × 257/256 shows with "the other three terms".
