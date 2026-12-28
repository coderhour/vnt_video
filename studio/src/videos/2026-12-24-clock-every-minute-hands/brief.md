# Build brief: 2026-12-24-clock-every-minute-hands
AMC 8-style, `amc_practice_amc8_geometry_template:c1-177`. Answer **2** (choice B, index 1: 3:00 and 9:00). Variant (multiples of 30°, 0° included) answer **12** (every o'clock).
Parent (same maths; reuse its `Clock` and most scenes): `2026-11-29-clock-camera-snaps`.
Prompt (verbatim): "A clock is read at the start of each minute from 12:00 to 11:59, which is 720 times. At how many of these times do the hour hand and minute hand form an exact right angle?"
Choices: A 0, B 2, C 4, D 22, E 44. Lines are 1-based within the scene.

## Global rules
- No camera, no shutter flash, no "noon", "midnight", AM/PM or "whole day" anywhere: this question is one 12-hour run, 12:00 → 11:59.
- Hands: minute `#0cc281` green, hour `#7b61ff` violet (the parent's colours differ: change them); tick highlight dots amber `#f59e0b`. Hands always at their TRUE angles.
- Before the pause no clock shows a right angle. 3:00, 9:00 and the ✓ on B only from sol1-count L2 / L4.
- Not before sol2 L4: 360/11. Not before traps L1: "22" outside the choice row.
- Variant: the o'clock row only from variant-answer L2; 12 as a count only at L4. No choices on its card; sample clock on it stays at 12:00.
- Reveal lines ("Two!", "Twelve times!"): strong beat, chime at line end. Traps `#ef4343`, correct `#21c45d`.

## Scenes
- **intro**: big clock from 12:00, stepping one minute at a time to about 12:12 (66° there, well below 90°); a "checks" counter 1, 2, 3, … beside "of 720". On "perfect corner" a dashed corner icon with "?" BESIDE the clock.
- **question**: side clock + prompt card. L2 highlight "start of each minute". L3 "12:00 to 11:59", chip `12 × 60 = 720` may show 720 only. L4 "exact right angle". L5 chips A–E as read.
- **asked**: as in the parent (90° icon beside the clock; 4:20:00 ✓, 4:20:30 ✗). The ✓ means "we read the clock then", not a right angle: label it "a reading".
- **try1**: pause card, Countdown 5.
- **sol1-ticks / sol1-hour / sol1-offset**: word for word the parent's lines; reuse the scenes (60 ticks, 15-tick arc, tick times :00 :12 :24 :36 :48, the ≠ table 12: 1/2, 24: 2/4, 36: 3/1, 48: 4/3).
- **sol1-count**: as in the parent; L3 the strip runs "12:00 … 11:59" (not noon–midnight), 3:00 and 9:00 marked once each. L4 **2**, ✓ on B.
- **sol2**: L1–L5 as in the parent, strip labels 12:00 → 11:59. L6 tag "8 and 11: no shared factor", then the counter reaches `\dfrac{88}{11} = 8` ✓ at gap 11. L7 row `11 × \dfrac{360}{11} = 360` min = 6 h (replaces the parent's morning/midnight arrows).
  L8 dial view: arrow 3:00 → 9:00 "+6 h", arrow 9:00 → 3:00 "+6 h", tag "only 2". L9 pill as in the parent.
- **traps**: L1–L2 D 22 (as in the parent, strip with 22 marks, only 3:00 and 9:00 green). L3 E 44: `22 × 2`, each mark doubled in red (replaces "a whole day").
  L4–L5 C 4: mini clocks 3:00 and 9:00, each with BOTH arrows (short way and long way round), row `2 × 2 = 4`; L5 one "reading" tick per clock. L6–L7 A 0: as in the parent.
- **variant / try2**: card "same 720 readings · angle a multiple of 30°, 0° included?", clock at 12:00.
- **variant-answer**: L1 `30° = 5 ticks = 1 number`. L2 the ≠ table flashes back, only ":00" left. L3 the hour hand hops through the numbers with the minute hand on 12, count box empty. L4 **12**.
- **recap**: L1 card "when does it happen? → which are whole minutes?". L2 the two mini clocks 3:00, 9:00. L3 SignOff "Sleep well!".

## Traps in one line each
A: thinks no right angle hits a whole minute. C: 3:00 and 9:00 counted once per direction. D: all 22 right-angle moments. E: the 22 doubled.

## Thumb
Chip "AMC 8 Practice", hook **"Every Single Minute"** ("Every" in red). Big clock at 12:07 with a ring of 60 ticks. NOT 3:00 or 9:00, no camera, no right-angle marker, no count.
Title: "720 Clock Checks: How Many Corners? | AMC 8 Clock Angles".

## As built (differences from the plan)
- Helpers (clock, chips, rows) come from the parent; the scenes are new code.
- sol1-ticks: the 15-tick arc runs from the 4 to the 7, so no 12-to-3 corner shows before sol1-count.
- sol1-hour: a zoomed dial between the 4 and the 5. sol1-offset samples: 4:12, 8:24, 1:36, 4:48 (table `:12 | +1 | +2`, then `:00 | 0 | 0`).
- sol2: L4's row stays into L5, `88/11 = 8` stays through L7, "only 2" stays into L9. L8 = two dials with "+ 6 hours" arrows over the 12:00-11:59 strip.
- traps: D shows `11 x 2 = 22`. C draws the short way amber and the long way red, then "1 reading" under each clock.
- variant-answer L3: only the current number is ringed; all twelve light up at L4. recap L3: the 9:00 clock, SignOff at "Sleep well!".
