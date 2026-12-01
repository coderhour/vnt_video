# Build brief: 2026-12-01-equal-digits-2024

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c4-084` (difficulty 5). Answer **8** (choice B,
index 1). Variant (2025, exactly two equal digits) answer **7**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides (×, ², ³, ≥, digit boxes written "(44)(44)").
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920x1080 frame (y down).
Stage above y ~ 860. App-first: no full render (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "For how many integers \(b\ge2\) is \(2024\), written in base \(b\), a number
with at least two digits that are all the same?" Choices: A 7, B 8, C 9, D 15, E 16.

Hook pattern: **which is bigger / guess first** ("More than ten, or fewer? Guess now!"). Paid off in sol1-more L10.
Sign-off: `<SignOff text="Now go try the variant again without me!" />` on recap L4.
Thumb hook: **"More Than 10?"** (title "Equal Digits for 2024: How Many Bases? | AMC 10 Number Bases"; no shared word).

## Global rules
- DIGIT BOX convention (the core visual): a base-b numeral is a row of rounded square boxes, one digit per box, with a
  small subscript base after the row: `[44][44]₄₅`. Box ≥ 110 px wide, digit ≥ 56 px. A multi-digit number like 44 in ONE
  box is the whole point ("one single digit"), so never write 4444₄₅ without boxes.
- No ✓ on B, no "8" total badge, no green answer before sol1-more L9 (chime at END of L9). The "works" counter in sol1-list
  may tick up 1..8 on L10 only as the eight green divisors light (that is two-digit bases only; the answer badge waits for L9
  of sol1-more). Note: the counter shows 8 on L10 before the reveal; that's fine because the voice says "all eight of them
  work" there, but keep the big answer badge/chime for sol1-more L9.
- Variant: no "7" badge before variant-answer L4 (chime at END of L4). The pair list may show 7 pairs on L2 (voice says it).
- Colors: divisor that works = success `#21c45d`; fails = error `#ef4343`; b + 1 in primary `#0cc281`; digit a in
  secondary `#7b61ff` (keep a = purple, b+1 = green everywhere, including pairs in Solution 2).
- KaTeX ≥ 48 px, `\dfrac` not needed (no fractions).

## Scenes

### intro (chapter "The question", 2 lines, ≤ 8 s)
Figure from frame 0: center stage, big digit boxes `[44][44]` with subscript `45` (boxes ~180 px, digits 96 px, purple),
then "= 2024" to the right (L1). On L2 a two-sided pill row appears below: "more than 10?" | "fewer?" (neutral grey, no
highlight).

### question (4 lines)
Question card (prompt text, KaTeX) top at y ~120-360 enters on L1 "Hi, I'm Vantee." (full question on screen by ~8 s); the
`[44][44]₄₅` figure shrinks to the right corner (x ~1500-1820, y ~420). L2-L3 = reading the prompt (Mark sweep on "at least
two digits" and "all the same" on L3). L4: five choice chips A 7, B 8, C 9, D 15, E 16 at y ~560, light one by one in sync. No highlight on B.

### asked (3 lines)
L1: show "base 10 digits: 0 1 2 3 4 5 6 7 8 9" as a row of small boxes; then "base b digits: 0, 1, …, b − 1" with the rule
"digit < base" in a pill. L2: zoom on `[44]` in the base-45 figure, label "one digit" with an arrow. L3: goal pill
"Count the bases b ≥ 2 where 2024 = [a][a]…[a]".

### try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, question card + choices visible.

### sol1-two (chapter "Solution 1: test the divisors", 5 lines)
Left panel: L2 `[7][7]₁₀ = 7 × 10 + 7 = 7 × 11` (row by row: 7 tens + 7 first, then 7 × 11). L3 the same in base b:
`[a][a]_b = a × b + a = a × (b + 1)` (a purple, b + 1 green; show the middle row, don't skip to the end). L4 big row
`2024 = a × (b + 1)` boxed. L5 rule pill "a < b" (stays pinned top-right for the next scene).

### sol1-list (10 lines) — main visual: the divisor strip
L1: `2024 = 2³ × 11 × 23`. L2-L3: 16 divisor chips in two rows of 8 (row 1: 1 2 4 8 11 22 23 44; row 2: 46 88 92 184 253 506
1012 2024) at y ~380 and ~500, chip ~180 w, x from 160 step 205; row 1 chips pop on L2, row 2 on L3, in sync with the voice.
L4 header above the strip: "b + 1 = ?" (green).
L5-L6 test card (right/below, y ~620-800): `b + 1 = 46 → b = 45, a = 2024 ÷ 46 = 44` then `44 < 45 ✓` (green), chip 46
turns green. L7-L8: `b + 1 = 44 → b = 43, a = 46` then `46 > 43 ✗` (red, "digit too big"), chip 44 turns red.
L9: all of row 1 turns red (a left-pointing arrow "b smaller, a bigger"). L10: all of row 2 turns green, with a small
counter "works: 8" ticking up as each lights (allowed: voice says eight). Under each green chip, optional tiny base label
b = 45, 87, 91, 183, 252, 505, 1011, 2023 (≥ 32 px is OK for these tiny labels only if they don't crowd; skip if they do).

### sol1-more (10 lines)
L1 title pill "3 or more equal digits?". L2 `[a][a][a]_b = a × (b² + b + 1)`. L3 `b² + b = b × (b + 1)` with "two numbers in a
row → even" (e.g. small example 5 × 6 = 30 beside it). L4 `b² + b + 1` = "odd" badge. L5 `2024 = 8 × 253`, odd divisors chips
1, 11, 23, 253 (purple outline). L6 a number line (x 160-1760, y ~640) with the values of b² + b + 1 as green ticks:
7, 13, 21, 31, 43, … , 241, 273 (b = 2, 3, 4, 5, 6 … 15, 16; use a broken axis "…" between 43 and 241), and red markers at 11,
23 and 253 falling in the gaps (11 between 7 and 13; 23 between 21 and 31; 253 between 241 and 273). Do not show 1 on the line
(voice: "starts at seven").
L7 `b³ ≤ 2024 → b ≤ 12` (12³ = 1728, 13³ = 2197 small note). L8 table of 2024 in bases 2-12 as digit-box rows (right side,
compact, 11 rows; boxes ~44 px, digits ≥ 36 px is acceptable here as a table, keep labels ≥ 40 px):
2: 11111101000 | 3: 2202222 | 4: 133220 | 5: 31044 | 6: 13212 | 7: 5621 | 8: 3750 | 9: 2688 | 10: 2024 | 11: 1580 | 12: 1208
(each row has unequal digits; a red ✗ appears at each row's end, quickly in a cascade). Base 3 (2202222) and base 9 (2688)
look nearly equal — make sure the 0 / 6 are visible.
L9 answer reveal: big green badge "8" + chime at END of the line (shotcraft reveal beat). L10 chip B turns green ✓, the
"fewer?" pill from the intro lights green.

### sol2 (chapter "Solution 2: pair up the divisors", 7 lines)
Pair the 16 chips into 8 vertical pairs (small on top, purple = digit a; big below, green = b + 1):
(1, 2024) (2, 1012) (4, 506) (8, 253) (11, 184) (22, 92) (23, 88) (44, 46) — pairs slide together on L1 (start with
44 & 46 highlighted as the example). L2: label top row "digit a", bottom row "b + 1". L3: a "next-door" warning card
`(s, s + 1) → a = b ✗` (generic, no actual divisor). L4: zoom pair (44, 46): `46 − 44 = 2`, `a = 44 < b = 45 ✓`.
L5 `2³ → 1, 2, 4, 8` (4 choices), `11 → 1, 11` (2), `23 → 1, 23` (2), then `4 × 2 × 2 = 16`. L6
`16 ÷ 2 = 8 pairs = 8 bases` (answer already revealed, so fine). L7 pill "too many divisors to test? pair them".

### traps (chapter "Common traps", 7 lines) — trap cards, red header with the choice
- A 7 (L1-L2): card "8 − 1 = 7: skipped b = 2023"; show `[1][1]₂₀₂₃ = 1 × 2024 ✓`.
- C 9 (L3-L4): "8 + 1 = 9: let b + 1 = 44"; `b = 43, digit 46 > 42 ✗` (digits in base 43 go 0 … 42).
- D 15 (L5-L6): "16 − 1 = 15: every divisor above 1"; strip of 16 chips with chip 1 greyed, the other 15 counted, and
  the 7 red row-1 chips flashing "digit too big".
- E 16 (L7): "all 16 divisors"; chips 1 and 2 flash with "b = 0", "b = 1" and pill "base ≥ 2".

### variant (chapter "Your turn: 2025", 2 lines) + try2 (pause, hold 5, `<Countdown seconds={5}>`)
Card: "For how many bases is 2025 written with exactly two digits, both the same?" + `[a][a]_b = 2025`; L2 hint
`2025 = 45²`. Keep visible on the pause card.

### variant-answer (chapter "2025: the answer", 4 lines)
L1 "15 divisors" chip with an "odd" tag (don't show the 3⁴ × 5² working: the voice doesn't say it). L2 seven pairs as in sol2: (1, 2025) (3, 675) (5, 405) (9, 225)
(15, 135) (25, 81) (27, 75), each green. L3 the lonely middle `45 × 45 → base 44, digit 45 ✗` (red). L4 answer badge "7",
chime at END of the line.

### recap (chapter "Recap", 4 lines)
L2 summary card `[a][a]_b = a × (b + 1)` → "b + 1 = a divisor". L3 "digit < base" pill. L4
`<SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />`.

## Figure-coordinate checks
- Divisor strip: chips in strict increasing order so "smaller divisors" = row 1 (fail) and "bigger" = row 2 (work) is
  literally true; the boundary between 44 and 46 must be visible as the row break.
- Number line for b² + b + 1: use a broken axis; don't space the ticks evenly across the break or 253 looks between 43 and 241.
- Table of bases 2-12: verified in verify.py (`table`).

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook "More Than 10?" (96 px; "10" in purple). Figure: big digit boxes `[44][44]₄₅ = 2024` (boxes
~220 px, purple digits) with a faint "?" base box beside it `[?][?]_b`. No answer, no choices, no "8".
