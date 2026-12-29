# 2026-12-24-league-point-totals (amc_practice_amc8_counting_template:c1-343)
**Answer:** 11, choice B (index 1): totals 20 to 30. **Variant answer:** 7 (four teams, a win gives 4: 24, 22, 20, 18, 16, 14, 12)

**Prompt (verbatim):** Five teams each play every other team once. A win gives \(3\) points, a loss gives \(0\), and a tie gives each team \(1\) point. How many different values are possible for the total number of points earned by all the teams?
**Choices:** A \(10\), B \(11\), C \(20\), D \(21\), E \(30\)

**Parent:** none (NEAR; 2026-11-29-smudged-league-score has the same scoring but asks for a missing score). All scenes are new.
Lines are scene:line, counted from 0. No figure to scale. Teams are five colored shields with no letters (letters belong to the choices).

## Not on screen before
- 10 games: sol1-games:1. 30: sol1-ties:0. 29: :1. 28: :2. 20 as a total: :3. The count 11: sol1-ties:7. (The choice row shows all five numbers from question:4, no emphasis.)
- Variant: 6 games variant-answer:0; the totals :1 to :3; the count 7 only :5.

## Scenes
- intro:0 five shields, their point counters flow into one big "total ?" box.
- question:1 shields in a ring; :2 rule chips "win 3, loss 0, tie 1 each"; :3 the "total ?" box; :4 choice row.
- asked:0 five blank score cards slide into the box; :1 box shows "how many different numbers?". try1 pause card.
- sol1-games:0 one shield sends 4 lines; :1 ring fills with all lines, "5 x 4 = 20", each line counted from both ends, then "10 games"; :2 two game tiles: win tile 3, tie tile 1 + 1 = 2; :3 "total depends on ties".
- sol1-ties:0 ten game tiles all "3", total 30; :1 one tile flips to "2", total 29; :2 second flips, 28; :3 the rest flip one by one, total 20;
  :4 tiles flip at random, each on its own; :5 row "ties: 0 1 2 ... 10" with the 0 glowing; :6 under each tie count its total 30 ... 20, a counter runs with "?" as its value; :7 reveal 11 totals, badge B.
- sol2:0 number line, two ends blank; :1 ends 20 and 30; :2 marker at 20 hops to 21; :3 hops on to 30; :4 "10 steps + the start = 11"; :5 tip card.
- traps, one red card per line (A, D, C, E): :0 ties 1 to 10 with the 0 missing, 0 pops in; :1 20 games struck, "0 to 20 ties"; :2 left end of the line; :3 right end.
- variant:0 four shields, "win = 4"; :1 "loss 0, tie 1 each"; :2 "how many totals?". No choices. try2 pause.
- variant-answer:0 "4 x 3 / 2 = 6 games"; :1 six tiles of 4, 24; :2 a tile flips 4 to 2, "-2"; :3 the seven totals pop one by one, no counter; :4 odd numbers between them greyed out; :5 reveal 7 totals.
- recap:0 "total <- number of ties"; :1 "count from 0"; :2 SignOff "Enjoy the games!".

## Traps
- A 10 (bank note): counted the games, forgot that zero ties is possible.
- C 20: the smallest total, not the number of totals. E 30: the biggest total.
- D 21: what you'd get if you counted each game twice (20 games, 0 to 20 ties).

**Thumb:** chip "AMC 8 Practice", hook "Add them ALL?" (last word red); five shields in a ring around a "?" box, chips "win 3", "tie 1 + 1". No 10, 20, 30 or 11.

## As built (Composition.tsx)
- Shields sit in a row (not a ring) under the question card in question/asked/try1; the ring (pentagon with 10 chords) is only in sol1-games, a diamond with 6 chords in variant-answer.
- sol1-ties: 10 game tiles (3 -> 2 flips), big readout (30, 29, 28, "…", 20, "?"), ties row 0..10 with the totals row 30..20 under it, badge 11 + choice row (B green) on the last line.
- sol2: number line 20..30, marker hops one tick at a time; traps: card per choice (A: dashed 0 slot pops in; D: struck "20 games"; C/E: end dot of an 11-dot line).
- variant-answer: six tiles of 4, tile flips sync with the seven totals (24..12); odd slots show a grey ✗ (no odd numbers on screen); badge 7.
- After review: sol1-ties also keeps a running row 30 → 29 → 28 → … → 20 (big readout "?" while a tile has flipped but the new total isn't spoken); sol2's tile flips 2 → 3; trap D ends "0 to 20 ties → 21"; the six tiles stay to the end of variant-answer.
