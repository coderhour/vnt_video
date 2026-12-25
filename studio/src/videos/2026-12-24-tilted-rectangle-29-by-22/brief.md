# Builder brief: 2026-12-24-tilted-rectangle-29-by-22

Question `amc_practice_amc10_geometry_template:c2-054` (AMC 10, level 4): rectangle ABCD, AB = 29, BC = 22; rectangle PQRS with one corner on each side;
all four corner triangles have integer sides. Area of PQRS? Choices A 169, B 300, C 338, D 390, E 638. Answer **338 (C)**.
`verify.py` asserts everything below (brute force: one picture plus its mirror image; variant 578).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **trap-first** (300). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
60 lines; `caption_digits: true` + `captions` map already in narration.json.
meta.json description has a `CHAPTERS` placeholder line: replace it with the lines tts.py prints.
Duplicate check: no existing video or 2026-12-24 brief has this problem or trick.

## Title + thumb hook (5 pairs considered)
1. **"The Tilted Rectangle in a 29 by 22 Box | AMC 10 Geometry" + thumb "Think It's 300?"** <- chosen
2. "Rectangle in a Rectangle: Only 2 Clues | AMC 10 Geometry" + "Not Enough Info?"
3. "Four Corner Triangles, All Whole Numbers | AMC 10 Geometry" + "Which Triangle?"
4. "How Can 51 Solve This Rectangle? | AMC 10 Geometry" + "Just Add?"
5. "Tilted Rectangle, No Side Lengths Given | AMC 10 Geometry" + "Is It 169?"
Pair 1 beats pair 2: it carries the problem's own numbers and picture, and the thumb names the exact trap.

## Main figure (units, y UP; put the origin A at the bottom left; 28 px per unit = 812 x 616 px, to scale)
A(0,0) B(29,0) C(29,22) D(0,22). P(5,0) Q(29,10) R(24,22) S(0,12).
Suggested place: A at px (110, 780), so x 110-922, y 164-780. Right panel x 1000-1880. Everything above y = 860.
- Small triangles (green): A-P-S legs AP 5, AS 12, long side SP 13. C-R-Q legs CR 5, CQ 12, long side QR 13.
- Big triangles (purple): B-P-Q legs PB 24, BQ 10, long side PQ 26. D-R-S legs DR 24, DS 10, long side RS 26.
- PQRS light amber fill. Right-angle marks at A, B, C, D and at P, Q, R, S.
- Letters outside the box: P below, Q right, R above, S left. "5" and "10" are short segments: put labels outside the box, >= 48 px, and move the P/Q letters clear of them.
- Angles: DOT = the angle opposite a LONG leg (67.4 deg): at P in APS, at Q in BPQ, at R in CRQ, at S in DRS.
  RING = the angle opposite a SHORT leg (22.6 deg): at S in APS, at P in BPQ, at Q in CRQ, at R in DRS.
  So each of P, Q, R, S has one dot, one 90 deg and one ring.
  The figure is honest: PQRS is visibly twice as long as wide. Never draw it as a square, except the red dashed ghost on the 169 trap card.

## Global rules
- 338 not lit as the answer before `sol1-area` line 2 (choice pills excepted); chime at the END of that line.
- No side length other than 29 and 22 (no 5, 12, 13, 10, 24, 26) on the figure before `sol1-test` line 4. The list in `sol1-copies` shows triples as list cards only, not on the figure.
- The intro says 300 belongs to "an area in this picture": do NOT show which one until `traps` line 0.
- Legs are color coded everywhere: SHORT leg = orange, LONG leg = blue. Use the words "short" and "long", no letters, because P and S are points.
- "Copies": small = 1 copy, big = 2 copies; not shown before `sol2-diff` line 0 in Solution 2.
- Spoken = shown during the line. KaTeX `\dfrac`, >= 48 px, rows end before x = 1880. Write triples "(5, 12, 13) x 2".
- Variant: 17, 34, 8, 15 not on the figure before `variant-sol` says them; 578 only on the last line.

## Scenes (line numbers from 0)
**intro**: figure from frame 0, no lengths. L0: "300" big beside it, then a red strike on "wrong". L1: all five regions pulse in turn (neutral, none singled out), "?" at the end.

**question**: card up by ~8 s, figure left. L0: outer box pulses, "29" under AB, "22" right of BC. L1: PQRS fills amber, P, Q, R, S pop. L2: four corner triangles tint,
chip "all sides whole numbers". L3: "Area of PQRS = ?". L4: choice pills pop on their numbers. L5: name line.

**asked**: L0: 29 and 22 glow, whole-number chip glows. L1: PQ and QR glow with "?", "area = ? x ?".

**try1**: `<Countdown seconds={5}>`, question, figure, choices visible.

**sol1-angles**: L0: zoom to P, dot on angle APS (left), ring on angle BPQ (right). L1: "dot + 90 + ring = 180" (straight line AB highlighted), then "dot + ring = 90".
L2: triangle APS and triangle BPQ light: the missing angle in each is found, ring at S, dot at Q. L3: both triangles lift out and stand side by side, big one turned/flipped so
dot, ring and right angle line up: "same shape". L4: the marks appear at R, S, Q going round; all four triangles tint. L5: SP and QR glow together, then PQ and RS, tick marks; opposite triangles share a color.

**sol1-legs**: L0: AP glows, next to the dot at P. L1: PB glows, across from the dot at Q; AP turns orange "short", PB blue "long".
L2: "short + long = 29" under AB, then BQ orange "short" and QC blue "long", "short + long = 22" on the right side. Small note: "short of one triangle + long of its neighbor".
(Note for the builder: BQ belongs to the triangle at B, QC to the triangle at C, which matches the triangle at A.)

**sol1-copies**: L0: one small unit triangle with copies x1, x2, x3 growing beside it (generic, no numbers). L1: three list cards (3, 4, 5), (5, 12, 13), (8, 15, 17), one per phrase.
L2: card (7, 24, 25), "7 + 24 = 31 > 29", red cross. L3: that card fades, three left; note "even one short + one long must fit in 29".

**sol1-test** (table: along AB | up BC | fits?). L0: card 3, 4, 5 active, "3 x ? + 4 x ? = 29". L1: "9 + 20 = 29", under it "(3, 4) x 3 and (3, 4) x 5", then "12 + 15 = 27", red cross.
L2: "21 + 8 = 29", "(3, 4) x 7 and x 2", "28 + 6 = 34", red cross. L3: card 8, 15, 17: "29 - 15 = 14", "14 is not 8 x ?", red cross.
L4: card 5, 12, 13: "5 + 24 = 29". L5: "12 + 10 = 22", green check; now 5, 24 land on AB and 10, 12 on BC in the figure.
Small note at L5: "swap which one is bigger and you get the mirror image".

**sol1-area**: L0: small triangle "5, 12, 13", big "(5, 12, 13) x 2 = 10, 24, 26". L1: SP and PQ glow, labels 13 and 26. L2: "13 x 26 = 338", badge C, chime at end.

**sol2-sum**: figure lengths hidden again. L0: AB and BC straighten into one bar, "29 + 22 = 51". L1: the bar is cut into its four legs, orange/blue; the two neighbors (at A and at B) glow, with
CQ copied onto AS because those triangles match. L2: "51 = copies x (short + long)". L3: "51 = 3 x 17" and "51 = 1 x 51". L4: "copies >= 2", "short + long >= 3 + 4 = 7"; strike 1 x 51 (either way) and 17 copies x 3.
L5: "copies = 3, short + long = 17".

**sol2-diff**: L0: small "1 copy", big "2 copies" (1 + 2 = 3). L1: "29 = 2 long + 1 short", "22 = 2 short + 1 long", as colored bars. L2: the bars cancel, "29 - 22 = long - short = 7".
L3: "long + short = 17, long - short = 7", then "long = 12, short = 5". L4: "(5, 12, 13)", "13 and 26", 338 with a small check, soft chime. L5: two tip cards: "test: small numbers", "factor: long lists".

**traps** (one card per line, figure beside it). L0 B: corners light one by one, "30 + 30 + 120 + 120 = 300" (30 = 1/2 x 5 x 12, 120 = 1/2 x 10 x 24). L1: "638 - 300 = 338", green check.
L2 A: red dashed 13 x 13 square on side SP inside the shape (corners S(0,12), P(5,0), (17,5), (12,17)), "13 x 13 = 169", it covers only half. L3 E: whole box, "29 x 22 = 638".
L4 D: "638 - 390 = 248", "corners need 300", red cross.

**variant**: new figure, 20 px per unit (760 x 620): A(0,0) B(38,0) C(38,31) D(0,31), P(8,0) Q(38,16) R(30,31) S(0,15). L0: "38", "31". L1: four corners tint, chip "whole numbers", "Area = ?".

**try2**: `<Countdown seconds={5}>`, variant figure and text visible.

**variant-sol**: L0: "38 + 31 = 69 = 3 x 23", "3 copies: 1 and 2", "short + long = 23"; small note "1 x 69 and 23 x 3 fail as before". L1: "38 - 31 = 7 = long - short", "8 and 15".
L2: "(8, 15, 17)", "x 2: (16, 30, 34)", labels land on the figure. L3: "17 x 34 = 578", badge, chime at end.

**recap**: L0: figure, four triangles light, one dot each. L1: "29 = short + long", "22 = short + long", chip "copies of one triangle". L2: SignOff card.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook **"Think It's 300?"** (300 in red, 96 px). Main figure large: outer box thick, PQRS amber, four corners green/purple, labels "29" and "22" only. No 13, 26, 338, no choices.
