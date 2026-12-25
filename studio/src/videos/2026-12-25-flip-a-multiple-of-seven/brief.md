# Builder brief: 2026-12-25-flip-a-multiple-of-seven

Question `amc_practice_amc10_mixed_template:c2-030` (AMC 10, level 4, no bank figure).
"How many three-digit numbers with a units digit that is not 0 are multiples of 7 and are still multiples of 7 when their digits are written in reverse order?"
Choices A 12 / B 14 / **C 16** (correct_index 2) / D 18 / E 24.
Core trick: number minus reversal = 99(a − c), so 7 divides a − c; then a + b must be a multiple of 7.
Contract: `narration.json` (58 lines) + `verify.py` (runs from anywhere, asserts every number below). Variant: 13 instead of 7 → **6**.
Hook pattern: **surprise** (168 and 861 are both multiples of 7). Sign-off: `SignOff text="Happy solving!"`.
Nearest older video: `2026-11-19-reverse-multiples-4` (same question with 4, but solved with the last-two-digits test). The trick here is different; do not copy its scenes.

## Packaging
Title (58 chars): **Reverse a Multiple of 7: Still One? | AMC 10 Number Theory**. Thumb hook: **"Think it's 12?"**.
Pairs considered: (1, chosen) "Reverse a Multiple of 7: Still One?" / "Think it's 12?"; (2) "168 and 861 Both Divide by 7!" / "Coincidence?";
(3) "Multiples of 7, Forwards and Backwards" / "Flip it!"; (4) "Mirror Numbers Aren't the Only Ones" / "Think it's 12?"; (5) "Flip, Subtract, Get 99" / "Still a 7?".
(1) beats (2): it has the search words (reverse, multiple of 7) and asks the real question; the thumb then names the trap.
Thumb (`ThumbFrame`): chip "AMC 10 Practice"; lines "Think", "it's", "12?" (12 in red #ef4343). Figure: big digit tiles 1 6 8 on top, 8 6 1 below,
a curved flip arrow between them, a "÷ 7" green tick beside each row. No 16, no choices, no captions.

## Shared visuals
- **Digit tile:** white rounded square 130 × 130, 16 px gaps (three tiles = 422 px), digit ≥ 72 px Nunito bold.
  Colours the same in every scene from sol1-subtract on: first digit a purple `#7b61ff`, middle b grey `#64748b`, last digit c green `#0cc281`.
  In intro, question, asked and try1 all tiles are neutral.
- **Flip:** the outer tiles swap places along arcs, the middle tile stays put; copy the original row first, so both rows stay on screen.
- **Mirror board:** twelve number cards (180 × 90, digits 56 px) in two rows, x from 260 with pitch 200.
  Row "a + b = 7" (y 330): 161 252 343 434 525 616 707. Row "a + b = 14" (y 540): 595 686 777 868 959.
  Twins go directly under their mirror card with a "+7" or "−7" arrow (y 435 for row 1, y 645 for row 2): 161 → 168 (+7), 252 → 259 (+7), 868 → 861 (−7), 959 → 952 (−7).
- Everything above y 860, maths ≥ 48 px, KaTeX rows end before x 1880.

## Scenes (line indices 0-based)
- **intro** (0–1, ≤ 8 s): from frame 0, tiles 1 6 8. Line 0: "168 = 7 × 24", tick. Line 1: flip to 8 6 1; "861 = 7 × 123", tick on STILL.
- **question** (0–3): full question card up at once with choices A–E. Line 0 highlights "three-digit numbers" and "units digit that is not 0"; line 1 highlights "multiples of 7" and "reverse order".
  Line 2: choices pulse in turn, all neutral. Line 3 = shared name line.
- **asked** (0–2): line 0: two checkboxes "forwards ÷ 7" and "backwards ÷ 7". Line 1: 112 = 7 × 16 tick; flip 211 = 7 × 30 + 1, red cross on the second box.
  Line 2: 700 flips to tiles 0 0 7, "= 7", greyed out with a red cross. Do not show 770 here.
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-subtract** (0–5): line 0: tiles a b c; row `100a + 10b + c`. Line 1: flipped tiles c b a; row `100c + 10b + a` directly below, terms aligned in columns.
  Line 2: minus sign and rule under the two rows; side pill "7 divides both → 7 divides the difference". Line 3: both 10b terms struck; in-between row `99a − 99c`, then `99(a − c)`; label a − c "gap".
  Line 4: `99 = 98 + 1`, `98 = 7 × 14`; then `99(a − c) = 98(a − c) + (a − c)`, the 98 part gets a green "÷ 7" tick, (a − c) is boxed.
  Line 5: number line of gaps 0–9 with 0 and 7 lit; two empty case cards "gap 0" and "gap 7". Small note "a can be bigger, or c can".
- **sol1-mirror** (0–5): line 0: case card "gap 0" opens; tiles a b a with a dashed mirror line through the CENTRE of the middle tile. Line 1: `100a + 10b + a = 101a + 10b`.
  Line 2: `101 = 98 + 3`, `10 = 7 + 3`. Line 3: `(98a + 7b) + (3a + 3b)`, first bracket green tick, second boxed. Line 4: `3(a + b)`, then "7 divides a + b".
  Line 5: "a ≥ 1, a + b ≤ 18" and multiples 0 7 14 21 with 0 and 21 struck: "a + b = 7 or 14".
- **sol1-list** (0–2): line 0: row 1 of the board fills left to right, a = 1 … 7 (label "7 numbers"). Line 1: row 2 fills, a = 5 … 9 ("5 numbers").
  Line 2: "7 + 5 = 12", then the empty "gap 7" case card pulses. NOT an answer badge, no chime.
- **sol1-twins** (0–6): line 0: 161 + 7 = 168, only the last tile changes. Line 1: ends 1 and 8 bracketed "7 apart"; `861 − 168 = 99 × 7`; tick on 861 ("flip works").
  Do not place 861 on the board yet. Line 2: the board returns, the last digit of every card outlined.
  Line 3: small digit arrows on each phrase: 1 → 8, 2 → 9, 8 → 1, 9 → 2. No twin cards yet.
  Line 4: 707's last digit 7 → 0 red cross (0 not allowed); this also covers 777. The cards ending in 3, 4, 5, 6 dim (343, 434, 525, 595, 616, 686).
  Line 5: the four twin cards drop in: 168, 259, 861, 952; "12 + 4 = ?". Line 6: "= 16", Answer badge, choice C, chime at the END of the line.
- **sol2-test** (0–5): line 0: `100 = 98 + 2`, `10 = 7 + 3`, `1 = 0 + 1`; the leftovers 2, 3, 1 sit over the three tiles as weights. Line 1: `100a + 10b + c → 2a + 3b + c` ("same remainder ÷ 7").
  Line 2: tiles 1 6 8: `2·1 + 3·6 + 8 = 2 + 18 + 8 = 28 = 7 × 4`, tick. Line 3: `(2a + 3b + c) − (2c + 3b + a) = a − c`.
  Line 4: "c = a, or c = a ± 7". Line 5: `2a + 3b + a = 3a + 3b = 3(a + b)`; "a + b = 7 or 14". The reason was shown in sol1-mirror; repeat its small pill "3 has no factor of 7".
- **sol2-rows** (0–4): table with nine rows, columns a | b | c | how many (use two blocks, a = 1–5 and a = 6–9, so digits stay ≥ 48 px).
  1: 6 | 1, 8 | 2. 2: 5 | 2, 9 | 2. 3: 4 | 3 | 1. 4: 3 | 4 | 1. 5: 2, 9 | 5 | 2. 6: 1, 8 | 6 | 2. 7: 0, 7 | 7 | 2. 8: 6 | 1, 8 | 2. 9: 5 | 2, 9 | 2.
  Line 0: row 1. Line 1: row 2, then rows 3 and 4. Line 2: rows 5–7 on "five, six and seven", rows 8–9 on "eight and nine".
  Line 3: `2 + 2 + 1 + 1 + 2 + 2 + 2 + 2 + 2 = 16`, chime at end. Line 4: tip card "New divisor? Find new remainders."
- **traps** (0–3), one red card each: A 12: the mirror board small, "+ 4 twins" dashed box missing. B 14: "12 + 2 = 14", 168 and 259 present, 861 and 952 in dashed red outlines.
  D 18: "16 + 2 = 18", cards 700 and 770 with the final 0 in red. E 24: "12 × 2 = 24", with eight of the twelve twin slots struck.
- **variant** (0–1): card "How many three-digit numbers with a units digit that is not 0 are multiples of 13, forwards and backwards?"; 7 morphs into 13.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0–4): line 0: `99(a − c)`, `99 = 9 × 11`, "13 divides a − c". Line 1: gap line 0–9, only 0 lit, 13 far off the end; tiles a b a.
  Line 2: `101a + 10b = 91a + 10a + 10b`, `91 = 7 × 13` tick, `10a + 10b` boxed. Line 3: `10(a + b)`; multiples 0 13 26 with 0 and 26 struck; "a + b = 13".
  Line 4: cards 494 585 676 767 858 949 fill in, then "6", Answer badge, chime at end.
- **recap** (0–2): line 0: rows 861 and 168 with "÷ 7" ticks, minus, `693 = 7 × 99`. Line 1: `99(a − c)` with an arc joining tiles a and c. Line 2: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Global rules
- Never show 16 before sol1-twins line 6, except as a neutral choice (question, try1) and in "112 = 7 × 16" (asked line 1); no counter on the board may run past 12 before that.
- Never show the ends-tied idea, 99, or the a / c colours before sol1-subtract. Never show 259, 861 or 952 as winners on the board before sol1-twins line 5.
- "Mirror number" = first and last digit equal. 700 and 770 appear only as rejected numbers.
- The gap may be negative on screen (a − c = 0, 7 or −7); the voice says "seven apart".
- B 14 and E 24 are "what you'd get if…", never a claim about what students do.
- Never show 6 as the variant answer, or its six numbers, before variant-sol line 4.
- Chapters: The question / Solution 1: flip and subtract / Solution 2: use remainders / Common traps / Your turn: a variant / Recap (≥ 10 s each: raise the recap `hold` if `tts.py` warns).
- Replace the "CHAPTERS" line in `videos/2026-12-25-flip-a-multiple-of-seven/meta.json` with the list from `tts.py`. No mp4 is rendered (`"mp4": "pending"`).
