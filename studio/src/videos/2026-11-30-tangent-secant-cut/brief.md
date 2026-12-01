# Build brief: 2026-11-30-tangent-secant-cut

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c2-015` (difficulty 5). Answer **9/5** (choice A,
index 0). Variant (PC = 4, CD = 5) answer **20/13** (not a main-question choice). App-first: `meta.json` has `"mp4": "pending"`.
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. Figure lives in the left half (x 100-900),
equation rows on a right panel (x 980-1880).

Bank prompt (verbatim on the question card): "From a point \(P\) outside a circle, two tangent segments \(\overline{PA}\) and
\(\overline{PB}\) are drawn, touching the circle at \(A\) and \(B\). A line through \(P\) meets the circle at \(C\) and then at \(D\),
with \(PC=3\) and \(CD=9\). Line \(AB\) meets segment \(\overline{CD}\) at \(Q\). What is \(CQ\)?"
Choices A-E: 9/5, 18/5, 9/2, 24/5, 36/5 (render with `\dfrac`).

Hook pattern: **trap-first** (assigned; fits: the trap is the midpoint, 9/2 = choice C). Intro line: "The tempting answer
here is nine over two. It's wrong, and here's the trap." Figure on screen from frame 0; on the intro, a red "9/2?" tag with a
dashed tick at the midpoint N of CD, then a red strike through the tag at the end of the line. Do NOT mark Q's true
position or any length but 3 and 9 there.

Sign-off: "You have got this!" -> `<SignOff start={at(recap, 2, 0.1)} text="You have got this!" />`.

## Global rules
- Never show 9/5, 24/5, 36/5 as results, a check on choice A, or "1 : 4" before sol1-n L9 ("Nine over five!"), except
  that the choice row itself shows all five choices. sol1-n L8 (lead-in) shows `CQ = 24/5 − 15/5 =` with an empty box.
- Pre-pause scenes (intro, question, asked, try1) must not show PA = 6, 36, the center O, M, N or any helper line.
  `asked` L2 may show "PD = 3 + 9 = 12".
- Variant: never show 20/13, 72/13 or "4 : 9" before variant-answer. variant / try2 show only the variant figure with
  PC = 4, CD = 5 and "CQ = ?". variant-answer L3 shows `4 : 9`, the 20/13 appears on L4 (chime at END of L4).
- Answer reveals (sol1-n L9, sol2-area L9, variant-answer L4): chime at the END of the line.
- Point labels (P, A, B, C, D, Q, O, M, N) are maths: >= 48 px. Lengths on the figure >= 48 px.
- Colours: tangents PA, PB primary `#0cc281`; the secant P-C-D text colour; chord AB secondary `#7b61ff`; Q a purple dot;
  helper lines (PO, OA, ON) dashed grey; traps `#ef4343`; correct `#21c45d`. Right-angle squares where stated below only.

## Main figure (exact, from verify.py: unit 56 px, P at (120, 700), maths y up -> screen y down)
Circle centre O = (540, 476), r = 337.2 px.
P = (120, 700), C = (288, 700), D = (792, 700), N (midpoint of CD) = (540, 700), Q = (388.8, 700).
A = (217.3, 378.4), B = (441.3, 798.4), M (midpoint of AB, on PO) = (329.3, 588.4).
Circle spans x 203-877, y 139-813. Labels: P left of P (85, 715), C below the line (288, 750), D below-right (812, 750),
Q below (388, 750), A up-left (190, 350), B left of B (395, 830) so it stays above y 860. Length tags: "3" above PC at (204, 670),
"9" above CD at (600, 670) (bank SVG has 3 and 9 above the line).
Checked: AB meets CD at ~62 deg (not near 90), so no false right angle; AC = 5.88, AD = 11.76, BC = 3.25, BD = 6.50 units
(AC:AD = BC:BD = 1:2 truly). Q is visibly off the midpoint N (100 px apart) - that is the point of the hook, fine.
Right angles that ARE true: OA perp PA at A, OB perp PB at B, AB perp PO at M, ON perp CD at N.

## Scenes
**intro** (chapter "The question"): figure built (circle, PA, PB, P-C-D, AB, Q dot). See hook visuals above.

**question**: question card (prompt + choice row) on the right panel by L1 ("Hi, I'm Vantee.") at the latest, so by ~8 s.
L2 pulse tangents PA, PB and points A, B. L3 pulse the secant, tags "3" and "9". L4 pulse chord AB and Q, show "CQ = ?"
with a bracket under C-Q. L5 pulse the five choices in order as read.

**asked**: L1 highlight the two tangents (green) then the secant. L2 row `PD = 3 + 9 = 12`, bracket P-D labelled 12,
bracket C-Q "?" in purple.

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question + figure stay visible.

**sol1-tangent** (chapter "Solution 1: the center and two midpoints"): L1 title chip "Power of a point". L2 rows
`PA^2 = PC \cdot PD`, `= 3 \cdot 12 = 36`. L3 `PA = 6`, tag "6" on PA (and on PB, same colour).

**sol1-m**: L1 draw O (dot + label) and dashed line P-O (extend from (120,700) to (540,476)). L2 mark M on AB, two tick
marks on AM and MB (equal halves), right-angle square at M. L3 draw radius OA (dashed), right-angle square at A, shade
triangle P-A-O light green. L4 draw AM as the height (it is part of AB), shade small triangle P-M-A darker; side note
"PMA ~ PAO". L5 rows `\dfrac{PM}{PA} = \dfrac{PA}{PO}` then `PM \cdot PO = PA^2 = 36`. Keep this last row on screen
(boxed) for the next scene.

**sol1-n**: L1 mark N (540, 700), dashed O-N, right-angle square at N. L2 row `PN = 3 + 4.5 = 7.5` (bracket P-N).
L3 outline triangle P-M-Q (purple) with its square at M, and triangle P-N-O (green) with its square at N. L4 arc at P
shared by both. L5 rows `\dfrac{PQ}{PO} = \dfrac{PM}{PN}` then `PQ \cdot PN = PM \cdot PO`. L6 `PQ \cdot 7.5 = 36`
(the boxed 36 row glows). L7 `PQ = \dfrac{36}{7.5} = \dfrac{24}{5}` + bracket P-Q. L8 `CQ = \dfrac{24}{5} - \dfrac{15}{5} =`
[empty box]. L9 box fills `\dfrac{9}{5}`, bracket C-Q turns green "9/5", choice A gets a check. Strong motion beat here.

**sol2** (chapter "Solution 2: chord ratios"): clean figure (drop O, M, N helpers). L1 shade triangle P-A-C (light) and
triangle P-D-A (outline), arc at P in both. L2 draw chords AC and AD; mark angle between PA and AC at A and angle ADC at
D with the same arc colour + "=" note "tangent-chord rule". L3 row `\triangle PAC \sim \triangle PDA`, ratio
`\dfrac{PA}{PD} = \dfrac{6}{12} = \dfrac12`. L4 rows `\dfrac{PC}{PA} = \dfrac{PA}{PD} \Rightarrow PA^2 = PC \cdot PD` and
`\dfrac{AC}{AD} = \dfrac12`. L5 draw chords BC, BD; row `\dfrac{BC}{BD} = \dfrac12`.

**sol2-area**: L1 outline quadrilateral A-C-B-D (A, C, B, D in order around the circle: A top-left, C, B bottom, D right)
and AB as its diagonal. L2 shade triangle A-C-B (purple-light) and A-D-B (green-light), base AB highlighted. L3 draw the
two perpendiculars from C and from D to line AB (dashed, ending ON line AB, extended beyond B if needed), plus brackets
C-Q and Q-D on the secant; row `\dfrac{[ACB]}{[ADB]} = \dfrac{CQ}{QD}`. L4 row `\text{Area} = \tfrac12 ab\sin\theta`
(use \dfrac for the 1/2 so it stays >= 48 px). L5 angle arcs at C (angle ACB) and at D (angle ADB), note
`\angle C + \angle D = 180^\circ`. L6 `\sin C = \sin D`. L7 row `\dfrac{AC \cdot CB}{AD \cdot DB} = \dfrac{1 \cdot 1}{2 \cdot 2}`.
L8 `CQ : QD = 1 : 4`. L9 nine split into 5 equal ticks along C-D, first part green, `CQ = \dfrac95` (chime at end).
L10 row `1 : 4 = 3 : 12 = PC : PD` (C-Q, Q-D and P-C, P-D brackets glow). L11 chip "Tangent + secant from one point".

**traps** (chapter "Common traps"): one red card per wrong choice with the figure small:
- L1-L2 C 9/2: red tick at the midpoint N (540, 700) labelled "9/2 = midpoint", vs Q's dot (388.8, 700) in purple; arrow
  "Q is closer to C".
- L3 D 24/5: bracket P-Q red, card `PQ = \dfrac{24}{5}` (starts at P).
- L4 E 36/5: bracket Q-D red, card `QD = 12 - \dfrac{24}{5} = \dfrac{36}{5}`, and `\dfrac95 + \dfrac{36}{5} = 9` under it.
- L5 B 18/5: card `\dfrac{18}{5} = 2 \times \dfrac95` and `CQ : QD = 2 : 3`, crossed out, with `1 : 4` in green.

**variant** (chapter "Your turn: PC 4, CD 5"): new figure (unit 70 px, P at (120, 760)): O = (575, 480), r = 330.2;
P = (120, 760), C = (400, 760), D = (750, 760), Q = (507.7, 760) (dot only, no length), A = (265.2, 365.9),
B = (537.2, 808.0). Tags "4" on PC, "5" on CD, "CQ = ?". **try2** (pause, hold 5): countdown 5.

**variant-answer** (chapter "PC 4, CD 5: the answer"): L1 rows `PD = 9`, `PA^2 = 4 \cdot 9 = 36`, `PA = 6`. L2
`\dfrac{PA}{PD} = \dfrac69 = \dfrac23`. L3 `CQ : QD = \left(\dfrac23\right)^2 = 4 : 9`, 13 ticks along C-D. L4 first
4 ticks green, `CQ = \dfrac{20}{13}` (chime at end). L5 `PN = 4 + 2.5 = 6.5`. L6 `PQ = \dfrac{36}{6.5} = \dfrac{72}{13}`,
`CQ = \dfrac{72}{13} - \dfrac{52}{13} = \dfrac{20}{13}` with a green check.

**recap** (chapter "Recap"): L1 card `PA^2 = PC \cdot PD`. L2 card `CQ : QD = PC : PD` (main figure small beside it,
brackets glowing). L3 SignOff at `at(recap, 2, 0.1)`, text "You have got this!".

## Thumb (`Thumb` on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px, red): **"Think It's 9/2?"**. Figure big: the main figure (circle, tangents PA/PB in
green, secant P-C-D, chord AB purple, Q dot, tags "3" and "9", a purple "?" bracket under C-Q). No O/M/N, no answer.
Title it pairs with: "Two Tangents, a Secant: Not the Midpoint! | AMC 10 Geometry" (no shared key word).

Title/thumb pairs considered: (1) "Two Tangents, a Secant: Not the Midpoint!" / "Think It's 9/2?" (chosen); (2) "Think CQ
Is 9/2? Not the Midpoint!" / "Where's Q?"; (3) "Tangents and a Secant: Where Does AB Cut?" / "Not Halfway!"; (4) "PC = 3,
CD = 9: How Long Is CQ?" / "Midpoint? Nope"; (5) "Power of a Point Puzzle: Find CQ" / "Think It's 9/2?". (1) beat (4): it
names the figure in search words a parent types (tangents, secant) and pairs with a trap-first thumb without sharing words.
