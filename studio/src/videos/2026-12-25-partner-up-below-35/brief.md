# Builder brief: 2026-12-25-partner-up-below-35

Question id: `amc_practice_amc10_mock_test_template:c4-114` (AMC 10, level 4, no bank figure).
Prompt: Multiply together all the positive integers less than \(35\) that share no common factor with \(35\) other than \(1\). What is the remainder when this product is divided by \(35\)?
Choices A 1, B 6, C 24, D 29, E 34. Answer **A, 1**. Variant: 18 instead of 35 → **17**.
Core trick: product of all numbers coprime to n: pair each with its inverse mod n; only the self-inverse ones (k^2 = 1 mod 35: 1, 6, 29, 34) are left.
`verify.py` asserts every number below. 18 scenes, 60 lines, 6 chapters. Line numbers are 0-based. Do not change the maths or the script.
APP-FIRST: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4. Replace the `CHAPTERS` line in its description with the chapter lines from tts.py.
Hook pattern: **surprise** (as assigned): a 27-digit product whose remainder you can find by hand.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Title + thumb hook
1. CHOSEN "Multiply 24 Numbers: Remainder by 35? | AMC 10 Number Theory" / **"What's Left?"**
2. "27 Digits, One Tiny Remainder | AMC 10 Number Theory" / "Too Big to Divide?"
3. "Can You Tame This 27-Digit Product? | AMC 10 Number Theory" / "By Hand?"
4. "The Partner Trick for Giant Products | AMC 10 Number Theory" / "Who Pairs Up?"
5. "6 or 34? A Remainder Puzzle | AMC 10 Number Theory" / "Divide by 35"
1 beats 2: it holds the searchable question (multiply, remainder, 35), while "tiny" hints at the answer. The thumb asks the same thing in other words.

## Global rules
- Never highlight choice A, or show the remainder of the WHOLE product, before s1-finish L3. (Pairs leaving 1 are fine from s1-idea on.)
- Never tint 1, 6, 29, 34 differently from the other tiles before s1-left L0.
- Never show 17 as the variant's answer before variant-sol L3 (the tile 17 itself is fine).
- No \equiv, "mod" or "inverse" on screen. Write "leaves 1" or `36 = 35 + 1`. Never write a false equality such as `174 = 34`; use `174 → 34` with "leaves" over the arrow.
- Colors: teal #0cc281 = partner pair just found, purple #7b61ff = leftover, grey = crossed out, red #ef4343 = trap (with ✗), green #21c45d = answer (with ✓).
- KaTeX and tile digits ≥ 48 px, stage above y ≈ 860, captions own the bottom. Write out the long product nowhere except the intro.

## Shared figures
**Fig A, the mirror board** (24 tiles, 12 columns × 2 rows): tile 112 × 96, column c (0–11) center x = 245 + 130c, top row y = 270, bottom row y = 400.
Top: 1 2 3 4 6 8 9 11 12 13 16 17. Bottom: 34 33 32 31 29 27 26 24 23 22 19 18. Each column adds to 35 (bottom = 35 − top).
A pair's two tiles lift, a connector is drawn between them, then both fade to grey with a thin strike. Draw one connector at a time and remove it (all ten together make a tangle).
**Pair list** under Fig A, 5 columns, x = 280, 620, 960, 1300, 1640; found pairs at y = 590 and their mirrors at y = 720, directly below:
2·18 | 3·12 | 4·9 | 8·22 | 11·16, then 33·17 | 32·23 | 31·26 | 27·13 | 24·19.
**Fig B, the remainder table** (Solution 2): cells 150 × 105, columns "÷7 leaves 1 … 6" at x = 420 + 160c, rows "÷5 leaves 1 … 4" at y = 270 + 115r. Right side x > 1340 is free for working.
| | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| **1** | 1 | 16 | 31 | 11 | 26 | 6 |
| **2** | 22 | 2 | 17 | 32 | 12 | 27 |
| **3** | 8 | 23 | 3 | 18 | 33 | 13 |
| **4** | 29 | 9 | 24 | 4 | 19 | 34 |
Headers use another weight/color from the numbers in the cells (remainders vs numbers).

## Scenes
**intro** (≤ 8 s) L0 the 24 numbers from frame 0, in counting order in 2 rows (1–17, then 18–34) with × between them; the product `455416414518031284569112576` drops in below (one line, 27 digits, about 60 px). L1 it gets "÷ 35 → remainder ?".
**question** By L0 the full question card is up with the bank wording. L0 highlight "less than 35" and "share no common factor"; L1 highlight "product", "remainder", "35"; L2 choices A–E enter in order, neutral; L3 no change (name line).
**asked** L0 `35 = 5 × 7`; a 1–34 strip (2 rows of 17); cross out 5, 10, 15, 20, 25, 30 on "five", then 7, 14, 21, 28 on "seven". L1 `34 − 6 − 4 = 24`. L2 goal pill "just the remainder", the 27-digit number small and greyed.
**try1** PauseCard, Countdown seconds=5, question visible.

**s1-idea** (chapter) L0 `2 × 18 = 36 = 35 + 1`, the two tiles light. L1 a bar for m × 36: one long block "35 × m" and one small block "m" (`36m = 35m + m`). L2 the long block slides away, tag "divides evenly"; the m block stays, "same remainder". L3 definition card "partners: product leaves 1"; 2 and 18 fade to grey.
**s1-hunt** Fig A, 2 and 18 already grey, 2·18 in the list. L0 `36 = 3 × 12 = 4 × 9`, a pair per product. L1 ladder `36, 71, 106, 141, 176` with "+35" hops, each on its word. L2 71, 106, 141 go grey; 176 lights. Small working: `71` is prime, `106 = 2 × 53`, `141 = 3 × 47` ("too big for our list"). L3 `176 = 8 × 22 = 11 × 16`, `176 = 5 × 35 + 1`; counter "5 pairs".
**s1-mirror** L0 Fig A: a double arrow in every column, tag "top + bottom = 35". L1 tiles 2 → 33 and 18 → 17 (vertical hops within columns). L2 `(35 − 2)(35 − 18)`. L3 the expansion, term by term: `35·35 − 35·18 − 2·35 + 2·18`; the first three terms go grey ("factor of 35"), the last stays teal. An area square may be used only if drawn to scale. L4 `2·18` leaves 1, so `33·17` leaves 1 (`561 = 16 × 35 + 1`); then the other four mirror pairs drop in below their originals; counter 5 → 10.
**s1-left** L0 `10 × 2 = 20`, `24 − 20 = 4`; the tiles 1, 6, 29, 34 turn purple and move to the center. L1 `6 × 6 = 36 = 35 + 1`, "only one 6". L2 `1 × 1 = 1`, then mirrors `29 = 35 − 6`, `34 = 35 − 1`, with `29 × 29 = 841 = 24 × 35 + 1` and `34 × 34 = 1156 = 33 × 35 + 1`.
**s1-finish** L0 `1 × 6 × 29 × 34`, the 1 fades. L1 `6 × 29 = 174 = 140 + 34`, `140 = 4 × 35`. L2 `6 × 29` is replaced by 34: `34 × 34`, tag "own partner". L3 on "one" big "leaves 1", choice A green ✓, chime at line END.

**s2-table** (chapter) L0 two gates "÷ 5" and "÷ 7". L1 empty Fig B with headers; drop in one example on its words: 17 → `17 = 3 × 5 + 2`, `17 = 2 × 7 + 3`, row 2, column 3. L2 a box with two "?" cards; "gap = multiple of 5 and of 7 = multiple of 35", "biggest gap: 34 − 1 = 33" ✗. L3 all 24 numbers fill the table, counter "24 numbers, 24 boxes".
**s2-five** L0 the row headers 1, 2, 3, 4 light, then sweep across the columns. L1 `1 × 2 × 3 × 4 = 24 = 20 + 4`, "leaves 4". L2 a 4 under each of the 6 columns; group in twos; `4 × 4 = 16 = 15 + 1`; each group → 1. L3 gate "÷ 5" shows "leaves 1".
**s2-seven** L0 the column headers 1–6 light, sweep down the rows. L1 `1·2·3·4·5·6 = 720 = 714 + 6`, `714 = 7 × 102`. L2 a 6 beside each of the 4 rows, in twos; `6 × 6 = 36 = 35 + 1`; gate "÷ 7" shows "leaves 1".
**s2-join** L0 "giant − 1" with "multiple of 5" and "multiple of 7" joining into "multiple of 35". L1 "leaves 1" ✓ choice A. L2 tip card "35 = 5 × 7: two different small primes".

**traps** One card per line, red ✗ on the choice; the four purple leftovers on top, the dropped ones faded. L0 B: `1 × 29 × 34 = 986 = 28 × 35 + 6`. L1 D: `1 × 6 × 34 = 204 = 5 × 35 + 29`. L2 C: "24 numbers" ≠ "product". L3 E: `1 × 34 = 34`, with 6 and 29 faded. L4 "prime p: first and last are left, 1 and p − 1", small example `7: 2 × 4 = 8, 3 × 5 = 15`, leftovers 1 and 6; then `35 = 5 × 7`, 6 and 29 come back.
**variant** L0 35 → 18. L1 the question card "Multiply all the positive integers less than 18 that share no common factor with 18 other than 1." L2 "Remainder when divided by 18?" **try2** PauseCard seconds=5 with the card.
**variant-sol** L0 strip 1–17, multiples of 2 and 3 cross out, leaving 1, 5, 7, 11, 13, 17. L1 `5 × 11 = 55 = 54 + 1`, `54 = 3 × 18`, both fade. L2 `7 × 13 = 91 = 90 + 1`, `90 = 5 × 18`, both fade. L3 `1 × 17`; on the word "leaves 17", green ✓, chime at line END.
**recap** L0 "1. cross out partners" (2·18 greyed). L1 "2. multiply the leftovers": `35: 1, 6, 29, 34` and `18: 1, 17`. L2 SignOff.

## Thumb (`ThumbFrame`)
Chip "AMC 10 Practice". Hook "What's Left?" ("Left?" in red), 96 px. Figure: a pile of number tiles in counting order, `1 × 2 × 3 × 4 × 6 × 8 × … × 34` in 2–3 rows, digits ≥ 90 px, all the same color, then a big `÷ 35`. No pair links, no mirror layout, no highlighted 1, no choices. Check at scale 0.25.
