# Builder brief: 2026-12-01-decagon-triangle-chain

Question `amc_practice_amc10_mixed_template:c2-028`. Answer **320 (choice C)**. Variant (octagon): **64**. 58 lines.
Hook pattern: **surprise** ("the triangles always line up in one single chain"; paid off in chain-link line 3).
Sign-off: "Happy solving!" (`SignOff text="Happy solving!"` on recap line 3).
Title: "Decagon Into Triangles: It's Not 1430! | AMC 10 Counting". Thumb hook: **"How Many Chains?"** (shares no word with the title).
verify.py asserts everything below (brute-force enumeration of all 1430 triangulations).

## Figure coordinates (screen px, y down)
Regular decagon, centre (520, 470), radius 330, vertex k at angle -90° + 36°·k (clockwise from top). Vertex labels are NOT shown/spoken (indices are for this brief only):
0 (520,140) · 1 (714,203) · 2 (834,368) · 3 (834,572) · 4 (714,737) · 5 (520,800) · 6 (326,737) · 7 (206,572) · 8 (206,368) · 9 (326,203).
Stage stays above y 860. Right panel (x ≥ 960) for rows, cards, choices.
- Decagon edge: thick dark outline; "on the edge" sides = highlighted in primary `#0cc281` when a triangle owns them.
- Diagonals: purple `#7b61ff`, medium stroke.
- Colours: ears = gold/amber fill; middle triangles = light green fill; rule-breaking triangle = red `#ef4343` fill.

**ZIGZAG** (the good example, used throughout): triangles in chain order
(9,0,1)ear · (9,1,8) · (1,8,2) · (8,2,7) · (2,7,3) · (7,3,6) · (3,6,4) · (6,4,5)ear.
Diagonals: 9-1, 1-8, 8-2, 2-7, 7-3, 3-6, 6-4. Ear tips: 0 and 5.
**BAD** (breaks the rule): diagonals 0-3, 3-6, 6-0, 0-2, 3-5, 6-8, 6-9; red centre triangle (0,3,6), no side on the edge.
**EX2** (tips four apart, Solution 2): (9,0,1)ear · (9,1,8) · (1,8,2) · (8,2,7) · (2,7,3) · (7,3,6) · (3,6,5) · (3,5,4)ear. Ear tips 0 and 4.
Short arc = corners 1,2,3; long arc = 9,8,7,6,5. Corners added by middle triangles in order: 8 (long), 2 (short), 7 (long), 3 (short), 6 (long), 5 (long).

## Scenes
- **intro** (frame 0: the decagon already on screen). L1: the ZIGZAG draws itself diagonal by diagonal, each triangle filling as it closes; its edge sides glow green. L2 (aha beat): dots at each triangle's centre linked by a line from ear to ear (a train/chain line through all 8), pill "always one chain!". No numbers/choices yet.
- **question**: decagon on the left (ZIGZAG faint), question card on the right (prompt text). L1 chip "AMC 10-style". L3: underline "at least one side on the edge". L5: choices row A 160 · B 288 · C 320 · D 640 · E 1430 (KaTeX ≥ 48 px). L6 name line, no change.
- **asked**: L1: ZIGZAG, every triangle with a green ✓ and its edge side(s) highlighted. L2: switch to BAD; the centre triangle (0,3,6) flashes red, its three corners ringed, "0 sides on the edge ✗". L3: ZIGZAG and its mirror image (reflect across the vertical axis through vertex 0/5: diagonals 1-9, 9-2, 2-8, 8-3, 3-7, 7-4, 4-6) side by side, small, with "2 different ways" (corners fixed).
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **chain-count**: ZIGZAG on the left, rows on the right.
  - L1: "triangles = ?". L2: row "angle sum = 8 × 180°". L3: "each triangle 180° → 8 triangles"; number the 8 triangles 1–8 lightly.
  - L4: the 10 edge sides light up one by one (counter "10 sides"); each side gets a tick in its own triangle's colour.
  - L5: row "8 triangles × at least 1 = 8 sides, 10 − 8 = 2 left over"; one side per triangle glows, then the 2 spare sides blink: ear (9,0,1) owns sides 9-0 and 0-1, ear (6,4,5) owns 4-5 and 5-6, so 0-1 and 5-6 are the spares.
  - L6: card "3 edge sides? impossible (that's the whole shape)" -> row "exactly 2 triangles with 2 edge sides".
- **chain-link**: L1: the 2 ears fill gold with label "ear", the other 6 green, label "1 edge side + 2 diagonals". L2: each diagonal pulses and draws a short link between the two triangles it separates; counts "2 neighbors" on a middle triangle, "1 neighbor" on an ear. L3 (hook payoff): the centre-dot chain from intro returns, ears as the two ends; train-car icon or pill "one chain!".
- **sol1-grow** (on a fresh decagon):
  - L1: chain header "build from one end".
  - L2: the ear tip marker walks dot-to-dot round all 10 corners (counter ×10), stops at 0; ear (9,0,1) fills gold.
  - L3: diagonal 9-1 pulses, "needs a triangle on the other side".
  - L4: two ghost candidates: (9,1,8) labelled "left" and (9,1,2) labelled "right", both green with their edge side highlighted.
  - L5: a red ghost candidate (9,1,5): no green side, "✗ no side on the edge".
  - L6: grow ZIGZAG turn by turn: left (9,1,8), right (1,8,2), left (8,2,7), right (2,7,3), left (7,3,6), right (3,6,4), with a turn chip row L R L R L R.
- **sol1-count**: L1: six turn chips each show "2", row "2 × 2 × 2 × 2 × 2 × 2 = 2⁶ = 64". L2: last ear (6,4,5) fills gold, tagged "forced". L3: row "10 × 64 = 640". L4: arrows on the ZIGZAG from BOTH ears (tip 0 and tip 5): the same chain read from either end. L5: row "640 ÷ 2 = 320", answer badge C 320, chime at END of the line.
- **sol2-arcs** (decagon with EX2):
  - L1: header "choose both ears".
  - L2: two adjacent corners (e.g. 0 and 1) as tips, the shared edge 0-1 flashes red, "✗ both need this edge".
  - L3: tips 0 and 4 marked; arcs coloured: short arc corners 1,2,3 (teal), long arc 9,8,7,6,5 (purple); labels "3 corners" / "5 corners".
  - L4: walk EX2 from ear (9,0,1): each middle triangle fills in order and its NEW corner pops (8, 2, 7, 3, 6, 5).
  - L5: ear (9,0,1) highlights corner 1 (short arc) and 9 (long arc) as "already held".
  - L6: rows "short arc: 2 new (2, 3)" and "long arc: 4 new (8, 7, 6, 5)" — show as coloured dots, no labels needed; step chips "long, short, long, short, long, long" (spell out; L/R is used for turns).
  - L7: six step slots, 2 marked "short"; row C(6,2) = 15 (KaTeX `\binom{6}{2}`).
- **sol2-sum**: a table on the right, one row per tip distance:
  | tips apart | short arc new | ways | pairs | total |
  | 2 | 0 | C(6,0) = 1 | 10 | 10 |
  | 3 | 1 | C(6,1) = 6 | 10 | 60 |
  | 4 | 2 | C(6,2) = 15 | 10 | 150 |
  | 5 | 3 | C(6,3) = 20 | 5 | 100 |
  L1 fills ways for rows 2 and 3; L2 row 5 (draw tips 0 and 5 straight across); L3 pairs column 10, 10, 10 (a small decagon with one tip pair rotating dot-to-dot); L4 pairs 5 (tips 0-5, 1-6, 2-7, 3-8, 4-9 straight across; rotating past 5 repeats); L5 total "10 + 60 + 150 + 100 = 320" (chime at end). L6 tag "check, no double counting".
- **traps**: four red trap cards with their sums:
  - D 640 = 10 × 64 ("forgot ÷ 2 for the two ends")
  - E 1430 = every triangulation (show BAD's red centre triangle as a small icon: "ignores the rule")
  - A 160 = 10 × 2⁵ ÷ 2 ("5 turns instead of 6")
  - B 288 = 9 × 64 ÷ 2 ("9 tips instead of 10")
- **variant**: regular octagon (centre (520,470), radius 330, vertex k at -90° + 45°·k), card "octagon, every triangle has a side on the edge: how many ways?". No answer, no example triangulation needed (or a faint generic one: diagonals 7-1, 1-6, 6-2, 2-5, 5-3).
- **try2**: pause card, `<Countdown seconds={5}>`.
- **variant-answer**: L1: octagon zigzag = (7,0,1)ear, (7,1,6), (1,6,2), (6,2,5), (2,5,3), (5,3,4)ear: 6 triangles, row "6 triangles = 2 ears + 4 middle". L2: rows "8 tips", "2⁴ = 16". L3: "8 × 16 = 128", "128 ÷ 2 = 64" (chime at end).
- **recap**: key idea card: "Every triangle on the edge → one chain, two ears" / "pick an end × left-or-right turns ÷ 2". L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 10 Practice", hook **"How Many Chains?"** (96 px), the ZIGZAG decagon big on the right half: gold ears, green middles, the centre-dot chain line through all 8 triangles. No numbers, no choices, no answer.
