# 2026-12-24-tank-with-two-holes (amc_practice_amc8_arithmetic_template:c2-197)
**Answer:** 36, choice D (index 3). **Variant answer:** 19 minutes (90 liters, pipe 12; hole at 24 leaks 4, hole at 48 leaks 5)

**Prompt (verbatim):** A tank holds \(100\) liters and starts empty. A pipe adds \(10\) liters per minute. A hole at the \(20\)-liter mark leaks \(5\) liters per minute, but only while the water is above \(20\) liters. A second hole at the \(40\)-liter mark leaks \(3\) liters per minute, but only while the water is above \(40\) liters. How many minutes until the tank holds \(100\) liters?
**Choices:** A \(10\), B \(18\), C \(20\), D \(36\), E \(50\)

**Parent:** none (NEAR; wording neighbour 2026-10-30-triangular-multiples-of-3 is a different problem). All scenes are new.
Lines are scene:line, counted from 0.

## Figure
Upright tank, 0 to 100 liters, 6 px per liter (600 px). Hole 1 at 20 (120 px up), hole 2 at 40 (240 px up), pipe above. The scale is liters, not
minutes, so true scale before the pause gives nothing away. Water blue, leaks as droplets, only from holes below the water level.
Net-rate chip beside the tank: "in 10, out ..., gain ...". A time bar (parts 2, 4, 30) only from sol1 on.
Variant tank: 90 liters, holes at 24 and 48, same px per liter.

## Not on screen before
- Tinted bands / cut lines: sol1-low:0. Net rates 5 and 2 per minute: sol1-low:2 and sol1-high:1. Part times 2, 4, 30: sol1-low:1, sol1-low:3, sol1-high:2. 36: sol1-high:4.
- In intro the water moves up and down in a loop, with no clock and no finish time. Variant times 2, 3, 14: variant-answer:0, 1, 3. 19: variant-answer:5.

## Scenes
- intro:0 pipe pours, two holes drip, "?" clock.
- question:1 empty tank "100 liters", pipe "10 per minute"; :2 hole 1 "at 20: leaks 5 per minute"; :3 hole 2 "at 40: leaks 3 per minute"; :4 dashed line at 100,
  "how many minutes?"; :5 choices.
- asked:0 water below hole 1 (dry hole), then above it (it drips); :1 pipe running, start mark at 0 and finish line at 100 (no bands, no speeds: that is the method). try1 pause card.
- sol1-low:0 cut lines at 20 and 40; :1 water 0 to 20, 20 / 10 = 2; :2 hole 1 opens, 10 - 5 = 5; :3 water 20 to 40, 20 / 5 = 4.
- sol1-high:0 hole 2 opens, 5 + 3 = 8; :1 10 - 8 = 2; :2 water 40 to 100, 60 / 2 = 30; :3 time bar 2 + 4 + 30 = ?; :4 reveal 36 minutes, badge D.
- sol2:0 card "water in = kept + leaked"; :1 in: 10T; :2 out if open from the start: 8T (5T + 3T); :3 hole 1 closed minutes 0 to 2, saves 2 x 5 = 10;
  :4 hole 2 closed minutes 0 to 6 (6 = 2 + 4 from Solution 1), saves 6 x 3 = 18; :5 leaked = 8T - 28, kept = 100; :6 10T = 100 + 8T - 28, 8T leaves both sides, 2T = 72;
  :7 T = 36, tick; :8 tip card.
- traps: tank left, one red card per line (A, B, C, E). :0 100 / 10; :1 hole 2 missing, 2 + 80 / 5; :2 100 / 5; :3 100 / 2.
- variant:0 new tank 90 liters, pipe 12; :1 the holes at 24 (leaks 4) and 48 (leaks 5); :2 "?". try2 pause.
- variant-answer:0 24 / 12 = 2; :1 12 - 4 = 8, 24 / 8 = 3; :2 4 + 5 = 9, 12 - 9 = 3; :3 90 - 48 = 42, 42 / 3 = 14; :4 2 + 3 + 14; :5 reveal 19 minutes.
- recap:0 three tinted bands with their three times; :1 SignOff "Happy solving!".

## Traps
- A 10: no leaks (bank note).
- B 18: second hole left out, 2 + 80 / 5.
- C 20: only the first leak, the whole way (bank note).
- E 50: both leaks the whole way (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Will it fill?" (last word red); tank half full, both holes dripping, pipe above. No times, no net rates.
