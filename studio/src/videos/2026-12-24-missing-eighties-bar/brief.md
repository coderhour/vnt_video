# Build brief: 2026-12-24-missing-eighties-bar

AMC 8-style explainer, `amc_practice_amc8_mixed_template:c1-260` (Level 4). Answer **3** (sizes 9, 10, 11), index 2. Variant answer **6** (sizes 10 to 15).
NEAR (new script). Nearest video for looks: 2026-11-18-lemonade-missing-bar (missing-bar chart look only; that one is about mean and median). The bank question has a `figure` (see below).

Prompt (verbatim): "The histogram shows test scores in a class, but the bar for scores in the 80s is missing. The 80s group has more students than any other group, and more than half of all the students scored below 80. How many different numbers of students could be in the 80s group?"
Choices, in order: \(1\), \(2\), \(3\), \(4\), \(5\).

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based inside each scene. `caption_digits` is on; overrides are in `captions`.
- Choices are spoken by VALUE, never by letter. Prompt card and choice row on screen from question L1; the last question line pulses each choice as it is read.
- Every new number appears with the line that says it. Reveal lines: strong beat, chime at the line's end, correct choice turns green.
- try1 / try2: PauseCard with the question still visible, Countdown 5 = `hold`. Traps: red cards (#ef4343), the voiced one bright, the others dim.

## Never on screen early
- Before the pause: the 80s slot is empty with a "?" exactly like the bank figure. No dashed bar at any height, no limit lines, no totals (15, 18).
- Before sol1-ceiling L7: the list 9, 10, 11. Before L8: the result 3 (the 90s bar height 3 is given and fine). Before variant-answer L4: the list 10 to 15 (its ends come in L1 and L3); before L5: 6.

## Shared visual
The bank `figure` (inline SVG in the question), redrawn to scale: x = score groups 50s 60s 70s 80s 90s, y = students 0–12 with gridlines; bars 2, 5, 8, "?", 3. This chart is meant to be read, so it stays to scale. Colors from sol1 on: below-80 bars green #0cc281, 80s violet #7b61ff, 90s gray.

## Scenes
- **intro**: chart with the empty 80s slot, "?" pulsing.
- **question** L2 chart + prompt card. L3 80s slot, "more than any other group". L4 "more than half scored below 80". L5 choices.
- **asked** L1 each bar's number pops as read: 2, 5, 8, 3. L2 "how many heights are possible?".
- **sol1-floor** L1 empty bracket "least … most". L2 line at the top of the 70s bar, 8. L3 80s bar at 8 (tie, crossed), then 9: "at least 9".
- **sol1-ceiling** L1 a divider at 80. L2 `2 + 5 + 8 = 15`. L3 `15 = half of 30`, class < 30. L4 class ≤ 29. L5 `15 + 3 = 18`. L6 `29 − 18 = 11`, "at most 11". L7 the bar steps 9, 10, 11 with three ticks. L8 3.
- **sol2** L1 two pans: "below 80" and "80 or above". L2 left pan heavier. L3 left 15, right ? + 3. L4 `? + 3 ≤ 14`, `? ≤ 11`. L5 15 vs 14 ok. L6 15 vs 15, balanced, crossed. L7 9, 10, 11. L8 pill.
- **traps** L1–L2 number strip 8 to 12: 8 lit, tag "tie", crossed. L3 12 lit, tag "exactly half", crossed. L4 8, 9, 10, 11, 12 all lit = 5. L5 `11 − 9 = 2`, then ticks on 9, 10, 11. L6 only 9 lit, then 10 and 11 light.
- **variant** new chart, y axis 0–18: L1 4, 5, 9, "?", 2 for 50s, 60s, 70s, 80s, 90s. L2 both rule chips. L3 the ask. No choices.
- **variant-answer** L1 "at least 10". L2 `4 + 5 + 9 = 18`. L3 other team ≤ 17, `17 − 2 = 15`. L4 bar steps 10 to 15, six ticks. L5 6.
- **recap** L1 bracket "least … most". L2 ticks on every whole number, both ends. L3 SignOff "See you soon!".

## Traps
4 = a tie at 8 (bank note), or letting 12 in · 5 = both slips, 8 to 12 · 2 = 11 − 9, one end not counted · 1 = stopped at 9.

## Thumb
Hook "Who's in the 80s?" with the chart and a big "?" in the empty 80s slot. No dashed bar, no limit lines.

Title: `The Missing Bar: How Many Heights Fit? | AMC 8 Statistics`

## As built
Pause cards (try1/try2) show a shortened question ("The 80s bar is missing. The 80s group has more students than any other group, and more than half the class scored below 80. …") with a small chart, the choices (try1) and the ring; question/asked show the verbatim card. sol1-ceiling L5 ends with a "bar: at most 11" chip + violet ghost bar at 11; sol2 uses a balance with the pans' contents `?+3`, `11+3=14`, `12+3=15`; traps use cards 4·a tie / 4·12 in / 5·both / 2·11−9 / 1·stopped over an 8–12 number strip. Thumb hook "Who's in the 80s?".
