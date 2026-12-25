# Builder brief: 2026-12-25-ladder-of-wins

Question `amc_practice_amc10_counting_template:c1-712` (AMC 10, level 4). Answer **45/2048 (choice C)**. Variant (5 teams) answer **15/128**.

Prompt: Each of 6 teams plays each other team once. Each game has a winner, and each team is equally likely to win each game, independently of the other games. What is the probability that no two teams win the same number of games?

Choices: A 3/2048, B 45/4096, C 45/2048, D 15/512, E 45/1024. Core trick: six different win counts from 0 to 5 must be 5, 4, 3, 2, 1, 0, so the finishing
order forces every game: 6!/2^15. Hook pattern: **real-world setup** (as assigned). Contract: `narration.json` + `verify.py` (asserts every number below).
Related, not duplicates: `2026-11-30-unbeaten-or-winless` (some team wins or loses all), `2026-12-15-red-three-blue-two` (3/3/3/2/2/2 wins). Don't copy their figures.
Line numbers are 0-based (L0 = first line).

## Global figures
Teams, always the same badge (disc, white letter): **T** Tigers #7b61ff, **B** Bears #2f80ed, **O** Owls #0d9488, **F** Foxes #d9730d, **H** Hawks #be4b8a, **P** Pandas #555555.
No badge uses the trap red or the success green. Letters avoid W and L (used for results). In choice text always write "Choice B", so it isn't confused with the Bears badge.

- **Web** (intro, question, asked, game count): badges r = 50 on a regular hexagon, centre (480, 480), radius 290:
  T (480, 190), B (731, 335), O (731, 625), F (480, 770), H (229, 625), P (229, 335). All 15 pairs joined by grey lines (4 px), drawn under the badges.
  The three long diagonals meet at the centre: draw NO dot there (it would look like a seventh team).
- **Grid** (solution 1): 6x6 cells of 96 px, top-left corner (210, 200), so it spans x 210-786, y 200-776. Row badges at x = 150, column badges at y = 150, both in order T B O F H P (r = 36).
  Cell (row, column) = result of the ROW team against the COLUMN team: "W" on a light green tile, "L" on a light grey tile, 48 px. Diagonal cells hatched grey, always empty.
  Header "wins" at (860, 150); each row's total at x = 860, 56 px. Small key under the grid (y 815): "row team vs column team".
  Every game shows twice (W in one row, L in the mirror cell); fill both together.
- Right panel x 1000-1880 for maths (KaTeX >= 48 px, use `\dfrac`). Stage above y = 860. Captions use digits (`caption_digits: true` + a `captions` map in narration.json; if a line is reworded, update its key).

## Never show X before Y
- The list 5, 4, 3, 2, 1, 0 as the needed win counts, or a staircase: not before sol1-counts L2. In the intro all win counts are "?".
- 45/2048 as a result or a highlighted choice: not before sol1-total L5 (on the choice row it is one plain chip among five).
  45 may appear at sol1-total L3 and 2048 at L4, as separate terms, as spoken.
- 15 games: not before sol1-total L1. 2^15: not before sol1-total L2.
- Sol2: each fraction appears on its own line only, never the whole product early. 15/128 not before variant-ans L3.
- The grid is always a VALID tournament: never tween cells through a W/W or L/L mirror pair.

## Scenes
- **intro** (frame 0 = web with all 15 lines, each badge with a small "wins: ?" tag). L0: the six "?" tags pulse one after another, chip "all different". L1: a coin flips (settles before line end) and "How rare?". Whole scene <= 8 s.
- **question**: full prompt card up at once, small web beside it. L0 Mark sweep "each other team once" and "has a winner"; L1 "equally likely", "independently"; L2 "no two teams win the same number of games".
  L3-L5 choice chips A-E appear as read. L6 name line, no new visual.
- **asked**: web. L0 one line (T-B) glows and a coin lands: `P(\text{win}) = \tfrac12` as a chip with an arrow drawn from winner to loser, key "winner → loser". L1 goal pill "All 6 win counts different: probability?".
- **try1**: pause card, `<Countdown seconds={5}>`, question visible.
- **sol1-counts**: L0 T's five lines glow, "5 games"; then six slots 0 1 2 3 4 5 in the right panel. L1 "6 counts" above the slots, "6 teams" (six badges) below them. L2 one badge drops into each slot (P→0, H→1, F→2, O→3, B→4, T→5), "each used once".
- **sol1-forced**: empty grid, right panel shows the current team's reasoning in one line.
  L0 row T: total 5, five W's fill left to right; column T fills with L's. L1 row B: total 4; its L under T glows, "1 loss: to whom?". L2 arrow from T's row to that L, then row B's other four cells fill W (mirror L's in column B).
  L3 row O: total 3; its two L's (T, B) glow; then W W W against F, H, P. L4 row F: 2 W's; row H: 1 W; row P: total 0, all L.
  L5 the W tiles form a staircase above the diagonal: brighten it as one shape (**the aha beat**); totals column reads 5, 4, 3, 2, 1, 0; card "finishing order → every game decided".
  Final rows: T: - W W W W W | B: L - W W W W | O: L L - W W W | F: L L L - W W | H: L L L L - W | P: L L L L L -.
- **sol1-orders**: L0 six place slots "1st ... 6th" with choice counts 6, 5, 4, 3, 2, 1 under them. L1 `6\times5\times4\times3\times2\times1 = 720`. L2 "1 order ↔ 1 set of results"; pill "720 outcomes work".
- **sol1-total**: L0 web returns, `6\times5 = 30`; each badge shows 5 short line-ends. L1 one line glows from both ends ("counted by T and by B"), `30\div2 = 15` games. L2 `2\times2\times\cdots\times2 = 2^{15}`, "all equally likely".
  L3 `\dfrac{720}{2^{15}} = \dfrac{16\times45}{2^{15}} = \dfrac{2^4\times45}{2^{15}}`. L4 strike 2^4 on top and turn 2^15 into 2^11, with note `15-4 = 11`, `2^{11} = 2048`.
  L5 `\dfrac{45}{2048}`, choice C chip green, chime at END of the line.
- **sol2-champ**: row of six badges at the left. L0 crown icon hovers, no team chosen. L1 `\dfrac12\times\dfrac12\times\dfrac12\times\dfrac12\times\dfrac12 = \dfrac1{32}`. L2 T and B side by side, their one game: "only one can win it".
  Then `\dfrac1{32}` under each of the six badges with plus signs. L3 `= \dfrac6{32}`.
- **sol2-peel**: L0 T gets the crown and slides up to a "champion" shelf; five badges stay, each with a small "lost to T" tag. L1 one of the five glows with "4 games left, win all 4" and `\dfrac1{16}` each.
  L2 `\dfrac5{16}`, then B, then O move to the shelf as `\dfrac48` and `\dfrac34` appear, badge counts 5, 4, 3 beside them. L3 F leaves; H and P remain: "one must win", `1`.
  Table in the right panel, one row per step: teams left 6, 5, 4, 3, 2 | chance 6/32, 5/16, 4/8, 3/4, 1.
- **sol2-multiply**: L0 `\dfrac6{32}\times\dfrac5{16}\times\dfrac48\times\dfrac34\times1`. L1 `\dfrac3{16}\times\dfrac5{16}\times\dfrac12\times\dfrac34`. L2 `3\times5\times1\times3 = 45`, `16\times16\times2\times4 = 2048`, then `\dfrac{45}{2048}` with a green check.
  L3 two cards: "1: results are forced" / "2: avoid huge numbers".
- **traps** (red cards, working on each):
  L0 B: `\dfrac{720}{2^{16}} = \dfrac{45}{4096}`, "16 games ✗". L1 E: `\dfrac{720}{2^{14}} = \dfrac{45}{1024}`, "14 games ✗". L2 `6\times5\div2 = 15` with a green check.
  L3 D: `\dfrac6{32}\times\dfrac5{16}\times\dfrac48 = \dfrac{15}{512}`, missing `\times\dfrac34` as a dashed empty box.
  L4 triangle F, H, P at the vertices of an equilateral triangle with arrows winner → loser: F→H, H→P, P→F, each badge tagged "1 win" (wins among these three; all three lost to T, B and O).
  L5 A: `\dfrac{45}{2048}\div15 = \dfrac3{2048}`. L6 the exponent 15 in `2^{15}` glows, "15 games: already here".
- **variant**: five badges T B O F H on a regular pentagon with 10 grey lines, coin icon, the question as text: "5 teams, each pair plays once, every game 50-50. P(no two teams have the same number of wins) = ?". Full question up by L0's end; L1 Mark sweep on the goal.
- **try2**: pause card, `<Countdown seconds={5}>`, variant question visible.
- **variant-ans**: L0 slots 4, 3, 2, 1, 0 filled by the five badges. L1 `5\times4\times3\times2\times1 = 120`. L2 `5\times4\div2 = 10` games, `2^{10} = 1024`. L3 `\dfrac{120}{1024} = \dfrac{15}{128}` with note `\div8`, chime at END.
- **recap**: L0 the finished staircase grid, order T B O F H P beside it. L1 `\dfrac{\text{orders}}{\text{all outcomes}} = \dfrac{6!}{2^{15}}` with "6! = 6×5×4×3×2×1" in small text (48 px).
  L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"How Rare?"** (lines "How", "Rare?", "Rare?" in red). Figure: the web, big (hexagon radius 230, badges r = 56), each badge showing "?" in place of its letter, and one large gold coin
lower right, clear of the badges and lines. No win counts, no staircase, no fractions.

## Title / thumb pairs considered
1. **"Coin-Flip League: No Two Teams Tied? | AMC 10 Probability" + "How Rare?"** (chosen)
2. "6 Teams, 15 Coin Flips, No Ties? | AMC 10 Probability" + "How Rare?" (gives away the game count, a trap)
3. "Six Teams, Six Different Scores | AMC 10 Probability" + "Any Repeats?"
4. "The Perfect Staircase League | AMC 10 Probability" + "Pure Luck?" (staircase hints at the method)
5. "Every Win Count Different: The Odds | AMC 10 Probability" + "Six Teams, No Ties?"
#1 beats #2: it reads as a puzzle, keeps the 15 games for the solver, and doesn't echo the older title "6 Teams, No Ties".
