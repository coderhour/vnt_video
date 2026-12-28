# Build brief: 2026-12-28-bisector-chord-sides-5-and-8

Question `amc_practice_amc10_geometry_template:c1-623` (AMC 10, level 4). Answer **13√3/3** (third choice, index 2). Variant (angle A = 90°, AB = 6, AC = 8) answer **7√2**.
Parent: `2026-11-30-incenter-arc-midpoint` (same triangle and circle: reuse its figure helpers).
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px (`\dfrac`), badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line.

Prompt (verbatim): "In the figure, triangle \(ABC\) has \(\angle BAC = 60^\circ\), \(AB = 5\) and \(AC = 8\). The bisector of \(\angle BAC\) meets the circle through \(A\), \(B\), \(C\) again at \(M\). What is \(AM\)?"
Choices (this order): \(\frac{7\sqrt3}{3}\), \(\frac{40\sqrt3}{13}\), \(\frac{13\sqrt3}{3}\), \(\frac{13\sqrt3}{2}\), \(13\sqrt3\).

## What differs from the parent
- The arc point is **M** (parent: D). The middle of BC is **N** (parent: M). There is **no incenter I**, no incircle, no F, no t, no y, no D anywhere.
- Asked: the whole chord AM (the parent asked for ID; 13√3/3 was a WRONG choice there and is the ANSWER here; 7√3/3 is the reverse).
- **60° is given, BC is not.** No "7" on BC until sol2 L3. The parent showed 5/8/7 from frame 0: remove the 7.
- Solution 1 (two heights from M) and the variant are new. Solution 2 is Ptolemy with M; the height H is used with 60° known, so no x on AH.
- Choice chips show values without letters (A, B, C are points).

## Main figure, to scale (px, from verify.py; 74.231 px per unit)
Circle centre (560, 450), r 300 (don't draw the centre). A (353.2, 232.7) label above-left · B (300.2, 600) label left · C (819.8, 600) label right · M (560, 750) label below.
K (500, 600) bisector meets BC · P (284.3, 710.2) on line AB past B, label left (just outside the circle) · Q (732.3, 531.1) on AC, label above-right · H (310.8, 526.5) on AB, label left · N (560, 600) middle of BC, label above-right.
Side labels: 5 left of AB, 8 above-right of AC. Right angles at P, Q, H, N only. Angles A, B, C = 60°, 81.8°, 38.2°. AM is not perpendicular to BC (68°): never put a square at K.
M sits straight below N because BC is drawn level. Right panel x >= 960 for rows, longest row ends before x ~ 1880.

## Not on screen too early
- Before sol1: only the figure, 60°, 5, 8, M and AM "?". The two 30° marks come at asked L0. No P, Q, H, N, K, MB, MC, 7.
- `x = 3/2` not before sol1-slide L5, `13/2` not before L6. `13/√3` not before sol1-finish L2. `13√3/3` as the answer, a green chip or ≈ 7.5 not before L4 / L5 (L3 shows `AM = ?`).
- Variant: 45° not before variant-answer L2, 7 not before L1, 7√2 not before L4 (L3 shows only `leg × √2` and `AM = ?`).

## Scenes
- **intro** L0: figure from frame 0 with 60°, 5, 8. AC and chord AM pulse in turn in two colours, "AC or AM?". No length on AM.
- **question** L0: name line, card fades in. L1: 60°, 5, 8 light up as said. L2: ray draws from A to M, M pops, `AM = ?`. L3: chips light as read.
- **asked** L0: 60° splits into two arcs marked 30°. L1: trace A to M, passing side BC and going on to the circle.
- **sol1-twins** L0: M pulses, faint "?" to B and to C. L1: the two 30° marks. L2: chords MB and MC draw, arcs MB and MC glow, equal ticks, row `MB = MC`.
  L3: extend AB past B (dashed) to P, draw MP, right angle at P; then MQ, right angle at Q. L4: shade triangle APM and AQM in two colours, common side AM thick. L5: rows `MP = MQ`, `AP = AQ`.
- **sol1-slide** L0: shade only MPB and MQC. L1: ticks on MB, MC; double ticks on MP, MQ. L2: `BP = CQ = x`, label both x. L3: rows `AP = 5 + x`, `AQ = 8 - x`, with brackets along AP and AQ.
  L4: `5 + x = 8 - x`. L5: `2x = 3`, `x = 3/2`. L6: `AP = 5 + 3/2 = 13/2`.
- **sol1-finish** L0: triangle APM alone, 30° at A, 60° at M, "long leg" on AP. L1: `PM = AP ÷ √3`, then `AM = 2 × PM`. L2: `AM = 13/√3`, then `× √3/√3`. L3: `AM = ?`.
  L4: **main reveal**, `13√3/3`, chip green, chime. L5: `≈ 7.5 < 8`, AM swings onto AC to compare (AM ends 37 px before C).
- **sol2** L0: clear P, Q, x. Height CH dashed, right angle at H. L1: triangle AHC, `AH = 8 ÷ 2 = 4`. L2: `CH = 4√3`, `HB = 5 - 4 = 1`. L3: `BC² = (4√3)² + 1² = 48 + 1 = 49`, `BC = 7` (label 7 on BC now).
  L4: arc MC thick, 30° at A (MAC) and at B (MBC). L5: N, ticks BN and NC, dashed MN, right angle at N. L6: triangle MNB, `BN = 7/2`, `MB = 2 × (7/2) ÷ √3 = 7/√3`; label MC the same (MB = MC).
  L7: quadrilateral A-B-M-C outlined, four dots pulse in order. L8: diagonals AM and BC one colour, opposite pairs AB/MC and AC/MB in two others. L9: `AM · BC = AB · MC + AC · MB`.
  L10: `7 · AM = 5 · 7/√3 + 8 · 7/√3 = 13 · 7/√3`. L11: `AM = 13/√3 = 13√3/3` green, chime. L12: chip "Pick it when side BC is quick to find".
- **traps** (red cards, small figure left) L0: card 7√3/3, chord MB red, `7/√3 = 7√3/3`. L1: card 40√3/13, AK red, K pops, the rest of AM (K to M) dashed.
  L2: heights from K to AB and AC, each `AK/2`. L3: `½ · 5 · AK/2 + ½ · 8 · AK/2 = 13/4 · AK`, `area = ½ · 5 · 4√3 = 10√3`, so `AK = 40√3/13`.
  L4: card 13√3/2, triangle APM with AP wrongly tagged "short leg". L5: `13/2 × √3 = 13√3/2`, then card 13√3 with `2 × 13√3/2 = 13√3`. L6: rule `short leg = long leg ÷ √3`.
- **variant** L0-L1: new figure and card "angle A = 90°, AB = 6, AC = 8, AM = ?" (no choices, no 10 on BC). **try2**: the same card.
- **variant-answer** L0: MB = MC ticks, heights MP and MQ, `BP = CQ = x`. L1: `6 + x = 8 - x`, `x = 1`, `AP = 7`. L2: 45° at A, `AP = PM = 7`. L3: `hypotenuse = leg × √2`, `AM = ?`. L4: `7√2`, chime.
- **recap** L0: main figure, `MB = MC`. L1: AB, AP, AC as three bars from one start: 5, 13/2, 8, `AP = (AB + AC) ÷ 2`. L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Variant figure, to scale (60 px per unit)
Same circle, centre (560, 450), r 300. A (476, 162) · B (260, 450) · C (860, 450) · M (560, 750) · P (224, 498) on line AB past B · Q (812, 414) on AC. Right angles at A, P, Q. BC is a diameter (don't mention it).

## Traps in one line each
7√3/3 = MB · 40√3/13 = AK, stops at side BC · 13√3/2 = 13/2 × √3 (AP taken as the short leg) · 13√3 = that, doubled.

## TTS notes
"A M" must be two letters, never the word "am" or a time; "A Q", "M Q", "C Q" likewise. If one mishears, reword ("chord A M") and list it.

## Thumb
Chip "AMC 10 Practice", hook **"Bigger Than 8?"** ("8?" red). Figure: circle, triangle, ray to M, labels 60°, 5, 8, AM thick with "?". No P, Q, N, K, no 7, no lengths. It shares no word with the title.

## As built (Composition.tsx)
- Question card + choices are on screen from the start of `question` (scene frame 0, absolute ~193); `asked` and both pause cards show card, choices and figure
  (pause: figure scaled 0.8 on the left, countdown ring in the middle, card + compact choice chips right). Choices wrap 4 + 1.
- `AM = ?` tag sits right of the bisector (question, asked, pause); no `Goal` pill in `asked`.
- sol1: no brackets along AP/AQ; AP is drawn violet (AB) + green (BP), AQ amber + green (CQ). sol1-finish shows the choice chips with the third turning green.
- sol2 L6 labels: `7/2` above BN, `7/√3` below MB and MC (outside the circle). Legend pills read "diagonals: AM, BC", "opposite sides: AB, MC", "opposite sides: AC, MB".
- traps: one red card at a time (7√3/3, then 40√3/13 with the area rows, then 13√3/2 and 13√3); AK/2 labels sit on the two heights from K.
- Before the pause (intro, question, asked, try1, thumb) the figure is OFF-scale (`PRE`: angles 70, 58, 52) with "not to scale" on it: neither 5 nor 8 works as a ruler for AM (asserted in verify.py).
  Solution 1 opens with "now drawn to scale".
