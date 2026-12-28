# Build brief: 2026-12-28-chords-8-14-at-120-degrees

Question `amc_practice_amc10_mock_test_template:c2-143` (AMC 10, level 5). Answer **B = 2√3** (index 1). Variant (AB = 6, BC = 10, right angle, find MB) answer **2√2**.
Parent: `2026-11-30-broken-chord-foot` (same AB, BC and arc midpoint, but it asks for CF and gives no angle).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Points \(A\), \(B\) and \(C\) lie on a circle with \(AB=8\), \(BC=14\) and \(\angle ABC=120^\circ\). Point \(M\) is on the circle with \(MA=MC\), on the same side of line \(AC\) as \(B\). What is \(MB\)?"
Choices: A \(\sqrt3\), B \(2\sqrt3\), C \(3\sqrt3\), D \(4\sqrt3\), E \(2\sqrt{31}\).

## What differs from the parent
- **New figure coordinates** (the parent's angle ABC is 102.6°, here it must be 120°). Don't copy the parent's.
- MA = MC is GIVEN here (parent derived it from equal arcs). M is not called an "arc midpoint"; no equal-arcs animation.
- The goal is MB, not CF. F is not in the question: no F, no perpendicular and no right-angle square before sol1-finish L0.
- New scene `sol1-angle`, new `sol1-finish`; sol2 is Ptolemy (no broken chord theorem, no Archimedes); traps, choices and variant are all new.
- `sol1-setup` L0/L2/L3 and `sol1-congruent` match the parent's lines: its animations carry over with the new coordinates.

## Main figure (exact, verify.py section 7: R = 2√31 = 11.136 units, 34 px/unit, circle centre (620, 470), radius 379 px)
A (246, 411), B (382, 176), C (858, 176), M (484, 117), F (484, 176), P (586, 176). Order around the circle: A, B, M, C.
- To scale: AB 272 px (8), BC 476 px (14), BP 204 px (6), PC 272 px (8), MB 118 px (3.46; half of AB is 136 px), MF 59 px (√3), MA = MC 379 px (11.14).
- Labels: A (200, 420), B (345, 150), M (472, 78), C (905, 170), P (586, 222); label F only in the inset (no room on the main figure). "8" outside the circle at (252, 257). "14" under BC at (640, 215) until sol1 (above BC it would hit chord MC), then
  the pieces "6" and "8" sit under BC at (484, 222) and (722, 222). Hide the pieces and the P label whenever AC is drawn (it runs close under BC on the right).
- Angle tag "120°" inside the angle at B, below-right of B, at about (440, 225); hide it from sol1-setup L3 on.
- Never draw the centre. MA = R by coincidence of the 120° angle: don't point it out.
- **Zoom inset** for triangle MBP, because M sits only 59 px above BC: in the empty lower half of the circle, 80 px/unit, B' (380, 680), P' (860, 680), M' (620, 541), F' (620, 680).
  Two thin lines link it to the small triangle, tag "zoom". Show it from sol1-angle L0 to the end of sol1-finish, and on traps L0-L2.
- Colours as in the parent: AB green `#0cc281`, BC purple `#7b61ff`, MB bold dark with "?", helpers dashed grey, traps `#ef4343`, correct `#21c45d`.
- Equation rows and cards on the right panel (x 1060-1880).

## Not on screen too early
- Before sol1: no P, no 6, no equal angles, no 30°, no order "A, B, M, C" as a hint, no length for MB. "MA = MC" is given, so its ticks may show from question L3.
- 30° not before sol1-angle L3. 3, F and MF not before sol1-finish L0-L1. 2√3 as a result not before sol1-finish L4 (the choice row is fine). 3.46 only at sol1-finish L5.
- Variant: 4, 45°, 2 and 2√2 not before variant-answer L0, L1, L2, L3.

## Scenes
- **intro**: whole figure from frame 0 (circle, AB, BC, M, MB). L0 pulse MB ("?") and half of AB (A end to its midpoint (314, 293)). L1 tag "to scale", two buttons "longer" / "shorter". No verdict.
- **question**: question card on the right by L0. L1 pulse A, B, C. L2 "8", "14", "120°". L3 M with chords MA and MC, single ticks. L4 shade the side of line AC that holds B, then bold MB with "MB = ?".
  L5-L6 pulse the choices as read.
- **asked**: L0 trace the bent path A -> B -> C, tags "8" and "14". L1 pulse MA and MC, then MB. **try1**: countdown.
- **sol1-setup**: L0 a ghost of AB moves onto BC, ending at C (motion only). L1 MA, MC, row `MA = MC`. L2 P, row `CP = AB = 8`. L3 piece "6", row `BP = 14 - 8 = 6`.
- **sol1-congruent**: L0 shade triangles MAB and MCP. L1 ticks, rows `MA = MC`, `AB = CP = 8`. L2 "?" arcs at A (between AM and AB) and C (between CM and CP). L3 glow the short arc MB.
  L4 matching arcs, row `\angle MAB = \angle MCP`. L5 row `\triangle MAB \cong \triangle MCP`, chip "SAS".
- **sol1-angle**: L0 inset opens, triple ticks on MB and MP, row `MB = MP`. L1 glow the long lower arc from A to C (the one without B and M); 120° at B, then 120° at M; row `\angle AMC = \angle ABC = 120°`.
  L2 draw AC, shade triangle MAC, row `180° - 120° = 60°`. L3 `60° / 2 = 30°`, 30° at A and C of that triangle. L4 glow the arc M to C (the one without A and B); row `\angle MBC = \angle MAC = 30°`; 30° at B' in the inset. Hide AC at the end.
- **sol1-finish** (inset leads): L0 the perpendicular from M' halves B'P'. L1 F', right-angle square, "3" and "3", row `BF = 6 / 2 = 3`. L2 mark 30°, 60°, 90°.
  L3 rows `BF = \sqrt3 \cdot MF`, `MF = \dfrac{3}{\sqrt3} = \sqrt3`. L4 boxed `MB = 2 \cdot MF = 2\sqrt3`, choice B green, chime. L5 `2\sqrt3 \approx 3.46 < 4`; MB laid beside half of AB; "shorter" lights up.
- **sol2**: no inset, no P or F. L0 pulse A, B, M, C in order. L1 quadrilateral ABMC outlined. L2 rule card: opposite sides `AB·MC + MB·AC` = diagonals `MA·BC`.
  L3 tags x on MA and MC, `x \cdot 14 = 14x`. L4 `8 \cdot x = 8x`. L5 AC drawn, angles 30°, 30°, 120° in triangle MAC. L6 the triangle cut in half from M, half base `\dfrac{x\sqrt3}{2}`, `AC = x\sqrt3`.
  L7 `14x = 8x + MB \cdot x\sqrt3`. L8 `14 = 8 + MB \cdot \sqrt3`, `MB \cdot \sqrt3 = 6`, `MB = \dfrac{6}{\sqrt3} = 2\sqrt3`, chime. L9 chip "four points on a circle + two equal lengths".
- **traps**: one red card per line. L0 A: MF red. L1 C: a false square at M' with `6 \cdot \dfrac{\sqrt3}{2} = 3\sqrt3`, struck, then 120° at M'. L2 D: `\dfrac{6}{\sqrt3} \cdot 2 = 4\sqrt3` beside `\dfrac{3}{\sqrt3} \cdot 2`.
  L3 E: MC red on the main figure (`MC = 2\sqrt{31} \approx 11.1`), MB green.
- **variant** (55 px/unit, circle centre (620, 470), radius 321 px): A (345, 635), B (345, 305), C (895, 305), M (455, 195), F (455, 305), P (565, 305). L0 tags "6" outside the circle at (262, 470), "10" under BC at (700, 350), square at B.
  L1 ticks on MA and MC, "MB = ?". P and F hidden. **try2**: countdown.
- **variant-answer**: L0 P, rows `CP = 6`, `BP = 10 - 6 = 4`. L1 90° at M, `90° / 2 = 45°` at A, then at B. L2 F, `BF = 2`, `MF = 2`. L3 boxed `MB = 2\sqrt2`, chime. The figure is big enough: no inset.
- **recap**: L0 main figure, triangle MAB copied onto MCP. L1 matching angle arcs, then half the base "3". L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
A √3: MF, the distance from M to line BC · C 3√3: right angle at M instead of 120°, `6 · √3/2` · D 4√3: base 6 not halved, `2 · 6/√3` · E 2√31: MC, not MB.

## Thumb
Chip "AMC 10 Practice", hook **"How Short?"** ("Short?" red). Figure: circle, AB "8", BC "14", 120° at B, M, MB bold red with "?". No P, no F, no MF, no choice row.
Title pairs considered: "Chords 8 and 14 Meet at 120°: Find MB" / "How Short?" (chosen: the problem's own numbers and the words people search); "One Angle, Two Chords: How Long Is MB?" / "Tiny Piece" (runner-up, no numbers);
"8, 14 and 120°: Find the Hidden Chord" / "Guess It First"; "The Copy Trick for Circle Chords" / "How Short?" (gives the method away); "Can You Find MB Without the Radius?" / "8, 14, ?".

## As built (differences)
- Pause scenes show the question card + choices; the countdown is scaled 0.75 and sits in the empty lower half of the circle (try1) or under the card (try2). Choice row wraps to 2 lines (E on the 2nd).
- sol1-finish L5 layout: bars "half of AB" / "MB", `2\sqrt3 \approx 3.46 < 4`, "shorter" pill. 120 deg chip at M uses a small wedge; sol2 rows fade at L7 and the final answer sits at y 480.
- Before the pause the figure is off-scale (`OFF`, MB too long; the hook says so); from sol1 on it is true to scale, shrunk (`SolFig`) to clear the chapter pill.
- Traps C and D strike the wrong premise (angle BMP = 90°, BF = 6), not the arithmetic.
- Choice-A trap uses the inset (MF red); choice-C trap card strikes `90°: 6·√3/2 = 3√3`; D strikes the 6/√3 line.
