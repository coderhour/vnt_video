# Build brief: 2026-12-24-noon-to-six-corners

AMC 8-style, `amc_practice_amc8_mock_test_template:c2-715` (difficulty 4). Answer **11** (choice D, index 3).
Variant (noon to 4:00 PM, ends not counted) answer **7**.
Prompt (verbatim): "Between 12:00 noon and 6:00 PM, not counting those two times, how many times do the hour hand and minute hand of a clock form a right angle?"
Choices: A 5, B 6, C 10, D 11, E 12.
Parent (TWIN): `2026-11-29-clock-right-angles` (3:00 to 9:00, same method; it is NOT the parent listed in the batch row). Reuse its `<Clock minutes>` helper, `GainBar`, and the voice of every line kept word for word.
Line numbers are 1-based inside each scene.

## Rules
- Minute hand green #0cc281, hour hand violet #7b61ff: the parent draws them in other colours, change them.
- Exact times, minutes after noon (t = 2/11 × gain): catch-ups 720k/11 = 1:05.45, 2:10.91, 3:16.36, 4:21.82, 5:27.27 (next 6:32.73).
  Right angles 180/11 + 360k/11 = 12:16.36, 12:49.09, 1:21.82, 1:54.55, 2:27.27, 3:00, 3:32.73, 4:05.45, 4:38.18, 5:10.91, 5:43.64.
- Before the pause: the only drawn clock is 10:00 (hands 60° apart, clearly not a corner); no count, no right-angle marker on it, no list, no 330.
- 11 only from sol1-count L6. Variant 7 only from variant-answer L5.
- Shown = said. Numbers at least 48 px, equation rows at least 56 px.

## Scenes
- **intro** L1: big clock at 10:00, tag "Ivy's clock", a small loose set-square icon beside it.
- **question** prompt card + choice row from L1. L2 highlight "12:00 noon and 6:00 PM". L3 highlight "not counting those two times" and "right angle". L4 chips pulse.
- **asked** L1 plain corner icon, "90°" (parent asked L1, corner icon instead of the 3:00 clock). L2 text rows "12:00 out", "6:00 out".
- **try1** countdown 5.
- **sol1-catch** (parent sol1-catch, start at noon) L1 the two hands overlapping, "catch-up". L2 clock at 12:00, minute hand sets off on its lap. L3 stop at 1:05.45, tag "≈ 1:05". L4 five small clocks at the catch-ups, headed 1, 2, 3, 4, 5; counter "5 catch-ups".
- **sol1-pair** (parent sol1-pair, on the 3:16 catch-up) L1 zoom. L2 marker a quarter turn behind. L3 marker a quarter turn ahead. L4 clock runs 3:00 (quarter turn behind) to 3:16.36 (together), tag "≈ 16 min".
- **sol1-count** L1 timeline noon to 6:00 with the five catch-ups, a dot 16.4 minutes on both sides of each, row 5 × 2 = 10. L2 the noon end glows, hands together. L3 one new dot right after noon (12:16.36), "+1". L4 6:33 catch-up ghosted past the end, its dot at 6:16 outside, grey cross. L5 row "10 + 1 = ?". L6 reveal 11, chip D green, chime at line end.
- **sol2** (parent sol2 + GainBar) L1–L3 as the parent. L4 6 × 330 = 1980, bar grows. L5 first mark at 90, "1980 − 90 = 1890". L6 marks every 180. L7 (parent's line) small clocks: 90 ahead, 90 behind, 90 ahead. L8 1890 ÷ 180 = 10½, marks counted, "1 + 10 = 11". L9 parent's pill.
- **traps** red cards. L1 E 12: 2 × 6. L2 the 2:00 to 3:00 hour strip: one dot at 2:27, the 3:00 dot belongs to the next strip. L3 C 10: timeline with the 12:16 dot, then the 5:44 dot, flashing red. L4 B 6: hour strips; five of six have two dots (12, 1, 3, 4, 5). L5 A 5: the five catch-up clocks.
- **variant** card, clock at 10:00, no choices. **try2** countdown 5.
- **variant-answer** L1 4 × 330 = 1320. L2 1320 − 90 = 1230. L3 6 × 180 = 1080, one more does not fit. L4 "1 + 6 = ?". L5 reveal 7, chime.
- **recap** L1, L2 as the parent. L3 SignOff text "Go corner hunting!".

## Traps
A counts catch-ups (or one right angle in five hours) · B one per hour · C misses the first or the last · E two in every hour.

## Thumb
Hook "Count the Corners". Clock at 10:00 with green + violet hands and a loose set-square icon. No count, no 12:00 / 6:00 hands at a right angle, no choice row.

## As built (differences from the plan)
- Reuses the twin's clock/GainBar helpers (hands: minute green, hour violet; right-angle marker amber). Before the pause the only drawn clock is 10:00.
- **asked**, **try1**, **try2** also show the question card, the choices (not in try2/variant) and the 10:00 clock / 90° corner icon as the figure.
- **sol1-count**: timeline noon–6:00 (X = 140 + 4.278 t), catch-up clocks above, right-angle dots ±16.4 min, a +1 clock after noon, ghosted 6:33 clock with a grey cross on the 6:16 dot; rows `5 × 2 = 10`, `10 + 1 = ?` → `= 11`.
- **sol2**: GainBar with marks at 90, 270, …, 1890 (11 marks), small clocks ahead/behind/ahead on L7, rows `1890 ÷ 180 = 10½`, `1 + 10 = 11`; the rows stay until 1 s into the pill line.
- **traps**: one hour strip (12:00–6:00, true dot positions) for E, C and B; five catch-up clocks for A.
- **variant-answer**: marks at 90 … 1170 (7), grey leftover after 1170, `1 + 6 = ?` → `= 7`.
- **After review**: rounded times carry "≈"; **asked** also shows the 10:00 clock; sol1-count sums sit in the middle; sol2 L7 says "on the next lap" of the third right angle; variant chip "1 more 180: too much".
