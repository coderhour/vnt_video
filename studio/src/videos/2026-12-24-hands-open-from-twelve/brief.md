# Build brief: 2026-12-24-hands-open-from-twelve
AMC 8-style, `amc_practice_amc8_mixed_template:c1-669`. Answer **24** (choice B, index 1). Variant (from 6:00, first time at 114°) answer **12 minutes**.
Nearest video (NEAR, borrow its clock and `sol1-speeds`): `2026-12-14-hands-wider-seventy`. That one adds up a stretch of time and uses an angle graph; do not use the graph here.
Prompt (verbatim): "A clock shows 12:00. After how many minutes is the smaller angle between the hands equal to \(132^\circ\) for the first time?"
Choices: A 22, B 24, C 26, D 38, E 41.
Lines are 1-based within each scene.

## Global rules
- Clock: minute hand green `#0cc281` (long, thinner), hour hand violet `#7b61ff` (short, thicker). Angles from the time t (minutes after 12:00): minute 6t°, hour t/2°, clockwise from 12. Always true to the time shown.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, fractions `\dfrac` (halves as 5½), no decimals. Traps `#ef4343`, correct `#21c45d`. Numbers appear when they are said.
- Before the pause: no arc, no angle label, no speeds. Reveal: ✓ and chime at the END of the answer line. try1 / try2: `<PauseCard>`, `Countdown` 5, question still visible.
- Pre-pause clock: **12:00** (both hands up). On the intro's "gap open" the minute hand moves only to about 5 minutes (27½°, unlabelled), then back.
- Not before sol1-solve L5: 24, ✓ on B, 12:24, a clock drawn at 132°. L4 shows `t = 264 ÷ 11` with an empty box.
- Not before variant-answer L5: 12 minutes, 6:12. L4 shows `6 × 2` with an empty box.

## Scenes
- **intro**: big clock at 12:00, hands start to open.
- **question**: prompt card from L1, choices by L2; L3 highlight "132°" and "for the first time"; L4 chips pulse.
- **asked**: L1 the short way around marked by a word only. L2 "FIRST time" badge.
- **sol1-speeds**: L1 `6°` per minute. L2 `30° per hour = ½°` per minute. L3 `6 − ½ = 5½`. L4 `gap = 5½t`.
- **sol1-solve**: L1 half-turn bar with a mark for 132 before its end. L2 `5½t = 132`. L3 `11t = 264`. L4 `t = \dfrac{264}{11}`. L5 **24 minutes**, clock runs to 12:24.
- **sol1-check**: L1 `24 × 6 = 144°`. L2 `24 ÷ 2 = 12°`. L3 `144 − 12 = 132` ✓, arc on the clock.
- **sol2**: L1 step tile "2 min → 11°". L2 tiles build a bar, `11 × 12 = 132`, "12 steps". L3 `12 × 2 = 24`. L4 pill "Pick it: target is a multiple of 11".
- **traps**: L1–L3 A; L4–L5 C; L6–L7 the second time: clock past the half turn, long way 228°, short way 132° (`360 − 132 = 228`); L8 D; L9 E.
- **variant / try2**: clock at 6:00 (hands opposite), no arc.
- **variant-answer**: L1 `180°`. L2 minute hand creeps toward the hour hand, target 114 on a bar from 180. L3 `180 − 114 = 66 = 6 × 11` (two rows). L4 six "2 min" tiles, empty box. L5 **12 minutes**, clock runs to 6:12.
- **recap**: L1 `angle ÷ 5½`, with `÷ 6` struck. L2 SignOff "See you next time!".

## Traps in one line each
A 22: 132 ÷ 6, hour hand still; the gap is only 121°. C 26: 132 ÷ 5 = 26 2/5, gain rounded down; the gap is 143°. D 38: 228 ÷ 6, second time with the hour hand still. E 41: 228 ÷ 5½ = 41 5/11, about the real second time.

## Thumb
Chip "AMC 8 Practice", hook **"How Soon This Wide?"** ("Wide?" red). Clock at 12:00 with a dashed "132°" tag BESIDE it, not on the dial. No 24, no hand at 12:24.

## As built (differs from the plan above)
- sol1-solve: the half-turn bar fills with the gap as the clock runs; no time readout until 12:24.
- sol2: rows on the left, a small clock that runs with the tiles on the right; the reason for 11° is a chip "5½° twice".
- traps: choice chips struck in place, one clock per trap. "target gap: 132°" stays through A and C; the second-time chip and the 228° row stay through D and E. A shows a dashed hour hand left at 12, then the solid hand creeps to its true place; D shows both at once, its 228° arc from the dashed hand. No digital time while the clock sweeps to the second time; E shows "about 12:41" (exactly 41 5/11 min).
- question L4: the pulses of 38 and 41 use fixed offsets (-11, +4 frames) read off the waveform.
- variant-answer: the bar from 0 to 180° shrinks; the part from 114 to 180 turns violet when 66 is said.
