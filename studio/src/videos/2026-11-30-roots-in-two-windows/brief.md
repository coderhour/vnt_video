# Builder brief: 2026-11-30-roots-in-two-windows

Question `amc_practice_amc10_mock_test_template:c3-023`. Answer **A = 5/36**. Variant answer **1/12** (= 3/36). 60 lines.
Hook pattern: which is bigger / guess first ("bigger or smaller than one in six?"; it is smaller: 5/36 < 6/36). The hook is closed on sol1-area line 6.
Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />` on recap line index 2.
Title: "Roots in [0,1] and [2,4]? | AMC 10 Quadratic Probability". Thumb hook: **"Bigger Than 1/6?"** (no word shared with the title).
verify.py is the contract: every number below is asserted there.

## Two figures used throughout
**F1, the (a, b) plane** (maths axes, b up). Unit 120 px: `P(a,b) = (120 + 120a, 800 - 120b)`.
Square [0,6]^2 -> (120,800)-(840,80). Grid lines every 1 (faint), tick labels 0..6 at 48 px on both axes, axis names "a" (right end) and "b" (top).
Region Q (green #0cc281 fill 0.35, solid outline): corners (2,0)->(360,800), (4,0)->(600,800), (5,4)->(720,320), (3,2)->(480,560).
Lines (clip to the square), each labelled with its LaTeX at 48 px in its own slot:
- b = 0 (bottom edge, a 2..4 bold)
- b = a - 1 : from (1,0) to (6,5)  -> (240,800)-(840,200)
- b = 2a - 4: from (2,0) to (5,6)  -> (360,800)-(720,80)
- b = 4a - 16: from (4,0) to (5.5,6) -> (600,800)-(780,80)
Not misleading: the four corners are where each pair meets (asserted), (4,3) lies on the edge (3,2)-(5,4) (do NOT mark it as a corner).
Right panel x >= 960 for equation rows (KaTeX >= 48 px, `\dfrac`), ending before x ~ 1880.

**F2, the parabola panel** (right side, x from -0.5 to 5): `X(x) = 1050 + 150x`, `Y(y) = 450 - 80y`.
Example curve y = x^2 - 3.5x + 1.5 (roots 0.5 and 3, min -1.5625 at x = 1.75 -> screen y 575). x-axis at y=450.
Clip the curve to y <= 4 (screen y >= 130; x from -0.4 to about 4.15). f(0)=1.5, f(1)=-1, f(2)=-1.5, f(4)=3.5 (screen y 330, 530, 570, 170).
Windows: shade [0,1] (X 1050..1200) and [2,4] (X 1350..1650) as light purple #7b61ff bands on the axis, labels 0, 1, 2, 4 at 48 px.
Sign dots at x = 0, 1, 2, 4 (green "≥ 0" for 0 and 4 above axis, red "≤ 0" for 1 and 2 below).

## Scenes
- **intro** (frame 0): compact question card top ("a, b random in [0, 6]. One root in [0,1], one in [2,4]?") + F2 curve with both windows shaded. Line 0: big pill "bigger or smaller than 1/6?" with two buttons "bigger" / "smaller" (no answer shown). Line 1: guess buttons pulse.
- **question**: full prompt (KaTeX: $x^2 - ax + b = 0$, $[0,1]$, $[2,4]$, $[0,6]$) up by ~8 s; line 4-5 the 5 choices row: A 5/36, B 1/6, C 7/36, D 1/4, E 5/18 (`\dfrac`).
- **asked**: line 0 draw F1 empty square, label "6 x 6, area 36", one random dot (a,b) appears in it (seeded, e.g. (3.4, 1.3)). Line 1 row: P = area of good points / 36. Line 2 F2 small at right, windows glow.
- **try1**: pause card, Countdown seconds={5}, question visible.
- **sol1-signs** (F2 full): L0 draw the U. L1 shade the part below the axis between the roots (red) and above outside (green). L2 windows highlight, roots at 0.5 and 3 marked. L2-L3 sign dots appear one at a time: f(0) ≥ 0 (L2), f(1) ≤ 0 (L2 end), f(2) ≤ 0 (L3), f(4) ≥ 0 (L3). L4-L5: arrows on the curve "crosses down" inside [0,1], "crosses up" inside [2,4]; both roots get a check mark.
- **sol1-lines** (F2 shrinks right/top, F1 on left): rows on right, one per line:
  L0 $f(0)=b \ge 0$; L1 $1-a+b \le 0 \Rightarrow b \le a-1$; L2 $4-2a+b \le 0 \Rightarrow b \le 2a-4$; L3 $16-4a+b \ge 0 \Rightarrow b \ge 4a-16$.
  Each line draws its F1 line as the row lands (b=0 at L0, a-1 at L1, 2a-4 at L2, 4a-16 at L3), with a small arrow showing the allowed side.
  L4 highlight the "above" pair (b=0, b=4a-16); L5 the "below" pair (b=a-1, b=2a-4). L6 Q fills green; corner labels (2,0), (4,0), (5,4), (3,2) pop in order at 48 px. L7 the 6x6 frame flashes: Q is fully inside.
- **sol1-area** (F1 zoomed on [1,6]x[0,5] is fine, keep the same proportions): L0 dashed box a 2..5, b 0..4, label "3 × 4 = 12". Then cut pieces (red, fade out one by one, label each with its area):
  L1 bottom right triangle (4,0),(5,0),(5,4) "2"; L2 bottom left triangle (2,0),(3,2),(2,2) "1"; L3 rectangle (2,2)-(3,4) "2" then triangle (3,2),(5,4),(3,4) "2".
  L4 row $12 - 2 - 1 - 2 - 2 = 5$. L5 row $P = \dfrac{5}{36}$, Answer A reveal (chime at END of line). L6 compare $\dfrac{5}{36} < \dfrac{6}{36} = \dfrac{1}{6}$, the "smaller" button from the intro lights.
- **sol2**: left: an (r, s) box: r on [0,1] horizontal, s on [2,4] vertical (draw as a small rectangle, own axes labelled r and s). Right: F1 with Q faint.
  L0-L1 row $(x-r)(x-s)=0$; L2 $x^2-(r+s)x+rs$; L3 $a=r+s,\; b=rs$.
  L4 r-s box highlights. L5-L7 corners travel one at a time from the r-s box to F1 (arcing dot + label): (0,2)->(2,0) at L5, (0,4)->(4,0) and (1,4)->(5,4) at L6, (1,2)->(3,2) at L7, each landing exactly on Q's corner. Show the mapping as small rows "0, 2 → 2, 0".
  L8 one edge of the r-s box (r = 0) and its image (bottom edge of Q) glow together; small row $r$ fixed: $b = r(a-r)$, a straight line.
  L9 whole r-s box morphs/glows into Q, "area 5 → 5/36". L10 tip pill "windows for the roots given → move the corners".
- **traps** (F1 with Q): trap cards with sums:
  L0-L1 Choice B: add red triangle (1,0),(2,0),(3,2) [(240,800),(360,800),(480,560)]; card "5 + 1 = 6 → 6/36 = 1/6". Show b = 2a - 4 crossed out.
  L2 Choice C: the four cut pieces from sol1-area reappear in red; card "2 + 1 + 2 + 2 = 7 → 7/36".
  L3 Choice D: diagonal (2,0)-(5,4) splits Q into triangle (2,0),(4,0),(5,4) "4" and sliver (2,0),(5,4),(3,2) "1"; card "4 + 4 + 1 = 9 → 9/36 = 1/4".
  L4 Choice E: card "shoelace sum 10, forgot × 1/2 → 10/36 = 5/18".
- **variant**: card "a, b random in [0, 6]. One root in [0,1], one in [3,4]. Probability?" with a small F2 (windows [0,1], [3,4]).
- **try2**: pause card, Countdown seconds={5}.
- **variant-answer** (F1 again): L0 corners (0,3)->(3,0), (0,4)->(4,0); L1 (1,4)->(5,4), (1,3)->(4,3). Region V = (3,0),(4,0),(5,4),(4,3) green.
  L2 vertical cut at a = 4 from (4,0) to (4,3), side labelled "3". L3 two triangles (3,0),(4,0),(4,3) and (4,0),(4,3),(5,4), each "width 1 → 3/2", row $\tfrac32+\tfrac32=3$ (use \dfrac). L4 row $\dfrac{3}{36} = \dfrac{1}{12}$, chime at line end.
  Check: (4,3) here IS a corner (unlike the main problem); V screen coords (480,800),(600,800),(720,320),(600,440).
- **recap**: key-idea card: "U-shaped curve: check the sign at each window's ends" + mini F1 with Q. L2 SignOff.

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 10 Practice". Hook "Bigger Than 1/6?" at 96 px (the "1/6" in red #ef4343). Figure: big F2 parabola crossing the x-axis, both windows [0,1] and [2,4] shaded purple and labelled, a "?" over each root. No answer, no choices, no 5/36.
