# Build brief: 2026-12-24-car-passes-five-trucks

Question `amc_practice_amc8_arithmetic_template:c2-144`. Answer **15 seconds** (choice D, index 3). Variant answer **19 seconds**.
Parent: none used (assigned 2026-12-01-three-runners-track is only the same topic, NEAR)

Prompt (verbatim): "A line of \(5\) trucks drives at \(54\) kilometers per hour. Each truck is \(20\) meters long, and there is a \(10\) meter gap between neighboring trucks. A car \(10\) meters long drives behind the line at \(90\) kilometers per hour in the same direction. How many seconds does the car take to pass the whole line, from when its front is level with the back of the last truck until its back is level with the front of the first truck?"
Choices, in this order: A \(10\) · B \(11\) · C \(14\) · D \(15\) · E \(16\)

## Rules for every scene
Badge "AMC 8-style · Level 4". `narration.json` and `verify.py` are the contract. Line numbers (L1…) are 1-based inside a scene.
New numbers appear on the line that says them. Before the reveal line: no answer, no ✓, no coloured choice chip. No variant answer before `variant-answer`.
intro / question / asked / try1: plain figure only, no solution colours, labels or counts beyond those in the prompt.
try1 / try2: question card + figure + `<Countdown seconds={5}>`; the variant card has no choices. Font Nunito, numbers ≥ 48 px, traps #ef4343, correct #21c45d.

## Figure
Figure: side view of a road, driving right. Scale 9 px = 1 m. Trucks 180 px, gaps 90 px, line 1260 px from x = 330 (back of the last truck) to x = 1590 (front of the first).
Car 90 px, red #ef4343, in its own lane 110 px lower; trucks blue-grey. "Relative view": the trucks stand still, the road scrolls, the car moves at its gain. Dashed vertical = "level".
No second marks on the figure before the pause. Lengths may be true scale: the answer is a time and no length label equals 15.

## Scenes
- intro: the car runs past the trucks (loop), a stopwatch with "?". question L2: five trucks, "54 km/h"; L3: "20 m" on one truck, "10 m" on one gap; L4: car "10 m", "90 km/h".
  L5: START: car front at the dashed line x = 330. L6: STOP: car back at the dashed line x = 1590. L7: choices.
- asked L1: dashed line across both lanes; L2: stopwatch between START and STOP.
- sol1-line L1: `5 × 20 = 100`. L2: gaps numbered 1–4. L3: `4 × 10 = 40`, bracket `140 m`.
- sol1-car L1: flag on the car's front, trucks frozen (relative view). L2: front at x = 1590, "140 m gained". L3: car moves on by its own length, `140 + 10 = 150 m`.
- sol1-speed L1: `90 − 54 = 36 km/h`. L2: `36,000 m in 3,600 s`. L3: `10 m/s`.
- sol1-total L1: `150 ÷ 10`; L2: `= 15`, choice 15 green (reveal).
- sol2 L1: relative view, ticks. L2: "2 s" on each truck, sum 10. L3: "1 s" on each gap, sum 4. L4: "1 s" car. L5: `10 + 4 + 1 = 15`. L6: chip "whole seconds per piece".
- traps: L1 14 = 140 ÷ 10, car length forgotten (car front level, back not). L2 16 = five gaps, 160 ÷ 10. L3 11 = 110 ÷ 10, no gaps. L4 10 = 100 ÷ 10, trucks alone.
- variant: 4 trucks of 15 m, 10 m gaps, 50 km/h; car 5 m, 68 km/h. Scale 14 px = 1 m: line 1260 px.
- variant-answer L1: `60 + 30 = 90`. L2: `90 + 5 = 95 m`. L3: `68 − 50 = 18 km/h`. L4: `18,000 m in 3,600 s = 5 m/s`. L5: `95 ÷ 5`. L6: `= 19`.
- recap L1: line + car bracket. L2: chip "difference of speeds, in m/s". L3: SignOff "See you down the road!".

## Not on screen early
15 seconds: not before the reveal line (choice row excepted). 19 seconds: not before the last line of variant-answer. Solution counts and colours: not before the pause.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook: "How Long to Pass?" + the red car beside the trucks with motion lines and a stopwatch showing "?".
