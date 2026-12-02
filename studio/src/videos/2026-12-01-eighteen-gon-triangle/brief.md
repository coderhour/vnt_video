# Builder brief: 2026-12-01-eighteen-gon-triangle

Question `amc_practice_amc10_geometry_template:c2-073`. Answer **C = 70°** (triangle angles 50°, 60°, 70°).
Hook pattern: trap-first (trap = choice E, 110°, the outside partner of 70°). Sign-off: `<SignOff text="You have got this!" />` on recap line 2.
60 lines. `verify.py` asserts every number below. Duplicate note: `2026-11-18-dodecagon-diagonals` (AMC 8) uses rim angles for ONE
crossing of a 12-gon; this one is a step up (three lines, angle + partner, 180° pick, label-sum method), so it is not a numbers-only copy.

## Main figure (math coords, unit circle, y UP; flip y for screen)
Regular 18-gon on its circumcircle, A1 at the TOP, labels going CLOCKWISE. A_k at angle 90° − 20°(k−1).
Suggested: centre (520, 450) px, R = 360 px. Draw the circle faint, the 18-gon outline, small dots at all 18 corners,
labels only where needed (A1, A2, A4, A6, A11, A16 always; others small/faint or on demand) ≥ 48 px, outside the circle.
- A1 (0, 1), A2 (0.342, 0.940), A4 (0.866, 0.5), A5 (0.643, 0.766), A6 (0.985, −0.174), A11 (−0.342, −0.940), A16 (−0.866, 0.5)
- Line colours (keep all video): L1 = A1A6 primary #0cc281, L2 = A2A11 secondary #7b61ff, L3 = A4A16 amber.
  Draw the full LINES slightly past the circle (they are lines through the diagonals).
- Triangle corners (all inside the circle):
  X12 = L1∩L2 = (0.254, 0.697) angle 60°; X13 = L1∩L3 = (0.420, 0.500) angle 50°; X23 = L2∩L3 = (0.182, 0.500) angle 70°.
  L3 (A4A16) is exactly horizontal (y = 0.5). The triangle is only ~0.24 R wide (~90 px), so show it in a ZOOM INSET
  (×3 to ×4, right side of the stage) with the three angle arcs; keep the small triangle shaded on the main figure too.
- Not misleading: drawn to scale, no right angles anywhere (angles 50/60/70), triangle visibly scalene.

## Scenes
- **intro** (figure on screen from frame 0, three lines drawn, tiny triangle shaded, zoom inset up):
  L1 red trap card `110° ✗`. L2: in the inset, the 110° angle at X23 (the angle beside the triangle, between L2 and L3, outside) flashes red;
  then the inside 70° corner gets a "?" (do NOT write 70).
- **question**: L1 name line. L2–L5 question card (right panel): "Regular 18-gon, corners A₁ … A₁₈ in order"; on L3 labels sweep
  A1 → A18 clockwise; on L4 the three lines draw in turn, each as its diagonal name is spoken (L1 green, L2 purple, L3 amber);
  L5 triangle shades, "largest angle = ?". L6–L7 choice chips 50°, 60°, 70°, 80°, 110° in reading order.
- **asked**: L1 the 18 arcs flash around the circle (alternate tints), chip "18 equal arcs". L2 the three triangle corners pulse in the inset; goal chip "largest angle = ?".
- **try1**: PauseCard 5 s, figure + choices visible.
- **sol1-rim**: L1 circle brightens. L2 row `360° ÷ 18 = 20°` and one arc A1→A2 labelled "20°". L3 (rim fact) a generic inscribed angle:
  corner at some other vertex (e.g. A10) looking at arc A1A2, label "½ arc". L4 that angle labelled `10°`, row `one step → 10° at the rim`.
- **sol1-rule**: dim L3. L1 mark P = X12 (0.254, 0.697), label P. L2 shade triangle P–A2–A6 (P lies between A1 and A6, and between A2 and A11);
  arc A1A2 highlighted, angle at A6 (between A6A1 and A6A2) labelled `10°`. L3 arc A6→A11 (5 steps, 100°) highlighted, angle at A2
  (between A2A6 and A2A11) labelled `50°`. L4 angle A1–P–A2 at P (the exterior angle, = triangle's corner) labelled `10° + 50° = 60°`.
  L5 rule card: `angle = ½ (arc₁ + arc₂)`. L6 row `½ (20° + 100°) = 60°`; arcs A1A2 and A6A11 glow together.
- **sol1-more**: L1 highlight L1 + L3, crossing X13. L2 arcs A4→A6 (40°) and A16→A1 (60°) glow, labelled. L3 row `½(40°+60°) = 50°`,
  the 50° corner at X13 marked in the inset. L4 highlight L2 + L3, crossing X23; arcs A2→A4 (40°) and A11→A16 (100°) glow.
  L5 row `½(40°+100°) = 70°`, corner at X23 marked (inset). (60° at X12 from before stays marked.)
- **sol1-pick**: L1 at X23 in the inset show both angles 70° and 110° (straight-line pair, `70° + 110° = 180°`).
  L2–L3 three pair chips: `60° / 120°`, `50° / 130°`, `70° / 110°`; L3 row `angles sum = 180°`.
  L4 red row `110° + 50° + 60° = 220° ✗`. L5 green row `60° + 50° + 70° = 180° ✓`, Answer badge **C 70°** with chime at line END.
- **sol2**: L1 labels show their numbers; row "add the labels". L2 chord A2A5 drawn (grey) beside A1A6; arrows step both ends inward one vertex.
  L3 the mirror line (diameter through the midpoint of arc A3A4, i.e. angle 90° − 50° = 40°) drawn dashed; both chords marked perpendicular to it (ladder rungs).
  L4 rows `1 + 6 = 7`, `2 + 5 = 7`. L5 keep A1, move A6 → A7 (step, not tween: chord jumps from A1A6 to A1A7, ghost of old).
  L6 the 10° angle at A1 between A1A6 and A1A7 marked (rim angle on arc A6A7). L7 rule card `+1 in sum → turn 10°`.
  L8 sum tags on the three lines: L1 "7", L2 "13", L3 "20". L9 `13 − 7 = 6 → 60°`. L10 `20 − 13 = 7 → 70°`.
  L11 `20 − 7 = 13 → 130° → partner 50°`. L12 inset with 50°, 60°, 70°; tip card "many lines in one polygon → add labels".
- **traps** (red trap cards, each with its sum):
  - E: `110° = 180° − 70°` — inset shows 110° outside the triangle at X23; row `110° + 50° + 60° = 220° ≠ 180°`.
  - A, B: `50°` and `60°` — real corners (highlight them in the inset), "not the largest".
  - D: `80°` — list of every angle the three lines make: `50°, 60°, 70°` / `110°, 120°, 130°`, then `80°?` crossed out ("not there").
- **variant**: replace with a regular 12-gon, same centre/radius, A1 top, clockwise, A_k at angle 90° − 30°(k−1).
  A1 (0, 1), A2 (0.5, 0.866), A3 (0.866, 0.5), A5 (0.866, −0.5), A9 (−0.866, −0.5), A11 (−0.866, 0.5).
  Lines A1A5 (green), A2A9 (purple), A3A11 (amber, horizontal y = 0.5). Triangle corners:
  A1A5∩A2A9 = (0.232, 0.598) angle 75°; A1A5∩A3A11 = (0.289, 0.5) angle 60°; A2A9∩A3A11 = (0.134, 0.5) angle 45°.
  L2 lines draw in turn; "largest angle = ?". try2 PauseCard 5 s (no angle values shown).
- **variant-answer**: L1 `360° ÷ 12 = 30°`, `one step → 15°`. L2 sum tags `1+5 = 6`, `2+9 = 11`, `3+11 = 14`.
  L3 `11 − 6 = 5 → 75°`, `14 − 11 = 3 → 45°`, `14 − 6 = 8 → 120°`. L4 `120° → partner 60°`, `75° + 45° + 60° = 180° ✓`.
  L5 green `75°` badge, chime at line end; corners labelled in a zoom inset.
- **recap**: L1 card `crossing chords: ½(arc + arc)` + `keep the three that sum to 180°` (small 18-gon figure). L2 SignOff "You have got this!".

## Thumb
Chip "AMC 10 Practice"; hook **"Biggest Angle?"** (96 px). Figure: the 18-gon big on the right with the three coloured lines and the
small triangle shaded, plus a zoomed copy of the triangle with a "?" at each corner (no numbers). No answer, no choices, no 110.
Title/thumb pairs considered:
1. "18-Gon Diagonals: It's Not 110°! | AMC 10 Geometry" / "Biggest Angle?"  <- chosen
2. "Think It's 110°? 18-Gon Triangle | AMC 10 Geometry" / "Inside or Outside?"
3. "18 Sides, 3 Diagonals, 1 Triangle | AMC 10 Geometry" / "Which Angle Wins?"
4. "The 18-Gon Triangle Trap | AMC 10 Geometry" / "Spot the Biggest?"
5. "Three Lines in an 18-Gon: Largest Angle? | AMC 10 Geometry" / "Not 110°!"
#1 wins: the problem's number + "diagonals" (search words) + the named trap in ~33 chars; #2 leads with the trap too but buries "diagonals".
