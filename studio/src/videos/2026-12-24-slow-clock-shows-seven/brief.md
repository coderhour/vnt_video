# Build brief: 2026-12-24-slow-clock-shows-seven

AMC 8-style, `amc_practice_amc8_mock_test_template:c2-087` (difficulty 4). Answer **30** (choice D, index 3).
Variant (loses 10 minutes every hour, shows 4:00 PM) answer **48**.
Prompt (verbatim): "A clock loses 4 minutes every hour. It is set to the correct time at 12:00 noon. Later that day, the clock shows 7:00 p.m. How many minutes after 7:00 p.m. is the correct time?"
Choices: A 24, B 26, C 28, D 30, E 32.
Parent: none (NEAR; `2026-11-18-two-clocks-drift` is about two clocks matching again). Its two-clock layout may be borrowed.
Line numbers are 1-based inside each scene.

## Rules
- Two characters throughout: "slow clock" (amber rim) and "real time" (grey rim). On both: minute hand green #0cc281, hour hand violet #7b61ff, exact angles.
- Before the pause the real-time clock has no hands, only "?". No 56, no 7:30, no 28 except in the choice row.
- Never show 7:30 or 30 as a result before sol1-count L5. (7½ hours from sol1-count L2 is fine.)
- Variant 48 and 4:48 only from variant-answer L4.
- Shown = said. Numbers at least 48 px, equation rows at least 56 px. Clock times as h:mm.

## Scenes
- **intro** L1: the slow clock on a wall at 7:00, amber rim, a small snail icon.
- **question** L1 prompt card + choice row. L2 tag "loses 4 min every hour". L3 both clocks at 12:00. L4 slow clock cuts to 7:00. L5 real clock blank, "7:00 + ?". L6 chips pulse.
- **asked** L1 two bars: real hour full, clock's bar a bit shorter, no number. L2 arrow "real time is later".
- **try1** countdown 5, prompt + choices stay.
- **sol1-real** L1 two parallel tracks, "real" on top, "slow clock" below. L2 one block: 60 on top, 60 − 4 = 56 below. L3 lower track noon to 7:00, 7 × 60 = 420. L4 "420 ÷ 56 = ?".
- **sol1-count** L1 seven blocks drop on the lower track, 7 × 56 = 392, 28 left. L2 half block, 28 = ½ of 56, "7½ groups". L3 top track fills 7½ real hours. L4 the end of the top track sticks out past 7 by half a block, "?". L5 reveal 30, real clock cuts to 7:30, chip D green, chime at line end. L6 row 7 × 4 + 2 = 30.
- **sol2** L1 row 60 : 56. L2 ÷ 4 on both, 15 : 14. L3 short bar 14 and bar 15, the extra 1 glows. L4 420 ÷ 14 = 30. L5 pill "numbers shrink nicely".
- **traps** red cards. L1–L4 C 28: 4 × 7 = 28; tag "real hour"; real 7:00 beside slow 6:32; then the slow clock moves to 7:00, "+2". L5–L6 A 24, B 26: both under a line marked 28, "gap only grows". L7–L8 E 32: 8 × 4 = 32, real 8:00 beside slow 7:28.
- **variant** slow clock at 4:00, tag "loses 10 min every hour", real clock blank; no choices. **try2** countdown 5.
- **variant-answer** L1 60 : 50, then 6 : 5. L2 the extra 1 glows. L3 240 ÷ 5 = ?. L4 reveal 48, real clock 4:48, chime. L5 row 4 × 10 = 40, then 40 + 8 = 48.
- **recap** L1 the two bars. L2 the two tracks. L3 SignOff text "Check your clocks!".

## Traps
A, B smaller than the 28 minutes already lost by the real 7:00 (no natural slip) · C 4 minutes for each hour the clock shows · E needs 8 real hours, clock then at 7:28.

## Thumb
Hook "Don't Trust It?". One wall clock at 7:00 with an amber rim and a snail. No second clock with hands, no minutes count, no 6:32, no choice row.
