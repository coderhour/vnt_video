# Brief: 2026-12-24-zoe-meets-buses

Question `amc_practice_amc8_mixed_template:c1-096`. Answer **12 minutes, choice B (index 1)**. Variant answer **20 minutes**.
Nearest video `2026-11-18-buses-every-8` (NEAR: it counts buses met on a whole trip). Its bus icons and road can be reused, nothing else.
Lines are 1-based within each scene.

Prompt (verbatim): "Buses leave a station every \(15\) minutes and drive away from it along a straight road at \(40\) km per hour. Zoe bikes along
the road toward the station at \(10\) km per hour. How many minutes pass between one bus she meets and the next?"
Choices A–E: 10, 12, 15, 20, 60. No bank figure.

## Shared visuals
- Station at the left end. Buses violet `#7b61ff` drive right, Zoe green `#0cc281` rides left. The space between two buses amber `#f59e0b`.
- Figure A (road): 1500 px, three or four buses with equal spaces, Zoe between two of them. No km marks.
- Figure B (solutions): close-up of one space, 10 km = 1000 px, bus at the left end, Zoe at the right end.

## Not on screen too early
- Before the pause: no space label (no "10 km" between buses), no closing speed, no stopwatch reading. Figure A is schematic: don't run it
  to scale against a clock; the stopwatch in `asked` shows "? min".
- "10 km apart" not before sol1-space L3; "50" not before sol1-close L3; 12 and ✓ on chip B not before sol1-close L6.
- Variant: no 18 km *space*, 54 or 20 before variant-answer (18 km/h is given); 20 only on its L4.

## Scenes
- **intro** L1: Figure A, Zoe rides left, a bus passes her, the next one is coming, "?".
- **question** L1: card, "every 15 min" marked, buses leave the station. L2: "40 km per hour". L3: "10 km per hour", Zoe's arrow. L4: goal marked.
  L5: chips A–E light as read.
- **asked** L1: name line. L2: two arrows facing each other. L3: stopwatch starts at one bus, stops at the next, "? min".
- **try1**: pause card, 5 s, question visible.
- **sol1-space** L1: the road freezes, two buses highlighted. L2: second bus at the station, first one down the road, "15 min". L3: `15 min = 1/4 h`,
  `1/4 × 40 = 10 km` on the amber space. L4: both buses move, the amber space keeps its length.
- **sol1-close** L1: Figure B: Zoe beside bus 1, bus 2 is 10 km away. L2: arrows 40 (violet) and 10 (green). L3: `40 + 10 = 50 km/h`.
  L4: `10 ÷ 50 = 1/5 h`; bus and Zoe meet 8 km | 2 km into the space (no labels on those). L5: `1/5 × 60`. L6: `= 12 minutes`, ✓ chip B, chime at line end.
- **sol2** L1: "1 hour" card. L2: friend by the road, 4 buses tick past. L3: Zoe rides 10 km. L4: that ride covers one amber space, `4 + 1 = 5`.
  L5: `60 ÷ 5 = 12`. L6: "when to use" card.
- **traps** L1–L2: C, friend standing still. L3: A, "10 km ≠ 10 min". L4–L5: E, `10 ÷ 10 = 1 h`, bus drawn parked, then driving.
  L6–L8: D, `40 − 10 = 30`, `10 ÷ 30 = 1/3 h = 20 min`; Zoe turned around, a bus coming from behind.
- **variant** L1: chips "every 30 min", "36 km/h". L2: "18 km/h", "? min". No choices. **try2**: pause card, 5 s.
- **variant-answer** L1: `1/2 × 36 = 18 km`. L2: `36 + 18 = 54 km/h`. L3: `18 ÷ 54 = 1/3 h`. L4: `20 minutes`, chime. L5: `2 + 1 = 3` buses.
  L6: `60 ÷ 3 = 20`.
- **recap** L1: amber space between two buses. L2: add the speeds, space ÷ total. L3: SignOff "See you at the next stop!".

## Traps
- A 10: the spacing in km, not a time (bank note).
- C 15: the time between departures (bank note); true only for someone standing still.
- D 20: what you'd get if you subtracted the speeds; right for riding away from the station.
- E 60: the bike's speed alone covers the space (bank note).

## Thumb
Hook "Here Comes Another!". Zoe on a bike facing two buses, tags "every 15 min", "40 km/h", "10 km/h". No km between the buses, no minutes answer.
