# Builder brief: 2026-12-25-power-2026-vs-6

Question id: `amc_practice_amc10_number_theory_template:c1-423` (AMC 10, level 4, no bank figure).
Prompt: For how many integers \(a\) with \(1 \le a \le 100\) is \(a^{2026} - a^6\) divisible by \(13\)?
Choices A 22, B 31, C 38, D 62, E 100. Answer **C, 38**. Variant: a^2026 − a divisible by 7, 1 ≤ a ≤ 50 → **29**.
Core trick: Fermat's little theorem (powers mod 13 repeat every 12), so a^2026 = a^10; need a^4 = 1 mod 13 (a = 1, 5, 8, 12) or 13 | a; count residues to 100.
`verify.py` asserts every number below. Line numbers (L0, L1…) are 0-based within a scene. Do not change the maths or the script.
APP-FIRST: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4. Replace the `CHAPTERS` line in its description with the chapter lines from tts.py.
Hook pattern: **which is bigger / guess first** (as assigned).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Related, not a duplicate: `2026-12-01-n-to-the-n-thirteen` (n^n + 1, moving exponent) also draws a powers-of-2 clock for 13.

## Title + thumb hook
1. CHOSEN "How Often Does 13 Divide a²⁰²⁶ − a⁶? | AMC 10 Number Theory" / **"Rarely? Always?"**
2. "a²⁰²⁶ Meets the Number 13 | AMC 10 Number Theory" / "Too Big to Compute?"
3. "A Clock Shrinks a²⁰²⁶ to a⁴ | AMC 10 Number Theory" / "Four Jumps Home"
4. "Can You Tame a Power of 2026? | AMC 10 Number Theory" / "Divisible by 13?"
5. "The Shortcut for Giant Powers | AMC 10 Number Theory" / "Shrink It First"
1 beats 4: it is the whole puzzle in one line with the search word "divide", and the thumb adds the guess with no shared words. 3 and 5 give away the method.

## Global rules
- Never show 38 as a result, or highlight choice C, before s1-count L3. Never show 29 before variant-sol L4.
- Never mark 1, 5, 8, 12 as winners before s1-land L2. No square on the clock before s1-land L1.
- Multiples of 13 may be shown as winners from s1-factor L3, but do not write their count (7) before s1-count L1.
- Do not show "Fermat" or a^{12} before s2-fermat; do not show a^4 before s1-jumps L4.
- No \equiv and no "mod" on screen. Write "leaves 1" or "÷13 → 1". Never write 16 = 3; write `16 → 3` with "16 = 13 + 3".
- On the clock keep HOUR (small grey text outside the ring) and NUMBER (big, in the disc) visually distinct at all times.
- "Remainder 0" is the multiple-of-13 group; the clock does not contain 0.
- Colors: purple #7b61ff = number a / jumps, teal #0cc281 = winners, orange = multiples of 13, red #ef4343 = trap (always with ✗), green #21c45d = answer (always with ✓).
- KaTeX ≥ 48 px, stage above y ≈ 860, captions own the bottom.

## Shared figures
**Fig A, expression card** (intro, question, asked, s1-factor): `a^{2026} − a^6` at ≥ 110 px, centre (960, 330), chip "÷ 13" under it.
**Fig B, the doubling clock** (s1-clock, s1-jumps, s1-land, s2-fermat): centre (560, 460), ring radius 270, discs radius 42, number 48 px. Hour h is at angle 30h° clockwise from the top: x = 560 + 270 sin(30h°), y = 460 − 270 cos(30h°). Hour label "h" 30 px grey at radius 345 (12 at the top y = 115, 6 at the bottom y = 805).
Number at hours 1…12: **2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7, 1**. So hour 3 (right) = 8, hour 6 (bottom) = 12, hour 9 (left) = 5, hour 12 (top) = 1. Working goes on the right, x from 1000 to 1800.
**Fig C, block board** (s1-count, s2-count, traps): 13 columns (remainders 1, 2, …, 12, 0) × 8 rows; number in row r (0–7), column c (0–12) is 13r + c + 1; the last row stops at 100 (92–100, 9 cells). Cell 74 × 66, gap 6: centre x = 150 + 80c, y = 190 + 72r (board x 113–1147, y 157–727). Remainder header at y = 120, 36 px. Free side x > 1220. Winning columns: 1, 5, 8, 12 teal and 0 orange.

## Scenes
**intro** (≤ 8 s) Fig A from frame 0. L0 `a^{2026}` pulses on "huge", `a^6` on "small", "÷ 13" at the end. L1 three cards "Rarely", "Sometimes", "Always" with a "?"; none highlighted.
**question** Full question text on screen from L0. L0 highlight `1 ≤ a ≤ 100`. L1 highlight `a^{2026} − a^6`, then "divisible by 13". L2 choices A–E enter in order, neutral. L3 no change (name line).
**asked** L0 pill "winner = 13 divides a^{2026} − a^6". L1 number strip 1 … 100 with "how many winners?".
**try1** PauseCard, Countdown seconds=5, question visible.

**s1-factor** (chapter) L0 `a^{2026} − a^6`, both a^6 parts tinted: `a^{2026} = a^6 × a^{2020}`. L1 `= a^6 (a^{2020} − 1)`, note "2026 − 6 = 2020". L2 "13 is prime" badge, arrows from 13 to each part with "or" between. L3 left part: `13, 26, 39, …` orange ✓ "a is a multiple of 13". L4 right part: `a^{2020} − 1` is a multiple of 13 → "a^{2020} leaves 1".
**s1-swap** L0 pill "multiply → swap a number for its remainder". L1 three rows of 15 dots, each split 13 | 2: `15 × 3 = 45`; the 13-wide part (39) fades to grey, the 3 × 2 = 6 dots stay: `45 → 6` and `2 × 3 = 6`. L2 remainder tiles 1…12, all neutral.
**s1-clock** Fig B. L0 empty ring and hour labels, disc 1 lands at the top on "one", "× 2" arrow clockwise. L1 discs 2, 4, 8 at hours 1–3 on their words; then `8 × 2 = 16 = 13 + 3` on the right and disc 3 at hour 4. L2 discs 6, 12, 11, 9, 5, 10, 7 pop in one by one with a small working on the right (`12×2 = 24 → 11`, `11×2 = 22 → 9`, `9×2 = 18 → 5`, `10×2 = 20 → 7`, `7×2 = 14 → 1`); the top disc pulses on "back to one" (hour label 12). L3 twelve tiles 1…12 on the right tick off, all neutral.
**s1-jumps** L0 `× 2 = 1 hour` with a one-hour arc; `× 8 = × 2 × 2 × 2 = 3 hours` with a three-hour arc from the top. L1 "hour h holds the number that jumps h hours"; sample `5 → 9 hours`. L2 `a^{2020} = 1 × a × a × … × a`, "2020 jumps from the top". L3 "12 jumps of h hours = h full laps", animate h = 2: twelve 2-hour arcs, two laps, back at the top. L4 `12 × 168 = 2016`, then `2020 − 2016 = 4`, badge "4 jumps left".
**s1-land** L0 `4 × hour = multiple of 12`; test hour 2 briefly: 4 arcs end at hour 8, not home ✗. L1 hours 3, 6, 9, 12 light on their words, `4×3 = 12, 4×6 = 24, 4×9 = 36, 4×12 = 48`; the square joining the four discs draws on "square". L2 their numbers 8, 12, 5, 1 turn teal ✓ on their words; note `5^4 = 625 = 13 × 48 + 1`.
**s1-count** Fig C. L0 first row 1–13: 1, 5, 8, 12 teal, 13 orange, "4 + 1 = 5". L1 seven full rows light up, `7 × 13 = 91`, `7 × 5 = 35`. L2 the last row 92–100, "9 left"; 92, 96, 99 light on their words. L3 `35 + 3`, then on the word `= 38`, choice C green ✓, chime at line END.

**s2-fermat** (chapter) L0 small Fig B, `a^{12} → leaves 1` with "13 doesn't divide a". L1 card "Fermat's little theorem: p prime, p doesn't divide a → a^{p−1} leaves 1"; examples "p = 13 → power 12", "p = 7 → power 6". L2 `a^{2020} = (a^{12})^{168} × a^4 → a^4`.
**s2-squares** L0 `a^4 − 1`. L1 `= (a^2 − 1)(a^2 + 1)`. L2 two arrows: `a^2 − 1` multiple of 13 → "a² leaves 1"; `a^2 + 1` multiple of 13 → "a² leaves 12". L3 table, one column per spoken remainder: a = 1 2 3 4 5 6; a² = 1 4 9 16 25 36; leaves 1 4 9 3 12 10; then columns 1 and 5 turn teal. L4 `(13 − a)^2 = 13(13 − 2a) + a^2`; pairs `1 ↔ 12`, `5 ↔ 8`.
**s2-count** L0 Fig C by columns. L1 columns 1 (1…92), 5 (5…96), 8 (8…99) each "8"; column 12 (12…90) "7". L2 column 0 (13…91) "7" orange, `8 + 8 + 8 + 7 + 7 = 38` ✓. L3 tip card "giant power + prime → Fermat".

**traps** One card per line, red ✗ on the choice. L0 A: `8 + 7 + 7 = 22` (columns 1, 12, 0); "only a² leaves 1"; columns 5 and 8 blink "missed". L1 B: `8 + 8 + 8 + 7 = 31`, orange column "forgot 7", `31 + 7 = 38`. L2 D: `100 − 38 = 62` "losers". L3 E: "all 100?" and `2^4 = 16 = 13 + 3 → leaves 3` ✗.
**variant** L0 `1 ≤ a ≤ 50`. L1 full card "For how many integers a with 1 ≤ a ≤ 50 is a^{2026} − a divisible by 7?". **try2** PauseCard seconds=5 with the card.
**variant-sol** L0 `a (a^{2025} − 1)`; left "multiple of 7", right "a^{2025} leaves 1". L1 `2025 = 6 × 337 + 3`, `a^{2025} → a^3`. L2 table: a = 1…6; a³ = 1 8 27 64 125 216; leaves 1 1 6 1 6 6; columns 1, 2, 4 teal. L3 block 1–7 with 1, 2, 4, 7 lit, `7 × 7 = 49`, `7 × 4 = 28`. L4 `50 = 49 + 1`, `28 + 1`, then `= 29` on the word, green ✓, chime at line END.
**recap** L0 "1. shrink the power" → "2. test small remainders" with `a^{2020} → a^4`. L1 "3. check the multiples of the prime" orange. L2 SignOff.

## Thumb (`ThumbFrame`)
Chip "AMC 10 Practice". Hook in two lines, 96 px: "Rarely?" / "Always?" (last word red). Figure: a big fraction bar, `a^{2026} − a^6` over `13` (≥ 130 px), with a large "?" beside it. No clock, no small exponent 4, no choices, no 38. Check at scale 0.25.
