# Build brief: 2026-12-24-hands-nearest-after-three
AMC 8-style, `amc_practice_amc8_mixed_template:c1-665`. Answer **3:16** (choice B, index 1; angle 2°). Variant (6:00 to 6:59) answer **6:33** (1½°, not spoken).
Nearest video (NEAR, borrow its clock and minute line): `2026-12-21-hands-almost-touch`. It counts readings under 2° in 12 hours; this one picks one minute.
Prompt (verbatim): "Mia looks at a clock at every time from 3:00 to 3:59 that is a whole number of minutes. At which of these times are the hour hand and the minute hand closest together?"
Choices: A 3:15, B 3:16, C 3:17, D 3:18, E 3:20.
Lines are 1-based within each scene.

## Global rules
- Clock: minute hand green `#0cc281` (long, thinner), hour hand violet `#7b61ff` (short, thicker). Angles from the time t (minutes after 12:00): minute 6t°, hour t/2°, clockwise from 12. Always true to the time shown.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, fractions `\dfrac` (halves as 5½), no decimals. Traps `#ef4343`, correct `#21c45d`. Numbers appear when they are said.
- Before the pause: no arc, no angle label, no speeds. Reveal: ✓ and chime at the END of the answer line. try1 / try2: `<PauseCard>`, `Countdown` 5, question still visible.
- Pre-pause clock: **3:00** only (hands 90° apart, unlabelled). Never hands near each other.
- Not before sol1-compare L3: "3:16", ✓ on B, "2°". `16 4/11` appears at sol1-meet L2 (it must), but without a clock label "3:16".
- Not before variant-answer L5: "6:33". L3–L4 show `11 × 32 = 352` and `363` only, the 33 not spelled out.

## Scenes
- **intro**: clock at 3:00, name tag "Mia", a small tick pulse "every minute".
- **question**: prompt card from L1, choices by L2; L3 highlight "closest together"; L4 chips pulse in turn.
- **asked**: L1 row "closest = smallest angle". L2 "whole minutes only".
- **sol1-gain**: L1 speed chips `6°`, `½°` per minute. L2 `6 − ½ = 5½`. L3 clock 3:00, three 30° steps from 12 to 3, `90°`.
- **sol1-meet**: L1 `90 ÷ 5½`. L2 `180 ÷ 11 = 16\dfrac{4}{11}`. L3 a minute line from 16 to 17 cut into 11 parts, gold "meet" dot 4 parts in, two "Mia looks" flags at the ends (ends unlabelled).
- **sol1-compare**: L1 brackets `4/11` and `7/11`. L2 the shorter bracket turns green, empty time box. L3 **3:16**, clock moves to 3:16, ✓ on B.
- **sol1-check**: L1 `\dfrac{4}{11} × 5½ = 2°`, arc on the clock. L2 clock runs on until the hands are opposite (3:49 1/11, no label). L3 clock 3:59, "more than 120°".
- **sol2**: L1 `m = minutes past 3:00`. L2 `gap = 90 − 5½m`. L3 `doubled: 180 − 11m`. L4 number line with multiples of 11 and a flag at 180. L5 `11 × 16 = 176`, "4 away". L6 `11 × 17 = 187`, "7 away", 16 turns green. L7 pill "Pick it: to compare gaps".
- **traps** (mini clocks at the true times): L1–L2 A; L3 C; L4–L5 D; L6–L7 E.
- **variant / try2**: clock at 6:00, no arc.
- **variant-answer**: L1 half-turn arc clockwise 12→6, `180°`. L2 `2 × 180 = 360`. L3 `11 × 32 = 352`, "8 away". L4 `352 + 11 = 363`, "3 away", empty box. L5 **6:33**, clock moves there. L6 minute line: the flag after the meeting is the closer one.
- **recap**: L1 minute line with "meet" and two flags. L2 SignOff "Bye for now!".

## Traps in one line each
A 3:15: hour hand treated as still; real gap 7½°. C 3:17: the look after the meeting, 3½°. D 3:18: 90 ÷ 5, gain rounded down; 9°. E 3:20: hour hand put on the 4 already; 20°.

## Thumb
Chip "AMC 8 Practice", hook **"Tiniest Gap?"** ("Gap?" red). Clock at 3:00, big, with a curved arrow on the minute hand. No near-touching hands, no 3:15 / 3:16.

## As built (differs from the plan above)
- **asked**: question card, choices and clock stay up; the two rows are chips under the choices.
- **sol1-meet**: the clock runs to the meeting while "16 4/11 minutes" is said, then shrinks beside the minute line.
- **sol1-check**: gap = gold sector between the hands (live), 2° called out at the rim.
- **sol2**: clock at 3:00 (gap shrinking to 3:10) until L3; formulas as spoken (no | |), with the note "after the meeting: 11m − 180". Voice L3 reworded: "eleven times m".
- **traps**: one big clock and the choice row, not four mini clocks; hands and red chip cut together. C shows "3:16 gap = 2°" for comparison.
- **recap** L2: clock runs to the meeting, SignOff at "Bye".
- **word cues** (measured from the audio, words.json is late): sol1-meet L2 "180" −23 frames, variant-answer L4 "363" −26.
- **choice row**: ✓ is a corner badge, so the row never shifts. Reveal: the flags become 3:16 / 3:17; variant shows 11 × 33 = 363.
