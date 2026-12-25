# Build brief: 2026-12-24-fifty-three-tuesdays

Question `amc_practice_amc8_arithmetic_template:c1-595` (difficulty 4), badge "AMC 8-style · Level 4". NEAR: no parent scene is reused.
`narration.json` and `verify.py` are the contract. Line numbers (L1…) are 1-based within a scene.
**Answer Friday (Choice D, index 3). Variant answer Wednesday.**
Prompt (verbatim): "In a certain year, there are exactly 53 Tuesdays and exactly 53 Wednesdays. On what day of the week is July 4 of that year?"
Choices A–E: Tuesday, Wednesday, Thursday, Friday, Saturday.

## Visual system
A year as a strip of days cut into week blocks of 7; extra days in violet `#7b61ff`. A 7-spot weekday ring (Mon–Sun) with a token that steps clockwise. Month tiles with their day counts.

## Must not be on screen early
- Before the pause: no 365/366, no "leap year", no "52 weeks", no weekday on January 1, no year number (never name a real year anywhere).
- "Friday" as a result / ✓ on D: only from sol1-count L6. In L5 the ring token passes Wednesday and Thursday and stops before the third step.
- Variant: "Saturday" as the start and "leap" from variant-answer L1; "Wednesday" only at L4.

## Scenes
- intro: calendar page "July 4" with the weekday covered by "?", two tally counters "Tue" and "Wed" ticking (no totals yet).
- question: full prompt + choices from L1. L3: tallies 53 and 53. L4: "July 4 = ?". L5 choices pulse.
- asked: L1 calendar cover with the year blurred "????"; L2 clue card → blank calendar.
- sol1-leap: L1 365 / 366. L2 strip of 52 week blocks = 364. L3 365 − 364 = 1 (✗, one weekday only), 366 − 364 = 2 (✓) "leap year". L4 the two violet days at the END: Tue, Wed (Dec 30, Dec 31 labels allowed). L5 arrow of 52 weeks from Jan 1 to Dec 30: Jan 1 = Tuesday.
- sol1-count: L2 month tiles 31 29 31 30 31 30 → 182. L3 182 + 3 = 185, July 1 → July 4. L4 185 = 26 × 7 + 3. L5 ring steps; L6 Friday, D green.
- sol2: L1 28 = 4 × 7. L2–L3 tiles 31 → +3, 30 → +2, 29 → +1. L4 +3 +1 +3 +2 +3 +2 = 14. L5 Jan 1 = July 1 = Tuesday. L6 +3 → Friday.
- traps: red cards A (Jan 1), B (July 2), C (no Feb 29: 184 steps; show "Feb 28"), E (186 steps instead of 185; L5 shows day 186 − day 1 = 185).
- variant: tallies Sat 53, Sun 53, page "March 1 = ?". No choices.
- variant-answer: L1 leap year, Jan 1 = Saturday; L2 +3 +1 = 4; L3 ring steps; L4 Wednesday.
- recap: L1 strip with violet extras, L2 "days ÷ 7 → keep the remainder", L3 SignOff "See you soon!"

## Thumb
Hook "Which weekday?" with a big calendar page "JULY 4" and "?" on its weekday strip. No ring, no "Friday", no "leap year".
