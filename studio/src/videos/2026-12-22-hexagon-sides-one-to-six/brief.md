# Builder brief: 2026-12-22-hexagon-sides-one-to-six

Question `amc_practice_amc10_mixed_template:c1-904` (AMC 10, level 4). Answer **B = 4** (orders 1,4,5,2,3,6 / 1,5,3,4,2,6 / 1,6,2,4,3,5 / 1,6,3,2,5,4).
No bank figure: draw it. verify.py prints every coordinate below. App-first: `"mp4": "pending"`, no full render.
Related (not a duplicate, different count): `2026-12-01-snipped-triangle-hexagons` uses the same snip-a-triangle picture; its
Composition.tsx is a good reference for the big-triangle drawing.
Hook pattern: real-world setup (garden boards). Sign-off text: "Happy solving!". 60 lines.

## Figures (screen px, y down; side order A->B->C goes right, then up: counter-clockwise on screen)
- **Generic teaching hexagon** GEN = sides AB..FA = (2, 4, 4, 3, 3, 5) units, 55 px/unit. Deliberately NOT a 1..6 order and
  not mirror-symmetric, so it never hints at an answer. Vertices:
  A (435, 800), B (545, 800), C (655, 609.5), D (545, 418.9), E (380, 418.9), F (297.5, 561.8).
  (Shift/scale freely as one unit; keep every point above y = 860.) AB is the bottom side, DE the top side.
  Side labels: AB shows "1" (the given), every other side shows "?" until a scene names it (BC, CD, ... as letters).
  Small 120 degree arc marks at all six corners in the question/asked scenes.
- **Big triangle** (extend AB, CD, EF): P (160, 800) left, Q (765, 800) right, R (462.5, 276.1) top.
  Corner triangles: at B = B-Q-C (side BC), at D/E = D-R-E (CD extended past D and EF extended past E meet at R; side DE),
  at F/A = A-P-F (side FA). Big sides: bottom P..Q = FA + AB + BC, right Q..R = BC + CD + DE, left R..P = DE + EF + FA.
- **Four answer hexagons** (scale 30 px/unit, A at local (0,0), y up negative), for a 2x2 grid in sol1-place:
  1,4,5,2,3,6: (0,0) (30,0) (90,-103.9) (15,-233.8) (-45,-233.8) (-90,-155.9)
  1,5,3,4,2,6: (0,0) (30,0) (105,-129.9) (60,-207.8) (-60,-207.8) (-90,-155.9)
  1,6,2,4,3,5: (0,0) (30,0) (120,-155.9) (90,-207.8) (-30,-207.8) (-75,-129.9)
  1,6,3,2,5,4: (0,0) (30,0) (120,-155.9) (75,-233.8) (15,-233.8) (-60,-103.9)
  Scale up to ~45 px/unit if the grid has room; label each side with its number (>= 48 px is hard at this size: put the
  order as a big KaTeX row under each hexagon instead, e.g. "1, 6, 2, 4, 3, 5", and number labels on sides as a bonus).
  Same algorithm gives variant hexagons 1,6,3,5,2,7 and 1,7,2,5,3,6 (compute with verify.py's `verts`).

## Global rules (all line numbers L0, L1, ... are 0-indexed within the scene)
- Never show "4" as the count, or any of the four valid orders, before sol1-pairs line 2 ("Two across...") for the splits and
  sol1-place line 6 ("Two plus two makes four...") for the count/answer chip. No "B" highlight on the choice row before that line.
- Never show the sum-7 pairs as valid; never show 2/6/8/12 as a result before the traps scene (except the "two splits" count, which is NOT the answer: label it "2 splits", never "2 orders").
- Variant answer "2 orders" only on variant-sol line 2.
- Spoken letters "A B" = segment AB on screen. Gap rule on screen as KaTeX: `AB - DE = CD - FA = EF - BC`.

## Scenes
**intro** (L0-1, <= 8 s): from frame 0, the GEN hexagon drawn as six wooden boards (brown rounded rects along each side),
the bottom board tagged "1 ft", others "? ft"; small tags "1 2 3 4 5 6 ft" boards stacked aside. L1: "?" pulses on the order.
**question** (L0-5): full question card on the right (by ~8 s), hexagon (lines now, letters A..F) on the left. L1 the six numbers
as chips; L2 AB highlighted, "1" label; L3-4 choice row A 2, B 4, C 6, D 8, E 12 (Choices component).
**asked** (L0-1): L0 120 degree arcs pop at all six corners with "120°". L1 an arrow walks B C -> C D -> D E -> E F -> F A, each side
lighting in turn, and a row "1, _, _, _, _, _" appears (order slots). 
**try1**: pause card, Countdown seconds={5}, question visible.
**sol1-snip**: L1 extend AB, CD, EF (dashed growth) to P, Q, R. L2 60° arcs at the three outside corners (at P, Q, R), corner
triangles fill light purple. L3 each corner triangle's equal sides highlighted in that triangle's colour: BC (at Q), DE (at R),
FA (at P) - also tick-mark the copies of each length on the big triangle's sides. L4 big triangle outline green, "equal sides".
L5 bottom side braces: FA | AB | BC; L6 right side: BC | CD | DE, then left: DE | EF | FA (row equations on a right panel:
`FA + AB + BC`, `BC + CD + DE`, `DE + EF + FA`).
**sol1-rule**: right panel morphs: L0 `FA + AB + BC = BC + CD + DE`, BC struck on both sides -> `FA + AB = CD + DE`.
L1 -> `AB - DE = CD - FA` (terms travel). L2 add `CD - FA = EF - BC`. L3 boxed rule `AB - DE = CD - FA = EF - BC`, and on the
hexagon draw three double arrows across: AB<->DE, CD<->FA, EF<->BC, labelled "same gap".
**sol1-pairs**: a "who sits across from 1?" table. L0 numbers 1-6 as chips. L1 "1 vs ?" header. L2-L6 one row each:
partner 2 gap 1 -> chips pair (1,2)(3,4)(5,6) green ✓; partner 3 gap 2 -> (1,3)(2,4) then 5 needs "7" red ✗; partner 4 gap 3 ->
(1,4)(2,5)(3,6) ✓; partner 5 gap 4 -> (1,5)(2,6), 3 alone ✗; partner 6 gap 5 -> (1,6), nobody else ✗. L6 end: "2 splits" tag.
**sol1-place**: hexagon back (GEN shape, letters). L0 AB "1" < DE; L1 CD < FA, EF < BC: mark short sides AB, CD, EF in teal,
long BC, DE, FA in purple. L2 "every other side" sweep. L3 split gap 1: short {1,3,5}, long {2,4,6}. L4 show both placements as
the two hexagons 1,4,5,2,3,6 and 1,6,3,2,5,4 (CD/EF get 3,5 or 5,3; each long partner across). L5 split gap 3: short {1,2,3}:
hexagons 1,5,3,4,2,6 and 1,6,2,4,3,5. L6 2 + 2 = 4, all four hexagons in a 2x2 grid (true shapes, coords above); Answer chip
"B  4" with chime at END of L6.
**sol2** (chapter): GEN hexagon with AB flat bottom, DE flat top, horizontal dashed lines at both levels. L1 right wall BC, CD
highlighted with 60° marks against the horizontal; L2 left wall FA, EF highlighted, 60° marks. L3 vertical height bracket on both
sides, equal; equation `BC + CD = EF + FA`. L4 two more rows `AB + BC = DE + EF`, `CD + DE = FA + AB`, then an arrow to the boxed
gap rule. L5 the order 1, 6, 2, 4, 3, 5 drawn (its true shape) with side numbers. L6 row `1 + 6 = 4 + 3 = 7` (AB + BC = DE + EF), then on "Each balance holds" green ticks on the
three letter balances from L3-L4 (don't show the unspoken sums 8 and 6). L7 tip card.
**traps** (chapter): one red trap card per choice, the sums on the card:
A 2 (L0-1): "2 splits x 1 placement = 2"; then show 1,6,2,4,3,5 and its mirror 1,5,3,4,2,6 side by side (swap of CD/EF short
sides), "different labels = different orders".
C 6 (L2-3): pairs (1,6)(2,5)(3,4) "each adds to 7", then gaps "5, 3, 1" in red, "not equal ✗"; "3 splits x 2 = 6" struck.
D 8 (L4-5): "4 orders + 4 read backwards = 8"; arrow: 1,6,2,4,3,5 backwards -> 1,5,3,4,2,6 "already in our four".
E 12 (L6-7): "2 splits x 3·2·1 = 12" (voice says "six ways per split"), then "AB = 1 pins (1, partner)" and "short sides every other".
**variant** (chapter "Your turn"): GEN hexagon again (no numbers), chips 1 2 3 5 6 7, "AB = 1", "How many orders?".
**try2**: pause card, Countdown seconds={5}.
**variant-sol**: L0 table "across from 1": 2 ✗, 3 ✗, 6 ✗, 7 ✗ quickly (stuck number in red: 3 has no 2/4 for gap 1 -> show "3 stuck";
gap 2: "2 needs 4"; gap 5: "3 needs 8"; gap 6: "2 needs 8"). L1 5 ✓: (1,5)(2,6)(3,7) gap 4. L2 short {1,2,3}, the two hexagons
1,6,3,5,2,7 and 1,7,2,5,3,6; chip "2 orders" with chime at end of L2.
**recap** (chapter): card: "equal angles -> equal gaps across", "split into pairs", "short sides every other". Last line:
`<SignOff start={at('recap', 1, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 2?" (the "2" in red; shares no word with the title "Hexagon Sides 1 to 6, All Angles
Equal"). Figure: the GEN hexagon big (fill most of the right half), thick outline, bottom side labelled "1" in green, the other five
sides "?" in purple, 120° arcs at the corners. No answer, no valid order, no choice row.
Other title+hook pairs considered: "Six Equal Angles, Sides 1 to 6 | AMC 10 Hexagon Problem" / "Which Orders Close?";
"Can Sides 1 to 6 Make This Hexagon?" / "How Many Ways?"; "Equiangular Hexagon, Sides 1-6: How Many?" / "Think It's 2?";
"The 1-to-6 Hexagon Puzzle | AMC 10 Counting" / "Snip the Triangle". Chosen: plain search words up front (hexagon, sides 1 to 6,
angles equal) and the trap hook on the thumb; runner-up "Can Sides 1 to 6 Make This Hexagon?" implies a yes/no answer.
