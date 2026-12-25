# Builder brief: 2026-12-24-binary-palindromes-2026

Question `amc_practice_amc10_number_theory_template:c1-838` (AMC 10, level 4, no bank figure).
"How many positive integers n ≤ 2026 are palindromes when written in base 2?"
Choices A 62 / B 92 / **C 93** (correct_index 2) / D 94 / E 124.
Contract: `narration.json` + `verify.py` (runs from anywhere, asserts every number below). Variant: n ≤ 100 → **19**.
Hook pattern: **real-world setup** (assigned: how a computer stores 27). Sign-off: `SignOff text="Keep that pencil moving!"`.

## Packaging
Title (59 chars): **How Many Binary Palindromes to 2026? | AMC 10 Number Theory**. Thumb hook: **"Think it's 94?"**.
Pairs considered: (1, chosen) "How Many Binary Palindromes to 2026?" / "Think it's 94?"; (2) "27 Is a Secret Palindrome" / "Spot the mirror?";
(3) "Eleven 1s in a Row: Too Big?" / "Think it's 94?"; (4) "Mirror Numbers in Base 2" / "Just 62?"; (5) "Count the Fronts, Not the Numbers" / "Same backwards?".
(1) beats (2): it has the search words (binary, palindromes) and the number 2026, and the hook still names the real trap.
Thumb (`ThumbFrame`): chip "AMC 10 Practice"; lines "Think", "it's", "94?" (94 in red #ef4343); figure = five big digit tiles
1 1 0 1 1 with a dashed vertical mirror line through the centre of the middle tile, "27" above. No 93, no choices, no 2047 and no eleven-tile row.

## Shared figure: digit tiles
- Tile = white rounded square, digit ≥ 48 px Nunito bold. Tile pitch: 130 px (≤ 6 digits), 120 px (7–12 digits; 12 tiles = 1440 px, centred).
- Colours, the same in every scene from sol1-build on: first digit (forced 1) grey #64748b; free digits purple #7b61ff; copied digits green #0cc281.
  Before sol1-build all tiles are neutral. In solution 2 the whole front is purple, the mirrored part green.
- Mirror line: dashed vertical. Odd length → through the CENTRE of the middle tile; even length → in the gap between the two middle tiles.
- A binary number on screen gets its decimal value beside it, e.g. "11011₂ = 27" (use the subscript 2 on every binary number set as text).
- Everything above y 860; maths ≥ 48 px.

## Scenes (line indices 0-based)
- **intro** (0–1): from frame 0, a simple computer screen with "27" on top and tiles 1 1 0 1 1. Line 0: a reading arrow runs left → right, then right → left, over the tiles.
  Line 1: chip "Numbers up to 2026: how many?". No count.
- **question** (0–2): full question card up at once (n ≤ 2026, base 2). Line 0 highlights "positive integers n ≤ 2026"; line 1 highlights "palindromes" and "base 2", then the choices row A–E. Line 2 = shared name line.
- **asked** (0–2): line 0: tiles 1 1 0 1 1 with place values above: 16, 8, 4, 2, 1 (arrows "×2" pointing LEFT). Line 1: "16 + 8 + 2 + 1 = 27", the 4 column dimmed (its digit is 0).
  Line 2: left 27 = 11011 green tick, arcs joining tile pairs 1–5 and 2–4; right 26 = 11010 red cross, the outer pair 1 / 0 in red.
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-build** (0–4): line 0: five empty slots, front three bracketed "front", last two "copy", mirror line on slot 3. Line 1: slot 1 fills with 1 (a 0 bounces off with a red cross).
  Line 2: slots 2 and 3 flip between 0 and 1 (discrete), "2 × 2 = 4 ways". Line 3: arrows copy slot 2 → slot 4 and slot 1 → slot 5. Line 4: the four rows, each on its word:
  10001 = 17, 10101 = 21, 11011 = 27, 11111 = 31.
- **sol1-lengths** (0–6): line 0: six slots, mirror line in the gap; arrow slot 3 → 4; "2 × 2 = 4 ways". Line 1: table appears, columns "digits / palindromes": 1 → 1 (tile 1).
  Line 2: 2 → 1 (11₂ = 3). Line 3: 3 → 2 (101 = 5, 111 = 7), 4 → 2 (1001 = 9, 1111 = 15). Line 4: rows fill in pairs: 5, 6 → 4; 7, 8 → 8; 9, 10 → 16, with a "×2" arrow between pairs,
  each on its number. Line 5: "1 + 1 + 2 + 2 + 4 + 4 + 8 + 8 + 16 + 16 = 62". Line 6: ten 1-tiles "1111111111₂ = 1023" and "1023 < 2026" tick.
  Lay the table out horizontally (10 columns, x 160–1760) so the sum sits directly under it. Keep one empty 11th column, unlabelled until sol1-eleven.
- **sol1-eleven** (0–2): line 0: place value 1024 over the eleventh place, 2026 = 11111101010₂ as eleven tiles. Line 1: slots 1–6 = front (1 grey, five purple), 7–11 copy;
  "2 × 2 × 2 × 2 × 2 = 32", column 11 → 32. Line 2: "62 + 32 = 94" with a pulsing "?" (NOT an answer badge, no chime).
- **sol1-limit** (0–4): place values above eleven tiles: 1024 512 256 128 64 32 16 8 4 2 1. Line 0: all ones, "2047 > 2026", red. Line 1: the middle (6th) tile glows, "32".
  Line 2: outline the pair 64 and 16 (tiles 5 and 7) "64 + 16 = 80", the other pairs faintly arced (128 + 8, 256 + 4, 512 + 2, 1024 + 1). Do not flip those tiles.
  Line 3: the middle tile flips to 0: "2047 − 32 = 2015 ≤ 2026", green tick. Line 4: "94 − 1 = 93", Answer badge, choice C, chime at the END of the line.
- **sol2-fronts** (0–3): line 0: front card and mirror. Line 1: front 5 = 101 (purple); shared: 1 0 1 | 0 1 → 10101₂ = 21, mirror line through the last front tile.
  Line 2: repeated: 1 0 1 | 1 0 1 → 101101₂ = 45, mirror line in the gap. Line 3: label the two "odd length" and "even length", "1 front → 2 palindromes".
- **sol2-small** (0–1): line 0: number strip 1 … 31, "front ≤ 5 digits → palindrome ≤ 10 digits". Line 1: "31 × 2 = 62".
- **sol2-big** (0–4): line 0: strip 32 … 63; 12 slots "12 digits ≥ 2048" struck in red. Line 1: 11 slots. Line 2: 2026 tiles 1 1 1 1 1 1 | 0 1 0 1 0, first six boxed "111111₂ = 63".
  Line 3: strip 32 … 62 turns green; example 62 = 111110 → 11111011111₂ = 2015 ≤ 2026. Line 4: 63 → 11111111111₂ = 2047 > 2026, strip cell 63 red.
- **sol2-total** (0–1): line 0: "62 − 32 + 1 = 31", then "62 + 31 = 93", chime at end. Line 1: tip card "Big limit? Compare one front."
- **traps** (0–4): red trap cards. Line 0: A 62, "+ 11-digit ones" dashed box missing. Line 1: D 94, "94 − 1", eleven ones = 2047 struck. Line 2: B 92, tile 1 alone, "93 − 1 = 92".
  Lines 3–4: E 124, "62 × 2 = 124"; on line 4 the 12-digit twins of fronts 32 … 62 are struck, "12 digits: ≥ 2048".
- **variant** (0–1): card "How many positive integers n ≤ 100 are palindromes when written in base 2?"
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0–4): line 0: 100 = 1100100₂, seven tiles; "7 × 2 = 14". Line 1: first four tiles boxed "1100₂ = 12"; strip of fronts 8 … 15. Line 2: 12 → 1100011₂ = 99 ≤ 100, tick.
  Line 3: 13 → 1101011₂ = 107 > 100, cross; strip cells 13, 14, 15 red. Line 4: cells 8–12 green (65, 73, 85, 93, 99 may sit under them), "14 + 5 = 19", Answer badge, chime at end.
- **recap** (0–2): line 0: front (purple) → copy (green) on 11011. Line 1: "Check the biggest: 2047 > 2026". Line 2: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Global rules
- Never show 93 as an answer before sol1-limit line 4 (only as a neutral choice); never mark C early. Never show 19 before variant-sol line 4, nor 99 / 107 before lines 2 / 3.
- 85, 65, 73, 93 and 99 under the variant strip: 93 there is a palindrome, not the main answer, so keep those labels small-key (grey) and after line 3.
- Never show the front / copy split or its colours before sol1-build, nor 2047 or 2015 before sol1-limit.
- Mirror line position (tile centre vs gap) must always match odd vs even length.
- B 92 and E 124 are "what you'd get if…", never a claim about what students do.
- Binary strings are never spoken digit by digit; they are shown while the voice says the decimal value.
- Chapters: The question / Solution 1: length by length / Solution 2: count the fronts / Common traps / Your turn: a variant / Recap (≥ 10 s: raise the recap `hold` if `tts.py` warns).
- Replace the "CHAPTERS" line in `videos/2026-12-24-binary-palindromes-2026/meta.json` with the list from `tts.py`. No mp4 is rendered (`"mp4": "pending"`).
