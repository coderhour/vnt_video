# Build brief: 2026-12-24-sevens-on-the-clock

Question `amc_practice_amc8_arithmetic_template:c1-581`. Answer **252** (choice C, index 2). Variant (digit 4) answer **450**.
Parent: `2026-11-18-clock-digits-increasing` (NEAR: only the 24-hour digital clock is shared; new script).
`narration.json` and `verify.py` are the contract. Line numbers are 1-based within a scene (`at()` is 0-based). Numbers at least 48 px, stage above y = 860.
Card, choices, pause, trap-card, variant and sign-off layouts: as in the parent. Each spoken number is on screen when it is said. Answer chime at the END of the reveal line.

Prompt (verbatim): "A digital clock shows the time from 00:00 to 23:59. For how many minutes in one day does the clock show at least one digit 7?"
Choices: A 216, B 240, C 252, D 264, E 312.

## Not on screen too early
- Before the pause: no list of hours or minutes with a 7, no count. The intro clock shows one time without a 7, then digits blur.
- 252 or a tick on C not before sol1-total L3 (L2 shows `120 + 132 =`). Variant's 450 not before variant-answer L5 (L4 shows `330 + 120 =`).

## Scenes
- **intro** (1): digital clock with rolling digits, a "7" pill beside it. No numbers counted.
- **question** (4): card from L1; L2 clock ends 00:00 and 23:59; L3 mark "at least one digit 7"; L4 chips pulse.
- **asked** (2): L1 label the clock boxes "hour" and "minutes". L2 clock 07:07, both 7s lit, tag "1 minute".
- **sol1-hours** (4): strip of 24 hour cells 00–23. L2 light 07 and 17. L3 a clock 17:xx with minutes rolling, the 7 stays lit. L4 `2 × 60 = 120`.
- **sol1-minutes** (4): L1 the other 22 cells in purple, `24 − 2 = 22`. L2 minute boxes: first digit 0–5 only. L3 six chips :07 :17 :27 :37 :47 :57. L4 `22 × 6 = 132`.
- **sol1-total** (3): L1 two groups side by side. L2 `120 + 132 =`. L3 `= 252`, C ticked.
- **sol2** (6): grid idea, 24 columns by 60 rows; columns 07 and 17 fade. L2 `60 − 6 = 54`. L3 `22 × 54 = 1188`. L4 `24 × 60 = 1440`. L5 `1440 − 1188 = 252`. L6 pill "at least one → count none".
- **traps** (9), one card per wrong choice:
  - L1–L2 D 264: `120 + 24 × 6`; 12 minutes counted twice.
  - L3–L5 B 240: drops the 12 times with a 7 on both sides (17:37 shown); `2 × 6 = 12`.
  - L6–L7 E 312: `3 × 60 + 132`; hour 27 crossed out.
  - L8–L9 A 216: `216 − 120 = 96`, but `22 × 6 = 132`.
- **variant** (2): clock with a "4" pill, no list. **try2**: pause.
- **variant-answer** (5): L1 04 and 14 (24 is past the last hour, 23), `2 × 60 = 120`. L2 row 40–49, "10". L3 chips 04 14 24 34 54, `10 + 5 = 15`. L4 `22 × 15 = 330`, `330 + 120 =`. L5 `= 450`.
- **recap** (3): L1 "hour shows it → 60"; L2 "other hours → count the minutes"; L3 SignOff "See you around!".

## Thumb
Chip "AMC 8 Practice", hook **"Spot Every 7"**, digital clock 17:3? with the 7 lit. No count, no 252, no list.
