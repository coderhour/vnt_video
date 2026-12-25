# Builder brief: 2026-12-24-decagon-diagonal-angle
Question `amc_practice_amc8_mixed_template:c1-678`. Answer **C = 72°** (index 2). Variant answer **100°** (regular 9-gon, AD and BH). Parent `2026-11-18-dodecagon-diagonals`.
Prompt (verbatim): "\(ABCDEFGHIJ\) is a regular decagon. Diagonals \(AD\) and \(BG\) cross at \(P\), as shown. What is the measure, in degrees, of angle \(APB\)?"
Choices (fixed order): A 54, B 60, C 72, D 90, E 108.
Line numbers are 0-indexed. 50 lines. `narration.json` + `verify.py` are the contract.

## Global (parent's rules hold: °, no arc notation, math ≥ 48 px, figure left, rows right, stage above y ≈ 860)
- Colors: angle at O / A = primary `#0cc281`; angle at B or D = secondary `#7b61ff`; angle at P amber `#f5a524`; radii dashed `#333333`; traps `#ef4343`.
- **Not on screen before sol1-p L3:** 72 anywhere but the choice chip. In particular sol1-a L4 must NOT write `180 − 108 = 72`; write `(180° − 108°) ÷ 2 = 36°`.
  Never label angle ABP or triangle AOB's base angles before sol2 (they are 72 too).
- **Not before variant-sol:** 40, 20, 80, 100.
- Before the pause no angle value, no center O, no circle. The figure is the bank's exact regular decagon (it can't be off-scale and stay regular);
  it has no labelled length, so there is no ruler. Draw no other angle arc beside the "?".

## Figure = the PARENT'S VARIANT 10-gon (`F10 = mkFig(10, 480, 470, 310, 108)` in its Composition: r 310; center O moved 10 px down to (480,480) to clear the chapter pill, so add 10 to every y below), new diagonals.
The parent's `pP()` and `PLabel` are hard-wired to AE and BH: pass the diagonals in
A (384.2,764.8) B (575.8,764.8) C (730.8,652.2) D (790.0,470.0) E (730.8,287.8) F (575.8,175.2) G (384.2,175.2) H (229.2,287.8) I (170.0,470.0) J (229.2,652.2).
Labels: the parent's `Letters` (factor 1.14). Diagonals **AD** and **BG**; **P (539.2, 652.2)**, label to its right, clear of both lines. BG passes exactly through O; P is between O and B. O label left of center.

## Scenes
- **intro**: decagon self-draws from frame 0 (≤ 0.6 s), then AD and BG; on "protractor" a protractor icon slides in and is struck out. No arc, no numbers but 10.
- **question** (parent `question`, name line now first): full card + choices up at L0. L1 labels A…J pulse. L2 AD, BG glow, P pops, amber "?" arc at APB. L3/L4 chips pulse A–C, D–E.
- **asked** L0 parent `asked` L0 with 10 ticks. L1 amber wedge at P opening down to side AB, `\angle APB = ?`.
- **try1**: parent.
- **sol1** (parent `sol1`): L1 `360° ÷ 10 = 36°`, radii OA, OB. L2 walk B→C→D→E→F→G (1…5), then B→A→J→I→H→G (1…5). L3 `5 × 36° = 180°`, O pulses on BG.
- **sol1-a** (new; triangle AOP replaces the parent's sol1-b): L0 segment OB glows with P on it, triangle AOP shaded. L1 36° arc at O, side AB lit.
  L2 radius OD, walk A→B→C→D (1…3), `3 × 36° = 108°` at angle AOD (O's arc over triangle AOD, larger radius than the 36° arc).
  L3 triangle AOD shaded, equal ticks on OA, OD. L4 `(180° − 108°) ÷ 2 = 36°`, 36° arcs at A and D. L5 triangle AOP back, 36° arc at A stays.
- **sol1-p** (key visual): L0 `∠A + ∠O + ∠P = 180°` for AOP: 36°, 36°, ∠APO. L1 straight line O–P–B, half-turn at P split into ∠APO (grey) and ∠APB (amber), sum 180°.
  L2 the two rows stacked, ∠APO in both dimmed, left: `∠APB = 36° + 36°`. L3 `= 72°`, badge **C · 72°**, chime at line end.
- **sol2** (parent `sol2`): L0 triangle AOB: `180° − 36° = 144°`, `144° ÷ 2 = 72°`. L1 mirror triangle AOJ, corner JAB `72° + 72° = 144°`.
  L2 7 thin lines from A to C…I make 8 slices; far sides BC…IJ light, counter 1…8. L3 `144° ÷ 8 = 18°`. L4 `36° ÷ 2 = 18°`.
- **sol2-cross** (parent `sol2-cross`, triangle BPD, segment BD drawn): L0 at D between DA and DB, side AB lit, 18°. L1 at B between BD and BG, sides DE, EF, FG lit (1…3), `3 × 18° = 54°`.
  L2 amber ∠APB outside the triangle at P, `18° + 54°`. L3 `1 + 3 = 4`, `4 × 18° = 72°`. L4 the parent's pick card.
- **traps** (red cards, mini decagon each): L0 **A 54**: arc DBG at B, "angle at B, not P". L1 **B 60**: triangle ABP with three equal ticks and `180° ÷ 3 = 60°`, struck.
  L2 **D 90**: parent's right-angle card. L3 **E 108**: arc BPD on the other side of line BG, `180° − 72° = 108°` (true: don't strike; tag "wrong angle"). L4 ∠APB pulses amber.
- **variant**: regular 9-gon, same center and r, `mkFig(9, 480, 470, 310, 110)`: A (374.0,761.3) B (586.0,761.3) C (748.5,625.0) D (785.3,416.2) E (679.3,232.5) F (480.0,160.0) G (280.7,232.5) H (174.7,416.2) I (211.5,625.0);
  labels: `Letters` again. AD, BH; P (480.0, 672.3). BH does NOT pass through the center.
- **try2**: parent.
- **variant-sol**: L0 `360° ÷ 9 = 40°`. L1 `40° ÷ 2 = 20°` with grey `36° ÷ 2 = 18°`. L2 at D, side AB lit, 20°. L3 at B, sides DE, EF, FG, GH lit (1…4), `4 × 20° = 80°`.
  L4 triangle BPD, amber outside angle, `20° + 80°`. L5 `= 100°`, badge, chime.
- **recap**: L0, L1 parent `recap` with the decagon, chip "10 sides → 18° per side". L2 `<SignOff text="Count the sides!" />`.

## Traps in one line each
A 54 = angle DBG (bank). B 60 = guessing ABP is equilateral. D 90 = guessing a right angle. E 108 = the supplement, angle BPD (bank).

## Thumb
Chip "AMC 8 Practice". Hook **"No Protractor?"** (last word red). Decagon with AD, BG, P, amber "?" arc. No O, no numbers.
Title pick: `Ten Sides, Two Diagonals: What Angle? | AMC 8 Geometry`.
