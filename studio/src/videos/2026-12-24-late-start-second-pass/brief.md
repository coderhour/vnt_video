# Brief: 2026-12-24-late-start-second-pass
Question `amc_practice_amc8_arithmetic_template:c2-028`. Answer **C = 140** (index 2). Variant (Mia 50 s, Leo 30 s, 20 s later) **105**.
Prompt (verbatim): "Pia and Quin run in the same direction around a circular track. Pia takes 60 seconds per lap and Quin takes 40 seconds per lap.
Pia starts at the start line. Quin starts at the same line 10 seconds later. How many seconds after Quin starts does he pass Pia for the second time?"
Choices: A 20, B 120, C 140, D 150, E 240. No bank figure.
NEAR. Listed parent `2026-12-01-three-runners-track`: reuse its circular track and runner dots; different question. Lines are 0-indexed.
`narration.json` + `verify.py` are the contract.

## Global
- Circular track, start line at the bottom, both run counterclockwise. Pia violet #7b61ff, Quin green #0cc281, name tags on both.
- Positions by formula, T = seconds after Quin starts: Quin T/40 laps, Pia (T + 10)/60 laps.
  First pass T = 20 (half a lap from the start), second pass T = 140 (Quin 3.5 laps, Pia 2.5: the same point, opposite the start line).
- Never show 140 outside the choice row before sol1-second L3; never 105 before variant-answer L4.
- Before the pause: no simulation that reaches a pass, no "20 m" and no track length.

## Scenes
- intro: Pia already a little way along the track, Quin waiting at the line.
- question: prompt card + choices. L2 tags "60 s per lap", "40 s per lap". L3 "+10 s" beside Quin. L4 highlights "second time".
- asked: L0 Pia leaves, Quin waits; when he sets off, a stopwatch icon appears with "starts with Quin".
- try1: Countdown 5, card and choices stay.
- sol1-speeds: L0 label "120 m" on the track with a "we pick it" tag. L1 "120 / 60, 120 / 40" stay whole. L2 the track grows, times unchanged.
  L3 "Pia: 2 m/s". L4 "Quin: 3 m/s".
- sol1-first: L0 Pia moves for 10 s, arc "20 m". L1 "3 - 2 = 1 m/s gained". L2 dots meet halfway round, stopwatch 20 s, badge "1st pass".
- sol1-second: L0 Quin in front; the arc from him forward to Pia is almost the whole circle. L1 "120 m at 1 m/s = 120 s", gained-distance bar fills.
  L2 "20 + 120 = ?". L3 "140 s", chime at line end; choice C green, dots meet halfway round again. L4 "3 x 140 = 420 m = 3 1/2 laps".
  L5 "2 x 150 = 300 m = 2 1/2 laps".
- sol2: rows, one per line. L0 "t = seconds Quin has run". L1 "Quin t/40", "Pia (t + 10)/60". L2 first pass "equal", second pass "1 lap more".
  L3 "t/40 = (t + 10)/60 + 1". L4 "3t = 2t + 20 + 120". L5 "t = 140". L6 tip card "later pass: change the 1".
- traps (one card per value): A 20 = first pass. B 120 = gap between passes. D 150 = counted from Pia's start. E 240 = 2 x 120, as if both started
  together (L3); L4 the 20 m head-start arc beside a whole lap.
- variant / try2: new card, names Mia (violet) and Leo (green), no choices.
- variant-answer: L0 "150 m, 3 m/s, 5 m/s". L1 "60 m / 2 = 30 s". L2 "150 / 2 = 75 s". L3 "30 + 75 = ?". L4 "105 s", chime.
- recap: L0 card "1st pass: head start. Each later pass: 1 more lap". L1 SignOff "Ready, set, go!".

## Off-scale
Before the pause draw Pia's lead as about a quarter of the circle (the true lead is one sixth), marked "not to scale". From sol1 on it is true.

## Thumb
Chip "AMC 8 Practice". Hook "Catch Her Twice!" Figure: circular track, the green runner behind the violet one, a "+10 s" tag.
Never 20, 120 or 140, no stopwatch reading, no choices.

## As built
Track: start at the bottom, runners counterclockwise; Pia outer lane (name outside), Quin inner lane (name inside). Question/asked/pause: small track + chips, Pia's lead drawn 1/4 lap ("not to scale").
sol1-second: choice row C turns green at line 3; check rows are single rows "3 x 140 = 420 m = 3 1/2 laps". Traps: cards A, B, D, E (E's L4 shows a 1-lap bar vs the 20 m head start).
Pause2 puts the Mia/Leo card left, track middle, countdown right. Thumb: "Catch Her Twice!", track + "+10 s".
After review: the dots always follow T (Quin T/40, Pia (T + 10)/60 laps). sol1-first runs T 0 to 20 from "both run" to "first pass", with "gap: N m" and "1 lap: 120 m" under the track (nothing inside it).
sol1-second: T 20 to 30 in L0, then a fast-forward to T = 140 during L1, in step with the gained bar and the shrinking arc; the 140 s reading comes only at L3.
sol2 has the same track on the right (T 0 to 20 at "first pass", 140 at "ahead"). sol1-speeds: the longer track is labelled "longer" and shrinks back to 120 m.
