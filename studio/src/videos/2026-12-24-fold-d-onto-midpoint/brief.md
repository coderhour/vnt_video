# Build brief: 2026-12-24-fold-d-onto-midpoint

Question `amc_practice_amc8_mock_test_template:c2-495` (level 4). Answer **6** (second choice, index 1). Variant answer **12**.
Nearest: `2026-12-14-corner-on-pencil-dot` (NEAR: fold C onto a point, a perimeter). Borrow its fold flip and ghost-corner helpers, never its numbers or its circle.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y = 860, maths >= 48 px.
Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, soft tick on both pauses.
Show each number when it is spoken, never before.

Prompt (verbatim): "Square \(ABCD\) has side \(16\), and \(E\) is the midpoint of side \(AB\). The square is folded along a straight line so that corner \(D\) lands on \(E\). The fold line crosses side \(AD\) at \(F\). What is \(AF\)?"
Choices, in order: 4, 6, 8, 10, 12. Points use letters A to F, so show the choices as five chips WITHOUT letters.

## Figure (units, y up; px = (220 + 38x, 780 - 38y))
A (0,0), B (16,0), C (16,16), D (0,16), E (8,0). Q = the unlabelled crease end on BC, C' = where C lands (never named).
- Exact: F (0,6), Q (16,14), C' (17.6, 12.8). Moved flap = F, E, C', Q; it hangs over side BC a little.
- Before the pause OFF-scale, tag "not to scale": F drawn at (0, 4.6), Q at (16, 13.2), flap corner E and C' unchanged (nearest choice to the drawn AF is 4).
- From sol1-match L0 morph to exact.
- Variant (side 25, px = (220 + 24x, 780 - 24y)): E (5,0). Exact F (0,12), Q (25,17), C' (28.08, 9.62). Before variant-answer: F drawn at (0, 9.5).
Paper cream, flap pale purple, old corner D and edge FD as a faint dashed ghost, crease dashed purple.

## Not on screen too early
- 6 for AF, 10 for FD or FE, or a tick on the 6 chip: not before sol1-solve L7 (10 at L8).
- Before the pause: no equal marks on FD and FE, no right-angle mark at A, no 8 on AE; only "16" and midpoint ticks on AB.
- Variant 13 not before variant-answer L2; 12 not before L3.

## Scenes
- **intro**: square sheet, one corner flips over onto the middle of the bottom edge; crease glows, "?" where it meets the left side. No numbers.
- **question**: L1 prompt card, "16", ticks AE = EB. L2 flap folds, D to E. L3 F appears, "AF = ?". L4 chips one by one.
- **asked**: L0 AF green, FD ghost orange. L1 AF pulses; "not to scale" tag.
- **try1**: pause card.
- **sol1-match**: L0 fold replays, F pinned. L1 FD swings onto FE, same tick on both. L2 labels `x`, `16 - x`, `16 - x`.
- **sol1-solve**: L0 `16 / 2 = 8` on AE. L1 triangle AEF filled, right angle at A, FE highlighted. L2 `x^2 + 8^2 = (16 - x)^2`. L3 right side becomes `256 - 32x + x^2`.
  L4 strike both x^2, 8^2 becomes 64. L5 `32x = 256 - 64 = 192`. L6 `192 / 32`. L7 `6` big, chip ticked. L8 `36 + 64 = 100 = 10^2`.
- **sol2**: L0 bar AF + FE straightens onto the side, `FE + AF = 16`. L1 `FE^2 - AF^2 = 64`. L2 `(FE + AF)(FE - AF)`. L3 `16 x ? = 64`, then 4. L4 bars 10 and 6. L5 `AF = 6`; tip card.
- **traps** (red cards): L0 8 on AE, ghost F at the middle of AD. L1 triangle AEF, `FE > 8`, `FD > 8`. L2 `AF < 8`. L3 10 on FD. L4 `16 - 12 = 4`, struck, `FD > 8`. L5 bars 10 and 6, gap 4 marked.
- **variant**: bigger square, 25, AE = 5. **try2**: pause.
- **variant-answer**: L0 `FE + AF = 25`, `FE^2 - AF^2 = 25`. L1 `25 x 1 = 25`. L2 13 on FE. L3 `12` big on AF.
- **recap**: L0 three dots on the crease, equal dashes to D and to E. L1 triangle AEF. L2 `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Traps in one line each
4 the difference FE - AF (script wording: "what you'd get if you stopped at the difference"; the bank knows no slip) | 8 is AE | 10 is FD | 12 leaves FD only 4 (no slip known).

## Thumb
Chip "AMC 8 Practice", hook **"Where's the Crease?"**. Figure: off-scale folded square, E ticked, "16", red "?" on AF. No other lengths.
