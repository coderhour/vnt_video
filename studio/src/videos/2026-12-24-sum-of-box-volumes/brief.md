# Builder brief: 2026-12-24-sum-of-box-volumes

Question `amc_practice_amc10_mock_test_template:c2-103` (AMC 10, level 4). Answer **39200 (D)**. Variant (3×3×3 cube) answer **1000**.
Contract: `narration.json` + `verify.py` (every number below is asserted there). App-first: meta.json has `"mp4": "pending"` (no full render).
Hook pattern: **trap-first** (3150 is the number of boxes, not the sum of volumes). No bank figure: draw it yourself.
Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="You have got this!" />`.
Line numbers are 0-based within each scene. Screen px on 1920×1080, y down, stage above y 860. Maths text >= 48 px.
Title: "Add Every Box Inside a 4×5×6 Block | AMC 10 Counting". Thumb hook: **"Think It's 3150?"**.
Pairs considered: (1) the chosen pair; (2) "4×5×6 Box: Add All the Volumes | AMC 10 Counting" + "Not 3150!"; (3) "3150 Boxes in One Block: Total Volume? | AMC 10" + "Add Them All?";
(4) "120 Cubes, Thousands of Boxes | AMC 10 Counting" + "Add the Volumes?"; (5) "How Much Do All the Boxes Hold? | AMC 10 Counting" + "3150? Nope!".
(1) beats (2): it says the puzzle in plain words before the 40-character cut, and the thumb adds the trap.

## Maths in one paragraph
A box = one stretch of cubes along each edge; its volume = the product of the three lengths. The products of every length on edge 4, edge 5
and edge 6 fill a (sum) × (sum) × (sum) block, so total = 20 × 35 × 56 = 39200. A stretch of length w on an edge of n has n + 1 − w places.

## Global rules
- Never show 39200 as the answer, or highlight choice D, before sol1-answer L1. 20 not before sol1-four L3; 35 and 56 not before their
  own line in sol1-more; 700 not before sol1-answer L0. The five neutral choice chips on the question card are fine.
- 40 (tiny version) not before sol1-small L5; 1000 not before variant-answer L2; 10 for the 3-edge of the CUBE not before variant-answer L1.
- Edge colours, the same in every scene: edge 4 = green `#0cc281`, edge 5 = purple `#7b61ff`, edge 6 = blue `#2f80ed` (dark enough for text). Red `#ef4343` only for traps.
- Write multi-factor products with × and spaces. Never draw all 3150 boxes or a dense mesh of copies.

## Figure A: isometric 4×5×6 block (intro, question, asked, sol1-build, thumb)
Front bottom corner F = (455, 800), s = 62 px per cube. Point P(six, five, up) = (455 + 53.7·(six − five), 800 − 31·(six + five) − 62·up),
with six 0..6, five 0..5, up 0..4. The visible faces are five = 0 (right face, 6 × 4 cubes), six = 0 (left face, 5 × 4) and up = 4 (top, 6 × 5).
It fills x 187–777, y 211–800. Light neutral faces in three shades, thin cube lines. Labels 6 (below the lower right edge), 5 (below the lower
left edge), 4 (beside the left vertical edge), in the edge colours. Text and equations go at x 900–1860.
Example box: six 0..2, five 0..3, up 2..4 (at the front top corner, so three faces of it are really visible): 2 high × 3 × 2, volume 12.

## Scenes
**intro** (chapter "The question"): figure A from frame 0, with slow highlights of 3–4 different boxes, one at a time.
- L0: "3150 boxes" counts in on the right (end on the number, do not run through other choice values).
- L1: it becomes a red trap card "3150"; a red cross lands on "WRONG".

**question**: figure A left; the full question card with 5 chips (3150 / 7000 / 19600 / 39200 / 78400) right, up by L1 (~8 s).
- L1: edge labels 4, 5, 6 pulse, then "120 unit cubes". L3: highlight one cube, then the whole block. L4: underline "sum of the volumes". L5–L7: chips pulse as read.

**asked**: L0: "how many boxes?" struck out, "add all the volumes" ticked. L1: one single cube, then the same size in another place;
"120 single cubes → 120 × 1 = 120".

**try1**: pause card, `<Countdown seconds={5}>`, question still visible, no solution hints.

**sol1-build** (chapter "Solution 1: one edge at a time")
- L0: figure A; the three edges meeting at the front get coloured bars. L1: 2 cubes of edge 4 light up, then 3 of edge 5, then 2 of edge 6, each on its words.
- L2: the example box fills in; right: "2 × 3 × 2 = 12". L3: the block shrinks away.

**sol1-small** (the key picture: take care over it)
- L0: small 2-high × 3-wide grid, 110 px cells, x 130–460, y 440–660. Highlight 2–3 of its rectangles one after another.
- L1: left of a blank area, three vertical bars for the side of 2, lengths 1, 1, 2; "1 + 1 + 2 = 4".
- L2: six horizontal bars for the side of 3, lengths 1, 1, 1, 2, 2, 3; "1 + 1 + 1 + 2 + 2 + 3 = 10".
- L3: a 4-high × 10-wide rectangle at 90 px per unit, x 860–1760, y 400–760. The bars become its cut marks: columns 90, 90, 90, 180, 180, 270 px
  wide; rows 90, 90, 180 px high (18 pieces). Column lengths above it, row lengths to its left.
- L4: light up ONE piece (row 2, a column of 3: "2 × 3 = 6") together with its match in the small grid (the whole grid), then another
  (row 1, a column of 2: "1 × 2 = 2") with a 1 × 2 rectangle there. Then write the area in every piece: row 1: 1 1 1 2 2 3, row 2: the same, row 3: 2 2 2 4 4 6.
- L5: all pieces fill; "4 × 10 = 40".

**sol1-rule**
- L0: the flat rectangle grows a third direction into a plain block (schematic, tag it "not to scale"), one small inner piece highlighted.
- L1: its edges get the labels "all lengths on edge 4", "… edge 5", "… edge 6"; below: "total = (sum for 4) × (sum for 5) × (sum for 6)".

**sol1-four**: a row of 4 green cubes, 110 px each, x 140–580, y ~300. Slide ONE stretch through its places with a ×n counter. Table on the right (x 900–1800):
- L0: "1 × 4 places = 4". L1: "2 × 3 places = 6". L2: "3 × 2 places = 6", then "4 × 1 place = 4". L3: "4 + 6 + 6 + 4 = 20", the 20 boxed in green.

**sol1-more**: L0: purple row of 5 with "1×5, 2×4, 3×3, 4×2, 5×1" above "5 + 8 + 9 + 8 + 5 = 35". L1: blue row of 6 with "1×6, 2×5, 3×4, 4×3, 5×2, 6×1" above
"6 + 10 + 12 + 12 + 10 + 6 = 56". Each term lands on its spoken word. Keep the boxed 20, 35 and 56 on screen.

**sol1-answer**: L0: "20 × 35 × 56", then "20 × 35 = 700". L1: "700 × 56 = 39200", big Answer badge "D: 39200", chime at the end of the line.

**sol2-mark** (chapter "Solution 2: choose three spots")
- L0: the boxed 20 and the row of 4 cubes. L1: the stretch 1–3, a star on cube 1, then 2, then 3: "length 3 → 3 ways to mark".
- L2: "sum of lengths = number of marked stretches".

**sol2-slide**: top row of 4 cubes numbered 1–4 (110 px, x 400–840, y 260–370); below it a row of 6 spots numbered 1–6 (x 400–1060, y 560–670), left ends aligned.
Three tokens with words: "first" green, "mark" gold star, "last" purple.
- L0: stretch 2–3 with the mark on 3: first = 2, mark = 3, last = 3. L1: switch to the single cube 2: all three tokens stacked on 2.
- L2: the tokens drop to the spots: first 2 → 2, mark 2 → 3, last 2 → 4 (labels "+0", "+1", "+2").
- L3: show the extreme too: first = mark = last = 4 → spots 4, 5, 6, which is why there are 6 spots. "4 + 2 = 6 spots".
- L4: reverse: spots 2, 4, 5 → first 2, mark 3, last 3 (the stretch from L0). Arrows both ways.

**sol2-count**
- L0: "(6 × 5 × 4) / 6 = 20" with \dfrac; note "÷ 6: the same 3 spots can be picked in 3 × 2 × 1 = 6 orders".
- L1: "(7 × 6 × 5) / 6 = 35", then "(8 × 7 × 6) / 6 = 56". L2: "20 × 35 × 56 = 39200". L3: a "long edges" tag, e.g. a row of many cubes.

**traps** (chapter "Common traps"): four red cards, one per line, value in the header, each sum shown as the line is spoken:
- L0, A 3150: "10 × 15 × 21 = 3150 boxes"; small print "4 + 3 + 2 + 1 = 10 stretches on edge 4" (15 and 21 the same way).
- L1, B 7000: "1×3 + 2×2 + 3×1 = 10, not 20"; "10 × 20 × 35 = 7000". Beside it a stretch 1 long on the row of 4, with its fourth place circled "missed!".
- L2, C 19600: "6 + 10 + 12 = 28 (stopped halfway!)"; "20 × 35 × 28 = 19600".
- L3, E 78400: "2 × 20 = 40"; "40 × 35 × 56 = 78400"; a stretch read left to right and right to left: "same stretch".

**variant** (chapter "Your turn: a three by three cube"): isometric 3×3×3 cube, same projection (s = 90, F = (480, 760)), labels 3, 3, 3; question text on the right.
**try2**: pause card, `<Countdown seconds={5}>`, the question still visible.
**variant-answer**: L0: "1 × 3 places = 3". L1: "2 × 2 places = 4", "3 × 1 place = 3", then "3 + 4 + 3 = 10". L2: "10 × 10 × 10 = 1000", Answer badge, chime at the end.
**recap**: L0: "add along each edge → multiply the sums" with "20 × 35 × 56 = 39200". L1: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice"; hook lines "Think It's" / "3150?" (3150 in red). Figure A big on the right, labels 4, 5, 6 in the edge colours, the
example box in purple popping slightly out of the block. No answer, no choices, no captions.
