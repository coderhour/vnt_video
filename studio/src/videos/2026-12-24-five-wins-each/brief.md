# 2026-12-24-five-wins-each (amc_practice_amc8_mock_test_template:c2-319)
**Answer:** 3, choice B (index 1). **Variant** (nine teams, at least 6 wins): 5.

**Prompt (verbatim):** Seven teams play a tournament. Each team plays every other team once, and every game has a winner. What is the greatest number of teams that could each win at least \(5\) games?
**Choices:** A 2, B 3, C 4, D 5, E 6

**Parent:** 2026-11-17-tournament-four-wins (TWIN: same 7 teams, needs 5 wins, not 4). Reuse its team discs, heptagon of 21 chords, win
arrows (purple, winner to loser), wins jar, tallies and row panel. No bank figure and no length to measure, so nothing to draw off-scale.

**The key difference:** here the total alone does NOT decide it. Four teams need 20 wins and there are 21, yet they play only
18 games. The parent's "total, then build" argument is not enough; scene `top` closes the gap.

Colours: strong teams green #0cc281, others light grey, win arrows violet #7b61ff, loss chips and impossible rows red #ef4343.

## Not on screen before
- A 3-team answer badge, or choice B lit: build:4. Until then "3" appears only as the three OTHER teams in top:1.
- 21: games:2. 18: top:2. Variant 5 as an answer: variant-answer:6 (the 5 in variant-answer:3 is "5 games go").

## Scenes (scene:line, lines from 0)
- intro:0 seven blank discs on a heptagon, each with a chip "5 wins?".
- question:0 full prompt card + choices row at once, 21 faint chords; :1 mark "every game has a winner", chip "no ties"; :2 mark
  "greatest number" and "at least 5"; :3 choice chips 2, 3, 4, 5, 6 pulse in order (the voice does not read them).
- asked:0 name line; :1 goal chip "as many teams as possible with 5+ wins"; :2 chip "all in ONE tournament". try1:0 pause card.
- games:0-3 = parent `games`, unchanged: 7 x 6 = 42, half is 21 games, 21 win tokens in the jar.
- bound (parent layout, new numbers):0 five green discs, 5 x 5 = 25; :1 25 > 21, red cross, chips "6?" and "7?" crossed too;
  :2 four green discs, 4 x 5 = 20 < 21, neutral "?" tag, NO tick.
- top (new):0 the 6 chords among the four green discs glow, (4 x 3) / 2 = 6; :1 the 12 chords to the three grey discs glow, 4 x 3 = 12;
  :2 6 + 12 = 18, the 3 grey-to-grey chords stay dim; :3 18 < 20, red cross on "4 teams".
- build:0 discs named, A, B, C green in a triangle, D, E, F, G grey; :1 12 arrows from A, B, C to D-G, tally "4" each; :2 arrows
  A to B, B to C, C to A; :3 4 + 1 = 5, tally "5" with a tick on each; :4 reveal "3 teams", badge B. Games among D-G stay plain chords.
- losses (new; parent `top` layout):0 one team's 6 games, 5 win chips and 1 loss chip; :1 four discs with one empty loss slot each,
  4 x 1 = 4 losses at most; :2 the 6 inside chords each drop one red loss chip, only 4 slots, 2 chips spill out; :3 a larger group outline with
  four discs circled inside; :4 A, B, C circle: 3 chords, 3 chips, one per slot; :5 tip card "Nearly all wins needed? Count losses."
- traps:0 A: seven discs in a ladder, all arrows down; :1 tallies 6, 5, 4, 3, 2, 1, 0, then the top three turn into the circle; :2 C:
  20 < 21 with a red "not enough"; :3 the 3 chords among the other three teams light up, 21 - 3 = 18; :4 D: 5 x 5 = 25 > 21;
  :5 E: one disc with 6 chords, then 6 x 5 = 30 > 21.
- variant:0 nine blank discs; :1 card "at least 6 wins each?", chip "no ties". No choices. try2:0 pause card.
- variant-answer:0 one disc's 8 chords, 8 - 6 = 2 losses; :1 six discs, 6 x 2 = 12 loss slots; :2 (6 x 5) / 2 = 15 > 12, red cross, chips "7", "8", "9" crossed too;
  :3 one disc leaves with its 5 chords, 15 - 5 = 10 games and 12 - 2 = 10 slots, all filled; :4 circle, each beats the next two,
  plus arrows to the four grey discs; :5 2 + 4 = 6; :6 reveal "5 teams".
- recap:0 the group's games glow, "count the wins they can give"; :1 "limit" card, then "build it" card; :2 SignOff "Good luck out there!".

## Traps
- A 2: ranked order, each team beats all below it: wins 6, 5, 4, 3, 2, 1, 0.
- C 4: total only, 20 < 21; misses that 3 of the wins belong to games between the other three teams.
- D 5: the number of wins given as the number of teams; would need 25 > 21.
- E 6: the number of games each team plays; six teams would need 30 > 21.

**Thumb:** chip "AMC 8 Practice", hook "Room at the top?" (last word red), heptagon of discs, a few win arrows, "5 wins?" chips on all seven.
