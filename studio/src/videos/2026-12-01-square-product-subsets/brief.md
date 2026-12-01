# Build brief: 2026-12-01-square-product-subsets

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c2-028` (difficulty 5). Answer **4095**
(choice C, index 2). Variant (1 to 12) answer **127**. `verify.py` brute-forces all 2^20 subsets (and checks real products for n <= 12).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). Turn `caption_digits` on (several lines are long only because numbers are spelled out: "1 to 20", "4,096").
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920x1080 (y down). Stage above y ~ 860.
App-first: no full render (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "How many non-empty subsets of \(\{1,2,\ldots,20\}\) have a product that is a
perfect square?" Choices: A 2047, B 4094, C 4095, D 4096, E 8191 (>= 48 px).

Hook pattern: **which is bigger / guess first** ("A few dozen, or thousands? Guess first!"). Paid off in sol1-count L7.
Sign-off: `<SignOff text="Now go try the variant again without me!" />` on recap L4.
Thumb hook: **"Dozens or Thousands?"** (title "Which Subsets Multiply to a Square? | AMC 10 Number Theory"; no shared word).

## Global rules
- Full question card + chips A-E on screen by ~8 s (card enters on question L1 "Hi, I'm Vantee.").
- No "4095", no ✓ on chip C and no green answer badge before sol1-count L6 (chime at END of L6). 4096 / 2^12 may appear on
  sol1-count L4 (it is a step). Variant: no "127" before variant-answer L3 (chime at END of L3).
- Vocabulary on screen: "light", "on/off", "fix-it button", "free pile". No "GF(2)", "vector", "rank", "parity vector".
- Exponents in KaTeX (`2^{12}`), >= 48 px; numbers with thousands separators (4,096; 1,048,576).

## Figure A: the number tiles 1-20 (main visual, used in most scenes)
5 columns x 4 rows, tile 110 x 110, gap 20 -> grid box x 100-730, y 190-700. Row 1: 1-5, row 2: 6-10, row 3: 11-15, row 4: 16-20.
Number 56 px Nunito bold. States: neutral (white, grey #d1d5db border); **prime** (purple #7b61ff fill, white text) for
2, 3, 5, 7, 11, 13, 17, 19; **free** (green #0cc281 border, light green fill) for 1, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20;
**picked** = thick ring + slight lift; **out** = 35% opacity.

## Figure B: the eight lights
Circles r = 38 at y = 260, centres x = 900 + 130*i (i = 0..7: 900 ... 1810), labels 2, 3, 5, 7, 11, 13, 17, 19 below at y ~ 335 (48 px).
Off = #e5e7eb with grey outline; On = warm yellow #fbbf24 with soft glow. A flip = 6-frame scale pop. Equation rows go
in the right panel x 880-1880, y 400-820 (one idea per row, check the longest row ends before x 1880).
Never animate a light through a wrong state: flip exactly once per factor mentioned.

## Scenes
**intro** (figure on screen from frame 0): Figure A centred-left, all neutral. Right: "about 1,000,000 subsets" (small:
2^20 - 1 = 1,048,575) and "× ... = perfect square?". L2: two big cards side by side "A few dozen" | "Thousands", with a
"Guess first!" pill. No answer hint (don't tint either card).

**question**: question card (prompt verbatim) top, chips A-E below. L3 lights up chips A, B, C as read; L4 D, E.

**asked**: L1 tiles become the set "{1, 2, ..., 20}", a sample group picked (rings on 4 and 9, then cleared) + "non-empty: at least 1".
L2 row "36 = 6 × 6". L3 tiles 2, 3, 6 picked; row "2 × 3 × 6 = 36 = 6²" + green check. L4 only tile 1 picked; row "1 = 1 × 1 = 1²" + check.

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question card + chips stay visible.

**sol1-lights**: L2 row "36 = 2 × 2 × 3 × 3", colour the 2s green, the 3s purple. L3 brackets under each pair: "2: twice", "3: twice" -> "even ✓".
L4 only lights 2 and 3 appear (centred, bigger); as each factor in the row highlights left to right, its light flips:
2 on, 2 off, 3 on, 3 off. L5 caption card: "square ⇔ every light ends OFF".

**sol1-primes**: L1 the 8 prime tiles turn purple one by one as named; Figure B (all 8 lights, off) slides in. L2 "8 primes → 8 lights".
L3 a thin arrow from each prime tile to its own light. L4 tile 7 tapped: light 7 flips ON (others unchanged), then tapped
again -> off. L5 label "fix-it buttons" over the purple tiles.

**sol1-free**: L1 the 12 non-prime tiles turn green; labels "free pile (12)" and "fix-it buttons (8)". L2 each green tile pulses as
it is named (1, 4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20). L3 tiles 6 and 10 picked. L4 rows "6 = 2 × 3", "10 = 2 × 5";
lights: 2 on (from 6), 3 on, 2 off (from 10), 5 on -> final: 3 and 5 ON, rest off. L5 tiles 3 and 5 picked, lights 3 and 5 flip off;
row "6 × 10 × 3 × 5 = 900". L6 row "900 = 30²" + check; all 8 lights off (a gentle green pulse).

**sol1-count**: L1 under each light: "on → press it, off → leave it" (one rule, one way). L2 lights 11, 13, 17, 19 get a
"never flipped" tag; tiles 11, 13, 17, 19 fade to "out" (35%). L3 diagram: "any pick from the 12" → "exactly 1 square subset"
(arrow both ways, label "and back"). L4 the 12 green tiles each get an in/out toggle; row "2 × 2 × ... × 2 (12 times) = 2^{12} = 4,096".
L5 row "∅ (pick nothing)" struck through in red with "non-empty!". L6 row "4,096 − 1 = 4,095", answer badge, chip C ✓ (chime at END of L6).
L7 the intro's two cards return: "Thousands" ticked; small "4,095 / 1,048,575 < 1%".

**sol2**: L1 example subset {6, 7} picked on the tiles: lights 2, 3, 7 ON (6 = 2 × 3, 7). Show the pattern as a strip of 8 dots.
L2 "2 × 2 × ... (8 lights) = 2^8 = 256 patterns". L3 "all subsets (with ∅): 2^{20} = 1,048,576". L4 tile 2 toggles:
{6, 7} ↔ {2, 6, 7}; only light 2 changes. L5 two pattern strips with a ⇄ double arrow, "one for one → equal counts".
L6 a 16 x 16 grid of small pattern cells (256), all filling to the same level together. L7 row
"2^{20} ÷ 2^8 = 2^{12} = 4,096 each". L8 the all-off cell highlighted green: "4,096 − 1 = 4,095" (no chime; already revealed).

**sol2-when** (1 line): card "Pick it when: the total is huge + one-number flips reach every pattern".

**traps** (four trap cards, red #ef4343 border, each with its sum): 
- L1 D: "4,096 = 2^{12}" + "includes ∅ ✗".
- L2-L3 B: "4,094 = 4,096 − 2" ("threw out ∅ AND {1}"); L3 shows "{1}: 1 = 1² ✓" in green.
- L4-L5 A: "2,047 = 2^{11} − 1"; L5 "12 − 1 = 11 free numbers (forgot 1)", tile 1 crossed.
- L6-L7 E: "8,191 = 2^{13} − 1"; L7 "12 + 1 = 13 free (19 joined)", light 19 with "only tile 19 flips it" → must stay out.

**variant**: tiles 1-12 (4 columns x 3 rows, same tile style, centred-left), question text "non-empty subsets of {1, ..., 12} with a square product?".
**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant question visible.
**variant-answer**: L1 tiles 2, 3, 5, 7, 11 purple + 5 lights. L2 tiles 1, 4, 6, 8, 9, 10, 12 green ("7 free"). L3 rows
"2^7 = 128", "128 − 1 = 127" badge (chime at END of L3).

**recap**: L2 "perfect square ⇔ every prime appears an even number of times". L3 "each prime in the set → pick the rest freely,
the primes fix the lights". L4 SignOff.

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 10 Practice"; hook "Dozens or Thousands?" at 96 px ("Thousands?" in purple). Figure: the 1-20 tile grid big on the
right with tiles 2, 3, 6 glowing (picked) and a bubble "× = ?²". Never show 4095/4096 or any choice value.
