# Build brief: 2026-12-24-cars-slow-zone-gap

Question `amc_practice_amc8_arithmetic_template:c2-034`. Answer **24** = choice **E** (index 4). Variant answer **75**. No parent (NEAR, nothing reused but stock lines).
Prompt (verbatim): "Cars drive in a line at 20 meters per second, with the front of each car 40 meters behind the front of the car ahead. The line enters a slow zone where every car drives at 12 meters per second. No car passes another, and cars enter the zone at the same rate that they arrive at it. How many meters apart are the fronts of the cars inside the slow zone?"
Choices: A 2, B 8, C 12, D 20, E 24.

## Global
`narration.json` + `verify.py` are the contract. Line numbers are 1-based within each scene. Level 4 of 5; chip "AMC 8-style". Shown == said.
KaTeX >= 48 px, one idea per row. Traps red #ef4343, correct #21c45d. Choice chips A-E on screen by question L2-3, highlighted as read; no tick before the reveal.
try1 / try2: pause card, 5 s countdown, question + figure still visible. Reveal lines get the one strong motion beat and a soft chime at the end of the line.
## Shared figure
Side-view road, cars drive left to right. A vertical dashed line at x = 1000 is where the slow zone (amber tint) begins. A small flag marks each car's FRONT; every distance runs flag to flag.
Scale 16 px per meter: 40 m = 640 px. Cars are drawn about 90 px long. Green #0cc281 = front car, Purple #7b61ff = the car behind it.
**Before the pause only ONE car is inside the zone, with a "?" bracket fading out behind it**: the unknown space is never drawn, so the 40 m bracket can't be used as a ruler for it.

## Scenes
- intro L1: a line of cars reaches the zone; brake lights on.
- question L2-7: verbatim card; L2 "20 m/s"; L3 bracket 40 m, front to front, before the zone; L4 zone sign "12 m/s"; L5 a "no passing" icon; L6 "?" bracket; L7 chips.
- asked L1: the flags on the fronts. L2 one car changes speed exactly when its flag touches the line.
- sol1-follow: L1 names the cars. L2 Green's flag at x = 1000. L3 Purple's flag at x = 360, bracket 40 m, "20 m/s". L4 row 40 / 20 = 2 s.
- sol1-answer: L1-2 Green drives 2 s at 12 m/s while Purple comes to the line (both move at once; real ratio 24 m = 384 px to 40 m = 640 px). L3 bracket from the line to Green's flag, "2 x 12 = ?". L4 **24 m**, chip E ticks. L5 both move on, bracket unchanged. L6 a third and a fourth car, same bracket.
- sol2: L1 bracket 40 m. L2 Purple's speed minus Green's: 20 - 12 = 8 m each second. L3 two ticks of 8 m eaten off the bracket: 16 m. L4 40 - 16 = 24. L5 note.
- traps: red cards. A 2 = seconds between cars (L1). B 8 = 20 - 12, the gain each second (L2-3). C 12 = the zone speed, one second of driving; two are needed (L4-5). D 20 = half of 40, but half of the speed 20 is 10, not 12 (L6-7).
- variant: "fast zone" (blue tint), 15 m/s before, 25 m/s inside, 45 m between fronts; one car inside, "?" bracket. No choices.
- variant-answer (8 px per meter: 45 m = 360 px, 75 m = 600 px): L1 45 / 15 = 3 s. L2 3 x 25 = "?". L3 **75 m**. L4 "3 s" stays, the bracket is longer.
- recap: L1 "space = speed x time gap", the time gap fixed. L2 slow = bunched up, fast = spread out. L3 SignOff "Enjoy the ride!".

## Not on screen before
Two cars inside the zone: sol1-answer L4 onward. 2 s: sol1-follow L4. 24 outside its chip: sol1-answer L4. 75: variant-answer L3.
## Thumb
Hook "Mind the Space"; figure: two cars 40 m apart before the line, one car in the zone with a "?" bracket. Never two cars inside the zone.
