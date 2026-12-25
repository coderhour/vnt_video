# Build brief: 2026-12-24-six-flips-no-triple

Question `amc_practice_amc8_mock_test_template:c2-752` (level 5). Answer **13/32** (choice C, index 2) = 26/64. Variant (7 flips) answer **21/64** = 42/128.
Parent: `2026-10-30-no-three-in-a-row` (TWIN: 8 flips there).
`narration.json` (50 lines) and `verify.py` are the contract. Line numbers are 1-based within a scene (`at()` is 0-based). Coordinates in px on
1920×1080 (y down), stage above y ≈ 860. Numbers ≥ 48 px. Parent code: `studio/src/videos/2026-10-30-no-three-in-a-row/Composition.tsx` ("parent" below): copy its helpers,
change its numbers, and never import its data arrays unchanged. Pauses are `hold: 5` here (parent 10+): `Countdown seconds={5}`.
Everywhere: chip "AMC 8-style", "Level 5"; drop the parent's "Vantee" wordmark in the intro (the name line is question L1).

Prompt (verbatim): "A fair coin is flipped 6 times. What is the probability that the same side never comes up three times in a row?"
Choices: A 11/32, B 3/8, C 13/32, D 7/16, E 1/2.

## Not on screen too early
- 13/32, or ✓ on C: not before table L5. The number 26 first appears at table L3. The table never shows cells past 6 flips before variant-answer.
- 42: not before variant-answer L2. 21/64: not before variant-answer L4. The variant scene shows no tip about the table.
- Before the pause: no percentage, no "almost always / rarely", no count of good strings.

## Data that replaces the parent's
- Example strings (six coins): GOOD = `HTTHHT`, BAD_H = `THHHTT` (box flips 2–4), BAD_T = `HTTTHH` (box flips 2–4).
- `COUNTS = [2, 4, 6, 10, 16, 26]`, **6 columns** (CW ≈ 230). Variant table: 7 columns ending in 42.
- Streak example EX = `HHTHHT`, EXPAT = `[2, 1, 2, 1]`, runs [0,1] [2,2] [3,4] [5,5]; coin row centred with 6 coins (EX0 = 960 − 2.5·EG).
- Blocks rows: **4 rows** (0–3 doubles), `placements(6 - k, k)`, 6 units wide; counts 1, 5, 6, 1.

## Scenes
- **intro** (1): six "?" coins drop in a row from frame 0; on "no three alike" a red box slides over three coins at a time and shakes "no".
  Heading "No triple?". Don't show a finished outcome or any number but 6 and 3. (The parent's "3 times out of 4" claim is NOT true here: drop it.)
- **question** (4): parent Question, "flipped 6 times"; card + choices on screen from L1; L2, L3 marks; L4 chips pulse.
- **asked** (5): L1 `2 × 2 × 2 × 2 × 2 × 2 = 64`. L2 GOOD ✓. L3 BAD_H ✗ "3 heads". L4 BAD_T ✗ "3 tails". L5 `P = good outcomes / 64`.
- **try1**: parent makePause(6, 5) + the choices.
- **build** (8): parent Build unchanged (small cases 1, 2, 3 flips don't depend on the question). L5's wording is shorter, same picture.
- **table** (5): L1 rule text "add the last two counts", cells 2, 4, 6 shown. L2 10, then 16 (`4 + 6 = 10`, `6 + 10 = 16`). L3 `10 + 16 = 26`,
  6th cell highlighted. L4 `P = 26/64`, "÷ 2". L5 `= 13/32`, C badge, chime at line END, confetti; `≈ 41%` may appear muted after it.
- **streaks** (5): parent Streaks with EX above. L2 run boxes, then blocks, `2 + 1 + 2 + 1 = 6`. L3 blocks stay, coins go, "first side: H".
  L4 coins refill block by block. L5 `good strings = 2 × block patterns`.
- **blocks** (7): parent BlocksScene. L1 row "no doubles" 1 1 1 1 1 1, `1`. L2 row "1 double" cycles 5 places, `5`. L3 row "2 doubles" cycles,
  `4 × 3 = 12`. L4 `12 ÷ 2 = 6` ("each pair twice"). L5 row "3 doubles" 2 2 2, `1`; card `1 + 5 + 6 + 1 = 13`.
  L6 `13 × 2 = 26` "It matches!". L7 pill "Long strings? Use the table". (Parent's Fibonacci scene is dropped.)
- **traps** (4): parent Traps cards.
  - L1 E 1/2: "just a guess"; mini bar 26 good : 38 bad, not equal.
  - L2 B 3/8 = 24/64: 12 patterns × 2; the block row 1 1 1 1 1 1 crossed out ("forgotten").
  - L3 A 11/32 = 22/64: 11 patterns × 2; 1 1 1 1 1 1 and 2 2 2 both crossed out.
  - L4 D 7/16 = 28/64: 26 + 2; coins HHHHHH and TTTTTT let in, red. Then ✓ on C, `26/64`.
- **variant** (2): parent Variant, 7 "?" coins, "Flip a fair coin 7 times". No tip pill. **try2**: makePause(7, 5).
- **variant-answer** (4): parent VariantAnswer, 7 columns. L2 `16 + 26 = 42`. L3 `2 × 64 = 128`, `P = 42/128`, "÷ 2".
  L4 `= 21/64` big, chime at line end. No blocks check card.
- **recap** (3): parent Recap with EX above (6 coins), L2 "× 2". L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy flipping!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Dodge the Streak?"** ("Streak?" in red); figure: six coins in a row, H H then four "?". No box around a triple, no
number but the coins, no answer.
