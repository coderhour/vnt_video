# Build brief: 2026-12-24-seven-to-seven-to-seven
Question `amc_practice_amc8_number_theory_template:c1-500`. Answer **3** (choice B, index 1). Variant (8^(3^3)) answer **2**.
Prompt: "What is the units digit of \(7^{(7^7)}\)?" Choices: 1, 3, 5, 7, 9.
Adapts `2026-12-24-seven-seven-seven-tower` (TWIN: the same question in another bank file, with a gloss). Its scenes question to traps are kept word for word; hook, variant and recap are new.
Space the two apart. (The row's nearest video by wording, `2026-11-18-tens-digit-3-2026`, is a different problem.)

## Global
Line numbers are 1-based within a scene (`sol1-laps L2`). `caption_digits` is on, with `captions` overrides: keep them. Math at 48 px or more, stage above y = 860.
Right answers green #21c45d, traps red #ef4343, main accent #0cc281, second accent #7b61ff. Full question + A-E chips on screen by about 8 s; each chip pulses
as it is read. try1 / try2: PauseCard + 5 s countdown (hold 5), question still visible (try2: the variant question, no choices). Recap last line: SignOff card.
The chosen chip turns green, with the chime at the END of the line, only on the reveal line. Badge "AMC 8-style · Level 4".

## Main visual (same as the sibling)
A round track with four stops, clockwise: 7, 9, 3, 1 (step 1, 2, 3, 4), and a token. Beside it, a panel "exponent ÷ 4 → left over".
Leftover 1, 2, 3, 0 ↔ stops 7, 9, 3, 1. The digit 3 on the track is unavoidable; never mark it as special before the reveal.
Always draw the tower with the brackets: `7^{(7^7)}`.

## Scenes
- intro: a big 7, then the boxed "already huge" exponent `7^7` lands on it; the number's last place is "?".
- question: L2 `7^7` in a box labelled "exponent". L3 the box hops up onto a big 7. L4 chips.
- asked: L1 a long blurred number, last place glowing "?". L2 counter "more than 600,000 digits" (exact: 695,975; do not show it).
- sol1-laps: L1 rule card "last digit × last digit". L2 `7 × 7 = 49`. L3 `9 × 7 = 63`, `3 × 7 = 21`. L4 `1 × 7 = 7`, the track closes. L5 "lap = 4". L6 `7^7 ÷ 4`, left over "?".
- sol1-leftovers: dots in groups of 4. L1 7 = one group + 3. L2 the 3 loose dots times 7 = 21. L3 21 = five groups + 1. L4 1 × 7 = 7 = one group + 3.
  L5 table: power 1, 2, 3, 4 → left over 3, 1, 3, 1. L6 power 7 is odd → 3.
- sol1-land: L1 token whirls full laps, then steps 7, 9 and stops short. L2 lands on 3; chip B green.
- sol2: L1 tower with only the exponent lit. L2 `7^3 = 343`, `343 × 343 = 117,649`. L3 `117,649 × 7 = 823,543 = 7^7`. L4 split 823,500 + 43, `43 = 40 + 3`. L5 track, three steps. L6 pill.
- traps: D (L1) one step = 7; (L2-3) `(7^7)^7 = 7^{49}`, `49 = 48 + 1`, against `7^{(7^7)}`. E (L4) two steps = 9, "odd: never 2 left over". A (L5) full lap = 1, "4 can't divide an odd number".
  C (L6) 5 sits off the track.
- variant: L1 `3^3` boxed onto a big 8: `8^{(3^3)}`. L2 "units digit?".
- variant-answer: L1 `8 × 8 = 64`, `4 × 8 = 32`. L2 `2 × 8 = 16`, `6 × 8 = 48`. L3 new track 8, 4, 2, 6. L4 `3^3 = 27 = 24 + 3`, token takes three steps. L5 the 2 stop turns green.
- recap: L1-2 track + "exponent ÷ lap length → left over". L3 tower, exponent box lit; SignOff.

## Not on screen early
"ends in 3" or a marked 3 stop before sol1-land L2; the track or "4" as a lap before sol1-laps; the variant's lap before variant-answer L1, its marked 2 before L5.

## Traps
A 1: leftover read as 0 (bank). E 9: leftover read as 2 (bank). D 7: leftover 1, or climbing from the bottom (7^49). C 5 never happens.

## Thumb
Chip "AMC 8 Practice". Hook: "Last digit **= ?**". Figure: the tower `7^{(7^7)}`, huge, the top 7^7 in a box. No track, no digits list.
