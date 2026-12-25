# Five Teams, One Missing Score (2026-12-24-five-team-missing-score)

Question `amc_practice_amc8_mock_test_template:c2-710` (level 5). Answer **1** (choice B, index 1). Variant answer **4**.
Parent: `2026-11-29-smudged-league-score` (TWIN: four teams with 7, 5, 4 there, answer 0; here five teams named A to E, ten games).

Prompt: "Five teams play a soccer tournament. Each team plays every other team once. A win gets \(3\) points, a tie gets \(1\) point for each team, and a loss gets
\(0\) points. The table shows the points of four teams. How many points did team E get?" Table: A 10, B 7, C 5, D 4, E ?.
Choices: A 0, B 1, C 2, D 3, E 4.

## Records (W T L)
A 3 1 0, B 2 1 1, C 1 2 1, D 1 1 2 (0 4 0 is ruled out), E 0 1 3.

## Scenes
- Intro, question: the five-row table with team E's score smudged; choices listed value first.
- Asked, pause: each team plays four games.
- Solution 1: each record read with game slots; ten games, at most 30 points, A to D hold 26, so at most four ties;
  D cannot tie all four (nine tie spots would need five tied games); so five tie spots, odd, E ties too: at least three tied games,
  at most 27 points, E has 1. One full set of results: ties A-B, C-D, C-E; A beats C, D, E; B beats D, E; C beats B; D beats E.
- Solution 2: total wins equal total losses, so E has three more losses than wins: 0 wins, 1 tie, 3 losses.
- Variant: five teams, four have 9, 8, 7, 0. The fifth beat the 0 team and tied once: 4 points.
- Recap: read each record, count the tied games, use the total.

## Traps
- 4: ties ignored (30 - 26).
- 3: only one tie taken away (30 - 1 - 26), but team C tied twice.
- 2: only two tied games (30 - 2 - 26), but team D tied too.
- 0: four tied games, all team D's (30 - 4 - 26), but then E tied D and has a point.
