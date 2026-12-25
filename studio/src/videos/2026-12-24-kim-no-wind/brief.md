# Brief: 2026-12-24-kim-no-wind

Question `amc_practice_amc8_arithmetic_template:c2-142`. Answer **24 minutes, choice A (index 0)**. Variant answer **18 minutes**.
No parent (NEAR; the nearest videos are other rate problems). New figure, below. Lines are 1-based within each scene.

Prompt (verbatim): "Kim bikes from home to the park in \(20\) minutes with the wind behind her. She bikes back the same way in \(30\) minutes with
the wind against her. She pedals at the same steady effort both ways, and the wind is steady. How many minutes would the one-way trip take
with no wind?"
Choices A–E: 24, 25, 30, 48, 50. No bank figure.

Model (said in `asked` L3): the steady wind adds a fixed speed one way and takes away the same speed the other way.

## Shared visuals
- Kim's own speed violet `#7b61ff`, wind green `#0cc281` when it helps and red `#ef4343` when it hurts, middle speed amber `#f59e0b`.
- Figure A (path): home left, park right, 1400 px, Kim on a bike, wind streaks across the sky.
- Figure B (sol1): the path as a strip of 120 thin blocks, grouped in tens so it stays readable.
- Figure C (speed line): number line 0–7 blocks per minute, 200 px per unit.
- Figure D (sol2): two 60-minute bars, cut into 3 trips of 20 and 2 trips of 30.

## Not on screen too early
- Before the pause: time chips "20 min" and "30 min" only, tag "no wind: ? min". No time line with a mark between 20 and 30, no blocks,
  no path length. Figure A is schematic; don't animate the calm ride against a clock.
- 120 blocks not before sol1-blocks L2; 6 and 4 not before L3 / L4; 5 not before sol1-middle L3; 24 and ✓ on chip A not before sol1-middle L5.
- Variant: no 36 blocks or speeds before variant-answer (36 minutes against the wind is given); 18 only on its L5.

## Scenes
- **intro** L1: Figure A, Kim rides right with the streaks, then left against them; the streaks stop, "?".
- **question** L1: card, chip "with the wind: 20 min". L2: chip "against: 30 min". L3: "same effort", "steady wind" marked. L4: "no wind: ? min".
  L5: chips A–E light as read.
- **asked** L1: name line. L2: same path both ways. L3: arrows "own speed + wind" and "own speed − wind", equal wind arrows, no numbers.
- **try1**: pause card, 5 s, question visible.
- **sol1-blocks** L1: the path splits into blocks. L2: "120 blocks (we choose)". L3: `120 ÷ 20 = 6`. L4: `120 ÷ 30 = 4` blocks per minute.
- **sol1-middle** L1: Figure C, marks at 6 ("own + wind") and 4 ("own − wind"). L2: two equal wind arrows point from the middle to 4 and 6.
  L3: amber mark at 5. L4: `120 ÷ 5`. L5: `= 24 minutes`, ✓ chip A, chime at line end.
- **sol2** L1: Figure D, two empty 60-minute bars. L2: 3 trips. L3: 2 trips. L4: green and red wind arrows of equal length cancel.
  L5: `3 + 2 = 5` trips in 120 min. L6: `120 ÷ 5 = 24`. L7: "when to use" card.
- **traps** L1: B, `(20 + 30) ÷ 2 = 25`. L2: green bar 20 min, red bar 30 min. L3: "2 windy trips > 2 calm trips" (no totals here).
  L4: C, slower mark at 4 against 5. L5: D, `24 + 24 = 48`, out and back. L6: E, `20 + 30 = 50`.
- **variant** L1: lake, chips "12 min", "36 min". L2: "no wind: ? min". No choices. **try2**: pause card, 5 s.
- **variant-answer** L1: 36 blocks. L2: `36 ÷ 12 = 3`. L3: `36 ÷ 36 = 1`. L4: middle mark 2, `36 ÷ 2`. L5: `18 minutes`, chime.
- **recap** L1: equal wind arrows. L2: "average the speeds, not the times". L3: SignOff "See you next time!".

## Traps
- B 25: the average of the two times (bank note); the wind hurts for longer than it helps.
- C 30: the time against the wind; calm must be quicker.
- D 48: the no-wind round trip (bank note).
- E 50: the windy round trip (bank note).

## Thumb
Hook "Push or Fight?". Kim on a bike, wind streaks, tags "20 min →" and "← 30 min". No "24", no "25", no blocks.
