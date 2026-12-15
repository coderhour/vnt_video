# Builder brief: 2026-12-15-cube-corners-three-colors

Question `amc_practice_amc10_counting_template:c2-060` (AMC 10, level 5): paint each of a cube's 12 edges red, white or blue so the
3 edges at every corner are all the same color or all different. Turns count as different. Choices A 3, B 24, C 81, D 243, E 729.
Answer **243 (D)**. `verify.py` asserts every number (brute force over all 3^12 = 531441 paintings, the sum rule, the free/forced
walk and its worked example, the checkerboard sums, every trap, the hexagonal-prism variant 2187 by backtracking).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **surprise** ("One corner always checks itself."). Sign-off: "Keep that pencil moving!" (`SignOff text="Keep that pencil moving!"`).
Title: "Think It's 81? 3-Color Cube Edges | AMC 10 Counting". Thumb hook: **"Same, or All Different?"**. 58 narration lines.
Related, not a duplicate: `2026-12-15-cube-edges-even-red` (2-color parity version, same 5 free edges). Reuse its cube projection
so the two look like a pair, but this video's star is the colors-as-numbers trick and the dark/light corner proof.

Title choice: 5 pairs considered ("The Cube Corner That Checks Itself" / "Think It's 81?"; "3 Colors on a Cube's 12 Edges" /
"Same or Different?"; "Paint 12 Cube Edges in 3 Colors" / "Think It's 81?"; "Red, White, Blue Cube Edges: Think It's 81?" (61, too
long); "Think It's 81? 3-Color Cube Edges" / "Same, or All Different?"). The winner leads with a real tempting choice and a
number; the runner-up "Checks Itself" is vaguer in the feed. Thumb hook shares no word with the title.

## Global rules
- Never show "243", "3⁵" as a result, a green badge on choice D, or a "5 free → 3⁵" row before `sol2-answer` L2.
  `sol1-last` L2 may show "5 free edges → 1 painting each?" with a "?" but NO 3⁵ or 243.
- The intro shows NO choice values and no count.
- Variant answer 2187 / 3⁷ must not appear before `variant-answer` L3. No choice row in the variant.
- Edge colors: red `#e8413c`, blue `#2f6fe4`, white = white stroke 14 with a `#333333` outline (draw a 18-px dark stroke under a
  14-px white stroke) so white reads on the light background; uncolored edge = light grey `#c8ccd2`, stroke 8, dashed 14/10.
  Use the word labels R / W / B nowhere; the colors carry it (captions say the words).
- Traps: trap cards with a red ✗ stamp (error `#ef4343`), correct `#21c45d`, "free" edges with a primary `#0cc281` glow halo,
  "forced" tag/number in secondary purple `#7b61ff`.
- Corner check badge: a small round badge at a corner, green ✓ for all-same or all-different, red ✗ for "two and one". Use it
  wherever the narration checks a corner.
- Dark/light corners (sol2-checker on): dark = filled `#333333` dot r 16, light = white dot r 16 with `#333333` ring. Never call
  them black/white on screen (white is an edge color).
- Keep the stage above y ≈ 860; math ≥ 48 px (use `\dfrac` if any fraction); rows end before x ≈ 1880.

## The cube figure (shared helper, everywhere)
Same oblique wireframe as the sibling: `P(x, y, z) = (420 + 320x + 150y, 760 − 110y − 320z)`, x left 0 / right 1, y front 0 /
back 1, z bottom 0 / top 1. Corners: (0,0,0)=(420,760) (1,0,0)=(740,760) (0,1,0)=(570,650) (1,1,0)=(890,650) (0,0,1)=(420,440)
(1,0,1)=(740,440) (0,1,1)=(570,330) (1,1,1)=(890,330). All 12 edges solid (no hidden dashing for painted edges). Checked: no
two corners coincide, no edge passes through a corner; the two plain crossings ((740,650) and (570,440)) get NO dot; corner dots
only at real corners. Names in the script: front = big lower-left square; "front left / front right / back left / back right"
top corners = (0,0,1) / (1,0,1) / (0,1,1) / (1,1,1); bottom corners same with z = 0. Edge names:
TF (0,0,1)–(1,0,1), TR (1,0,1)–(1,1,1), TB (0,1,1)–(1,1,1), TL (0,0,1)–(0,1,1); BF (0,0,0)–(1,0,0), BR (1,0,0)–(1,1,0),
BB (0,1,0)–(1,1,0), BL (0,0,0)–(0,1,0); verticals V_FL (x0,y0), V_FR (x1,y0), V_BR (x1,y1), V_BL (x0,y1).
Right half (x 1000–1880) = text / equation panel. Scale about the cube centre (655, 545) for small copies.

**The worked example (verified in verify.py, used from sol1-free to sol2-checker):**
free: TF red, TR white, TB white, TL blue, BF white. forced: V_FL white, V_FR blue, V_BR white, V_BL red, BL white, BB blue,
BR red. Corners: (1,1,1) top back right = W,W,W same; (0,0,0) front-left bottom = W,W,W same; all six others all-different.
Last corner (1,0,0) = BF white, BR red, V_FR blue (all different). Numbers (red 0, white 1, blue 2): every corner sums to 3;
dark corners (0,0,0),(1,1,0),(1,0,1),(0,1,1) → 3+3+3+3 = 12; light corners (1,0,0),(0,1,0),(0,0,1),(1,1,1) → 12; edge total 12.
The last corner (1,0,0) is LIGHT.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Cube from frame 0, fully painted with the worked example. L0: the 7 corners other than
(1,0,0) get green ✓ badges one by one, then (1,0,0) is ringed with a pulsing "?" which flips to a green ✓ by itself (small
"checks itself!" tag). L1: a big "?" chip on the right "How?". No choices, no count.

**question**: cube left, all edges grey-dashed; question card on the right by ~8 s (prompt text). L0 = shared name line.
L1: the 12 edges flash once in turn (counter "12"), then three paint swatches red / white / blue. L2: zoom ring on corner (0,0,1),
its 3 edges pulse. L3: small turn arrow around the cube + text "turns count as different". L4/L5: choice row A 3 · B 24 · C 81 ·
D 243 · E 729, each chip highlights as read (neutral colors).

**asked**: one corner enlarged in an inset (3 edges from one dot). L0: two insets: red-red-red ✓ "all same", red-white-blue ✓ "all
different". L1: third inset red-red-white ✗ (red badge) "two + one". L2: small cube with a turn arrow, tag "a turned copy = new
painting".

**try1** (pause, hold 5, `<Countdown seconds={5}>`): question card + choice row + cube.

**sol1-rule** (chapter "Solution 1: free and forced"). L0: title chip "free first, then forced". L1: corner inset with two edges colored
and the third "?". L2: two rows of insets: (white, white, ?) → ? turns white; (red, blue, ?) → ? turns white "missing color".
Keep these insets ≤ 260 px each, on the right panel.

**sol1-free**: fresh grey cube. L0: TF, TR, TB, TL, BF get the green "free" glow (top four, then front bottom). L1: label "5 free
edges", then paint them: TF red, TR white, TB white, TL blue, BF white.

**sol1-forced**: purple ①–⑦ numbers appear as each forced edge is painted. L0: each top corner pulses with its two known edges
highlighted. L1: front-left top: red + blue → V_FL white ①; front-right top: red + white → V_FR blue ②. L2: back-right top: white +
white → V_BR white ③; back-left top: white + blue → V_BL red ④. L3: bottom front-left (0,0,0): BF white + V_FL white → BL white ⑤.
L4: back-left bottom (0,1,0): BL white + V_BL red → BB blue ⑥; back-right bottom (1,1,0): BB blue + V_BR white → BR red ⑦.
Each forcing corner gets its green ✓ as it is done.

**sol1-last**: L0: corner (1,0,0) ringed, "?" badge, its 3 edges pulse: white, red, blue. L1: badge → green ✓ "all different".
L2: row "5 free edges → 1 painting each?" (with the "?"; NO 3⁵, NO 243). L3: chip "Does the last corner ALWAYS work?".

**sol2-numbers** (chapter "Solution 2: colors as numbers"). Right panel. L0: three swatches with numbers: red 0, white 1, blue 2
(big, 72 px). L1: rows "0+0+0 = 0", "1+1+1 = 3", "2+2+2 = 6" (green). L2: row "0+1+2 = 3" (green); then all four sums get a
"multiple of 3" tag. L3: table of the six two-plus-one triples with sums in red: 0+0+1 = 1, 0+0+2 = 2, 1+1+0 = 2, 1+1+2 = 4,
2+2+0 = 4, 2+2+1 = 5 (highlight 0+0+1 = 1 as spoken). L4: rule card "every corner: sum is a multiple of 3".

**sol2-checker**: cube left with the worked example; small number labels (0/1/2, 44 px+ in a white pill) at each edge midpoint.
L0: corner dots turn dark/light: dark (0,0,0),(1,1,0),(1,0,1),(0,1,1); light (1,0,0),(0,1,0),(0,0,1),(1,1,1); flash a few edges to
show each joins dark–light. L1: the 4 dark corners glow in turn, each edge's number flying to a sum row as its dark end lights
(each edge lands exactly once; 12 numbers). L2: row "dark corners = all 12 edges = light corners". L3: row "dark: 3 + 3 + 3 + 3 →
total is a multiple of 3" (generic form: "multiple of 3 ×4 → total multiple of 3"). L4: light row: three light corners ✓ "mult. of
3", the last one (1,0,0) "?" → "total − three multiples of 3 = multiple of 3" → ✓. L5: example numbers: dark 3+3+3+3 = 12,
light 3+3+3+3 = 12.

**sol2-answer**: L0: cube with 5 green free edges + 7 purple forced; row "each choice → exactly 1 painting". L1: arrow back
"each good painting → its own 5 free edges". L2: row "3 × 3 × 3 × 3 × 3 = 3⁵ = 243" (first time 243 appears). L3: choice D badge
green + chime at END of the line. L4: takeaway card "all same or all different → number them 0, 1, 2".

**traps** (chapter "Common traps"), trap cards on the right:
- L0/L1 card A "3 ✗": three small all-red / all-white / all-blue cubes; L1: one color spreading corner to corner along edges.
- L2 card B "24 ✗": text "only all-different corners" + "both kinds allowed" (show the example cube with its 2 all-same corners ringed).
- L3 card C "81 ✗": row "3¹² ÷ 3 ÷ 3 … (8 times) = 3⁴ = 81" with 8 small corner ticks; L4: the 8th tick fades (last corner free),
  row "3¹² ÷ 3⁷ = 3⁵" in green.
- L5 card E "729 ✗": row "3⁶ = 729"; a 6th edge tries to glow green and turns purple "forced".

**variant** (chapter "Your turn: a variant"): hexagonal prism, left stage: bottom hexagon centre (640, 720), top hexagon same shape
300 px higher (centre (640, 420)); flattened regular hexagon radius 300 horizontally, 90 vertically: point k at
(640 + 300 cos(60k°), 720 + 90 sin(60k°)), k = 0..5, top = same with y − 300. Check: verticals at k = 0 and 3 (x 340/940) are on the
outline; the back verticals cross the front hexagon edges only at plain crossings (no dots there). L0: labels "12 corners, 18 edges,
3 at every corner". L1: question card "all same or all different at every corner: how many paintings?" (no choices).

**try2** (pause, hold 5, `<Countdown seconds={5}>`): prism + question.

**variant-answer**: L0: 6 top edges + 1 bottom edge glow green "free" (7). L1: 6 verticals tagged purple ①–⑥, then 5 bottom
edges ⑦–⑪. L2: corners shade dark/light alternately (bipartite check), the last bottom corner gets its green ✓. L3: row
"7 free → 3⁷ = 2187" (chime at line end).

**recap** (chapter "Recap"): L0 card "Color rule → sum rule. Then color freely and let the rule finish." L1: cube with 5 green free
+ 7 purple forced edges, last corner ✓, row "12 = 5 free + 7 forced → 3⁵". L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Same, or All Different?" at 96 px ("Different?" in primary green). Figure: the big cube (same
projection, scaled up) painted with the worked example in red/white/blue, with two zoom insets of corners: (1,1,1) white-white-white
✓ and (0,0,1) red-blue-white ✓, plus one small inset red-red-white with a red ✗. No answer, no choices, no counts.
