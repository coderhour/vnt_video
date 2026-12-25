# Builder brief: 2026-12-25-heads-streaks-ten-flips

Question `amc_practice_amc10_counting_template:c5-070` (AMC 10, level 4).
Bank prompt (question card): "A fair coin is flipped \(10\) times in a row. A block is a run of heads that cannot be made longer (it has a tail
or the end of the list on each side). What is the expected number of blocks with at least \(2\) heads?"
Choices A–E: 1, 9/8, 5/4, 3/2, 9/4. Answer **5/4, choice C** (index 2). Variant: 9 flips, at least 3 heads → **1/2**.
Core trick: count each block once, at the flip where it starts, and add the chances of a start at each flip.
`verify.py` asserts every number and strip below by brute force. 56 narration lines.
Hook pattern: **real-world setup** (ten fifty-fifty free throws, hot streaks). Sign-off: `<SignOff text="Keep that pencil moving!" />`.
Line numbers start at 0 within each scene (as in `at(scene, i)`).
`narration.json` has a `captions` map keyed by the exact line text (fractions, "flip 1", "50-50"). If a line is reworded, change its key too.

**Near relatives, not duplicates:** `2026-11-18-heads-two-groups` (probability of exactly 2 groups), `2026-12-24-heads-to-tails-thrice`
(strings with HT three times), `2026-12-25-city-walk-random-turns` (expected turns of a path). New here: an average count of long runs, start flags,
and "pairs minus triples". Keep the look different: round COINS with planted FLAGS; no switch bars.

## Packaging
Title + thumb-hook pairs considered:
1. **"How Many Streaks of Heads in 10 Flips?" + "Think It's 9/4?"** (chosen)
2. "10 Coin Flips: How Many Hot Streaks?" + "Think It's 9/4?"
3. "10 Free Throws: Expect How Many Hot Streaks?" + "Count the Starts"
4. "HHH: One Block or Two? 10 Coin Flips" + "Don't Double Count"
5. "The First Flip Is Special" + "Think It's 9/8?"

Pair 1 beats pair 2 because "heads" and "flips" together are what people search for; "hot streaks" alone reads as basketball.
9/4 is the wrong choice from counting every pair of heads. Full title: "How Many Streaks of Heads in 10 Flips? | AMC 10 Probability" (59 chars).

**Thumb** (`ThumbFrame`): chip "AMC 10 Practice", red hook "Think It's 9/4?" (stacked fraction, digits big). Figure: ten coins `HHTHTHHHTT` in two rows
of five (`HHTHT` / `HHHTT`; the row break is after a T, so it cuts no block), a green outline around coins 1–2 and one around coins 6–8, "?" badge.
No 5/4, no flags, no count.

## Shared visuals
- **Strip of 10:** round coins, diameter 116. Coin i centre x = 348 + 136·(i − 1), i = 1…10. Letters ≥ 64 px; flip number i under each coin (≥ 48 px).
  H = warm yellow, dark letter. T = slate, white letter. A blank coin = light grey, no letter.
- **Strip of 9** (variant): coin i centre x = 416 + 136·(i − 1), i = 1…9.
- **Block outline:** a green `#0cc281` rounded capsule around all coins of a block. **Flag:** a green flag on a pole standing on top of the block's first coin.
- **Window:** a rounded bracket under neighbouring coins. Pair (2 wide) = purple `#7b61ff`, triple (3 wide) = orange. Overlapping brackets go on
  staggered rows, never on top of each other.
- Fractions with `\dfrac`, digits ≥ 48 px. Everything above y ≈ 860.

Strips (all checked):
| use | list | what counts |
|---|---|---|
| main example | `HHTHTHHHTT` | blocks 1–2 and 6–8 (flags at 1 and 6); lone H at 4; pairs start at 1, 6, 7; triple starts at 6 |
| trap D | `THHTTHTTHH` | blocks 2–3 and 9–10 (flags at 2 and 9); lone H at 6 |
| variant, start at 1 and later | `HHHTTHHHH` | flags at 1 and 6 |
| variant, last start | `THTTHTHHH` | flag at 7 |

## Global rules
- 5/4 appears only as an unmarked choice (question, try1) until sol1-total line 2; badge and chime at the END of that line.
- No flag, and no "start" label, before sol1-flag line 2. In asked, use outlines only.
- 1/8 and 1/4 only from the sol1-when lines that say them. 1280 only on sol1-lists line 3.
- No pair or triple bracket before sol2-pairs. The first flags are gone from the strip during solution 2.
- 9/4, 9/8, 3/2 and 1 are never shown as "the answer"; 9/4 may appear in sol2-count as the average number of pairs.
- 1/2 as the variant's answer only on variant-answer line 4. (1/2 as the chance of one flip in sol1-when is fine.)
- Never say or show that starts at different flips are independent. They aren't; adding averages doesn't need it.
- Every flagged coin on screen must be a real start in that list (table above).

## Scenes
1. **intro** (2 lines, ≤ 8 s). From frame 0: ten free-throw results in a row at the strip positions, ball icon through a hoop = hit, off the rim = miss,
   pattern hit/miss = `HHTHTHHHTT`. Line 0: pill "50–50 each". Line 1: a small flame over hits 1–2 and 6–8 with "?" (no number).
2. **question** (5 lines). Line 0: each shot flips into its coin (hit → H, miss → T) and the full question card comes in at once (up by ~8–10 s).
   Line 1: highlight "10 times". Line 2: highlight the block definition; outline coins 6–8, mark the T at 5 and the T at 9 as its two sides.
   Line 3: highlight "expected number" and "at least 2 heads". Line 4: choices A–E pop in on the words.
3. **asked** (4 lines). Line 0: the name line, strip visible. Line 1: green outline on 1–2 with ✓; grey dashed outline on coin 4, tag "too short".
   Line 2: one outline around 6–8, tag "1 block, not 2"; score pill "this list: 2". Line 3: a few small lists stacked with an "average score = ?" pill
   (exactly these three: `HHTHTHHHTT` 2, `THHTHHTHHT` 3, `TTTTTTTTTT` 0, so the shown scores don't average to a choice; a "…" row; show no computed average).
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-flag** (4 lines). Line 0: strip, outlines on 1–2 and 6–8, label "long block = at least 2 heads". Line 1: three sample blocks `HH`, `HHH`, ten H's
   stacked small. Line 2: back to the strip, flags drop onto coins 1 and 6. Line 3: `2 flags = 2 long blocks`.
6. **sol1-when** (6 lines). Line 0: zoom to coins 5, 6, 7 of the strip (T H H); rings on 6 and 7. Line 1: ring on 5 "must be T"; then a small counter-example:
   the flag slides to coin 7 and gets a red ✗, because coin 6 is a head ("started earlier"). Line 2: card "flips 2–9" with T, H, H over
   `\dfrac12·\dfrac12·\dfrac12 = \dfrac18`. Line 3: coins 1, 2; a dashed empty spot to the left of flip 1 "nothing here"; `\dfrac12·\dfrac12 = \dfrac14`.
   Line 4: coin 10 with a dashed empty spot to its right, "no flag". Line 5: a row of chances under the ten coins:
   1/4 under flip 1, 1/8 under flips 2–9 (bracket "8 flips"), 0 under flip 10.
7. **sol1-lists** (4 lines). A 32 × 32 dot grid at left = the 1024 lists (each row = the first five flips, H before T; each dot in it = the last five). Tally at right.
   Line 0: grid fills, label "1024 lists". Line 1: rows 1–8 (from the top) turn green = lists starting HH; tally "flip 1: 256".
   Line 2: clear, then rows 17–20 turn green = lists starting THH; tally "flip 2: 128", then "flips 2–9: 128 each".
   Line 3: `8 × 128 = 1024`, then `1024 + 256 = 1280 flags`.
8. **sol1-total** (4 lines). Line 0: `\dfrac{256}{1024} + 8·\dfrac{128}{1024}`, turning into the chances. Line 1: `\dfrac14 + 8·\dfrac18`.
   Line 2: `\dfrac14 + 1 = \dfrac54`, badge "C", chime at line end. Line 3: small note "average, not one list" beside three lists scoring 2, 0, 1.
9. **sol2-pairs** (6 lines). Three rows of coins: `HH`, `HHH`, `HHHH`, with columns "pairs", "triples", "pairs − triples". Line 0: main strip,
   purple brackets at 1–2, 6–7, 7–8. Line 1: the three rows, brackets slide in, column pairs 1, 2, 3. Line 2: tag "too many" on the 2 and the 3.
   Line 3: orange brackets, column triples 0, 1, 2. Line 4: last column 1, 1, 1; then one more H joins `HHHH` and adds one bracket of each colour.
   Line 5: a row for a single `H`: 0, 0, 0; then the main strip check `3 − 1 = 2` ✓ (2 long blocks).
10. **sol2-count** (4 lines). Ten BLANK coins. Line 0: ONE purple window slides over its 9 places with a counter 1…9; `9·\dfrac14 = \dfrac94`.
    Line 1: one orange window slides over its 8 places, counter 1…8; `8·\dfrac18 = 1`. Line 2: `\dfrac94 − 1 = \dfrac54`, green check. Line 3: two method cards,
    "flags: watch flip 1" and "pairs − triples: no special flip".
11. **traps** (5 lines). One red card at a time, parked in a grid. Line 0: A, `8·\dfrac18 = 1`, flip 1 flashes red "forgotten".
    Line 1: B, `9·\dfrac18 = \dfrac98`, flip 1 with the dashed empty spot, "no tail needed". Line 2: E, `9·\dfrac14 = \dfrac94`, `HHH` with two purple brackets "×2".
    Line 3: D, `\dfrac14 + 8·\dfrac18 + \dfrac14 = \dfrac32`, the last 1/4 in red. Line 4: strip `THHTTHTTHH`, the outline on 9–10; its flag at 9 pulses, "already counted".
12. **variant** (2 lines). Line 0: nine blank coins. Line 1: card "9 flips. Expected number of blocks with at least 3 heads?", the 3 emphasised.
13. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible, coins blank, no flags.
14. **variant-answer** (5 lines). Line 0: strip `HHHTTHHHH`, flag at 1, `\left(\dfrac12\right)^3 = \dfrac18`. Line 1: flag at 6, rings on T at 5 and H at 6, 7, 8,
    `\left(\dfrac12\right)^4 = \dfrac1{16}`. Line 2: strip swaps to `THTTHTHHH`, flag at 7, coins 8 and 9 ringed; bracket under flips 2–7 "6 flips".
    Line 3: `6·\dfrac1{16} = \dfrac38`. Line 4: `\dfrac38 + \dfrac18 = \dfrac48 = \dfrac12`, badge and chime at line end.
15. **recap** (3 lines). Line 0: main strip, flags at 1 and 6, "count the starts, add the chances". Line 1: pulse flip 1 (dashed spot before it) and flip 10
    (dashed spot after it). Line 2: the free-throw row from the intro with "5/4 on average"; SignOff from 65% into the line.
