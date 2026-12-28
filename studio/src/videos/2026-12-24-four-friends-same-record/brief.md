# 2026-12-24-four-friends-same-record (amc_practice_amc8_counting_template:c1-356)
**Answer:** 3/8, choice C (index 2). **Variant** (three friends, each pair plays twice): 23/32.
**Parent:** 2026-11-30-unbeaten-or-winless (TWIN; AMC 10-style, six teams, the opposite event). Change every "AMC 10" chip, badge and label to AMC 8, "teams" to "friends".

**Prompt (verbatim):** Four friends each play every other friend once in a game with no ties. In every game, each player is equally likely to win. What is the probability that every friend wins at least one game and loses at least one game?
**Choices:** A \(\frac{1}{8}\), B \(\frac{1}{4}\), C \(\frac{3}{8}\), D \(\frac{1}{2}\), E \(\frac{3}{4}\)

Off-scale rule: N/A (a game graph, no measurements). Fractions on screen as \dfrac, digits at least 48 px.
Figure: parent's game graph with 4 nodes on a square, not 6 on a hexagon: A (330, 260), B (710, 260), C (710, 640), D (330, 640), all 6 edges; the diagonals A-C and B-D
cross at (520, 450), not a node. A decided game has an arrowhead at one third of the edge (not the middle, so the diagonals' arrows don't collide), from winner to loser.
Colours: a win green #0cc281, all-loser violet #7b61ff, overlap amber, traps red. Each node carries a small "wins" counter.

## Scenes (scene:line, lines from 0)
- intro:0 the graph, all games grey; one arrow flips back and forth on edge A-B; two chips "a win?" and "a loss?". Don't show 6 or 64.
- question: prompt card and choice chips from :0. :1 highlight "every other friend once", "no ties"; :2 "equally likely" with a coin; :3 highlight "at least one" twice.
- asked:0 letters A to D appear on the nodes (choice chips dimmed, so the two letter sets don't mix); :1 A's 3 edges light; two small cards "3 wins" and "0 wins" crossed out.
- try1:0 pause card, 5 s, prompt and choices visible, all games grey.
- sol1-total: :0 4 × 3 = 12, 12 ÷ 2 = 6 games, edges numbered 1 to 6; :1 2 × 2 × 2 × 2 × 2 × 2 = 64.
- sol1-totals (new): four win boxes A to D. :0 "sum = 6"; :1 0 and 3 crossed out, 1 or 2 left; :2 1 + 1 + 1 + 1 = 4, two boxes step up to 2; :3 2, 2, 1, 1.
- sol1-count: :0 the six pairs listed AB, AC, AD, BC, BD, CD as spoken; :1 A and B ringed "2 wins", edge A-B "2 ways", arrow A to B;
  :2 arrows B to C and B to D; :3 A's other edges A-C and A-D pulse, "2 ways"; :4 arrows A to C, D to A, then C to D (counters 2, 2, 1, 1);
  :5 the mirrored picture (A to D, C to A, D to C); :6 2 × 2 = 4, 6 × 4 = 24.
- sol1-answer: :0 24/64, ÷ 8 arrows, no result; :1 REVEAL 3/8, chip C green, chime at line end.
- sol2 (parent's two overlapping circles, "wins all" and "loses all"): :0 header "count the bad ones"; :1 A's 3 arrows out, the other 3 games "2 × 2 × 2 = 8";
  :2 A and B both with 3 arrows out crossed out at edge A-B, 4 × 8 = 32; :3 second circle 32, overlap glows amber "counted twice";
  :4 A all-winner, B all-loser: 5 arrows drawn, only C-D grey; 4 × 3 = 12 pairs; :5 12 × 2 = 24 in the overlap, 32 + 32 - 24 = 40;
  :6 64 - 40 = 24, tag "same number, by luck" linking the two 24s, 24/64 = 3/8; :7 "when to use" pill.
- traps: :0 A, only friend A lit with 3 arrows out, 1/8; :1 B, A with 3 arrows out or 3 arrows in, 1/4; :2 both cards tagged "bad thing, one friend";
  :3 D, 1/2, only the "wins all" circle crossed out, the "loses all" circle flashes "forgot"; :4 E, 3/4, only friend A lit; :5 all four nodes light, "all at once".
- variant: :0 triangle graph A, B, C with two edges per pair (6 games); :1 question card. try2:0 pause, 5 s. No counts.
- variant-answer: :0 3 × 2 = 6 games, 64 outcomes, "4 games each"; :1 one node with 4 arrows out, other 2 games 2 × 2 = 4, 3 × 4 = 12; :2 second circle 12;
  :3 overlap 3 × 2 = 6 (A beats B and C twice, C beats B twice: every edge decided); :4 12 + 12 - 6 = 18, 64 - 18 = 46; :5 46/64, ÷ 2; :6 REVEAL 23/32, chime.
- recap: :0 card "win totals always add up to the number of games"; :1 the two circles, "subtract the overlap once"; :2 SignOff "See you at the next one!".

## As built (differs from the plan above)
- Nodes are people icons until asked:0, then letters. Win counters are pills above/below the nodes, counted from the arrows on screen; shown only where wins matter.
- asked keeps the prompt card on the right; "3 wins" / "0 wins" are struck left of the graph. Pause cards: small graph left, countdown beside it.
- sol2 and variant-answer: circle totals (32, 32 / 12, 12) stand outside the circles, the overlap count inside. sol2:7 is a "Use it when" card.
- recap: :0 the four win boxes 2 + 2 + 1 + 1 = 6 games; :2 "You + 3 friends!" graph, then SignOff.

## Traps
- A 1/8: the chance that one certain friend wins all three games.
- B 1/4: the chance that one certain friend wins all three or loses all three.
- D 1/2: rules out only an all-winner, 32 of 64, and forgets the all-loser.
- E 3/4: the chance that one certain friend gets both a win and a loss, not all four.

## Not on screen early
- 6 games and 64 before sol1-total; win boxes before sol1-totals; 24 before sol1-count:6; 3/8 outside the choice row, and any tick on C, before sol1-answer:1.
- 64 and 12 before variant-answer:0 and :1; 46 before :4; 23/32 before variant-answer:6.

## Thumb
Hook "A Fair Share?"; chip "AMC 8 Practice"; the 4-node graph with all six edges, a "?" on each edge, no arrows. Not the parent's thumb (all-winner, all-loser and their shared game are solution 2 here). No fraction.
