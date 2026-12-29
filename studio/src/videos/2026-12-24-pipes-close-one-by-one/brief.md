# Builder brief: 2026-12-24-pipes-close-one-by-one
Question `amc_practice_amc8_arithmetic_template:c2-198` (AMC 8, level 4). Answer **30, index 2, choice C**. Variant answer **14 hours**.
Nearest video: `2026-12-22-workers-start-one-by-one` (NEAR: its right-aligned worker bars are an idea for the style only; here bars start together and end at different times).
Line numbers below are 0-based (L0 = first line of the scene).

Prompt (verbatim): Six identical pipes together fill an empty tank in \(10\) hours. All six are opened at the start. One pipe is closed at hour \(2\), another at hour \(4\), and so on, one every \(2\) hours, through hour \(10\). The last pipe keeps running. How many hours from the start until the tank is full?
Choices: A 10, B 20, C 30, D 32, E 40.

## Figures
- **Tank**: rounded tank, six pipes along the top, each with a round valve. Open = green #0cc281 with a water stream; closed = grey, no stream.
- **Pipe bars**: six rows, all starting at the same left edge. Rows 1-5 end at hours 2, 4, 6, 8, 10; row 6 is the last pipe.
  BEFORE the pause: 55 px per hour (row 5 = 550 px), row 6 is 700 px and fades out with a "?" (off-scale: 700 px reads as about 12.7 h, nearest choice 10; asserted in verify.py). No hour axis past 10.
  After the reveal: a second scale, 40 px per hour, row 6 = 1200 px.

## Scenes
- **intro**: tank with six streams from frame 0; on "shut off" one valve turns grey, then a second.
- **question**: full prompt card, small tank, choice row. L1 "10 hours" highlight; L2 valves close with chips "hour 2", "hour 4"; L3 chips up to "hour 10", last pipe glows; L4 goal highlight; L5 choices light up as read.
- **asked**: pipe bars (off-scale). L0 bars 1-5 stop at 2, 4, 6, 8, 10, bar 6 gets "?". L1 bracket from the start to the "?".
- **try1**: `<Countdown seconds={5}>`, question visible.
- **sol1-unit**: L0 one block = "1 pipe-hour" (one pipe, 1 hour). L1 identical blocks. L2 `6 \times 10 = 60` "full tank".
- **sol1-stages**: table hours | pipes running | pipe-hours. L0 0-2 | 6 | 12. L1 2-4 | 5 | 10, then 4-6 | 4 | 8. L2 6-8 | 3 | 6, then 8-10 | 2 | 4. L3 total 40; the tank level rises to 40/60.
- **sol1-finish**: L0 `60 - 40 = 20`, one pipe: 20 more hours. L1 `10 + 20 = ?`. L2 "30 hours", choice C green, chime; tank full.
- **sol2**: L0 table turns into the bars. L1 bars labelled 2, 4, 6, 8, 10. L2 pair 2+8, 4+6, then 10: `30` pipe-hours. L3 `60 - 30 = 30`. L4 bar 6 grows to 30 (true scale). L5 marker at hour 10, bar 6 passes it. L6 tip card.
- **traps**: one row per choice, red #ef4343. L0 A. L1 B. L2 E. L3-L4 D: `32 + 30 = 62 > 60`, tank overflowing.
- **variant**: new tank with 4 pipes, "8 hours", chips "hour 3", "hour 6", "hour 9". Bars again off-scale, bar 4 fades with "?". **try2**: countdown 5.
- **variant-answer**: L0 `4 \times 8 = 32`. L1 `3 + 6 + 9 = 18`. L2 `32 - 18 = ?`. L3 "14 hours" green. L4 marker at 9, bar 4 passes it.
- **recap**: L0 "count pipe-hours", L1 "missing part = last pipe", L2 `<SignOff text="Happy splashing!" />`.

## Traps
- 10: all six pipes, none closed (bank note). 20: only the time after hour 10. 40: pipe-hours in the tank at hour 10. 32: no natural slip; 62 pipe-hours don't fit in a tank of 60.

## Must not be on screen early
- 60 before sol1-unit L2; 40 as a pipe-hour total and 20 as "missing" before sol1-stages L3 / sol1-finish L0 (choice row is fine).
- 30 marked as the answer, or bar 6 at true length, before sol1-finish L2. 14 before variant-answer L3.

## Thumb
Hook "Valves Off!" (last word red); figure: tank with six pipes, three of them grey and closed, water partly up. No hours, no bars, no answer.

## As built (Composition.tsx, one file, no copied parent files)
- **asked** / **try1** show the full question card, the choices and a figure: asked = the bars drawn small at the right (30 px per hour, last bar 380 px, "not drawn to scale"); try1 = a mini tank above the countdown.
- Hour chips ("hour 2" … "hour 10") sit in a row under the choices in **question**; the variant uses a column under its tank.
- **sol2** pipe rows are labelled "pipe P" … "pipe U" (40 px per hour, bar 6 = 1200 px); the "hour 10" marker label sits on top.
- **traps** rows are in speaking order A, B, E, D; the overflowing tank appears with row D.
- Table/tank in **sol1-stages**: the tank level rises row by row and the valves close with the stages.
- Pipes carry the letters P–U (variant P–S) on every tank and bar row, in closing order (not A–E: those are the choices).
- Tank levels after the pause are true (12, 22, 30, 36, 40 of 60 at the closings; 62 at hour 32 in **traps**); the question and variant
  tanks are off-scale with a "not drawn to scale" note. verify.py asserts both.
- **sol1-unit** opens on the six-pipe tank until the 6 × 10 grid.
