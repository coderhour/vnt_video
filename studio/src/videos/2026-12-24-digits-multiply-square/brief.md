# Builder brief: 2026-12-24-digits-multiply-square

Question `amc_practice_amc10_mixed_template:c4-089` (AMC 10, level 4, counting, no bank figure).
"How many positive integers less than 1000 have no digit 0 and have a product of digits that is a perfect square?"
Choices A 111 / B 120 / **C 131** (correct_index 2) / D 140 / E 147.
Contract: `narration.json` (59 lines) + `verify.py` (runs from anywhere, asserts every number below). Variant: digits 1 to 6 only → **48**.
Hook pattern: **real-world setup** (assigned; a house number 28, 2 × 8 = 16). Sign-off: "Happy solving!" (`SignOff text="Happy solving!"`).

## Packaging
Title (56 chars): **Digits Multiply to a Square: How Many? | AMC 10 Counting**. Thumb hook: **"Think it's 111?"**.
Pairs considered: (1, chosen) "Digits Multiply to a Square: How Many?" / "Think it's 111?"; (2) "House Number 28: 2 × 8 Is a Square!" / "How many more?";
(3) "2 × 3 × 6 = 36: How Many Like It?" / "Think it's 111?"; (4) "Square-Product Digits Under 1000" / "Not just 28?";
(5) "Nine Digits, Six Families" / "Square or not?". (1) beats (3): it carries the search words and (3) gives away the pattern kids should find.
Thumb (`<slug>-thumb`, ThumbFrame): chip "AMC 10 Practice"; lines "Think", "it's", "111?" (111 in red #ef4343); figure = the house-number
plaque with two digit tiles "2" and "8" (240 px each), under it "2 × 8 = 16" and a 4×4 green dot square (16 = 4 × 4). No 131, no choices, no 2-3-6.

## Shared figure: digit tiles
- Tile = rounded square 110–130 px, white, digit 64 px Nunito bold. Family colours, the same in EVERY scene:
  squares {1, 4, 9} green #0cc281 (leftover 1); {2, 8} purple #7b61ff (leftover 2); loners 3 orange #f59e0b, 5 blue #3b82f6,
  6 pink #ec4899, 7 grey #64748b (leftover = itself).
- Tiles stay neutral white/grey in intro, question, asked and try1. Family colours first appear in sol1-families.
- "Leftover" = small round badge at the tile's lower right corner, ≥ 48 px digit.
- Tally box, right side x 1400–1860, from sol1-short to sol1-total: "1 digit", "2 digits", "3 digits"; a slot fills only on its line.
- Keep everything above y 860; maths ≥ 48 px.

## Scenes (line indices 0-based)
- **intro** (0–1): plaque with 28 on a simple house front from frame 0. Line 0: the 2 and 8 lift out, "2 × 8 = 16", 16 dots snap into a 4×4 square.
  Line 1: chip "Numbers under 1000: how many?" No count.
- **question** (0–2): full question card (KaTeX for 1000 and 0) up at once. Line 0 highlights "less than 1000" and "no digit 0"; line 1 highlights
  "product of digits … perfect square", then the choices row A–E. Line 2 = shared name line.
- **asked** (0–1): line 0: three empty digit frames: 1 slot, 2 slots, 3 slots, ticking in one by one. Line 1: left "28: 2 × 8 = 16 = 4 × 4" green tick;
  right "23: 2 × 3 = 6" red cross.
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-families** (0–4): line 0: tiles 1–9 in a row (centres x = 320 + 160·(d−1), y = 260). Line 1: tile 8 enlarges, "8 = 4 × 2", the 4 becomes a 2×2 dot square
  and is lifted out, badge 2 stays; tile 8 turns purple next to tile 2. Line 2: tiles 1, 4, 9 slide together, turn green, badge 1 each
  (small dot squares 1×1, 2×2, 3×3). Line 3: 3, 5, 6, 7 take their own colours, label "loners". Line 4: six family boxes in one row with leftovers 1, 2, 3, 5, 6, 7 pulsing.
  Order of boxes left to right: 1, 2, 3, 5, 6, 7. Keep this strip small at the top (y ≈ 120) for the rest of solution 1.
- **sol1-short** (0–3): line 0: 1, 4, 9 → tally "1 digit: 3". Line 1: two slots with badges; "2 and 2" match → tick; "2 and 3" → cross.
  Line 2: 3×3 grid of two-digit numbers with digits from 1, 4, 9: 11 14 19 / 41 44 49 / 91 94 99, "3 × 3 = 9"; 2×2 grid 22 28 / 82 88, "2 × 2 = 4".
  Line 3: 33, 55, 66, 77 in their colours, "4", then "9 + 4 + 4 = 17" → tally "2 digits: 17".
- **sol1-patterns** (0–3): pattern rows stacked, one per line. Line 0: three green slots, "3 × 3 × 3 = 27". Line 1: two same-colour slots bracketed "a square",
  third slot turns green. Line 2: two purple slots + one green; the green slot steps through the three positions (discrete steps, not a tween);
  "4 × 3 × 3 = 36" with labels pairs / squares / spots. Line 3: 3, 3 + green slot; "1 × 3 × 3 = 9", then "4 × 9 = 36" with the four loner colours.
- **sol1-trio** (0–3): line 0: leftovers 1, 2, 3, 5, 6, 7; 5 and 7 greyed out with "no partner". Line 1: four empty trio rows from 1, 2, 3, 6. Line 2:
  1·2·3 = 6 ✗, 1·2·6 = 12 ✗, 1·3·6 = 18 ✗, 2·3·6 = 36 ✓ (= 6 × 6), each result on its word. Line 3: two trios 2 3 6 and 8 3 6; the six orders fan out under each:
  236 263 326 362 623 632 and 836 863 386 368 683 638; "2 × 6 = 12".
- **sol1-total** (0–1): line 0: "27 + 36 + 36 + 12 = 111" → tally "3 digits: 111". Line 1: "111 + 17 + 3 = 131", Answer badge, chime at END of line 1, choice C highlighted.
- **sol2-idea** (0–1): three slots, the last one glows. Line 1: 9×9 grid of the first two digits, "9 × 9 = 81 pairs". ORDER the grid rows and columns by
  family: 1, 4, 9 | 2, 8 | 3 | 5 | 6 | 7, so the regions become blocks (rows = first digit, columns = second digit; cell 62 px, grid on the left, x 120–760, y 170–810).
- **sol2-cases** (0–3): shade the grid as counted. Line 0: diagonal family blocks (3×3, 2×2, four single cells) = 17; "17 × 3 = 51", last slot shows 1, 4, 9.
  Line 1: squares × {2, 8} blocks, two of them (one each side of the diagonal), "3 × 2 × 2 = 12 pairs". Line 2: "12 × 2 = 24", last slot shows 2, 8. Line 3: squares × loner strips,
  two of them, "3 × 4 × 2 = 24 pairs", last slot copies the loner, "24 × 1 = 24".
- **sol2-rest** (0–2): line 0: cells for leftover pairs {2,3}, {2,6}, {3,6} shaded; rows "2 and 3 → 6", "2 and 6 → 3", "3 and 6 → 2 or 8". Line 1: beside the rows
  "4 × 1 = 4", "4 × 1 = 4", "2 × 2 = 4", then "4 + 4 + 4 = 12". Line 2: the 18 remaining cells (every pair of different leftovers with a 5 or a 7, squares family excluded)
  hatched grey; example "2 × 5 = 10, no digit fits".
- **sol2-total** (0–2): line 0: "51 + 24 + 24 + 12 = 111". Line 1: "111 + 20 = 131" (note under 20: 3 + 17). Line 2: tip card "First choices fix the last one? Count that way."
- **traps** (0–2): red trap card per choice. Line 0: A 111, "3-digit numbers only", with the missing "+ 17 + 3" boxes dashed. Line 1: D 140, "131 + 9": tiles 10, 20, …, 90 (nine of them).
  Line 2: "0 = 0 × 0" and "no digit 0" stamp; the nine tiles are struck.
- **spin** (0–4, still chapter "Common traps"): line 0: B 120 and E 147 cards with "?"; tiles 1 2 8 on a ring, front digit moves to the back: 128 → 281 → 812 (discrete steps),
  "product 16" fixed in the middle. Line 1: the three bracketed "group of 3". Line 2: 111, 444, 999 appear "3 more" (label "equal digits"); do not show 222 as a winner.
  Then "groups of 3 + 3 = multiple of 3". Line 3: "120 − 20 = 100", "147 − 20 = 127". Line 4: "100 ÷ 3 ✗", "127 ÷ 3 ✗", cards B and E struck.
- **variant** (0–1): six die-face tiles 1–6 (digits, not only pips), question card "Digits 1 to 6 only. How many numbers under 1000 have a digit product that is a perfect square?"
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0–5): line 0: tiles 1, 4 green; 2, 3, 5, 6 loner colours (2 purple). Line 1: "2", then "2 × 2 + 4 = 8" with 11 14 41 44 and 22 33 55 66.
  Line 2: "2 × 2 × 2 = 8". Line 3: "4 × 2 × 3 = 24". Line 4: 236 263 326 362 623 632, "6", then "8 + 24 + 6 = 38". Line 5: "2 + 8 + 38 = 48", Answer badge, chime at end of line.
- **recap** (0–2): line 0: key-idea card with 8 → 4 × 2 (the 4 lifted out) and "2 · 3 · 6 = 36". Line 1: adds "1-digit and 2-digit numbers count too". Line 2:
  `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Global rules
- Never show 131 as an answer before sol1-total line 1 (it may only sit as a neutral choice in the choices row); never mark C early.
  Never show 48 or 38 before variant-sol lines 5 and 4. Never show the 2-3-6 idea before sol1-trio (not in intro, asked, try1 or the Thumb).
- The words "families", "loners" and "leftover" appear on screen when first said.
- Every spoken number is on screen at that moment. Listed numbers inside grids (11, 14, …) are the counted objects and may be shown unspoken.
- The D 140 story is "what you'd get if…", not a claim about what students do.
- Chapters: The question / Solution 1: sort the digits / Solution 2: the last digit decides / Common traps / Your turn: a variant / Recap.
  Recap must last ≥ 10 s: it has `hold: 2`; raise the hold if `tts.py` warns.
- Replace the "CHAPTERS" line in `videos/2026-12-24-digits-multiply-square/meta.json` with the chapter list from `tts.py`. No mp4 is rendered (`"mp4": "pending"`).
