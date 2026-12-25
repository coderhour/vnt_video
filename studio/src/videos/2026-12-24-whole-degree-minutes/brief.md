# Build brief: 2026-12-24-whole-degree-minutes
AMC 8-style, `amc_practice_amc8_geometry_template:c1-153`. Answer **30** (choice D, index 3). Variant (3:00 to 4:15, both included, 76 readings) answer **38**.
Parent (TWIN): `2026-10-30-clock-whole-angles`. Same question, other choices; solutions swapped (each hand first, formula second).
Prompt (verbatim): "A clock is read at each whole minute from 1:00 to 1:59. At how many of these 60 times is the smaller angle between the hands a whole number of degrees?"
Choices: A 15, B 20, C 29, D 30, E 60.
Lines are 1-based within each scene.

## Global rules
- Clock: minute hand green `#0cc281` (long, thinner), hour hand violet `#7b61ff` (short, thicker). Angles from the time t (minutes after 12:00): minute 6t°, hour t/2°, clockwise from 12. Always true to the time shown.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, fractions `\dfrac` (halves as 5½), no decimals. Traps `#ef4343`, correct `#21c45d`. Numbers appear when they are said.
- Before the pause: no arc, no angle label, no speeds. Reveal: ✓ and chime at the END of the answer line. try1 / try2: `<PauseCard>`, `Countdown` 5, question still visible.
- Pre-pause clock: **1:20** (a neutral 80°, unlabelled). Not 1:00 with a "30°" label.
- Not before sol1-count L4: the count 30, ✓ on D, a counter, "60 ÷ 2". sol1-count L3 shows only "half of 60". "30°" as an angle first appears in sol2.
- Not before variant-answer L5: 38. L4 stops at `37 + 1` with an empty box. The parent's 2:00 clock, multiples of 5 and choice 12 are NOT used.

## Scenes
- **intro**: big clock ticking minute by minute from 1:20 (steps, not a sweep), a "?°" badge.
- **question** (parent layout): prompt card from L1, choice row by L2. L2 highlight "1:00 to 1:59"; L3 "60 times", "whole number of degrees"; L4 chips pulse.
- **asked**: L1 the two sides around a clock, "short way" marked by a word only (no value). L2 card "whole ✓ / a fraction left over ✗".
- **sol1-speeds** (parent `speeds`): L1–L2 `360° ÷ 60 = 6°` per minute. L3 minute hand steps 0°, 6°, 12°. L4 "12 hours for a full turn". L5 `\dfrac{6}{12} = \dfrac{1}{2}°` per minute.
- **sol1-parity** (parent `hands`): L1 hour hand on the 1 at 1:00, tag "a whole-degree spot" (`360° ÷ 12`, no result). L2 zoomed degree scale, hour hand on a mark at even minutes. L3 halfway between two marks at odd minutes. L4 rows `whole − whole = whole ✓`, `whole − (…½) = not whole ✗`. L5 row `360 − whole = whole`, `360 − (…½) = …½`.
- **sol1-count** (parent `count` grid, 1:00–1:59): L1 even chips 0…58 outlined. L2 chips paired, the even one green, sweep with NO counter. L3 "half of 60". L4 **30**, ✓ on D.
- **sol2** (parent `formula`, `whole`): L1 `m = minutes past 1:00`. L2 arc `30°` at 1:00. L3 `6 − ½ = 5½`. L4 boxed `gap = 30 − 5½m`. L5 two notes: "negative? drop the −", "over 180°? 360 − it" (180 only as the words "half turn"). L6 `5½ × 2 = 11` ✓. L7 `5½ × 3 = 16½` ✗. L8 "even ✓ odd ✗ → 30 times". L9 pill "Pick it: to know the angle too".
- **traps** (parent cards on the grid): L1 A; L2 B; L3–L4 C; L5 E.
- **variant / try2**: clock at 3:20, text "3:00 to 4:15, both included". No count of readings.
- **variant-answer**: L1 clock 3:00, both hands on marks. L2 hands pass 4:00 without a jump. L3 strip 0…75 from 3:00 to 4:15. L4 "2, 4, …, 74: 37", then the 0 chip lights "+ 0 itself". L5 **38**.
- **recap**: L1 two dials, minute hand "always whole", hour hand "whole every 2 min". L2 SignOff "See you soon!".

## Traps in one line each
A 15: only multiples of 4; misses 1:02 (19°). B 20: multiples of 3; 1:03 is 13½°. C 29: forgets minute 0 (1:00, 30°). E 60: no check at all.

## Thumb
Chip "AMC 8 Practice", hook **"Whole Degrees Only?"** (last word red). Clock at 1:20, big, no angle label, no grid, no 30.
