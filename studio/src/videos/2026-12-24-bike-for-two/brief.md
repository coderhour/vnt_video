# Brief: 2026-12-24-bike-for-two

Question `amc_practice_amc8_arithmetic_template:c2-035`. Answer **120 minutes, choice A (index 0)**. Variant answer **140 minutes**.
Nearest video `2026-11-19-share-one-bike` (NEAR: there the drop point is ours to choose, for the shortest time). Its road figure (two riders,
bike, drop flag) can be reused with the names Ana / Bo. Lines are 1-based within each scene.

Prompt (verbatim): "Ana and Bo must travel \(12\) kilometers. They have one bike that carries one person, and the bike goes \(12\) kilometers
per hour. They walk at \(4\) kilometers per hour. They leave together: Ana rides and Bo walks. Ana leaves the bike by the road and walks on.
When Bo reaches the bike, he rides it the rest of the way. They arrive at the same time. How many minutes does the trip take?"
Choices A–E: 120, 150, 180, 240, 360. No bank figure.

## Shared visuals
- Ana green `#0cc281`, Bo violet `#7b61ff`, bike / drop flag amber `#f59e0b`.
- Figure A (road): one straight road, 1400 px, start left, finish flag right, tag "12 km" over the whole road. Two lanes: Ana above, Bo below.
  Solid lane = biking, dotted lane = walking.
- Figure B (time bars, solutions only): minutes to scale, 240 min = 1200 px; bike blocks light, walk blocks dark.

## Not on screen too early
- Before the pause the drop flag sits at **72%** of the road (off-scale on purpose, tag "somewhere", no km label; checked in verify.py).
  Never at the middle, no "6 km", no "halfway".
- "5 min / km", "15 min / km" not before sol1-rates; equal halves not before sol1-tie L3; 120 and ✓ on chip A not before sol1-tie L7.
- Variant: no 10 km split, no 140 before variant-answer; 140 only on its L4.

## Scenes
- **intro** L1: Figure A without numbers; Ana rides off, Bo walks, both heading for one finish flag, "?" over it.
- **question** L1: prompt card slides in, "12 km" and "one bike" marked. L2: "12 km per hour", "4 km per hour". L3: Ana drops the bike at the
  72% flag and walks on. L4: Bo reaches it and rides; "same time" marked. L5: "How many minutes" marked. L6: chips A–E light as read.
- **asked** L1: name line. L2: flag tag "where?", then "arrive together". L3: chips "km per hour" → "minutes?".
- **try1**: pause card, 5 s, question visible.
- **sol1-rates** L1: one-kilometer tile. L2: `60 ÷ 12 = 5` min/km (bike). L3: `60 ÷ 4 = 15` min/km (walk). L4: `15 − 5 = 10` min quicker.
- **sol1-tie** L1: first part glows, "+10 min for Ana" per km. L2: second part glows, "+10 min back for Bo" per km. L3: the flag slides from 72%
  to the middle, "equal parts". L4: `12 ÷ 2 = 6`; labels 6 km | 6 km. L5: `6 × 5 = 30`, `6 × 15 = 90`. L6: `30 + 90 = ?`.
  L7: `= 120 minutes`, ✓ chip A, chime at line end.
- **sol2** L1: one kilometer tile cut out of the road, no flag. L2: `5 + 15 = 20` min per km for the pair. L3: `12 × 20 = 240`, one long bar.
  L4: the bar splits into two equal bars, `240 ÷ 2 = 120`. L5: "when to use" card.
- **traps** L1: D. L2: C, `12 × 15 = 180`. L3: E, `180 + 180`. L4–L6: B, flag at 9 km (3/4 of the road): Bo `9 × 15 = 135`, `3 × 5 = 15`, total 150;
  Ana `9 × 5 = 45`, `3 × 15 = 45`, total 90; bars end at different places, "no tie".
- **variant** L1: road "20 km", chips "bike 15 km/h", "walk 6 km/h". L2: flag "?" at 72%, "together". No choices. **try2**: pause card, 5 s.
- **variant-answer** L1: `60 ÷ 15 = 4`, `60 ÷ 6 = 10` min per km. L2: 10 km | 10 km. L3: `10 × 4 = 40`, `10 × 10 = 100`. L4: `140 minutes`, chime.
- **recap** L1: road cut in two equal halves, lanes swap. L2: "one person's trip = the answer". L3: SignOff "See you down the road!".

## Traps
- D 240: both people's times added; they travel at the same time.
- C 180: walking all 12 km (bank note).
- E 360: what you'd get if you added two full walks.
- B 150: Bo's time with the bike left at 9 km; Ana would need only 90, so no tie.

## Thumb
Hook "Who Walks More?". Two stick travelers and one bike on a road, tags "12 km" and "1 bike", no flag at the middle, no minutes.
