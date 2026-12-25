# Build brief: 2026-12-24-trains-pass-both-ways

Question `amc_practice_amc8_arithmetic_template:c1-440`. Answer **24** = choice **D** (index 3). Variant answer **27**. No parent (NEAR, nothing reused but stock lines).
Prompt (verbatim): "A 150-meter train and a 250-meter train are on parallel tracks. Going in opposite directions, they pass each other completely in 10 seconds. Going in the same direction, the faster one passes the slower one completely in 50 seconds. What is the speed of the faster train, in meters per second?"
Choices: A 8, B 16, C 20, D 24, E 40.

## Global
`narration.json` + `verify.py` are the contract. Line numbers are 1-based within each scene. Level 4 of 5; chip "AMC 8-style". Shown == said.
KaTeX >= 48 px, one idea per row. Traps red #ef4343, correct #21c45d. Choice chips A-E on screen by question L2-3, highlighted as read; no tick before the reveal.
try1 / try2: pause card, 5 s countdown, question + figure still visible. Reveal lines get the one strong motion beat and a soft chime at the end of the line.
## Shared figure
Two horizontal tracks, trains as long rounded bars with lengths 3 : 5 (150 m = 270 px, 250 m = 450 px). Green #0cc281 = the 150 m train, violet #7b61ff = the 250 m train.
The bank never says which is faster. In sol1-same draw green as the fast one, with a small note "works either way". No speeds on the trains before the pause: only "?" badges.
Motion is schematic: opposite pass = quick, same-way pass = five times as long. No running clock and no speed scale; lengths are in meters, the answer is a speed, so no ruler can give it.

## Scenes
- intro L1: split view, top = opposite directions tagged "10 s", bottom = same direction tagged "50 s".
- question L2-7: verbatim card; L3 length labels; L4 top view passes; L5 bottom view passes; L6 underline "faster"; L7 chips.
- asked L1: marks "first overlap" and "fully clear"; L2 "Which one is faster?" with a "?" on each train.
- sol1-opposite: L1 noses touching. L2 tails just apart, "?" bracket between the two fronts. L3 bracket = 150 + 250 = 400 (whole green + whole violet). L4 row 400 / 10 = 40 "sum of speeds".
- sol1-same: L1 fast front at slow back. L2 fast back at slow front. L3 bracket "gain = 400 m" (slow train drawn standing still, ghost of the fast one at the start). L4 row 400 / 50 = 8 "difference".
- sol1-answer: two speed bars, total 40, fast bar has an extra piece 8. L2 cut the 8 off, total 32. L3 each bar 16. L4 the 8 returns, "?" on the fast bar. L5 **24**, chip D ticks.
- sol2: table "fast | slow | gain in 50 s". L2 row 20 | 20 | 0 (red). L3 row 24 | 16. L4 gain 8 x 50 = 400, tick. L5 note.
- traps: one red card each. A 8 = the difference (L1). B 16 = the slower train (L2). C 20 = 40 split evenly, no pass possible (L3-4). E 40 = the sum (L5).
- variant: new trains 120 m and 180 m (2 : 3), tags "6 s" and "75 s". No choices.
- variant-answer: L1 120 + 180 = 300. L2 300 / 6 = 50. L3 300 / 75 = 4. L4 bars: 50 - 4 = 46, half 23, "+ 4". L5 **27**.
- recap: L1 two arrow icons: opposite = add, same way = subtract. L2 SignOff "Choo choo for now!".

## Not on screen before
400, 40 (as a sum), 8 (as a gain): sol1. 24 outside its choice chip: sol1-answer L5. 27: variant-answer L5.
## Thumb
Hook "Which Speed Wins?"; figure: the two trains side by side with "10 s" and "50 s" tags and opposite / same-way arrows. No speeds, no 400.
