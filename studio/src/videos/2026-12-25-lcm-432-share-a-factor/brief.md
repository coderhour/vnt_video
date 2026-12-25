# Builder brief: 2026-12-25-lcm-432-share-a-factor

Question `amc_practice_amc10_number_theory_template:c1-169`: How many ordered pairs (a, b) of positive integers satisfy lcm(a, b) = 432 and gcd(a, b) > 1?
Choices: (A) 59 (B) 60 (C) 61 (D) 62 (E) 63. Answer **A, 59**. Variant: lcm 180, gcd > 1 → **67**. `verify.py` asserts every number below.
Core trick: count pairs prime by prime (9 × 7 = 63), then remove the 2 × 2 = 4 coprime pairs.
Hook pattern: surprise (48, 54 and 1, 432 have the same LCM); paid off in `asked`. Sign-off "Keep that pencil moving!".
Nearest existing videos (not duplicates): `2026-10-30-lcm-72-pairs` (AMC 8, LCM only, no GCD condition: 16 − 9 grids, no coprime removal) and `2026-12-24-lcm-360-gcd-1-triples` (triples).
Here the new idea is the excluded coprime pairs, so give scene `sol1-remove` and the 2 × 2 corner in `sol2` the most care.

## Title + thumb hook pairs
1. **"LCM 432, GCD Over 1: How Many Pairs? | AMC 10 Number Theory" + "Only One Counts!"** (chosen)
2. "Think It's 63? Check the GCD | AMC 10 Number Theory" + "Four Sneaky Fakes"
3. "16 and 27 Share Nothing | AMC 10 Number Theory" + "Did You Catch It?"
4. "Same LCM, but One Pair Is Out | AMC 10 LCM Problem" + "48 & 54?"
5. "59 to 63: One Slip and You Miss | AMC 10 Number Theory" + "So Close!"
Pair 1 beats the runner-up (2): the title carries both search words (LCM, GCD) and states the puzzle, while pair 2 gives away how many pairs are removed.

## Visual language
- Twos green `#0cc281`, threes purple `#7b61ff`, fives orange `#f59e0b`. Good = `#21c45d`, bad = `#ef4343`.
- **Pair trays** (sol1): two rounded trays side by side, **a** (x 160–560) and **b** (x 640–1040), y 330–700. Prime tokens (round chips, 72 px, digit 2 or 3) sit inside: twos in the top half, threes in the bottom half. Equation rows go on the right panel, x 1120–1860.
  Tokens step between valid states only (a tray never pauses holding a fraction of a token, and at every resting state of a *counted* way at least one tray is full for that prime).
- **Pair board** (sol2): 9 rows × 7 columns, cell 122 × 66 px, top-left cell corner at (210, 200), so the board spans x 210–1064, y 200–794. Row / column labels outside it, right panel x 1120–1860.
  Rows (a's twos, b's twos), top to bottom: (4,4) (4,3) (4,2) (4,1) (3,4) (2,4) (1,4) | (4,0) (0,4).
  Columns (a's threes, b's threes), left to right: (3,3) (3,2) (3,1) (2,3) (1,3) | (3,0) (0,3).
  Gap of 0 px between groups; use a thicker line after row 7 and after column 5. Cells are too small for text: do NOT write 63 pairs in them. The bottom-right 2 × 2 corner is shown enlarged as a callout with its pairs.
- Everything stays above y ≈ 860; maths ≥ 48 px (board row / column labels may be 34 px, with one sample row and column enlarged in the panel).

## Scenes
**intro** (L0–L1): from frame 0 two big cards, `48, 54` and `1, 432`, with the tag `LCM = 432` linked to both. L1: both cards wobble once, a "?" above each. No tick or cross yet.

**question** (L0–L3): the full question card is up from L0: "How many ordered pairs (a, b) of positive integers satisfy lcm(a, b) = 432 and gcd(a, b) > 1?" L1 mark "ordered pairs", then `lcm(a, b) = 432`. L2 mark `gcd(a, b) > 1`. L3 the five choices (`Choices` + `<Tex>`), all in the same colour.

**asked** (L0–L4): L0 `lcm(48, 54) = 432` and `lcm(1, 432) = 432`. L1 label "GCD = biggest number that goes into both". L2 `48 = 6 × 8`, `54 = 6 × 9`, `gcd(48, 54) = 6 > 1` with a green tick on the card.
L3 `gcd(1, 432) = 1` with a red cross. L4 `(48, 54) ≠ (54, 48)`, label "both count".

**try1** (pause, hold 5): question card and choices visible, `<Countdown seconds={5}>`.

**sol1-split** (L0–L4): L0 the two conditions; `gcd > 1` fades to grey with the tag "later". L1 `432 = 16 × 27`, then `= 2⁴ × 3³` in prime colours. L2 empty trays a and b appear, with four 2-tokens and three 3-tokens above as the supply.
L3 a = 48 (2,2,2,2 / 3), b = 54 (2 / 3,3,3), with `48 = 2⁴ × 3` and `54 = 2 × 3³`. L4 ring the four 2s in tray a and the three 3s in tray b → `lcm = 2⁴ × 3³ = 432`.

**sol1-twos** (L0–L3): threes hidden. L0 tag "at least one tray has all 4". L1 tray a full; tray b steps 0, 1, 2, 3, 4 and a list grows: (4,0) (4,1) (4,2) (4,3) (4,4) → "5 ways".
L2 tray b full; tray a steps 0, 1, 2, 3: (0,4) (1,4) (2,4) (3,4) → "4 ways", with a note "(4,4) is already counted". L3 `5 + 4 = 9`, badge "2s: 9 ways".

**sol1-threes** (L0–L3): same, purple. L0 tag "at least one tray has all 3". L1 (3,0) (3,1) (3,2) (3,3) → "4 ways". L2 (0,3) (1,3) (2,3) → "3 ways", `4 + 3 = 7`, badge "3s: 7 ways". L3 `9 × 7 = 63`, tag "all pairs with LCM 432". No answer styling, no chime, choice E stays plain.

**sol1-remove** (L0–L6): L0 the grey `gcd > 1` returns in full colour; tag "share only a 1 → out" in red.
L1 all four 2s in one tray, the other tray's top half empty with a dashed "no 2s". L2 the four 2s hop as a block from a to b: "2 choices". L3 same with the three 3s: "2 choices". L4 `2 × 2 = 4`.
L5 list `(432, 1)` and `(1, 432)`, trays: everything in one, "= 1" in the empty one. L6 list `(16, 27)` and `(27, 16)`, trays: twos in one, threes in the other. All four on red cards; tray states match each pair.

**sol1-answer** (L0–L1): L0 `63 − 4 =` with an empty slot. L1 `59` lands (`Answer`, chime at the END of the line), choice A turns green.

**sol2** (L0–L7): L0 the blank board draws itself. L1 row labels, tag "twos: 9 ways", then column labels, tag "threes: 7 ways"; a sample dot at row (4,1), column (1,3) with the callout `(48, 54)`.
L2 the bottom two rows' labels (4,0) and (0,4) get a dashed ring "one has no 2s"; the other seven row labels turn green "both have a 2". L3 the top 7 × 7 block fills green, `7 × 7 = 49`.
L4 in the last two rows, highlight the first five columns "both have a 3". L5 that 2 × 5 block fills purple, `2 × 5 = 10`, then `49 + 10 = 59` ✓.
L6 the 2 × 2 corner turns red; enlarged callout: top row (4,0): `(432, 1)` `(16, 27)`; bottom row (0,4): `(27, 16)` `(1, 432)`. L7 `63 − 4 = 59` beside `49 + 10 = 59`.

**traps** (L0–L6), one red card per wrong choice with its sum:
- L0 E 63: `9 × 7 = 63`, "forgets gcd > 1". L1 C 61: `63 − 2 = 61`, `(1, 432)` `(432, 1)` struck, `(16, 27)` `(27, 16)` pulse as missed.
- L2 on card C: `16 = 2⁴`, `27 = 3³`, `gcd(16, 27) = 1`. L3 B 60: `63 − 3 = 60`, three pairs struck, `(27, 16)` pulses as missed. L4 D 62: `63 − 1 = 62`.
- L5 `(48, 54) ⇄ (54, 48)`, both ticked. L6 `(432, 432)` alone in the middle, `gcd = 432 > 1` ✓; tag "swap couples + 1 alone = odd"; the choices row appears with 60 and 62 struck out.

**variant** (L0): card "How many ordered pairs (a, b) of positive integers have lcm(a, b) = 180 and gcd(a, b) > 1?" No factorization.
**try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`.

**variant-answer** (L0–L4): L0 `180 = 2² × 3² × 5`. L1 `3 + 2 = 5` (2s: (2,0) (2,1) (2,2) + (0,2) (1,2)), then the same `5` for the 3s. L2 `2 + 1 = 3` (5s: (1,0) (1,1) + (0,1)), then `5 × 5 × 3 = 75`.
L3 three switches "a or b" for 2², 3², 5; `2 × 2 × 2 = 8`; the red list, in swap pairs: (180, 1) (45, 4) (36, 5) (20, 9) and their swaps. L4 `75 − 8 = 67` (the 67 lands at the end of the line, chime).

**recap** (L0–L2): L0 trays with one full side per prime, "one side is full → count → multiply". L1 the same trays with every prime on one side only, red tag "gcd = 1 → out". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Global rules
- 59 shows only in the choice row before sol1-answer L1; never tint A before then. 63 appears as a count only from sol1-threes L3.
- The number of bad pairs (4), and the pairs (16, 27) and (27, 16), never appear before sol1-remove L4 / L6. In sol2 the red corner stays uncoloured until L6.
- 60, 61, 62 appear only in the choice row and in traps. 67, 75, the bad-pair count 8 and `2² × 3² × 5` never appear before variant-answer.
- Always write pairs with round brackets in (a, b) order; the way labels like (4, 1) count tokens, so colour them by prime and label them "a's 2s, b's 2s", never as an actual pair.
- "Share only a 1" on screen, not "share nothing". "L C M" / "G C D" in the voice = `lcm` / `gcd` (LCM / GCD in tags) on screen. Captions stay at 2 lines.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice", hook **"Only One Counts!"** at 96 px, "One" in secondary purple. Figure: the two intro cards, `48, 54` and `1, 432`, big, joined to one `LCM = 432` tag, a "?" on each. No tick or cross, never 59, no choice row.
