# 2026-12-24-four-birds-tied-game (amc_practice_amc8_mock_test_template:c2-780)
**Answer:** Hawks vs Crows, choice C (index 2). **Variant answer:** Foxes and Lions tied (Foxes 4, Bears 3, Wolves 9, Lions 1)

**Prompt (verbatim):** Hawks, Owls, Jays and Crows each play every other team once. A win gives \(3\) points, a tie gives each team \(1\) point, and a loss gives \(0\). The final points are Hawks \(7\), Owls \(6\), Jays \(3\) and Crows \(1\). Which game ended in a tie?
**Choices:** A Hawks vs Owls, B Hawks vs Jays, C Hawks vs Crows, D Owls vs Jays, E Jays vs Crows

**Parent:** none (NEAR; 2026-11-29-smudged-league-score has the same scoring, other question). All scenes are new.
Lines are scene:line, counted from 0. No figure to scale.
Badges: Hawks #0cc281, Owls #7b61ff, Jays #2b9fd9, Crows #f5a524, always in the bank's order. Score table: badge + points.
The full season (the only one that fits): Hawks beat Owls and Jays, Hawks tie Crows, Owls beat Jays and Crows, Jays beat Crows.

## Not on screen before
- 6 games: sol1-total:1. 18: :3. 17 and "1 missing": :4. "one tie": :5. The list 0, 3, 6, 9: sol1-teams:0. Ticks and crosses on scores: :1.
- No line between Hawks and Crows alone before sol1-teams:4. Win / loss arrows: sol1-check. Variant: 17 variant-answer:0, the tied pair :3.

## Scenes
- intro:0 score table with four badges and points. No game lines lit.
- question:1 badges in a square, all six game lines grey; :2 chips "win 3, tie 1 each, loss 0"; :3 scores 7, 6, 3, 1; :4 "which game was tied?"; :5, :6 choice rows as read.
- asked:0 six game lines with "?"; :1 two empty badge slots joined by "=". try1 pause card.
- sol1-total:0 points pour into a pool; :1 "4 x 3 = 12", halves to 6 games; :2 win tile 3, tie tile 1 + 1 = 2; :3 six tiles of 3, 18, chip "each tie: -1"; :4 "7 + 6 + 3 + 1 = 17", gap of 1 glows; :5 "exactly 1 tie".
- sol1-teams:0 list 0, 3, 6, 9; :1 ticks on 6 and 3, marks on 7 and 1; :2 "7 = 3 + 3 + 1", "1 = 1"; :3 the two tie points drift together; :4 reveal the pair, badge C.
- sol1-check:0 Hawks' three lines get results; :1 the other three lines; all scores tick.
- sol2:0 table with W, T, L columns; :1 "3 + 1 + 1 = 5" fails, Hawks 2-1-0; :2 Owls 2-0-1; :3 Jays: 1-0-2 or 0-3-0, the second crossed out; :4 Crows 0-1-2, pair lights; :5 tip card.
- traps, one red card per wrong choice (A = :0 and :1, B = :2, D = :3, E = :4): :1 two blank Owl games "need 5", options 3 + 3 = 6 and 3 + 1 = 4; :2 "1 + 1 + 1" against "1 tie in the league"; :3 the list 0, 3, 6, 9 with 6 and 3 ticked; :4 Hawks' 7 off the list.
- variant:0, :1 new table Foxes 4, Bears 3, Wolves 9, Lions 1. No choices. try2 pause.
- variant-answer:0 "4 + 3 + 9 + 1 = 17", 18 - 17 = 1; :1 3 and 9 ticked, 4 and 1 marked; :2 two empty slots; :3 reveal Foxes = Lions; :4 results: Wolves beat all three, Foxes beat Bears, Bears beat Lions.
- recap:0 "3 per game - real total = ties"; :1 "0, 3, 6, 9 need no tie"; :2 SignOff "Happy detective work!".

## Traps (the bank has no notes; all worded "what you'd get if")
- A Hawks vs Owls: paired the top two; the Owls would need 5 points from two games.
- B Hawks vs Jays: read 3 points as three ties; the league has one tie.
- D Owls vs Jays: picked the teams whose scores need no tie.
- E Jays vs Crows: paired the bottom two; the Hawks' 7 then has no tie.

**Thumb:** chip "AMC 8 Practice", hook "Find the TIE" (last word red); the table 7, 6, 3, 1 with badges. No 17 or 18, no pair joined.
