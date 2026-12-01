# Builder brief: 2026-11-30-heptagon-diagonals

Question `amc_practice_amc10_geometry_template:c1-622`: regular heptagon ABCDEFG, find AB/AC + AB/AD. Answer **E, 1**.
Hook pattern: trap-first (AC treated as two sides glued together → 1/2). Sign-off: "Keep exploring!" (`SignOff text="Keep exploring!"` on recap line 3).
Names used throughout (on screen + voice): side = **s**, AC = **x** (short diagonal), AD = **y** (long diagonal), P = AD ∩ CG.
One **slice** = 180/7 degrees. Lines: 60. Run `verify.py` (all asserts pass).

## Figure (same heptagon for the whole video)
Bank figure coordinates (y down): A(115,0) B(22.8,44.4) C(0,144.2) D(63.8,224.2) E(166.2,224.2) F(230,144.2) G(207.2,44.4).
Stage mapping suggestion: (x·3.0 + 200, y·3.0 + 110) → A(545,110) B(268,243) C(200,543) D(391,783) E(699,783) F(890,543) G(822,243).
Labels outside the polygon, ≥ 48 px; keep D/E labels above y ≈ 860. Right panel (x ≥ 1000) for equation rows (KaTeX, `\dfrac`).
P = AD ∩ CG at bank (92.2, 99.8) → stage ≈ (477,409); AP/AD = 0.445 (P is a bit before the middle of AD, nearer A). Checked: nothing in this
figure looks accidentally perpendicular (angle APG = 2 slices ≈ 51°). Don't say or draw that CG ∥ AB (true but unused).
Colours: AC (x) secondary #7b61ff, AD (y) primary #0cc281, sides s in text colour / orange accent when highlighted; traps #ef4343.

## Scenes
- **intro** (figure from frame 0, AC and AD drawn). L0: highlight AC; ghost-draw the walk A→B→C (sides AB, BC) next to it, "= 2 sides?" in red. L1: show "AB/AC = 1/2 ?" with a red ✗ stamp on "It's NOT!". Never show the answer.
- **question**: L0 "Hi, I'm Vantee." L1: question card (prompt text, KaTeX) + figure; tick marks on all 7 sides on "seven equal sides", angle arcs at corners on "seven equal angles". L2: draw/glow AC then AD; show `\dfrac{AB}{AC}+\dfrac{AB}{AD}`. L3: choice row A 1/3, B 1/2, C 2/3, D 3/4, E 1 (Choices with Tex).
- **asked**: L0 label every side "s" (or a few sides + ticks). L1 label AC "x" (purple), AD "y" (green). L2 goal row `\dfrac{s}{x}+\dfrac{s}{y}` boxed.
- **try1** pause: `<Countdown seconds={5}>`, figure + goal visible.
- **sol1-slices** (chapter "Solution 1: angle slices"): L0 row "angle sum (7−2)·180° = 900°", "each corner = 900°/7". L1 define "1 slice = 180°/7"; "corner = 5 slices" (5·180/7 = 900/7). L2 highlight triangle ABC (fill light), angle B marked "5", text "triangle = 7 slices". L3 base angles at A and C marked "1" each (7−5 = 2, split 1+1). L4 draw the circumcircle faintly through all 7 corners. L5: at corner A, draw all 4 diagonals AC, AD, AE, AF faintly and mark 5 equal slice arcs; each side's slice is "1".
- **sol1-cut**: L0 draw CG (new colour), mark point P. L1 shade triangle AGP; at A mark 3-slice arc and highlight sides DE, EF, FG (the arc it "sees"); "3". L2 at G mark 2-slice arc, highlight sides AB, BC; "2". L3 at P mark "7 − 5 = 2"; equal-angle marks at G and P. L4 tick AP and AG as equal, label AP = s. L5 shade triangle CPD: angle D "2" (sees AB, BC), angle C "3" (sees DE, EF, FG), P "2". L6 tick CP = CD = s.
- **sol1-similar**: L0 highlight triangle CPD alone: top C "3", legs CP, CD "s", base PD "?". L1 draw/shade triangle ACE (CE new segment): top C "3", legs CA, CE "x". L2 base AE "y". Good visual: slide a copy of triangle CPD next to ACE (scaled) on the right panel to show "same shape". L3 row `\dfrac{PD}{s}=\dfrac{y}{x}`. L4 row `PD=\dfrac{sy}{x}`. L5 on AD: brace AP = s and PD = sy/x, whole AD = y. L6 row `s+\dfrac{sy}{x}=y`. L7 row `\dfrac{s}{y}+\dfrac{s}{x}=1`. L8 Answer reveal "E: 1" (chime at line end), strong motion beat here.
- **sol2** (chapter "Solution 2: Ptolemy's theorem"): L0 title "Ptolemy's theorem". L1–L2 generic cyclic quadrilateral card: diagonals product = sum of opposite-side products (`d_1 d_2 = ac + bd`-style picture with colours, no letter clash: use coloured segments rather than letters). L3 back to the heptagon: fade others, outline quadrilateral ACDE on the circle. L4 label sides AC = x, CD = s, DE = s, EA = y. L5 draw diagonals AD = y, CE = x. L6 row `y\cdot x = x\cdot s + s\cdot y`. L7 row `1=\dfrac{s}{y}+\dfrac{s}{x}` (divide by xy), "1 again!" (green check). L8 "When would you pick this one?" card.
- **traps** (chapter "Common traps"): L0 AC vs path A→B→C: show AC shorter than the two-side walk. L1 `\dfrac{s}{x} > \dfrac{1}{2}`. L2 AD vs path A→B→C→D; `\dfrac{s}{y} > \dfrac{1}{3}`. L3 `\dfrac{s}{x}+\dfrac{s}{y} > \dfrac12+\dfrac13=\dfrac56`. Trap cards: L4 B 1/2 (red, "AC = 2s and only one fraction"), L5 A 1/3 ("AD = 3s, s/y alone"), L6 C 2/3 and D 3/4 with "< 5/6" (2/3 = 4/6, 3/4 = 4.5/6, both below 5/6), L7 E 1 > 5/6 green. Optional number line 0…1 with 5/6 marked and the choices as dots: only 1 is right of 5/6.
- **variant** (chapter "Your turn: a variant"): L0 same heptagon, every side labelled 2. L1 goal `AC^2 - 2\cdot AD = ?`.
- **try2** pause: Countdown 5, variant card visible.
- **variant-answer** (chapter "Variant: the answer"): L0 outline quadrilateral ABCD. L1 diagonals AC and BD (both short diagonals, same colour), `AC\cdot BD = AC^2`. L2 `AB\cdot CD = 2\cdot 2`, `BC\cdot DA = 2\cdot AD`. L3 `AC^2 = 4 + 2\cdot AD`. L4 `AC^2 - 2\cdot AD = 4`, answer badge "4" (chime at line end).
- **recap** (chapter "Recap"): L0 key idea card "Measure angles in slices; hunt for equal angles" with the slice fan at a corner. L1 two mini icons: isosceles triangle (two equal angles → two equal sides), similar triangles pair. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Numbers for checks (on screen only if needed, never spoken)
s/x ≈ 0.555, s/y ≈ 0.445 (unit circumradius: s ≈ 0.868, x ≈ 1.564, y ≈ 1.950). Variant with s = 2: AC ≈ 3.604, AD ≈ 4.494, AC² − 2AD = 4.

## Thumb
Chip "AMC 10 Practice". Hook (96 px, red): **"Two Sides Long?"** — figure: the big heptagon with AC glowing purple and a dashed red walk A→B→C beside it, AD drawn faintly. No answer, no choice row.
Title: "Heptagon Puzzle: AB/AC + AB/AD = ? | AMC 10 Geometry" (thumb shares no key word).
