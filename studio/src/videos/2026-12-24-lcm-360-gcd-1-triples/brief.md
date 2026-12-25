# Builder brief: 2026-12-24-lcm-360-gcd-1-triples

Question `amc_practice_amc10_mock_test_template:c2-049`: ordered triples (a, b, c) of positive integers with lcm(a, b, c) = 360 and gcd(a, b, c) = 1.
Choices: (A) 660 (B) 1296 (C) 1728 (D) 2916 (E) 4921. Answer **B, 1296**. Variant: lcm 200, gcd 5 → **108**. `verify.py` asserts every number below.
Hook pattern: which is bigger / guess first (more than 1000, or fewer?), paid off on sol1-answer L3. Sign-off "You have got this!".
Nearest existing videos (not duplicates): `2026-12-01-lcm-72-triples` (every PAIR has LCM 72) and `2026-12-22-six-fourth-no-common-factor` (fixed product).

## Title + thumb hook pairs
1. **"LCM 360, GCD 1: How Many Triples? | AMC 10 Number Theory" + "Over 1000?"** (chosen)
2. "Forget the GCD and You Get 4921 | AMC 10 Number Theory" + "Too Many!"
3. "Three Numbers, LCM 360, GCD 1 | AMC 10 Number Theory" + "Think It's 4921?"
4. "40, 9, 18 Works. How Many More? | AMC 10 LCM Problem" + "Top and Zero"
5. "360 Splits 3 Ways: Count Them | AMC 10 Number Theory" + "Guess First!"
Pair 1 beats the runner-up (3): the title has the search words and asks the question, and the thumb continues the same guess as the intro instead of reusing the "Think It's …?" form.

## Visual language
- **Score tower** (main figure): three columns labeled **a**, **b**, **c** (centers x = 560, 960, 1360) over horizontal score levels. For twos, levels 0, 1, 2, 3 at
  y = 720, 610, 500, 390 (110 px apart), level numbers at x = 330 (≥ 48 px). Each number is one round chip sitting on its level; faint dots show the free spots.
  Threes use levels 0–2, fives 0–1, same spacing and same bottom y = 720.
- Prime colours: twos green `#0cc281`, threes purple `#7b61ff`, fives orange `#f59e0b`. Top level line = solid prime colour, tag "TOP (LCM)"; bottom line tag "BOTTOM (GCD)", tags at x ≥ 1500.
- A pattern is a tuple in the order (a, b, c), e.g. (3, 0, 1), coloured by prime. A *shape* (order ignored) is written {3, 1, 0}, never with round brackets.
- Good = `#21c45d`, bad = `#ef4343`. Everything stays above y ≈ 860; maths ≥ 48 px. Chips sit on integer levels only: hop level to level, never rest between.

## Scenes
**intro** (L0–L1): from frame 0, three blank cards a, b, c in a row, with `lcm = 360` and `gcd = 1` tags below. L1: two pills "MORE than 1000" / "FEWER than 1000" pulse, then "Guess now!". The cards stay blank ("?").

**question** (L0–L3): the full question card is up from L0: "How many ordered triples (a, b, c) of positive integers satisfy lcm(a, b, c) = 360 and gcd(a, b, c) = 1?"
L1 mark "ordered triples". L2 mark `lcm = 360`, then `gcd = 1`. L3 the row of five choices (`Choices` + `<Tex>`).

**asked**: L0 cards 40, 9, 18 with `lcm(40, 9, 18) = 360` ✓. L1 bracket 9 and 18 "both ÷ 9: fine", then a red bar through "÷ 9" at 40; `gcd(40, 9, 18) = 1` ✓.
L2 `(40, 9, 18) ≠ (9, 40, 18)`, label "both count".

**try1** (pause, hold 5): question card and choices visible, `<Countdown seconds={5}>`.

**sol1-split**: L0 `360 = 2³ × 3² × 5`, each power in its prime colour. L1 card `a = 2^▢ × 3^▢ × 5^▢` (same for b, c), blanks pulsing. L2 the threes and fives fade; the score tower
for twos appears with levels 0–3 and chips at (3, 0, 1); side note "score = how many 2s". L3 top line lights: "LCM keeps the biggest → someone scores 3", ring chip a.
L4 bottom line lights: "GCD keeps the smallest → someone scores 0", ring chip b.

**sol1-twos**: tower at left (scale into x ≤ 900), running list at right (x ≥ 1000), one row per shape, with a count column.
- L0: chips at 3 and 0 are fixed; the third chip shows "?".
- L1: the "?" chip lands on 1; row {3, 1, 0}. L2: all six orders appear one after another: (3,1,0) (3,0,1) (1,3,0) (0,3,1) (1,0,3) (0,1,3); `3 × 2 = 6`.
- L3: it hops to 2; row {3, 2, 0} → 6 (replay the six orders quickly).
- L4: it lands on 3 beside the other; row {3, 3, 0}: (3,3,0) (3,0,3) (0,3,3) → 3.
- L5: it lands on 0; row {3, 0, 0}: (3,0,0) (0,3,0) (0,0,3) → 3.
- L6: `6 + 6 + 3 + 3 = 18`, badge "2s: 18 ways" (green).

**sol1-rest**: same layout, purple tower with levels 0–2.
- L0: top 2 and bottom 0 light up. L1: rows {2, 1, 0} → 6, {2, 2, 0} → 3, {2, 0, 0} → 3. L2: `6 + 3 + 3 = 12`, badge "3s: 12 ways".
- L3: orange tower, levels 0 and 1 only; a dashed "no middle" tag between them. L4: rows {1, 1, 0} → 3, {1, 0, 0} → 3; `3 + 3 = 6`, badge "5s: 6 ways".

**sol1-answer**: L0 three badges 18, 12, 6 with × between them.
L1 a 3 × 3 table, columns a, b, c: twos (3, 0, 1), threes (0, 2, 2), fives (1, 0, 0). Then read each column down: a = 2³ × 5 = 40, b = 3² = 9, c = 2 × 3² = 18.
L2 `18 × 12 = 216`, then `216 × 6 =` with an empty slot. L3 `1296` reveal (`Answer`, chime at the END of the line), choice B turns green, small pill "more than 1000 ✓".

**sol2** (two-circle Venn inside a box; circles the same size, lens small, no claim that areas are to scale):
- L0 title "All patterns − bad patterns". L1 the box is labeled `4 × 4 × 4 = 64`, "scores 0, 1, 2, 3".
- L2 left circle "no 3: only 0, 1, 2", `3³ = 27`. L3 right circle "no 0: only 1, 2, 3", `3³ = 27`. L4 the lens flashes "thrown out twice!". L5 lens "only 1, 2", `2³ = 8`, "+ 8".
- L6 row `64 − 27 − 27 + 8 = 18` ✓ green. L7 row `27 − 8 − 8 + 1 = 12` ✓ purple, side note "1 = (1, 1, 1)".
- L8 row `8 − 1 − 1 = 6` ✓ orange, side notes "no 1: (0, 0, 0); no 0: (1, 1, 1)" and "nothing thrown out twice"; then on "same answer" `18 × 12 × 6 = 1296` ✓.
- L9 tip card "Pick this when there are more numbers." Move the Venn to the left half at L6 so the rows have room.

**traps** (one red card per wrong choice, each with its sum):
- L0 E 4921: "forgets gcd = 1"; L1 adds `64 − 27 = 37`, `27 − 8 = 19`, `8 − 1 = 7`, then `37 × 19 × 7 = 4921`.
- L2 A 660: `64 − 27 − 27 = 10`, `27 − 8 − 8 = 11`, `8 − 1 − 1 = 6`, then `10 × 11 × 6 = 660`; the missing "+ 8" and "+ 1" in red.
- L3 C 1728: `18 × 12 × 8 = 1728`, 8 in red "all `2 × 2 × 2` patterns". L4 on the same card: (0, 0, 0) "no 5 in the LCM" ✗, (1, 1, 1) "5 divides all three" ✗.
- L5 D 2916: `18 × 27 × 6 = 2916`, 27 in red "all `3 × 3 × 3` patterns, not 12".

**variant**: card "How many ordered triples (a, b, c) of positive integers have lcm = 200 and gcd = 5?" L0 marks `gcd ≠ 1`, L1 the full card. No factorization yet.
**try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`.

**variant-answer**: L0 `200 = 2³ × 5²`, `5 = 2⁰ × 5¹`. L1 the green tower 0–3, badge "2s: 18 ways". L2 orange tower with levels 0, 1, 2: top line at 2, bottom line at 1, level 0 greyed with a red ✗.
L3 rows {2, 2, 1} → 3, {2, 1, 1} → 3; `3 + 3 = 6`, badge "5s: 6 ways". L4 `18 × 6 =` with an empty slot. L5 `108` reveal + chime at the end of the line.

**recap**: L0 tower with "TOP = LCM", "BOTTOM = GCD". L1 one chip hits the top, one hits the bottom; "count each prime, then multiply". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Global rules
- 1296 shows only in the choice row before sol1-answer L3; do not tint or enlarge B before then. "More than 1000" is not confirmed before that line.
- 18, 12 and 6 as way counts appear only from sol1-twos L6, sol1-rest L2 and sol1-rest L4. (The number 18 inside the triple (40, 9, 18) is fine.)
- Other choice values appear only in the choice row and in traps.
- 108, `2³ × 5²` and the 1-to-2 tower never appear before variant-answer.
- Do not write "pairwise coprime" or suggest that every pair must share no factor.
- Every spoken number is on screen on its line; "L C M" / "G C D" in the voice = `lcm` / `gcd` on screen. Captions stay at 2 lines.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice", hook **"Over 1000?"** at 96 px with "1000" in secondary purple (red is for traps, and this isn't one). Figure: three blank cards a, b, c, with big `lcm = 360` above and `gcd = 1`
below. Never 1296, no choice row, no captions.
