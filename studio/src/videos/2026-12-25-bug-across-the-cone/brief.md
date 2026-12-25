# Builder brief: 2026-12-25-bug-across-the-cone

Question `amc_practice_amc10_mock_test_template:c2-090` (AMC 10-style, level 4)
Prompt: A cone has base radius \(4\) and slant height \(12\). A bug at a point \(P\) on the curved surface, \(8\) units from the apex measured along the surface, wants to crawl along the curved surface to the point \(Q\) on the rim of the base that is directly across the cone from \(P\) (on the opposite side of the axis). What is the length of the shortest path?
Choices: **A 4√7 (correct)** | B 4√10 | C 4√13 | D 4√19 | E 20. Variant (slant 8, radius 4, bug 6 from the tip, across to the rim): **10**.
Core trick: unroll the cone into a 120° slice; the opposite side is only HALF the slice away (60°), then draw a straight line.

`verify.py` asserts every number below (3D brute force on the real cone, without unrolling, for both cones). L0 = first line of a scene.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the line `CHAPTERS` in meta.json with the chapter lines from tts.py.
Hook pattern: trap-first, as assigned (choice E, 20). Sign-off: "Keep exploring!".
Related but different: `2026-12-25-ant-once-around-cone` (a full turn, so the full 120°). Here the lesson is that half a turn is half the slice; using the full 120° is trap D.

Title: "A Bug Crosses a Cone: Which Path Wins? | AMC 10 Geometry". **Thumb hook: "Over or Around?"** It beat the runner-up because it shows two routes to choose between without saying which is right, and it shares no key word with the title.
Other pairs: "A Bug on a Cone: How Short Can It Go? | AMC 10 Geometry" + "Over or Around?" (runner-up; weaker question); "The Bug and the Party Hat | AMC 10 Geometry" + "Shortest Way?" (no search word "cone"); "Unroll the Cone, Find the Path | AMC 10 Geometry" + "Go Flat!" (gives the method away); "20 or Less? A Bug Crosses a Cone | AMC 10 Geometry" + "Beat 20?" (gives away that 20 is a trap).

## Global rules
- Never show 4√7, √112 or 112, or highlight A, before the `sol1-measure` line that says it (L5, L6). The plain choices row on the question card is the one exception.
- No flat slice before `sol1-unroll` L0, and no true path before `sol1-half` L3 (flat) / `sol1-back` L1 (on the 3D cone). Before that only the red over-the-tip path and a vague "?" arrow around the side.
- No 120° before `sol1-unroll` L4. No 60°, and no Q on the slice, before `sol1-half`. No H, 4, 8 (for H–Q) or 48 before their lines.
- Both copies are labelled P (small tag "same point"), never P′.
- Variant: no slice, 180°, 90°, 100 or 10 before the `variant-answer` line that says it.
- The base radius 4 and the length V–H = 4 are different things: draw the radius tag in green on the base only, the V–H tag in orange on the slice only. The same goes for V–P = 8 (purple dot side) and H–Q = 8 (orange).
- Colours: cone / slice = green `#0cc281` (light fill); path = purple `#7b61ff`, thick; helper lines = orange, dashed; traps red `#ef4343`.
- All maths ≥ 48 px, stage above y = 860.

## Figures (to scale)
**Flat slice** (maths plane, y up, V at the origin at the TOP, slice opens downward, radius 12, angles 210° to 330°):
V (0,0). Left P (−4√3, −4) = (−6.928, −4). Right P (6.928, −4). Q (0, −12), the bottom middle of the arc. H (0, −4).
Ends of the straight edges: (∓6√3, −6) = (∓10.392, −6). Path = left P to Q (the right P to Q is its mirror image, same length).
VP = 8, VQ = 12, VH = 4, HQ = 8, PH = √48 (level), PQ = √112. Right angle at H, NOT at V or P.
Pixels: 50 px/unit, V at (600,180) → left P (254,380), right P (946,380), Q (600,780), H (600,380), edge ends (80,480) and (1120,480). Equations from x ≈ 1190. V's label above it, Q's label right of the dot at (640,800), H's label right of the line.
In `sol1-measure` fade the right half to 15%, so that the triangle V-P-Q reads alone.

**3D cone** (seen slightly from above; radius 4, height 8√2 ≈ 11.31): 50 px/unit. V at (600,170), base ellipse centre (600,736), rx 200, ry 40. Back half of the base dashed.
P on the left silhouette, two thirds of the way down: (467,547). Q = rightmost rim point (800,736). Tags: 12 along the right side V–Q, 8 along V–P, 4 on a dashed base radius.
Flat to 3D: a flat point at distance ρ from V and angle φ from the left edge sits at turn θ = 3φ. Screen x = 600 − (50·ρ/3)·cos θ; y = 170 + 566·ρ/12 + (40·ρ/12)·sin θ. θ from 0° to 180° is the front, so the whole path is solid.
Generate the 3D path from the flat segment with this formula; do not draw it freehand. (In the surface the bug gets only 0.14 nearer to V than P before it heads down: "almost level".)
Unroll animation: the cut line V–P–rim flashes, the cone morphs or crossfades into the slice; never show a slice wider than 120°.

**Variant cone**: slant 8, radius 4, height 4√3 ≈ 6.928: 60 px/unit, V (500,300), base centre (500,716), rx 240, ry 48; bug three quarters of the way down the left side at (320,612), target at (740,716). Visibly wider and flatter.
**Variant slice**: half circle opening downward, V (0,0), edges level left and right. Bug (−6,0) and (6,0), target (0,−8), right angle at V. About 60 px/unit.

## Scenes
**intro**: 3D cone with the bug on P and a dot on Q from frame 0. L0 red path climbs P–V and runs down V–Q, tag `20`. L1 red cross on `20`, the "?" arrow around the side pulses.
**question**: full question card with the choices row by about 8 s, cone on the left, red path gone. L0 tags `4` and `12`. L1 P pulses, tag `8`. L2 Q pulses, the "?" arrow. L3 Mark "shortest". L4 name line, no wordmark.
**asked**: L0 label V appears; V–P glows `8`, V–Q glows `12`. L1 half of the rim lights up, "halfway around"; a straight P–Q line through the inside flashes and gets a red cross.
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-unroll** (chapter "Solution 1: Unroll the cone"):
 L0 cut and unroll. L1 several spokes from V to the arc, radius tag `12`. L2 the rim of a small cone and the slice's arc glow together: `2\pi \cdot 4 = 8\pi`. L3 inset: dashed full circle of radius 12, `2\pi \cdot 12 = 24\pi`, `\dfrac{8\pi}{24\pi} = \dfrac13`. L4 `\dfrac13 \cdot 360^\circ = 120^\circ`, angle arc at V.
**sol1-half**: L0 P dots land on both edges, tag "same point". L1 two equal arc halves light up from the two ends and meet at Q. L2 dashed line V–Q; the 120° arc splits, `120^\circ \div 2 = 60^\circ`, one `60°` in each half. L3 left P–Q draws in purple.
**sol1-measure** (figure left, rows right):
 L0 triangle V-P-Q tinted, sides `8` and `12`, `60°`. L1 dashed P–H draws level, right-angle mark at H. L2 top triangle glows; ghost its mirror half (the corner is the right P, all sides 8). L3 `VH = 8 \div 2 = 4`, then `HQ = 12 - 4 = 8`. L4 `PH^2 = 8^2 - 4^2 = 64 - 16 = 48`. L5 bottom triangle P-H-Q glows, `PQ^2 = 48 + 8^2 = 48 + 64 = 112`. L6 `\sqrt{112} = \sqrt{16 \cdot 7} = 4\sqrt7`, badge "A  4√7", chime at the END of the line.
**sol1-back**: L0 `11^2 = 121`, `112 < 121`, so `4\sqrt7 < 11 < 20`. L1 the slice rolls back into the 3D cone; the bug walks the true path; the red over-the-tip path stays faint.
**sol2** (chapter "Solution 2: Law of Cosines"), clean flat triangle without H:
 L0 `8`, `12`, `60°`. L1 `c^2 = a^2 + b^2 - 2ab\cos C`, the last term marked "correction", with c = P–Q, C = the angle at V. L2 `8^2 + 12^2 = 64 + 144 = 208`. L3 `2 \cdot 8 \cdot 12 \cdot \cos 60^\circ`. L4 `\cos 60^\circ = \dfrac12`, so `8 \cdot 12 = 96`. L5 `208 - 96 = 112`, `4\sqrt7`, Check, chime. L6 card "Know it? Law of Cosines" / "If not: drop a line, Pythagoras twice".
**traps** (chapter "Common traps"), one red card per choice with the slice beside it:
 L0 E: `8 + 12 = 20`, bent path P–V–Q against the straight line. L1 D: `64 + 144 + 96 = 304`, `\sqrt{304} = 4\sqrt{19}`; the whole 120° arc glows from one P to the OTHER P, tag "back to P". L2 C: `64 + 144 = 208`, `\sqrt{208} = 4\sqrt{13}`, a crossed-out right-angle mark at V beside `60°`. L3 B: `4^2 + 12^2 = 160`, `\sqrt{160} = 4\sqrt{10}`. L4 small 3D cone with its base radius `4` glowing, arrow to "slice angle"; the triangle's sides show `8` and `12`.
**variant** (chapter "Your turn: a wider cone"): L0 tags `4` and `8`. L1 bug tag `6`, target dot, "?" arrow. L2 goal chip. No choices, no slice.
**try2**: pause card with the variant card visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 `2\pi \cdot 4 = 8\pi`, `2\pi \cdot 8 = 16\pi`, half-circle slice opens. L1 `180^\circ \div 2 = 90^\circ`, target lands at the bottom, right-angle mark at V. L2 legs `6` and `8`, path draws, `6^2 + 8^2 = 36 + 64 = 100`. L3 `\sqrt{100} = 10`, chime at line end.
**recap** (chapter "Recap"): L0 three small pictures: cone, cut, slice with its straight line. L1 half the rim and half the slice glow together, "½ turn = ½ the slice". L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "Over or" / "Around?" at 96 px, "Around?" in red `#ef4343`. Figure on the right, big: the 3D cone with the bug on P and a dot on Q, an orange dashed arrow over the tip and a purple dashed arrow around the side, equally strong, no cross or tick. Tags 4, 12 and 8 only. No answer, no slice, no choices, no "20".
