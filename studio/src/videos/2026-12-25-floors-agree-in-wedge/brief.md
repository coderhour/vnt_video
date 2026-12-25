# Builder brief: 2026-12-25-floors-agree-in-wedge

Question: `amc_practice_amc10_counting_template:c3-007` (AMC 10, level 4).
Prompt: Two real numbers \(x\) and \(y\) are chosen independently and uniformly at random from the interval \([0, 1]\). (Here \(\lfloor t \rfloor\) is the greatest integer less than or equal to \(t\).) What is the probability that \(\lfloor 2x + 2y \rfloor = \lfloor 2x \rfloor + \lfloor 2y \rfloor\) and \(\frac{1}{2}x \le y \le 2x\)?
Core trick: cut the unit square into four half-size squares; in each, the floor rule is the lower-left right triangle (leftovers sum < 1); intersect with the wedge between y = x/2 and y = 2x.

Answer **5/24 (choice B)**. Choices: A 1/8, B 5/24, C 1/4, D 7/24, E 1/2. Variant (x/3 ≤ y ≤ 3x): **13/48**.
Hook pattern: **trap-first** (1/4 = 1/2 × 1/2; paid off in traps L0–L1). Contract: `narration.json` + `verify.py`.
Lines are 0-based (L0 = first line of a scene). Captions use digits (`caption_digits`) plus the overrides in `captions`.
Bank note: the `choice_notes` sum for D, (1/8)(1/3+1/3+1/3+1), equals 1/4, not 7/24. Do not use it; the script uses 7/24 = 1/2 − 5/24 (wedge spots that break the floor rule).

## Global look
- **Map** (main figure): unit square, y goes UP. Side 660 px, X = 170 + 660x, Y = 790 − 660y. Axes "x", "y", ticks 0, 1/2, 1. Right panel for equations x 960–1800, rows from y = 170.
- Colours: floor-rule triangles purple #7b61ff at low opacity; wedge = pale amber tint with solid amber edge lines; winning overlap = solid green #0cc281; losing spots grey, red only on a trap card or a fail mark.
- Steep line y = 2x runs (0,0) to (1/2,1). Gentle line y = x/2 runs (0,0) to (1,1/2). "Long side" = hypotenuse: x + y = 1/2 (bottom left), x + y = 1 (bottom right and top left), x + y = 3/2 (top right).
- Floor-rule triangles (corner at the lower left of each small square, legs 1/2):
  BL (0,0),(1/2,0),(0,1/2); BR (1/2,0),(1,0),(1/2,1/2); TL (0,1/2),(1/2,1/2),(0,1); TR (1/2,1/2),(1,1/2),(1/2,1).
- Winning pieces:
  BL (0,0),(1/3,1/6),(1/6,1/3) = 1/24; BR (1/2,1/4),(2/3,1/3),(1/2,1/2) = 1/48; TL (1/4,1/2),(1/2,1/2),(1/3,2/3) = 1/48; TR = the whole triangle = 1/8.
- Zoom: for sol1-bottomleft and sol1-sides scale the active triangle up (about 2x) in the same axes; keep a small full map in a corner with the active triangle outlined. Never rotate the figure.
- Maths >= 48 px, `\dfrac`. Stage above y = 860. No decimals on screen except the money amounts.

## Never show X before Y
- 5/24, or a highlighted choice B: not before sol1-total L2. The plain choice row in question/try1 is fine.
- The four purple triangles, or the cut lines at 1/2: not before sol1-map (cut at L2, first triangle L4, the rest L5).
- Green overlap pieces: BL not before sol1-bottomleft L4, BR sol1-sides L0 (outline only, area at L4), TL sol1-sides L5, TR sol1-total L0.
- "leftovers < 1" as a rule: not before sol1-leftovers L2. In `asked` show only the money sums and a check or a cross.
- 13/48, or any variant piece: not before variant-sol.
- The intro and question figures show the square and the wedge only (they are given in the question).

## Scenes
- **intro** (frame 0: the map with the wedge tinted, no triangles): beside it `\dfrac12\times\dfrac12=\dfrac14`; the 1/4 gets a red cross on "wrong", then the wedge edges glow on "this picture".
- **question**: full prompt card up from L0 with a small map (square, wedge). L0 highlight "x and y", "[0,1]". L1 side card `\lfloor 2.7\rfloor = 2`, labelled "round down". L2 Mark sweep on `\lfloor 2x+2y\rfloor=\lfloor 2x\rfloor+\lfloor 2y\rfloor`.
  L3 Mark sweep on `\tfrac12x\le y\le 2x`; choice row A–E appears after "both?". L4 name line, nothing new.
- **asked**: two rule chips stay on top, "goal: BOTH". L0 `2x`, `2y` become price tags. L1 row `\$1.30+\$1.40=\$2.70`, floors 1, 1 and 2, `1+1=2` green check. L2 row `\$0.80+\$0.60=\$1.40`, floors 0, 0 and 1, `0+0\ne1` red cross.
  (Both pairs also obey the second rule: x = 0.65, y = 0.70 and x = 0.40, y = 0.30. No need to show it.)
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-leftovers**: the same two money rows; whole dollars fade, cents stay. L0 bar 30 + 40 = 70 under a 1-dollar mark, green check. L1 bar 80 + 60 = 140 crosses the mark, red cross. L2 rule card `\text{leftover}+\text{leftover}<1`.
- **sol1-map**: L0 empty square, axes, one sample dot at (0.65, 0.70) with dashed lines to both axes, then a few seeded dots. L1 dots fade, "area = 1", "chance = winning area". L2 cut lines x = 1/2 and y = 1/2, note `2\cdot\tfrac12=1`.
  L3 bottom-left square glows, `\lfloor2x\rfloor=0,\ \lfloor2y\rfloor=0`, "leftovers: 2x and 2y". L4 `2x+2y<1`, then `x+y<\dfrac12`; long side draws from (1/2,0) to (0,1/2), triangle fills purple.
  L5 small corner arrows restart in each square (e.g. bottom right: x measured from 1/2); slide ONE purple triangle to the other three spots, right, up, and diagonal, leaving copies. L6 legs marked 1/2, `\dfrac12\cdot\dfrac12\cdot\dfrac12=\dfrac18`.
- **sol1-wedge**: triangles stay pale. L0 steep line draws, label `y=2x`, region above it greys. L1 gentle line draws, label `y=\tfrac12x`, region below it greys. L2 wedge tinted; overlap edges pulse, areas not filled green yet.
- **sol1-bottomleft** (zoom on BL): L0 labels `y=2x`, `x+y=\dfrac12`. L1 rows `x+2x=\dfrac12`, `3x=\dfrac12`, `x=\dfrac16`; dot at (1/6,1/3) with a drop line to the x axis. L2 the diagonal mirror y = x flashes, dot at (1/3,1/6), "mirror": `y=\dfrac16,\ x=\dfrac26`.
  L3 drop lines at x = 1/6, 2/6, 3/6; three equal tick marks on the long side. L4 (**aha beat**) three triangles from the corner (0,0) tinted, shared height drawn from (0,0) to (1/4,1/4), square mark; middle one turns green, `\dfrac13`.
- **sol1-sides** (zoom on BR): L0 gentle line crosses, piece above it outlined green; the steep line is not in this triangle. L1 point (1/2,1/4), `y=\dfrac12\cdot\dfrac12=\dfrac14`. L2 rows `x+y=1`, `2y+y=1`, `3y=1`, `y=\dfrac13,\ x=\dfrac23`, dot at (2/3,1/3).
  L3 base = the VERTICAL side from (1/2,1/4) to (1/2,1/2), `\dfrac12-\dfrac14=\dfrac14`; height = HORIZONTAL segment at y = 1/3 from x = 1/2 to 2/3, `\dfrac23-\dfrac12`. L4 `=\dfrac16`, `\dfrac12\cdot\dfrac14\cdot\dfrac16=\dfrac1{48}`, then `\dfrac1{48}=\dfrac16\cdot\dfrac18`.
  L5 back to the full map, mirror y = x flashes, TL piece fills green, `\dfrac16`.
- **sol1-total** (full map): L0 dots on (1,1/2) on the gentle line and (1/2,1) on the steep line, third corner (1/2,1/2) between the lines, TR fills green, `1`. L1 one label per triangle, `\dfrac13+\dfrac16+\dfrac16+1=\dfrac53` (small in-between row `\dfrac26+\dfrac16+\dfrac16+\dfrac66=\dfrac{10}6`). L2 `\dfrac53\times\dfrac18=\dfrac5{24}`, choice B green, chime at END of the line.
- **sol2-grid**: same map redrawn as a 6 x 6 grid (110 px per box), axes 0–6. Points double-check: BL (0,0),(2,1),(1,2); BR (3,1.5),(4,2),(3,3); TL (1.5,3),(3,3),(2,4); TR (3,3),(6,3),(3,6).
  L0 "36 boxes". L1 2 x 2 square around the BL piece; the corners cut off are (0,0),(0,2),(1,2) = 1, (0,0),(2,0),(2,1) = 1, (1,2),(2,2),(2,1) = 1/2; `4-1-1-\dfrac12=1\dfrac12`. L2 BR: vertical base 1.5 to 3, height 1, `\dfrac12\cdot1\dfrac12\cdot1=\dfrac34`, "x 2" for its twin TL.
  L3 `\dfrac12\cdot3\cdot3=4\dfrac12`. L4 `1\dfrac12+\dfrac34+\dfrac34+4\dfrac12=7\dfrac12`, `\dfrac{7\frac12}{36}=\dfrac{15}{72}=\dfrac5{24}` (chime at END). L5 two cards "Triangle parts" / "Grid".
- **traps** (red cards, small map on each): L0 C: two mini maps, floor rule `4\times\dfrac18=\dfrac12` and wedge `1-\dfrac14-\dfrac14=\dfrac12`, then `\dfrac12\times\dfrac12=\dfrac14`. L1 wedge only: green part `\dfrac5{24}` of `\dfrac{12}{24}`, "5 out of 12, less than half".
  L2 E: `4\times\dfrac18=\dfrac12`, no wedge; A: only TR filled, `\dfrac18`. L3 D: the wedge minus the green pieces filled red, `\dfrac12-\dfrac5{24}=\dfrac7{24}`.
- **variant**: prompt card "Two numbers x and y are chosen independently and at random from 0 to 1. What is the probability that `\lfloor 2x+2y\rfloor=\lfloor 2x\rfloor+\lfloor 2y\rfloor` and `\tfrac13x\le y\le 3x`?"; 1/3 and 3 marked as changed; map with the new wedge only: lines (0,0)–(1/3,1) and (0,0)–(1,1/3).
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol**: BL piece (0,0),(3/8,1/8),(1/8,3/8); BR piece (1/2,1/6),(3/4,1/4),(1/2,1/2); TL piece (1/6,1/2),(1/2,1/2),(1/4,3/4); TR whole.
  L0 `x+3x=\dfrac12`, `4x=\dfrac12`, `x=\dfrac18`; the mirror gives `\dfrac38`; ticks at 1/8, 3/8 and 4/8. L1 `\dfrac38-\dfrac18=\dfrac28`, half of `\dfrac48`; `\dfrac12\cdot\dfrac18=\dfrac1{16}`.
  L2 rows `\dfrac12-\dfrac16=\dfrac13`; `3y+y=1`, `x=\dfrac34`, `\dfrac34-\dfrac12=\dfrac14`; `\dfrac12\cdot\dfrac13\cdot\dfrac14=\dfrac1{24}`. L3 TL `\dfrac1{24}`, TR `\dfrac18`. L4 `\dfrac{3+2+2+6}{48}=\dfrac{13}{48}`, chime at END.
- **recap**: L0 purple triangles slide onto the amber wedge, the overlap turns green, `\dfrac5{24}`. L1 card `\text{leftovers}<1`, one small square with its purple triangle. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Both Rules Hold?"** ("Hold?" in red). Figure: the big unit square with the wedge tinted and a few seeded dots, one large dot with "?" in the wedge. No cut lines, no purple triangles, no fraction, no choice row.

## Title / thumb pairs considered
1. **"Round Down First or Last: Same Sum? | AMC 10 Probability" + "Both Rules Hold?"** (chosen)
2. "Two Random Numbers, Two Rules | AMC 10 Probability" + "Do Both Work?"
3. "Can a Floor Rule Beat the Odds? | AMC 10 Probability" + "Land in the Wedge"
4. "Half Times Half: Is It That Simple? | AMC 10 Probability" + "Both Rules Hold?"
5. "Drop the Cents, Then Add: Same? | AMC 10 Probability" + "Lost a Dollar?"
#1 beats #2: it states a question a viewer can test in their head, and #2 is already the title of an AMC 8 video.
Query test: "AMC 10 floor function probability", "geometric probability unit square", "random x and y from 0 to 1": all in the title or the first 3 description lines.
