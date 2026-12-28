# Build brief: 2026-12-28-sixty-degree-bisector-di

Question `amc_practice_amc10_geometry_template:c1-479` (level 4). Answer **C = 4√3** (index 2). Variant (angle A = 90°, BC = 10) answer **5√2**.
Parent: `2026-11-30-incenter-arc-midpoint` (sides 5, 8, 7; answer 7√3/3). Reuse its helpers, figure points, `sol1-arc`, `sol1-incenter`, trap cards and recap.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Triangle \(ABC\) is inscribed in a circle, with \(\angle BAC = 60^\circ\) and \(BC = 12\). The bisector of \(\angle BAC\) meets the circle again at \(D\), and \(I\) is the point where the three angle bisectors of \(\triangle ABC\) meet. What is \(DI\)?"
Choices: \(2\sqrt3\), \(3\sqrt3\), \(4\sqrt3\), \(6\sqrt3\), \(8\sqrt3\). Chips WITHOUT letters (A, B, C, D are points here); highlight a chip by value.

## What differs from the parent (leftovers to remove)
- Given: angle A = 60° and BC = 12. **No 5, 8 or 7 anywhere**; AB and AC are never labelled except 12 in sol3. Drop the parent's `Sides`, use a "12" under BC and "60°" at A.
- The parent's `sol1-angle` scene (height CH, x, foot H) is gone: 60° is given and is on screen from the question on.
- Write **DI**, not ID, everywhere on screen. BM = 6 (not 7/2), DB = 4√3 (not 7√3/3).
- sol2 is new (centre O, radius); the parent's tangent lengths, touch point F and Ptolemy are gone. sol3, the 3√3 and 8√3 traps and the variant are new.
- Colours as parent: 30° angles green `#0cc281`, y violet `#7b61ff`, DI and DB amber, then success green at the reveal.

## Figures (px, y down; asserted / printed by verify.py), all to scale
Circle centre O = (560, 450), r = 300 in all three.
- **Main** (43.30 px per unit): A (353.2, 232.7), B (300.2, 600), C (819.8, 600), D (560, 750), I (448.6, 471.4), M (560, 600). Same points as the parent's `PM`.
  Angles 60°, 81.8°, 38.2°, no right angle. AI is shorter than DI here (never call DI "the short piece"). O and I are different points: keep both labels clear of each other (O to its right, I up-left in sol2).
- **Easy triangle** (sol3 only): A (560, 150), B, C, D, M as in main, I = O = (560, 450).
- **Variant** (60 px per unit): A (387.9, 204.3), B (260, 450), C (860, 450), D (560, 750), I (432.4, 345.4), M (560, 450). BC is a diameter, so M is the circle's centre; label it only M and don't comment on it.
- **Sweep of A** (intro, sol3): A = (560 + 300 cos t, 450 - 300 sin t) with B, C fixed; t = 133.6° is main, 90° is the easy triangle. Stay in 60°..133.6°. Compute I each frame as the side-weighted average (`figure()` in verify.py).
  D stays at (560, 750) and DI keeps its length. Never tween I on its own.

## Not on screen too early
- Before sol1-arc: no 30°, no M, no segment DB or DC, no O. No answer value apart from the plain chips.
- `6/√3`, `2√3`, `4√3` as working: not before sol1-arc L8. `DI = 4√3`, a tick or a green chip: not before sol1-incenter L7.
- O not before sol2 L0. The equilateral shape not before sol3 L1 (the intro sweep must not rest at t = 90°).
- Variant: no 45° before variant-answer L0, no 5 before L1, no 5√2 or √2 product before L4 (L3 shows only `DB = leg × √2`, `DI = DB`, `DI = ?`).

## Scenes
- **intro** L0: main figure from frame 0 with ray AD, dots I and D. A slides out along the arc and back (t 133.6° to 70° to 133.6°), I follows, DI thick amber with a "?" tag, no number.
- **question** L0 name line. L1 card fades in, corners A, B, C pulse on the circle. L2 "60°" at A, "12" under BC. L3 ray draws from A to D, D pops, two equal unlabelled arcs at A. L4 thin bisectors from B and C meet the ray at I; "DI?" tag. L5 chips light as read.
- **asked** L0 tag "I = incenter", trace A to I to D. L1 highlight segment DI with "?".
- **try1** pause card, prompt "Find DI", figure with 60°, 12, "?".
- **sol1-arc** L0 60° splits into 30° + 30°. L1 arc DC lit; angle DAC, then segment BD and angle DBC = 30°. L2 segment CD, angle DCB = 30° (arc DB lit). L3 ticks on DB, DC; row `DB = DC`.
  L4 dashed DM, label M; row `BM = 12 \div 2 = 6`. L5 right-angle box at M. L6 shade triangle DMB, "30-60-90, BM = long leg". L7 rows `DM = \dfrac{6}{\sqrt3}`, `DB = 2 \cdot DM`. L8 `\dfrac{6}{\sqrt3} = 2\sqrt3`, `DB = 4\sqrt3`.
- **sol1-incenter** as the parent's, line for line: L0 BI draws, row `DI = DB ?`. L1 y, y at B. L2 `\angle DBI = 30^\circ + y`. L3 shade ABI, outside angle DIB. L4 arrows, `\angle DIB = 30^\circ + y`. L5 rows glow, `DI = DB`. L6 `DI = ?`. L7 reveal `DI = 4\sqrt3`, green chip, chime, the one strong beat.
- **sol2** clear y and BI, dim I. L0 dot O. L1 30° at A (BAD), arc BD lit, segments OB and OD, 60° at O (angle BOD). L2 ticks on OB, OD; shade triangle OBD, 60° at each corner. L3 `OB = OC`, `DB = DC` (OC dashed briefly), O to D line, right-angle box at M.
  L4 BM highlighted as the height; `OM = DM = x`, `DB = 2x`. L5 shade DMB, `(2x)^2 = x^2 + 6^2`, then `4x^2 = x^2 + 36`. L6 `3x^2 = 36`, `x^2 = 12`, `x = 2\sqrt3`. L7 `DI = DB = 2x = 4\sqrt3`, badge, chime.
- **sol3** L0 "AB = ?", "AC = ?" tags; A slides a little and back. L1 A slides to the top (t = 90°); 60° at each corner, 12 on each side. L2 I lands on O: one dot, label "I = centre"; DI and AI ticked as radii. L3 height AM drawn beside the ray (A, I, M, D are in one vertical line: use a side bracket for AM), `AM = 6 \cdot \sqrt3 = 6\sqrt3`, thirds marked on AM with I at two thirds.
  L4 `DI = AI = \dfrac23 \cdot 6\sqrt3 = 4\sqrt3`, chime. L5 chip "Length missing? Test an easy case" and "fast check, not a proof".
- **traps** four red cards, figure small on the left. L0 `2√3 = DM`, DM red on main, "stops at BC". L1 swap to the easy triangle: `3√3 = half of 6√3`, halfway point red, true centre "two thirds" green. L2-L3 back to main: `6 \times \sqrt3 = 6\sqrt3` struck, "the other leg". L4 rule chip "short leg = long leg ÷ √3", `6 \div \sqrt3 = DM`. L5 `8√3 = diameter`, a diameter through O and D red, `DI = radius = 4√3`.
- **variant** L0 card "∠A = 90°, BC = 10", variant figure with a right-angle box at A and 10 on BC. L1 ray, I, D; "Find DI". **try2** same card, no choices.
- **variant-answer** L0 `90^\circ \div 2 = 45^\circ`, segments DB, DC, 45° at B (DBC) and C (DCB). L1 M, dashed DM, right-angle box, `BM = 5`. L2 shade DMB, "45-45-90", `DM = 5`. L3 `DB = leg × √2`, ticks DB, DI, `DI = ?`. L4 `DI = 5\sqrt2`, badge, chime.
- **recap** L0 main figure, ray to D. L1 DB, DC, DI green with ticks, `DB = DC = DI`. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
2√3: DM, the distance from D to BC · 3√3: easy triangle's centre put halfway down its height (6√3 ÷ 2), not two thirds · 6√3: multiplies BM = 6 by √3 instead of dividing · 8√3: the diameter, not the radius.

## TTS
Point names are spelled with spaces, "root three" for √3, `30-60-90` on screen. If a letter mishears, reword minimally ("point I") and update the matching `captions` key.

## Thumb
Chip "AMC 10 Practice", hook **"Enough Clues?"** ("Clues?" red). Main figure big with 60° at A, 12 on BC, DI thick amber with a big "?". No M, no O, no DB or DC, no 30°.
Title "One Side, One Angle: Can You Find DI? | AMC 10 Geometry" shares no word with the hook.

## As built (differences from the plan above)
- "12" sits above BC at (585,564) (the 30° label at C and segment CD cover the spot below BC). 60° at A is a label to the right of the arc, outside the triangle.
- sol1-arc L7 shows `DM = BM \div \sqrt3` (no numbers); `6/\sqrt3 = 2\sqrt3` and `DB = 4\sqrt3` come in L8 only.
- Pause cards (try1/try2): wide question card + chips on top, figure scaled 0.5 bottom-left, "Find DI", countdown ring (no heading) right.
- sol2: 60° at B and D corners of OBD as arcs; the B label is a separate "60°" (the bisector of angle B lies along BC). I is dimmed.
- sol3: the height AM is a bracket left of the triangle (x = 230) with the 2/3 stretch in violet; the three closing pills replace one long chip.
- traps: four cards (2√3, 3√3, 6√3, 8√3); the 6√3 card holds the struck `6 × √3` and the green `6 ÷ √3 = DM`.
- After review: pause figure is scaled 0.6 between the chips and the countdown; try2's card defines D and I; sol2 "6" sits just above BM and "2x" outside chord DB; sol3 figure is 20 px lower with M labelled; traps has no "DM" label.
