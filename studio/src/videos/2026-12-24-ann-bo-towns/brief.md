# Build brief: 2026-12-24-ann-bo-towns
Question `amc_practice_amc8_arithmetic_template:c1-432`. Answer **180** (choice D, index 3). Variant answer **60 minutes**.
Parent: `2026-11-19-trail-walkers-pass` (same problem type; its Solution 2 "pick a length" is dropped, its Solution 3 is our Solution 2).
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).

Prompt (verbatim on the card): "Ann and Bo start at the same time from towns P and Q and walk toward each other on the same road, each at a
steady speed. They meet after 2 hours. Ann reaches Q 80 minutes after they meet. How many minutes after they meet does Bo reach P?"
Choices A–E: 80, 120, 160, 180, 240.

## Shared figure (parent `Trail`, `Walker`, `Stopwatch`, `Chip`, `Arr`, `Swap` in figs.tsx)
- Kim → **Ann** (left end = town **P**), Leo → **Bo** (right end = town **Q**). Road instead of trail (grey road, dashed centre line, small
  houses at both ends). Town letters P / Q under the ends; the meeting point is a plain flag, never a letter. Avatar letters A / B would
  clash with choice letters: write the names "Ann" / "Bo" beside the walkers.
- Meeting flag: **OFF-scale 52%** of the road from P in intro, question, asked, try1 and Thumb; **true 60%** from sol1-parts L2 on
  (Ann's part : Bo's part = 3 : 2 = 7200 : 4800; slide it there in ~0.5 s). No distances on screen at all.

## Scenes
- **intro** (parent Intro): both walk toward each other from frame 0, stopwatches with "?". No numbers.
- **question** (parent Question): full card + choice row on L1. L2 pulse towns P, Q. L3 "same road", "steady speed". L4 flag chip "2 hours",
  then Ann's arrow flag → Q with "80 min". L5 Bo's arrow flag → P with "? min". L6 pulse the choices one by one.
- **asked**: L1 `2 hours = 120 min` (chip changes to "120 min"). L2 chips "120 min", "80 min", "? min" pulse.
- **try1**: PauseCard, countdown 5, off-scale figure.
- **sol1-parts** (parent, same beats): L1 ends P / Q. L2 colour and name "Ann's part" (left), "Bo's part" (right). L3 both walk to the flag,
  "120 min" over each part. L4 the swap arrows: key visual.
- **sol1-compare** (parent table, columns Bo's part | Ann's part, rows Ann, Bo): L1 Bo 120, Ann 80 in the "Bo's part" column. L2 "Ann is faster".
  L3 bars: 80 = 40 + 40, 120 = 40 + 40 + 40. L4 tile "Ann 2 min ↔ Bo 3 min".
- **sol1-answer** (parent blocks): "Ann's part" column. L1 Ann 120 = 60 groups of 2: draw a few blocks "2 | 2 | 2 | … " with "× 60". L2 Bo:
  "3 | 3 | 3 | …" with "× 60", no total. L3 "?" pulses. L4 `60 × 3 = 180`, cell "180 min", choice D green, chime. L5 Bo's arrow over the longer part, "180 > 120".
- **sol2** (parent Sol3): L1 heading "Ann's time ÷ Bo's time: same on both parts". L2 `80/120` and `120/?`. L3 `80 × ? = 120 × 120`.
  L4 `= 14400`, `14400 ÷ 80 = 180 ✓`. L5 rule card "(time to meet) × (time to meet) = (Ann's after-time) × (Bo's after-time)". L6 tag "timed test".
- **traps** (parent TrapCard): L1 A 80 → Ann's stopwatch, not Bo's. L2 B 120 → before they met; Bo's next part is longer. L3 C 160 → `120 − 80 = 40`,
  `120 + 40 = 160`, strike the whole row. L4 "3 for every 2 → 180". L5 E 240 → "Ann twice as fast": `2 × 120 = 240`, struck. L6 "Ann would need
  120 ÷ 2 = 60, not 80". L7 habit card.
- **variant** (parent VTrail, new tint, flag at the midpoint = off-scale): L1 "? min" at the flag. L2 Ann's arrow → Q "36 min", Bo's arrow → P
  "100 min". L3 "? min to meet" pulses. **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 `? × ? = 36 × 100`. L2 `= 3600`. L3 "?" pulses. L4 `? = 60`, chime. L5 `60 × 60 = 3600 ✓`.
- **recap** (parent): L1 swap arrows. L2 comparison table. L3–L4 rule card in words. L5 `<SignOff start={at(scene, 4, 0.1)} text="Think of the swap!" />`.

## Never on screen before
180, 14400, "swap", "3 : 2" and the 60% flag: not before Solution 1 (180 not before sol1-answer L4). 60 min / 3600 of the variant: not before
variant-answer (3600 on L2, 60 on L4).

## Thumb
Off-scale road, flag, chips "2 hours", "80 min" on Ann's arrow, big "? min" on Bo's. Hook: **"Who's Still Walking?"**. Never 180.
