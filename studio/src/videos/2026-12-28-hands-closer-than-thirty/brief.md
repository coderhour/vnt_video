# Build brief: 2026-12-28-hands-closer-than-thirty

Question `amc_practice_amc10_mock_test_template:c1-092` (AMC 10, level 4). Answer **B = 119** (index 1). Variant (less than 45°) answer **179**.
Parent: `2026-12-21-hands-almost-touch` (less than 2°, answer 7): reuse its `Clock`, hour strip, minute line and leftover chips.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge **"AMC 10-style · Level 4"**, both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A clock is read at each of the \(720\) whole-minute times from 12:00 to 11:59. At how many of these times is the smaller angle between the hour hand and the minute hand less than \(30^\circ\)?"
Choices: A \(60\), B \(119\), C \(120\), D \(121\), E \(240\).

## What differs from the parent
- Contest, prompt, choices, limit (30° not 2°), so the window is 5 5/11 minutes each side (not 4/11) and holds 10 or 11 readings per meeting, not 0 or 1.
- Same scenes word for word: intro, sol1-speeds L0-L1, sol1-meet, sol1-test L0-L1, sol1-all L0-L2. sol1-noon, the rest of sol1-test / sol1-all, all of sol2, traps and the variant are new.
- LEFTOVERS to delete: 2°, 4/11, 3:16, 16 4/11, "keep 0,1,2,3,8,9,10", the 60h − 11m table, choices 3/4/6/7/11, traps under 1° / skipped 12:00, variant 4° / 15, "Wave at the hands!".

## Clock style
Minute hand green `#0cc281` (long), hour hand violet `#7b61ff` (short, thicker). White face, 12 numbers >= 48 px, 12 hour dots, no minute ticks. Hands at exact angles
(minute 6m°, hour 30h + m/2°, clockwise from 12). Changes of time cut or fade; a sweep only where a line below asks for it.

## Not on screen too early
- Before sol1-speeds the only clock time is **10:08** (hands 104° apart). No hands together, no 1:00 clock, no 30° arc, no "meeting", no 5½.
- 119 outside the choice row, or a tick on B: not before sol1-all L7. L6 shows `99 + 20 = ?`.
- Not before sol2: half degrees, 11 per minute, leads. Sol1 never shows 59.
- 1:00 on the edge: not before sol1-test L5. 11:00 = 30°: not before traps L2.
- 90, 89 and 179: not before variant-answer L0-L1, L2 and L4. L3 shows `90 + 89 = ?`. Variant card has no choices, and the ring of sol2 is off screen on it.

## Scenes
- **intro**: big clock at 10:08, center (560, 430), R 300; name tag "Calvin", a small kitchen mug. Pulse at the start of the line.
- **question**: clock shrinks to (330, 400), R 200; prompt card x 640-1860 up on L0, choice row under it by frame 240. L1 highlight "12:00 to 11:59". L2 "smaller angle", "less than 30°". L3 chips pulse as read.
- **asked**: prompt card, choices and clock stay. L0 row `12 × 60 = 720 readings`. L1 two neighboring numbers on the dial light up (use 4 and 5, away from the hands; no hands moved, no arc label but "30°"); chip "exactly 30° ✗".
- **try1**: PauseCard, prompt and choices visible, clock 10:08.
- **sol1-speeds**: clock (480, 430), R 280; rows on the right. L0 chips "minute hand: 6° per minute", "hour hand: ½° per minute". L1 row `6 − ½ = 5½`. L2 clock fades to 12:00, hands together, gold spark "meeting".
- **sol1-meet**: L0 green arc, one full lap, 360°. L1 `360 ÷ 5½ = 65\dfrac{5}{11}` minutes. L2 hour strip (boxes 12, 1, 2 … 11): a spark drops in 12 … 10, the 11 box stays empty ("next meeting = 12:00 again"), counter 11.
- **sol1-window**: a minute line with a gold "meeting" dot in the middle. L0 `5½° per minute`. L1 `30 ÷ 5½ = 5\dfrac{5}{11}`; green window from −5 5/11 to +5 5/11, OPEN circles at both ends.
- **sol1-noon**: minute line -7 … +7 minutes, unit 100 px, meeting at x = 960, y = 640 (window edges x = 960 ± 545); clock small above.
  L0 meeting dot exactly on a minute dot; 5 dots left and 5 right turn green, ±6 stay grey. L1 left dots labelled 11:55 and 11:59 at the ends; tag "end of the list" (they are read last, not before the first reading). L2 the middle dot turns green, count `5 + 1 + 5 = 11`.
- **sol1-test**: clock left, minute line at the bottom (same scale, 100 px a minute, meeting at x = 960).
  L0 clock 5:00, violet arc 150°. L1 `150 ÷ 5½ = 27\dfrac{3}{11}`; the meeting dot sits 27 px right of the dot 5:27.
  L2 dot 5:22 at x = 433 (5 3/11 before), inside the edge at x = 415; six dots 5:22-5:27 green, tag 6. L3 dot 5:33 at x = 1533 (5 8/11 after), outside the edge at x = 1505, red; five dots 5:28-5:32 green, tag 5; `6 + 5 = 11`.
  L4 new line for one o'clock: clock 1:00, arc 30°, `30 ÷ 5½ = 5\dfrac{5}{11}`. L5 dot 1:00 lies exactly on the open circle at x = 415: red ✗ "exactly 30°". L6 dots 1:01-1:05 and 1:06-1:10 green (1:11 at x = 1515 is just outside), `5 + 5 = 10`.
- **sol1-all**: 11 chips under hour labels 12, 1, 2 … 10. L0 the 3/11 of 27 3/11 becomes the tag "leftover 3". L1 "+5" hops, rolling over past 11. L2 chips 0, 5, 10, 4, 9, 3, 8, 2, 7, 1, 6 in order.
  L3 chips 1-4 get "6 + 5". L4 chips 7-10 get "5 + 6", tag 11 on all eight. L5 chips 5 and 6 (hours 1 and 10) get "5 + 5", tag 10, amber.
  L6 chip 0 gets 11; rows `9 × 11 = 99`, `2 × 10 = 20`, then `99 + 20 = ?`. L7 `= 119`, B green with a tick.
- **sol2**: a ring (center (520, 430), R 290) that stands for the lead: 0 at the top, clockwise = minute hand ahead. L0 `360° = 720 half degrees`. L1 `5½° = 11 half degrees`, one hop of 11 on the ring. L2 the lead runs 0 … 719, then back to 0.
  L3 `11 × (minutes between) = a multiple of 720`. L4 "11 and 720: no shared factor", so `minutes between = a multiple of 720`. L5 `minutes between < 720`, the "same lead" idea is crossed. L6 the whole ring fills once, tag "720 readings = 720 leads".
  L7 `30° = 60 half degrees`; the arc 0 to 59 (top, clockwise, 0 included) green, tag 60. L8 the arc 1 to 59 behind (counterclockwise, 0 NOT included) violet, tag 59. L9 `60 + 59 = 119`; pill "no gap can repeat".
  Two arcs of the ring, each 30° wide: draw them at true size. The dot for 0 belongs to the green arc only.
- **traps**: one red card per wrong choice, in the order spoken; the ring from sol2 beside them. L0 A 60: green arc only. L1 C 120: `2 × 60`, the 0 dot marked twice, "12:00 twice". L2 D 121: `119 + 2`, clocks 1:00 and 11:00, "exactly 30°". L3 E 240: `240 = 720 ÷ 3`, tag "a third"; then the arcs of 30° each side (60° together), `60 ÷ 360 = \dfrac16`, tag "only a sixth: 240 is too many".
- **variant / try2**: clock 10:08 and a card "same 720 readings: smaller angle less than 45°?".
- **variant-answer**: ring again. L0 `45° = 90 half degrees`. L1 arc 0 to 89, tag 90. L2 arc 1 to 89 behind, tag 89. L3 `90 + 89 = ?`. L4 `= 179`.
- **recap**: L0 card "every half-degree lead comes up once → count the leads on both sides" with the ring (no numbers). L1 `<SignOff start={at(scene, 1, 0.1)} text="Try the variant again!" />`.

## Traps in one line each
A 60: one side only · C 120: 60 doubled, zero (12:00) counted twice (the bank's note says the exact 30° on one side: also gives 120, not voiced) · D 121: exactly 30° allowed, adds 1:00 and 11:00 · E 240: a third of the readings, but the window is a sixth of the circle (the bank gives no story; under 60° would give 239, not 240, so don't use that story).

## Thumb
Chip "AMC 10 Practice", hook **"Close Enough?"** ("Enough?" red). Figure: the clock at 10:08. No arc, no hands together, no count.
Title: "720 Clock Readings, Under 30°: How Many? | AMC 10 Clocks".

## As built (2026-12-28)
- sol1-noon: minute line -7..7 (100 px a minute) with the window edges shown at "fit"; clock 12:00 above; "end of the list" on 11:55-11:59.
- sol1-test: clock 5:00 / 5:22 / 5:33 / 1:00; counts 6 and 5 sit under the line; 1:00 dot on the red open edge circle.
- sol1-all: 11 chips, rows `9 x 11 = 99`, `2 x 10 = 20`, `99 + 20 = ?`, then B green with a tick and the 119 badge.
- sol2 / traps / variant-answer / recap use one lead ring (0 at the top, ahead green, behind violet); traps cards sit right of a small ring.
- sol2 line 7 reworded for the voice: "Minute hand level or ahead means a lead of zero up to fifty-nine. That makes sixty readings."
- Pause scenes: card w 1240, choices under it, small clock bottom-left, countdown right.

## After review (2026-12-28)
- asked keeps the question card and choices; the working sits under them. Pause: full-width card, choices, clock below, countdown right (88%).
- sol1-noon: "end of the list" under 11:55-11:59. sol1-test: rows "5 o'clock: 6 + 5 = 11" (stays through the next line) and "1 o'clock: 5 + 5 = 10".
- sol1-all: chips row at y 610, "10 + 5 = 15 -> 15 - 11 = 4" example, three before/after rows above the chips.
- "behind: by 1 to 59 / 89" (a lead is 0-719, so "behind: leads 1 to 59" was wrong). Trap C shows both arcs, D marks the two exact-30 ends, E uses 60/360 = 1/6.
