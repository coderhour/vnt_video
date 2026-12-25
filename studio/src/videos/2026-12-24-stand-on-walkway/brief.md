# Brief: 2026-12-24-stand-on-walkway

Question `amc_practice_amc8_mock_test_template:c2-080`. Answer **90 seconds, choice C (index 2)**. Variant answer **50 seconds**.
No parent (NEAR; cable cars and escalator videos are other problems). New figure, below. Lines are 1-based within each scene.

Prompt (verbatim): "Mo walks along a moving walkway at an airport. Walking in the direction the walkway moves, he goes from one end to the
other in 30 seconds. Walking the other way at the same walking speed, he takes 90 seconds. How many seconds would the trip take if he stood
still on the walkway?"
Choices A–E: 45, 60, 90, 120, 180. No bank figure.

## Shared visuals
- Mo's walking violet `#7b61ff`, the walkway's own speed green `#0cc281`, the gap amber `#f59e0b`.
- Figure A (walkway): flat belt 1400 px long with chevrons drifting right, handrails, a gate at each end, Mo as a simple walker.
- Figure B (speed bars, solutions only): 1 ft/s = 260 px. "With" = violet 2 + green 1; "against" = violet 2 with green 1 taken off its end.
- Figure C (sol2): a strip of equal tiles, one tile = one walkway length.

## Not on screen too early
- Before the pause Figure A has no length label and no "feet"; chevrons and Mo are schematic, tag "not to scale". Clock chips only
  "with: 30 s" and "against: 90 s". The standing Mo has the chip "? s". Don't animate the three rides against one running clock.
- 90 feet, 3 ft/s, 1 ft/s not before sol1-speeds. "Walkway 1 ft/s" not before sol1-gap L5. Answer 90 and ✓ on chip C not before sol1-gap L7.
- Mo's walking speed (2 ft/s) is never spoken: draw its bar without a number.
- Variant: no feet, speeds or 50 before variant-answer; 50 only on its L5.

## Scenes
- **intro** L1: Mo stops walking, the belt carries him slowly, "?" over him.
- **question** L1: card, name line. L2: Figure A. L3: Mo walks right with the chevrons, chip "30 s". L4: Mo walks left, chip "90 s", "same walking
  speed" marked. L5: Mo stands, chip "? s". L6: choice chips light as read.
- **asked** L1: two chips "walking" (violet), "walkway" (green). L2: arrows same way → then opposite. L3: violet fades, green stays with "?".
- **try1**: pause card, 5 s, question visible.
- **sol1-speeds** L1: ruler under the belt, "? ft". L2: "90 ft (pretend)". L3: `90 ÷ 30 = 3 ft/s`. L4: `90 ÷ 90 = 1 ft/s`.
- **sol1-gap** L1: bar "walking + walkway = 3". L2: bar "walking − walkway = 1". L3: amber gap `3 − 1 = 2`. L4: the gap splits into two equal green
  pieces, "added" and "taken away". L5: `2 ÷ 2 = 1 ft/s`. L6: Mo stands, `90 ft ÷ 1 ft/s`. L7: `= 90 seconds`, ✓ chip C, chime at line end.
  L8: small table: 180 ft → 6, 2, walkway 2 ft/s → 90 s again.
- **sol2** L1: Figure C, clock "90 s each way". L2: 3 tiles fill (30 s each). L3: 1 tile fills below. L4: 2 amber tiles stick out. L5: they split, one
  green tile each: "walkway alone: 1 length in 90 s". L6: "when to use" card.
- **traps** L1–L2: A, `90 ÷ 2 = 45`, the gap bar shows two green pieces. L3: B, `(30 + 90) ÷ 2 = 60`. L4: D, `30 + 90 = 120`, out and back
  arrows. L5–L6: E, `90 ÷ 1/2 = 180`; two half pieces make a gap of 1, not 2.
- **variant** L1: chips "with: 20 s", "against: 100 s". L2: "? s". No choices. **try2**: pause card, 5 s.
- **variant-answer** L1: "100 ft (pretend)". L2: `100 ÷ 20 = 5`, `100 ÷ 100 = 1`. L3: `5 − 1 = 4`, `4 ÷ 2 = 2 ft/s`. L4: `100 ÷ 2`. L5: `50 seconds`, chime.
- **recap** L1: one ruler, two bars. L2: gap ÷ 2 = walkway. L3: SignOff "Have a great trip!".

## Traps
- A 45: what you'd get if you forgot to halve the gap (bank note: combines the two times the wrong way).
- B 60: the average of the two times (bank note); he walks on both trips.
- D 120: 30 + 90, there and back on foot.
- E 180: what you'd get if you halved the gap twice.

## Thumb
Hook "Just Stand There?". Figure A with Mo standing, chips "with 30 s", "against 90 s", "?" over him. No feet, no speeds.
