# Builder brief: 2026-12-24-one-whole-around-a-ring
Answer: 1/4 (choice C). Variant answer: 25. Hook pattern: guess first (as assigned). Sign-off: `SignOff text="You have got this!"`.

## Shared figures
**Ring** (left half, centre about (480, 450), R = 270 px, y down). Six circles, radius about 62, clockwise from top left:
x1 (-R/2, -0.866R), x2 (R/2, -0.866R), x3 (R, 0), x4 (R/2, 0.866R), x5 (-R/2, 0.866R), x6 (-R, 0).
Six edges join neighbours only (x1x2, x2x3, x3x4, x4x5, x5x6, x6x1). An edge = a product. Never draw a diagonal, except the dashed grey opposite pairs named below. Labels in Tex, 48 px or more.
Odd team = violet, even team = green, but all circles are neutral until sol1-teams line 1.

**Rectangle** (right half, equal scale both ways). Height = x1 + x3 + x5, width = x2 + x4 + x6. Drawn sizes (do not print them): rows top to bottom x1 0.16, x3 0.14, x5 0.10 (total 0.40); columns left to right x2 0.20, x4 0.18, x6 0.22 (total 0.60). At 1100 px per unit it is 660 wide, 440 high; x5 row = 110 px, x1 row = 176 px. It is deliberately not a square.

| | x2 | x4 | x6 |
|---|---|---|---|
| x1 | neighbour | OPPOSITE | neighbour |
| x3 | neighbour | neighbour | OPPOSITE |
| x5 | OPPOSITE | neighbour | neighbour |

Neighbour boxes: solid fill, label x1x2 etc. Opposite boxes (x1x4, x3x6, x5x2): grey hatch.

## Never show X before line Y (lines are 1-based in each scene)
- 1/4 appears only as neutral choice C until sol1-square line 3; tick or highlight choice C only at sol1-reach line 4.
- Never show 1/2 inside a circle or the state "two halves" before sol1-reach line 2. The intro must not show a finished two-spot pile.
- 1/6 as a total only from sol1-equal line 2. 9 or 9/36 only from sol2-slide line 4.
- The variant answer 25, "5 × 5" and any 5 in a spot only in variant-answer, on their lines. No choice row for the variant.
- Two teams / colours only from sol1-teams line 1; for the variant only from variant-answer line 1.
- Choices A 1/6, B 1/5, C 1/4, D 1/3, E 1/2 in one neutral style until the reveal. Use \dfrac.

## Scenes
- intro: ring on screen at frame 0 with empty spots, and a bar labelled "1" in the middle. L1: the bar breaks into six equal bits that hover toward the six spots. L2: two small cards, "spread evenly" (six small bits) vs "pile it up" (an unfinished heap with "?", on no particular spots). No scores.
- question: full question card up at once: "Nonnegative real numbers x1, …, x6 have sum 1. What is the largest possible value of x1x2 + x2x3 + x3x4 + x4x5 + x5x6 + x6x1?" L1: highlight "x1 + … + x6 = 1". L2: light the products left to right in the expression, the last one on "x six by x one". L3: highlight "largest possible". L4: choice row, each as it is read.
- asked: L1: ring only. L2: labels x1 to x6 land in the ring, then x1 pulses with its two edges to x2 and x6. L3: chips "0 is allowed", "fractions are allowed", "sum = 1".
- try1: Countdown 5; question, ring and choices visible.
- sol1-equal: L1: 1/6 in all six circles. L2: 1/36 on each edge, one by one, then 6 × 1/36 = 6/36 = 1/6. L3: chip "1/6 works. More?"; keep it.
- sol1-teams: L1: colour alternately around the ring, violet, green, … L2: team lists, odd: x1, x3, x5; even: x2, x4, x6. L3: run a pulse along all six edges, each edge half violet, half green. L4: (x1 + x3 + x5)(x2 + x4 + x6).
- sol1-grid: ring small at the left, rectangle at the right. L1: outline, height and width labels with the sums. L2: the cuts draw in, nine boxes; row and column labels. L3: the six neighbour boxes fill one at a time while the matching ring edge lights. L4: the three opposite boxes hatch while dashed lines x1-x4, x3-x6, x5-x2 show in the ring. L5: row "our total = rectangle - 3 hatched boxes ≤ rectangle", with "every box ≥ 0".
- sol1-square: only the outline rectangle (no boxes). L1: height + width = 1. L2: sides labelled 1/2 + t and 1/2 - t. L3: (1/2 + t)(1/2 - t) = 1/4 - t². Show 1/4 + t/2 - t/2 - t² with the two middle terms struck out first. L4: "≤ 1/4", and the rectangle morphs with height + width constant from 0.40 × 0.60 to 0.50 × 0.50; label "square: t = 0".
- sol1-reach: L1: x1x4 = 0, x3x6 = 0, x5x2 = 0. L2: ring values 1/2, 1/2, 0, 0, 0, 0. L3: edge x1x2 shows 1/2 × 1/2 = 1/4, the other five edges show 0. L4: tick choice C, chime at the END of the line. Small note "x1 = x2 = 1/2 is one way to do it" (other ways exist; do not say "only").
- sol2-idea: L1: x1 and x4 pulse, dashed grey line between them with a small "no product". L2: light edges x1-x2, x1-x6, then x4-x3, x4-x5. L3: card "neighbours of x1: x6 + x2" vs "neighbours of x4: x3 + x5", arrow to the bigger; row "change = amount moved × (bigger sum - smaller sum) ≥ 0".
- sol2-slide: chips stacked in the ring spots, score badge "score /36" in the centre. Chips travel straight between spots. Update the score only after the chips land. Order is (x1, x2, x3, x4, x5, x6):
  - L1: (1,1,1,1,1,1), score 1+1+1+1+1+1 = 6; show 6/36.
  - L2: x4 to x1. Neighbour sums x4: 1+1 = 2, x1: 1+1 = 2. State (2,1,1,0,1,1), score 2+1+0+0+1+2 = 6.
  - L3: x5 to x2. Neighbour sums x5: 0+1 = 1, x2: 2+1 = 3. State (2,2,1,0,0,1), score 4+2+0+0+0+2 = 8.
  - L4: x3 to x1. Neighbour sums x3: 2+0 = 2, x1: 1+2 = 3. State (3,2,0,0,0,1), score 6+0+0+0+0+3 = 9.
  - L5: x6 to x2. Neighbour sums x6: 0+3 = 3, x2: 3+0 = 3. State (3,3,0,0,0,0), score 9.
- sol2-finish: L1: "stuck = everyone left is a neighbour of everyone else". L2: only x1, x2 lit; briefly try a third (x3) and flash the missing x1-x3 link. L3: a + b = 1, so ab ≤ 1/4; also 9/36 = 1/4. L4: two pills, "two teams → rectangle", "no two teams → slide" (small icon: a ring of five, where colouring alternately fails).
- traps-equal: L1: A card "6 × 1/36 = 1/6". L2: square of side 1/2 cut into a 3 × 3 grid of 1/6 by 1/6 boxes, three hatched: "1/4 - 3/36 = 1/6". L3: B card "1/6 < 1/5 < 1/4".
- traps-three: L1: D card, a triangle of three 1/3s with all three links: "1/9 + 1/9 + 1/9 = 1/3". L2: the ring with x1 = x2 = x3 = 1/3, rest 0, two lit edges and a red cross between x1 and x3: "1/9 + 1/9 = 2/9". L3: E card "1/2 × 1/2 = 1/4, not 1/2".
- variant: five neutral circles in a straight row, four edges, NO link from last to first. "sum = 10". L2: light the four edges. On screen: ab + bc + cd + de with a + b + c + d + e = 10 (letters only on screen).
- try2: Countdown 5; variant question and row visible.
- variant-answer: L1: colour a, c, e violet and b, d green. L2: 3 × 2 rectangle: neighbour boxes ab, cb, cd, ed filled; ad and eb hatched. L3: (a + c + e) + (b + d) = 10, 5 × 5 square. L4: row 0, 5, 5, 0, 0 and 5 × 5 = 25, chime at the END.
- recap: L1: two-coloured ring, arrow, rectangle, "total ≤ team × team". L2: rectangle becomes a square, "equal teams, then check you can reach it". L3: SignOff.

## Thumb
- Chip "AMC 10 Practice". Hook: "Think it's 1/6?" with the fraction in red (1/6 is wrong choice A).
- Figure: the ring, big, six circles with thick edges, x1 to x6 labels, alternate violet and green. No 1/4, no 1/2, no choices.
- Title + thumb pairs considered:
  1. "Share 1 Whole Around a Ring: Go Equal?" + "Think it's 1/6?" (chosen)
  2. "Six Numbers, One Whole: What's the Max?" + "Spread or pile?"
  3. "Go Equal? Not in This Ring!" + "Spread or pile?"
  4. "Two Teams Hide in This Long Sum" + "Six products, 1 trick"
  5. "Slide the Chips: The Score Never Drops" + "Beat 1/6?"
  Pair 1 beats pair 2 because the thumb names one specific trap and the title makes you doubt equal shares.
