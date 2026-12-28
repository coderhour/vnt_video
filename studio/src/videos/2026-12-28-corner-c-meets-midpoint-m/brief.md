# Build brief: 2026-12-28-corner-c-meets-midpoint-m

Question `amc_practice_amc10_geometry_template:c1-106` (AMC 10, level 4). Answer **48** (index 3). Variant (square side 18, AM = 12, length AG) answer **9**.
Parent (TWIN): `2026-12-14-corner-on-pencil-dot` (side 12, AM = 3, answer 24). Reuse its scenes, components, figure and row layout; replace every number.
`narration.json` (56 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, `\dfrac` never `\tfrac`, badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>` with the question visible, chime at the END of each reveal line.

Prompt (verbatim): "Square \(ABCD\) has side \(24\). It is folded along \(\overline{EF}\) so that \(C\) lands on \(M\), the midpoint of \(\overline{AB}\), and \(D\) lands on \(D'\), as shown.
Segment \(\overline{MD'}\) crosses \(\overline{AD}\) at \(G\). What is the perimeter of \(\triangle AMG\)?"
Choices, in order: \(36\), \(40\), \(44\), \(48\), \(54\). The points use A-G, so show the choices as value chips WITHOUT letters (as the parent does).

## What differs from the parent
- Side 24 (not 12), M is the MIDPOINT (not AM = 3), F and D' are labelled and named in the prompt. No Wanda and no pencil dot: the intro is a plain paper square.
- Solve: `48y = 432`, `BE = 9`, `EM = 15`, BEM perimeter 36, scale 4/3. All whole numbers, no 21/8, 75/8, 63, 8/7. New: a side check 12 + 16 + 20 (sol1-scale L3-L4).
- Traps are new (a "four times the first side" test). The parent's 27 ceiling, 30 and 9-12-15 "triangle MBC" story are NOT here.
- Variant is new: side 18, M NOT the midpoint, asks AG (parent: side 12, midpoint, asks MG).

## Figure (units, y up; checked by verify.py)
Main: 28 px per unit, px = (260 + 28x, 780 - 28y). Variant: 672/18 = 37.33 px per unit, same corners. So always A (260, 780), B (932, 780), C (932, 108), D (260, 108).

| point | main pre-pause | main exact | variant pre-pause | variant exact |
|---|---|---|---|---|
| M | (12, 0) | (12, 0) | (12, 0) | (12, 0) |
| E on BC | (24, 10.80) | (24, 9) | (18, 6.66) | (18, 8) |
| F on AD | (0, 21.49) | (0, 21) | (0, 13.57) | (0, 14) |
| G on AD | (0, 13.33) | (0, 16) | (0, 10.80) | (0, 9) |
| D' (left of AD) | (-4.06, 17.84) | (-2.4, 19.2) | (-1.38, 12.04) | (-2.4, 10.8) |
| T (sol2 only) | none | (4.8, 9.6) | none | none |

- Pre-pause figures are off scale on purpose, as in the parent: an exact fold can be measured. Put a small "not to scale" tag under them. M is truly the midpoint in both main figures.
  Morph to exact at sol1-crease L0 and at variant-answer L0; drop the tag then.
- One "24" (variant: "18"), centred above the dashed top edge DC, never beside BM or AG. Folded-away corner = dashed outline only. Flap M-E-F-D' pale purple, crease dashed purple.
  Triangle AMG green 25%, triangle BEM amber 25%.
- F label right of AD (inside), D' label left of its tip, G label left of AD; keep the three apart (F and D' are 77-153 px apart).

## Not on screen too early
- Before the pause: no circle, no T, no right-angle mark at M, no "12" on AM or MB (only two equal ticks), no "twice the side".
- 9, 15 not before sol1-crease L5 / sol1-bem L0. 36 as BEM's perimeter not before sol1-bem L1. 4/3 not before sol1-scale L0.
- 48 as the perimeter, or a tick on its chip, not before sol1-scale L2 (L1 ends `36 x 4/3 = ?`). The `48y` in sol1-crease L4-L5 is only a coefficient: plain text colour, no green, no chip.
- 16 and 20 not before sol1-scale L3. Variant: 9 not before variant-answer L6 (L5 ends `6 x 3/2 = ?`), 15 not before L7. No choices on the variant card.

## Scenes
- **intro**: L0 cream paper square; one top corner (C) swings over the crease and lands on the middle of the bottom edge. No labels.
- **question**: prompt card and five chips appear together at L0. L0 labels A B C D, "24" on top, M with equal ticks on AM and MB. L1 crease E-F, labels E, F, D'; arrows C to M, D to D'.
  L2 the folded edge M-D' glows, label G. L3 triangle AMG fills green; chips pulse as read. L4 nothing new.
- **asked**: L0 arrow C to M, running outline of AM, MG, GA, pill `AM + MG + GA = ?`. **try1**: countdown.
- **sol1-crease**: L0 morph to exact; a crease point with equal dashed segments to C and to M. L1 ticks on EC, EM; `y` on BE, `24 - y` on EC and EM. L2 BEM amber, square corner at B, `24 / 2 = 12` on BM.
  L3 `y^2 + 12^2 = (24 - y)^2`. L4 `y^2 + 144 = 576 - 48y + y^2`. L5 cancel both `y^2`; row `48y = 576 - 144`, then `48y = 432`, then `y = 9`; label BE 9.
- **sol1-bem**: L0 `EM = 24 - 9 = 15`, label EM. L1 `9 + 12 + 15 = 36` in amber, red tag "not AMG!".
- **sol1-angles** (parent's visuals): L0 square corner at M "was corner C". L1 `∠AMG + ∠BME = 90°`. L2 `∠BEM + ∠BME = 90°`, then `∠AMG = ∠BEM`. L3 square corners at A and B; a ghost of BEM turns and grows onto AMG; AM linked to BE.
- **sol1-scale**: L0 "12" on AM, `12 ÷ 9 = 4/3`. L1 `36 x 4/3 = ?`. L2 `= 48`, chip green (strong beat). L3 `9 -> 12`, `12 -> 16`, `15 -> 20`, each "x 4/3"; labels AG 16, MG 20. L4 `12 + 16 + 20 = 48`.
- **sol2** (fresh exact figure): L0 C and M swap; old top edge and folded edge in the same colour. L1 "24" from M straight up to the top edge, its mirror from C square to MD', also "24". L2 quarter circle round C, px radius 672, from B to D. L3 touch point T, px (394, 511), square corner at T.
- **sol2b**: L0 inset: a circle, an outside point, two equal touching lines. L1 `MT = MB`, `GT = GD` with ticks. L2 `AM + MG + GA` becomes `(AM + MB) + (GD + GA)`; pieces slide along AB and AD. L3 `AB + AD`, `24 + 24 = ?`. L4 `= 48`. L5 pill "corner folds onto a far side: perimeter = 2 x side".
- **traps**: L0 card 36, BEM amber, "wrong triangle". L1 `36 = 4 x 9`, 9 linked to BE. L2 `perimeter of AMG = 4 x AM`. L3 cards `40 = 4 x 10`, `44 = 4 x 11`. L4 card `54 = 4 x 13½`. L5 `AM = 12` on the figure; 40, 44, 54 struck in red.
- **variant**: L0 square "18" on top, "12" on AM. L1 fold, G; AG highlighted, `AG = ?`. **try2**: countdown.
- **variant-answer**: L0 morph; `18 - 12 = 6` on BM; `y` on BE, `18 - y` on EM. L1 `y^2 + 36 = 324 - 36y + y^2`. L2 `36y = 288`, `BE = 8`. L3 AM linked to BE, `12 ÷ 8 = 3/2`.
  L4 equal arcs at E and at M; AG and BM light up as the sides facing them. L5 `6 x 3/2 = ?`. L6 `= 9`, AG green. L7 `EM = 18 - 8 = 10`, `10 x 3/2 = 15`. L8 `12 + 9 + 15 = 36`, pill `= 2 x 18`.
- **recap**: L0 crease with a mirror icon, C and M twins. L1 the two matching triangles side by side. L2 "solve this one" on BEM, "scale to this one" on AMG, then `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
36: BEM's perimeter, not scaled · 40, 44, 54: AM would have to be 10, 11, 13½ (perimeter is 4 x AM in this shape) but AM = 12.

## Thumb
Chip "AMC 10 Practice", hook **"Corner Meets Midpoint"** ("Midpoint" red). Figure: pre-pause main figure, "24" above the top edge, AMG green with "?", equal ticks at M. No lengths 9, 12, 15, 16, 20, no circle, no choices.
Title: "Fold a Side-24 Square: Perimeter of AMG? | AMC 10 Geometry" (shares no word with the hook).

## As built
Composition.tsx follows this plan; deviations: sol1-scale keeps the five-chip row from the first mention of 48 and shows the check rows as `9 x 4/3 = 12` (slash, no fraction stack); variant-answer rows are re-spaced to fit the stacked fractions; the recap shows the two triangles from the start of L1 and the "solve this one / scale to this one" chips at L2; SignOff text "Keep that pencil moving!".
After review: figure drawn at 90 % below the chapter pill (D label top-left of its corner, F inside the flap), "not to scale" tag inside the folded-away corner; `asked` shows the card + chips; sol1-angles has no zoom; trap cards strike only "needs AM = …"; sol2b labels `AB = 24`, `AD = 24`.
