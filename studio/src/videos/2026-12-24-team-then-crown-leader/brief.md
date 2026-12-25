# Brief: 2026-12-24-team-then-crown-leader
Question `amc_practice_amc8_mock_test_template:c2-318`. Answer **192, choice D (index 3)**. Variant answer **160**. NEAR `2026-12-01-committee-teacher-chair` (fixed size, two kinds of people).
Prompt (verbatim): "A club has \(6\) members. The club picks a team of one or more members, and then picks one person on the team to be its leader. How many ways can this be done?"
Choices A-E: 63, 64, 186, 192, 384.
Lines are 0-based within each scene. Show each number when its line says it, not before.
Look: six round member badges 1-6 in a row; on the team = green `#0cc281`, off = pale grey, leader = small gold crown; "on / off" switches in violet `#7b61ff`.

## Not on screen before
- "Leader first": before `sol1` 1. Switches and 2s: before `sol1` 3. 32: before `sol1` 4.
- 192 as a result and the green chip D: before `sol1` 8 (a choice only before). Variant: 160 before `variant-answer` 4.

## Scenes
- intro 0: six grey badges, a crown floating above with "?". No switches.
- question 0-4: badges + prompt card; 2 a sample team {2, 4, 5} turns green and the crown lands on 4; 4 the choice row.
- asked 0: a team of 1, then a team of 6. 1: the same team {2, 4, 5} twice, crown on 4 and on 5, tag "2 different ways".
- try1: pause card, countdown 5, prompt + choices.
- sol1 0: teams of 2 and 5 with "2 leaders?" "5 leaders?". 1: the crown hops over all six badges, `6`. 2: crowned badge locked green, the other five outlined.
  3: an on/off switch under each of the five, `2` each. 4: `2 x 2 x 2 x 2 x 2 = 32`. 5: all five off, leader alone, check.
  6: one finished team, a single crown, "1 leader = counted once". 7: `6 x 32` with no result. 8: `= 192`, choice D green, chime at line end.
- sol2: table "size | teams | leaders | ways". 1: 1 | 6 | 1 | 6. 2: 2 | `6 x 5 / 2 = 15`. 3: x 2 = 30. 4: 3 | `6 x 5 x 4 = 120`, six orders of one trio.
  5: `120 / 6 = 20`, x 3 = 60. 6: 4 | 15 | 4 | 60, two greyed badges. 7: 5 | 6 | 5 | 30, one greyed badge. 8: 6 | 1 | 6 | 6. 9: `6 + 30 + 60 + 60 + 30 + 6 = 192`, check.
  10: "only teams of 3 or 4?" with two rows lit.
- traps: red cards, see below; 0-5.
- variant 0-1, try2: five badges, a crown and a helper star, "team of 2 or more". No working.
- variant-answer 0: crown hops 5, star hops the other 4. 1: `5 x 4 = 20`. 2: three switches, `2 x 2 x 2 = 8`. 3: `20 x 8`. 4: `160`, green, chime.
- recap 0: crown first, then switches. 1: SignOff "See you soon!".

## Traps
- B 64 (0): 2^6 teams, empty one included, no leader. - A 63 (1): 2^6 - 1, still no leader (bank note).
- C 186 (2-3): leaves out the six one-person teams, 192 - 6 (bank note: 6 x 31).
- E 384 (4-5): 6 x 2^6, a switch on the leader too (bank note). Show the leader's switch crossed out.

## Thumb
Chip "AMC 8 Practice". Hook "Who's in Charge?" ("Charge?" gold). Figure: six badges, one crown hovering with a question mark. No switches, no 32, no 6 x anything.
