# Builder brief: 2026-12-25-ten-corner-sliced-cube

Question `amc_practice_amc10_mixed_template:c1-979` (AMC 10, level 4). Answer **9, choice C** (correct_index 2). Choices A 4, B 6, C 9, D 12, E 15.
Prompt: One corner of a cube is sliced off by a flat cut near that corner, as shown, making a solid with \(10\) corners. A space diagonal of this solid is a segment joining two corners that do not lie on the same face. How many space diagonals does it have?
Core trick: all pairs of corners (45) minus edges (15) minus face diagonals (21); or cube's 4 − 1 lost + 3 new corners × 2 = 9.
Variant: triangular prism (6 corners) with one top corner sliced off, 8 corners → **2** (28 − 12 − 14).
App-first (`"mp4": "pending"`): build the Composition + Thumb, check stills, do NOT render video.mp4. Replace "CHAPTERS" in meta.json with the tts.py chapter lines.
Line numbers below are 1-based within each scene. Colour or letter names here are for the builder: the voice never uses corner letters, so don't draw letters.
Hook pattern: which is bigger / guess first (assigned): "gain or lose space diagonals?"; paid off in `sol2-answer` line 2.
Related, not duplicate: `2026-12-15-cube-skew-pairs` (pairs of cube segments), `2026-12-25-box-diagonals-cross-square` (perpendicular diagonals of a box).

Title: "Space Diagonals of a Sliced Cube: Not 4! | AMC 10 Geometry" (58 chars). **Thumb hook: "More or Fewer?"**
Pairs considered: (1) chosen; (2) "Think It's Still 4? Slice a Cube's Corner | AMC 10 Geometry" + "More or Fewer?"; (3) "A Cube Loses a Corner, Gains What? | AMC 10 Geometry" + "Still 4?"; (4) "10 Corners, How Many Lines Inside? | AMC 10 Geometry" + "Slice It!"; (5) "One Slice Changes Every Count | AMC 10 Geometry" + "Not 4?".
(1) beats (2): it has the search words "space diagonals" and "cube" first, and still names the trap (4 is the uncut cube's count).

## Figure 1: the sliced cube (one projection for the whole video)
Maths coordinates x right, y back, z up, cube edge 1. `X = 130 + 430·(x + 0.52·y)`, `Y = 800 − 430·(z + 0.36·y)`. Slice: 0.3 of the edge, at the front top right corner.

| point | maths | pixels | what |
|---|---|---|---|
| A | (0,0,0) | 130, 800 | front bottom left |
| B | (1,0,0) | 560, 800 | front bottom right |
| C | (1,1,0) | 784, 645 | back bottom right |
| D | (0,1,0) | 354, 645 | back bottom left (hidden corner) |
| E | (0,0,1) | 130, 370 | front top left |
| G | (1,1,1) | 784, 215 | back top right |
| H | (0,1,1) | 354, 215 | back top left |
| P | (0.7,0,1) | 431, 370 | new corner on the front top edge |
| Q | (1,0,0.7) | 560, 499 | new corner on the front right upright edge |
| R | (1,0.3,1) | 627, 324 | new corner on the top right edge |
| F | (1,0,1) | 560, 370 | the cut-off corner (whole cube only) |

- We see the front, top, right and little-triangle faces. Dashed: DA, DC, DH. All other edges solid.
- 15 edges: AB BC CD DA, AE BQ CG DH, EP GR GH HE, new PQ QR RP. Whole cube: BF, EF, FG instead of BQ, EP, GR.
- 7 faces: squares bottom ABCD, left ADHE, back DCGH; five-sided front ABQPE, top EPRGH, right BCGRQ; triangle PQR.
- Face diagonals: squares AC BD, AH DE, DG CH; front AQ AP BP BE QE; top ER EG PG PH RH; right BG BR CR CQ GQ.
- **The 9 space diagonals**: old AG, BH, CE; new P–C, P–D, Q–D, Q–H, R–A, R–D. The lost one is D–F.
- With this projection no space diagonal passes closer than about 20 px to a third corner. Don't change the projection; keep dots at r ≤ 9 and lines ≤ 5 px.
- Colours: solid outline dark grey, faces very light and translucent, old corners `#333`, the 3 new corners and the triangle amber `#f59e0b`, old space diagonals green `#0cc281`, new ones purple `#7b61ff`, edges being counted blue-grey, traps `#ef4343`.
- Right panel for text and equations from X ≥ 880, maths ≥ 48 px, rows end before X = 1880; stage above y ≈ 860.

## Figure 2: the sliced prism (variant)
Maths: bottom (0,0,0), (6,0,0), (5,6,0), height 5; slice 0.4 of each edge at the top front right corner. `X = 130 + 75·(x + 0.6·y)`, `Y = 800 − 75·(z + 0.4·y)`.
A(130,800) B(580,800) C(775,620) a(130,425) c(775,245); new P(400,425) on the front top edge, Q(580,575) on the right upright edge, R(658,353) on the right top edge; cut-off corner b(580,425).
- Solid edges: AB BC, Aa BQ Cc, aP ac cR, PQ QR RP. Dashed: only AC. Whole prism has ab, bc, bB instead of aP, cR, BQ.
- Faces: front A B Q P a (5), right B C c R Q (5), top a P R c (4), back A C c a (4, hidden), bottom triangle ABC, little triangle PQR.
- Face diagonals: front 5, right 5, top aR and Pc, back Ac and Ca. **Space diagonals: P–C and R–A** only.

## Global rules
- No 9 as the answer and no highlight on choice C before `sol1-answer` line 1; chime at the END of that line. (The spoken "nine others" factor in `sol1-pairs` is fine.)
- Never draw all 9 space diagonals before `sol1-answer`; never write "4 → 9" or "gained 6" before `sol2-answer`.
- Never show "a whole cube has 4" before `sol2-old` line 2 (outside the choices row). The Thumb must not show it either.
- `asked` draws exactly ONE sample space diagonal (B–H), without a count.
- Variant: no number and no drawn space diagonal before `variant-answer`; 2 only at line 6, the two lines only at line 7. No choices row in the variant.
- Every space diagonal is drawn THROUGH the solid (faces translucent), endpoints dotted.

## Scenes
- **intro**: frame 0 shows the WHOLE cube (with F). Line 1: the cut triangle PQR draws, the small corner piece F-P-Q-R lifts off up-right about 90 px and fades. Right side: two big cards "gain" / "lose" with a "?". Line 2: cards pulse. No numbers, no diagonals.
- **question**: full prompt card + figure within the scene's first second, choices row under the card. 1: triangle tints amber, the ten corners pop one by one with a running 1…10. 2: the definition text gets a highlight sweep. 3: the last sentence gets a highlight. 4: choices light up neutrally as read.
- **asked**: 1 name only. 2: "This line" = edge AB in red with a small ✗ and tag "edge"; "This one" = front-face diagonal B–E in red with ✗, tag "on a face" (front face tinted). 3: B–H in green with ✓, tag "through the inside"; the 3 faces at B (bottom, front, right) flash, none contains H.
- **try1**: pause card, `<Countdown seconds={5}>`, question with choices visible, no marks left from `asked`.
- **sol1-pairs**: 1: plan row "all pairs − edges − face diagonals". 2: from corner D nine thin rays reach the other nine corners; row `10 \times 9 = 90`. 3: one pair flashes from both ends; `\dfrac{90}{2} = 45`. Rays fade.
- **sol1-edges**: 1: front face tinted: one side bold "edge", diagonal B–E "face diagonal". 2: twelve cube edges count up 1…12, the three shortened ones (EP, BQ, GR) glow, faint ghost of the cut-off stubs. 3: PQ, QR, RP in amber count 13, 14, 15; `12 + 3 = 15`.
- **sol1-faces**: tally table on the right: "3 squares | 3 five-sided | 1 triangle". 1: bottom, left, back tint one after another. 2: their 2 diagonals each; `3 \times 2 = 6`. 3: front, top, right tint; on the front face corner F ghosts out, P and Q pop in, corners numbered 1–5. 4–5: FLAT front face panel (label "front face, seen flat"), scale 380 px: (1000,800) (1380,800) (1380,534) (1266,420) (1000,420). 4: pick the corner (1000,800): its two neighbours go grey, two diagonals draw to the other two. 5: all five diagonals draw; `5 \times 2 = 10`, `\dfrac{10}{2} = 5`. Clear the panel. 6: `3 \times 5 = 15`; little triangle glows, "0". 7: `6 + 15 + 0 = 21`; the front and top faces tint and only their shared edge EP glows.
- **sol1-answer**: rows `45 − 15 = 30`, `30 − 21 = 9`, badge "C 9", chime at END; then during the hold the 9 lines draw in the solid.
- **sol2-old**: 1: the WHOLE cube is back, no lines. 2: AG, BH, CE, DF draw in green, each with both ends flashing; "4". 3: the slice removes F, line D–F turns red and vanishes; `4 − 1 = 3`. 4: AG, BH, CE stay; briefly show one old face diagonal (A–C on the bottom) "still on a face".
- **sol2-new**: old lines dimmed. 1: three amber dots, P enlarged. 2: front + top tint; A, B, E, G, H get grey rings ("on these two faces"); C and D stay un-ringed. 3: C and D pulse; P–C and P–D draw in purple. 4: Q: front + right tint, Q–D and Q–H draw; then R: top + right tint, R–A and R–D draw. 5: `3 \times 2 = 6`. 6: triangle PQR tints, its three sides flash "same face", ✗.
- **sol2-answer**: 1: green 3 + purple 6: `3 + 6 = 9`, C badge. 2: intro cards return: "lose 1", "gain 6", `4 − 1 + 6 = 9`, tick on "gain". 3: two method cards "Count all, take away: works for any solid with flat faces and no dents" / "Watch what changes: a small cut on a shape you know".
- **traps**: four red cards with small figures: A `4` whole cube with its 4 diagonals; B `3 \times 2 = 6` the three square faces with their diagonals; D `45 − 12 − 21 = 12`, the three triangle sides glowing "3 edges missed"; E `12 + 3 = 15` all edges bold. A small green "C 9" chip stays.
- **variant**: 1: the WHOLE prism, top and bottom triangles tint. 2: the top front right corner is sliced off, 8 corners count up. 3: text "Sliced prism, 8 corners. How many space diagonals?"
- **try2**: pause, `<Countdown seconds={5}>`, variant figure + text visible.
- **variant-answer**: 1: `8 \times 7 = 56`, `56 \div 2 = 28`. 2: `9 + 3 = 12` (amber triangle sides). 3: front and right tint with 5 corners each; `5 + 5 = 10`. 4: top then back tint; `2 + 2 = 4`. 5: both triangles tint, 0; `10 + 4 = 14`. 6: `28 − 12 = 16`, `16 − 14 = 2`, badge, chime at END. 7: P–C then R–A draw in purple.
- **recap**: 1: "all pairs − edges − face diagonals" as one row, with the sliced cube. 2: "loses: 1 corner / gains: 3 corners". 3: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again!" />` (`at` is 0-based).

## Trap sums
A 4 = whole cube; B 3 × 2 = 6 = diagonals of the three square faces; D 45 − 12 − 21 = 12 (three new edges forgotten); E 12 + 3 = 15 = edges.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "More or / Fewer?" ("Fewer?" in red). Figure, big, right half: the sliced cube with the amber triangle, the cut-off corner piece floating just up-right, and ONE green line B–H inside. No numbers, no choices, no other lines.
