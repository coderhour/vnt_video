# Build brief: 2026-12-28-perimeter-of-altitude-feet

Question `amc_practice_amc10_geometry_template:c2-040` (AMC 10, level 5). Answer **C = 1344/65** (index 2, about 20.68). Variant (13, 21, 20) answer **1512/65**.
Parent: `2026-12-15-feet-of-the-heights` (same 13-14-15 figure and feet, but it asks for an AREA fraction, 198/845).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Triangle \(ABC\) has \(AB=13\), \(BC=14\) and \(CA=15\). The feet of its three altitudes are joined to form a triangle. What is the perimeter of that triangle?"
Choices: A \(\frac{336}{65}\), B \(\frac{672}{65}\), C \(\frac{1344}{65}\), D \(\frac{2688}{65}\), E \(\frac{5376}{65}\).

## What differs from the parent
- Reusable scenes: intro, sol1-d (same lines), sol1-b (parent `sol2-b` without its first line), sol1-ac (parent `sol2-ac`).
- New: asked L1, sol1-sides, sol1-total, all of solution 2 (unfolding), traps, variant.
- LEFTOVERS to remove: the parent's question text, choices and "area" / "?" fill of DEF; AF and FB lengths (never needed here); every squared scale,
  4225, 845, "whole - 3 corners", the midpoint triangle, the 5-5-6 variant, sign-off "Happy solving!".
- Here the thing asked for is the OUTLINE of DEF: draw it bold, leave the inside white.

## Main figure (y up; screen X = 200 + 40x, Y = 780 - 40y)
B(0,0), C(14,0), A(5,12), D(5,0), E(8.96,6.72) on CA, F(2.071,4.970) on AB
-> A(400,300) B(200,780) C(760,780) D(400,780) E(558.4,511.2) F(282.8,581.2). Labels 13 on AB, 14 on BC, 15 on CA. Right-angle marks at D, E, F.
Angles A 59.5, B 67.4, C 53.1 degrees: acute, feet are visibly not midpoints. The heights cross at (5, 3.75): do not label it.
Colours: corner A (AFE) purple, corner B (BFD) green, corner C (CDE) amber. Side EF is drawn purple, FD green, DE amber.
Copy animation: ghost ABC scales about the corner, then flips over that corner's angle bisector (B 5/13, C 3/5, A 33/65). Reuse the parent's helper.
Unfolding: P = D flipped over AB = (-3.521,3.550) -> (59.2,638.0); Q = D flipped over CA = (16.520,8.640) -> (860.8,434.4);
M = middle of PQ = (6.5,6.095) -> (460,536.2). Order on the line: P, F, E, Q (M lies between F and E). AM is perpendicular to PQ.
Equations go on the right panel, x from 920 to 1880; Q's label goes above Q.

## Not on screen too early
- 1344 or a tick on C: not before sol1-total L1. 672 as half of PQ: not before sol2-length L4. (All five values may show in the choices row.)
- P, Q and the word "straight": not before solution 2. PF, FE, EQ must not be captioned as one line before sol2-straight L2.
- 1512/65: not before variant-sol L7. No cos, sin, "orthic" or circumradius anywhere.

## Scenes
- **intro**: figure with heights and DEF from frame 0. L0 corners shade one by one, ghost ABC lands on BFD. L1 "flipped!" tag at B.
- **question**: card with prompt and choices. L0 side labels. L1 feet pop with right-angle marks, DEF outline draws. L2 outline pulses with "perimeter = ?".
- **asked**: L0 foot D and its right-angle mark. L1 letters D, E, F pop, then `DE + EF + FD = ?` as each side glows.
- **try1**: pause card.
- **sol1-d**: L0 triangles ABD and ADC tinted. L1 `BD^2 = 13^2 - h^2`, `DC^2 = 15^2 - h^2`. L2 `BD^2 - DC^2 = 13^2 - 15^2 = -56`.
  L3 `BD + DC = 14`, `DC - BD = 56/14 = 4`, `BD = 5, DC = 9` (labels under BC).
- **sol1-b**: L0 ABD and CBF outlined, shared angle B. L1 `BD/BA = BF/BC = 5/13`. L2 copy animation lands on BFD, chip "scale at B: 5/13".
- **sol1-ac**: L0 `CD/CA = 9/15 = 3/5`, copy lands on CDE. L1 `EC = 14 x 3/5 = 42/5`. L2 `AE = 15 - 42/5 = 33/5`, `AE/AB = 33/65`, copy lands on AFE.
- **sol1-sides**: L0 pair each side with the side across: EF with BC, FD with CA, DE with AB (matching colours). L1 `EF = 14 x 33/65`. L2 `= 462/65`.
  L3 `FD = 15 x 5/13 = 75/13`. L4 `DE = 13 x 3/5 = 39/5`.
- **sol1-total**: L0 `75/13 = 375/65` (x5 top and bottom), `39/5 = 507/65` (x13). L1 `(462 + 375 + 507)/65 = 1344/65`, C green.
- **sol2-flip**: L0 clean figure, bold DEF outline. L1 triangle ABD flips over AB (D lands on P), then ADC flips over AC (D lands on Q); show the end states, dashed.
  L2 equal tick marks on FP and FD, and on EQ and ED; path P-F-E-Q lights up piece by piece.
- **sol2-straight**: L0 equal arcs at F: AFE and BFD, tagged "= C". L1 arc BFP, same tag; AB glows as the straight line through F. Row `angle AFE = angle BFP -> P, F, E in line`.
  L2 arcs at E: AEF and CEQ, tagged "= B"; a ruler line sweeps from P to Q.
- **sol2-length**: L0 `AD^2 = 13^2 - 5^2 = 144`, `AD = 12`; label AP, AQ 12; angle A's two pieces (BAD, DAC) each appear twice inside angle PAQ, "2 x angle A".
  L1 AM drawn with a right angle at M; tint half triangle APM and triangle ACF alike, angle A arc in both. L2 `1/2 x 14 x 12 = 84`, `CF = 2 x 84 / 13 = 168/13`.
  L3 `CF/CA = 168/(13 x 15) = 168/195 = 56/65`. L4 `PM = 12 x 56/65 = 672/65`. L5 `PQ = 2 x 672/65 = 1344/65`, C green.
  L6 two-row card: "Shrunk copies: every side" / "Unfolding: the total, in one line".
- **traps** (wrong values red): one line per card, below.
- **variant**: new figure, X = 120 + 32x, Y = 780 - 32y: B(0,0), C(21,0), A(5,12), D(5,0), E(7.56,10.08), F(3.107,7.456)
  -> A(280,396) B(120,780) C(792,780) D(280,780) E(361.9,457.4) F(219.4,541.4). Labels 13, 21, 20. Acute (569 > 441). No BD, DC values yet.
- **try2**: pause card.
- **variant-sol**: L0 `BD^2 - DC^2 = 13^2 - 20^2 = -231`. L1 `DC - BD = 231/21 = 11`, `BD + DC = 21`, `BD = 5, DC = 16`. L2 scales `5/13`, `16/20 = 4/5`.
  L3 `EC = 21 x 4/5 = 84/5`, `AE = 20 - 84/5 = 16/5`. L4 `16/5 / 13 = 16/65`. L5 `EF = 21 x 16/65`, `FD = 20 x 5/13`, `DE = 13 x 4/5`.
  L6 `336/65`, `100/13 = 500/65`, `52/5 = 676/65`. L7 `1512/65`, answer badge.
- **recap**: L0 main figure, three copies flash. L1 `EF = 14 x 33/65`, `FD = 15 x 5/13`, `DE = 13 x 3/5` beside their sides. L2 `<SignOff text="Keep exploring!" />`.

## Traps
- L0 B 672/65: PM lit, MQ greyed: "half of PQ". L1 A 336/65: `6 x 56/65`, "12 halved, and never doubled".
- L2 D 2688/65 = `2 x 1344/65`; E 5376/65 = `4 x 1344/65`.
- L3 `13 + 14 + 15 = 42`, scale chips 33/65, 5/13, 3/5 with 3/5 marked "biggest". L4 `3/5 x 42 = 25.2 < 26`; D is about 41.4, E about 82.7, both crossed.

## Thumb
Chip "AMC 10 Practice", hook **"Walk the Loop"** ("Loop" red). Figure: ABC with 13, 14, 15, dashed heights, right-angle marks, DEF outline bold with a "?".
No corner shading, no copies, no P or Q, no fractions. Title and thumb share no word; the title keeps the search words "Altitude Feet".

## As built
- Panel x from 920; question card + choices at the top of question / asked / try1 (choices y 470); heights hidden in sol2 scenes (feet dots only).
- sol1-total shows the answer chip "C" at the end of L1; sol2-length L5 chip "C" too (no choice row there). Traps mark chips red with a strike.
- Variant figure uses `mk(..., ox = 120)` with the CA label at 0.6 and the AB label at 0.8 so E and F stay clear. Thumb "Walk the Loop".
- L0 words reworded for the voice check: sol1-sides L3 "At corner B, the side F D is...", recap L1 "...its corner's shrink factor. Add all three!".
- Review: no "flipped!" tag in the intro (the "shrink + flip" rows say it); feet unnamed in `question`; from sol2-flip on, labels E and F sit off the line PQ (`unfolded`);
  `(DC-BD)(DC+BD)=56` (and `=231` in the variant) is shown before the division. The pre-pause figure is to scale: no acute redraw hides C (asserted in verify.py).
