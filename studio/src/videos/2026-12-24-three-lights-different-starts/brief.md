# Build brief: 2026-12-24-three-lights-different-starts
Question `amc_practice_amc8_number_theory_template:c1-380`. Answer **149** (choice C, index 2). Variant (A 4 then every 5, B 3 then every 8, C 2 then every 3) answer **59**.
Parent (NEAR): none close (`2026-11-17-lights-blink-42` has two lights starting together; `2026-12-24-three-lights-blink-pairs` has three from zero). A light bulb and timeline drawing may be borrowed.
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).
Badge "AMC 8-style · Level 4".

Prompt (verbatim on the card): "Light A blinks at \(2\) seconds and then every \(7\) seconds. Light B blinks at \(5\) seconds and then every \(9\) seconds. Light C blinks at \(1\) second and then every \(4\) seconds. At how many seconds do all three first blink at the same moment?"
Choices A–E: 5, 41, 149, 252, 401.

## Figure
Three bulbs on three horizontal timelines: A green #0cc281, B violet #7b61ff, C amber. A blink = the bulb glows and a dot stays on its line.
Blinks: A 2, 9, 16, 23, 30, 37, 44 …; B 5, 14, 23, 32, 41 …; C 1, 5, 9, 13, 17 ….

## Scenes
- **intro**: three bulbs blinking out of step (no numbers).
- **question**: card + choice row. L2 bulb A "2, then +7". L3 bulb B "5, then +9". L4 bulb C "1, then +4". L5 three bulbs lit together, "? s". L6 pulse choices.
- **asked**: L1 dots 2, 9, 16 on line A only. L2 three list boxes, "first time on all 3".
- **try1**: PauseCard, countdown 5.
- **sol1-pair**: L1 A dims. L2 lists B 5 14 23, C 1 5 9, both 5s ringed. L3 "+9s" and "+4s" step arrows, "multiple of 9 and 4". L4 `9 × 4 = 36`.
- **sol1-steps**: table "B and C | − 2 | ÷ 7?". L1 first row 5 and a "+36" arrow. L2 bulb A back, column "− 2". L3 rows 5 → 3 ✗, 41 → 39 ✗. L4 rows 77 → 75 ✗, 113 → 111 ✗.
- **sol1-hit**: L1 last row: hide its first cell ("?"), show `147 = 7 × 21 ✓`. L2 `147 + 2 = ?`. L3 `149`, choice C green, all bulbs flash, chime.
- **sol2**: L1 A and B lit, "+7", "+9". L2 lists A 2 9 16 23, B 5 14 23, both 23s ringed. L3 `7 × 9 = 63`. L4 column "− 1 | ÷ 4?". L5 rows 23 → 22 ✗, 86 → 85 ✗.
  L6 row 149 → `148 = 4 × 37 ✓`. L7 "When to use it" pill; "3 checks" beside solution 1's "5 checks".
- **traps**: L1 A 5: line A dots 2, 9 around 5. L2 B 41: line A dots 37, 44 around 41. L3 D 252 = `7 × 9 × 4`, "if all start at 0". L4 arrow 149 → next, "+252". L5 E 401 = `149 + 252`, tag "second time".
- **variant**: new bulbs: A "4, then +5", B "3, then +8", C "2, then +3". **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 lists B 3 11 19, A 4 9 14 19, 19s ringed. L2 `5 × 8 = 40`. L3 `19 − 2 = 17 ✗`. L4 `57 = 3 × 19 ✓`, `57 + 2 = ?`. L5 `59`, chime.
- **recap**: L1 two lines matched, then the third. L2 the three start dots ringed. L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />`.

## Traps, one line each
A 5 = first B and C meeting. B 41 = second B and C meeting. D 252 = LCM, as if all started at 0. E 401 = second time all three meet.

## Never on screen before
Lists of B and C, any ringed match, 36 or 63: before their solution lines. 149 (choice row aside): before sol1-hit L3. 19 as a meeting time, 40, 57: only on their
variant-answer lines; 59: before its L5 never. Timelines before the pause stop at 17 seconds, with no longer ruler, so no choice but 5 lies on them; draw only A's dots there.

## Thumb
Three bulbs in a row, two lit and one dark. Hook: **"All at Once?"**. No 149, no numbers that match a choice.
