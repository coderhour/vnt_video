# Build brief: 2026-12-28-five-x-four-o-no-triples

Question `amc_practice_amc10_counting_template:c1-192` (level 4). Answer **C 45** (index 2). Variant (six X, three O) answer **10**.
Parent: `2026-11-29-zoe-red-blue-tiles` (4 red + 4 blue tiles, 34). App-only repeat: folder "AMC 10 App Only (repeats)".
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim, on the question card): "How many strings of five X's and four O's have no three identical letters in a row?"
Choices: A \(26\), B \(44\), C \(45\), D \(64\), E \(126\).

## What differs from the parent
- Letter tiles, not colour tiles: every tile carries a big X or O. No Zoe, no red/blue words, no beads. 9 letters, not 8.
- The two letters are NOT symmetric. X cuts: 3 blocks 3 ways, 4 blocks 4 ways, 5 blocks 1 way (no 2-block cut). O cuts: 2 -> 1, 3 -> 3, 4 -> 1. Parent has one 1 / 3 / 1 table for both.
- Equal cases are 3&3 and 4&4 only (9 + 4, x2 = 26). Off by one: 3 + 12 + 1 + 3 = 19 (parent: 3 + 3 + 3 + 3).
- Solution 2 keeps the idea "fix one letter, use the gaps" but counts letters per gap, then subtracts: 51 - 6. Do not reuse the parent's 8 x 3 cards.
- New traps, new variant (parent's is five red, three blue = 16). Parent leftovers that must NOT appear: 34, 22, 32, 36, 70, 11, 24, 16.

## Drawing
- Tile = 80x80, 10 px gap, rounded 10. X tile `#3b82f6`, O tile `#f59e0b`, white letter ~52 px bold. Green / red only for ticks and traps.
- Row of 9 = 9*80 + 8*10 = 800 px wide; centred x = 560..1360. With block gaps (40 px between blocks) XXOXOOXXO has 6 blocks: 9*80 + 3*10 + 5*40 = 950 px, x = 485..1435.
- Blocks = rounded bracket under the tiles with its size (1 or 2). Ways table (kept through sol1-equal and sol1-unequal, right side, x 1350..1840, y 130..430; tile rows in those scenes sit at y >= 480 or end before x = 1300):

  | blocks | 2 | 3 | 4 | 5 |
  |---|---|---|---|---|
  | X ways | - | 3 | 4 | 1 |
  | O ways | 1 | 3 | 1 | - |

- Gaps (sol2): O tiles at x = 480, 740, 1000, 1260 (left edges, y 300), five dashed gap boxes 160 wide between and outside them:
  x = 310, 570, 830, 1090, 1350 (each touches the next O with 10 px to spare). Gap box holds 0, 1 or 2 X tiles (70 px in here). The three middle boxes are "inside" gaps.

## Not on screen too early
- Before the try1 pause: no blocks, brackets, sizes, gaps or total. No example string except the 2-tile and 3-tile pieces in asked.
- 26 as a result not before sol1-equal L4; 19 not before sol1-unequal L4; 45 and the tick on C not before sol1-unequal L5 (L4 ends on `26 + 19 = ?`).
- 51 not before sol2 L7, the second 45 not before sol2 L10. No strip list of all 45 strings and no counter that runs up to 45.
- 10 and the products 2, 2, 6 not before variant-answer; the total 10 only on L5 (L4 shows `2 + 2 + 6 = ?`).

## Scenes
- **intro**: L0 nine empty slots labelled "9 letters"; loose X and O tiles beside them. On "never three alike" a piece X X X flashes with a red cross and clears. "Guess" pill.
- **question**: card and choice row up at L0. L1 marks "five X's" and "four O's" (5, 4). L2 marks "no three identical letters in a row". L3 chips pulse as read.
- **asked**: L0 `X X` green tick, then `X X X` red cross. L1 two X tiles swap with a small arc: tag "same string".
- **try1**: pause card, question and choices visible.
- **sol1-cuts**: L0 string `XXOXOOXXO`, brackets under each run (no sizes). L1 sizes 2 1 1 2 2 1, alternation arrow, "3" crossed.
  L2 header "five X", `2 blocks: 4 at most` crossed, then cut `2 + 2 + 1`. L3 the 1 slides: `1+2+2`, `2+1+2`, `2+2+1`; table X/3 = 3.
  L4 `2+1+1+1`, the 2 steps through four spots; X/4 = 4. L5 `1+1+1+1+1`; X/5 = 1. L6 header "four O", `2 + 2`; O/2 = 1.
  L7 `1+1+2`, `1+2+1`, `2+1+1`; O/3 = 3. L8 `1+1+1+1`; O/4 = 1, then `OOOO` as one block crossed.
- **sol1-equal**: L0 rule card "equal, or differ by 1". L1 `3 & 3: 3 x 3 = 9`. L2 `4 & 4: 4 x 1 = 4`. L3 `2 & 2` and `5 & 5` crossed, table dashes pulse.
  L4 same cuts zipped two ways, X first `XXOXOOXXO` (X 2,1,2; O 1,2,1), O first `OXXOOXOXX`; `9 + 4 = 13`, `13 x 2 = 26`.
- **sol1-unequal**: L0 `XOOXXOOXX`, both end blocks glow. L1 "no x2" tag, `X 3, O 2: 3 x 1 = 3`. L2 `X 4, O 3: 4 x 3 = 12`, `X 5, O 4: 1 x 1 = 1`.
  L3 `OXXOXXOXO` with O ends glowing, `X 3, O 4: 3 x 1 = 3`. L4 `3 + 12 + 1 + 3 = 19`, `26 + 19 = ?`. L5 `= 45`, choice C green, chime.
- **sol2**: L0 four O tiles, five dashed gaps, "5 gaps". L1 five X tiles above, tag "0, 1 or 2". L2 `1 1 1 1 1` = XOXOXOXOX, "1".
  L3 `2 1 0 1 1` = XXOXOOXOX; `5 x 4 = 20` (5 = the gap with two, 4 = the empty gap). L4 `2 0 2 1 0` = XXOOXXOXO.
  L5 the gap with one is marked, then the 6 pairs of empty gaps light up among the other four, one after another. L6 `5 x 6 = 30`; `2 + 2 + 2 = 6 X` crossed.
  L7 `1 + 20 + 30 = 51`, tag "X is safe, O?". L8 `2 0 0 1 2` = XXOOOXOXX, OOO ringed red; brackets on inside pairs (2nd, 3rd) and (3rd, 4th).
  L9 for one pair the single X steps through the other three gaps, twos in the rest; `2 x 3 = 6`. L10 `51 - 6 = 45` green. L11 "When to use it" pill.
- **traps** (one card each, letter + value): L0 E `(9 x 8 x 7 x 6) / (4 x 3 x 2 x 1) = 126`, "no rule". L1 A `(9 + 4) x 2 = 26`, tag "+ 19 more".
  L2 B `45 - 1 = 44`, XOXOXOXOX faded, "5 blocks of X". L3 D `9 + 4 + 3 + 12 + 1 + 3 = 32`, `32 x 2 = 64`. L4 same card: strike the x2 on 3, 12, 1, 3; XOOXXOOXX with X ends glowing.
- **variant**: six X and three O tiles, nine empty slots, rule tag. **try2**: pause over that card, no choices.
- **variant-answer**: new table. L0 X `2+2+2`, X/3 = 1. L1 `2+2+1+1`, the two 2s step through 6 pairs of spots; X/4 = 6.
  L2 O `1+2`, `2+1` (2 ways), `1+1+1` (1 way); X/5 crossed "needs 4 O blocks". L3 `X 3, O 2: 1 x 2 = 2`; `X 3, O 3: 1 x 1 x 2 = 2`.
  L4 `X 4, O 3: 6 x 1 = 6`, `2 + 2 + 6 = ?`. L5 `= 10`, chime.
- **recap**: L0 card "cut into allowed blocks, then take turns" with one zipped string. L1 "equal: x2" and "off by 1: more blocks on both ends". L2 `<SignOff text="You have got this!" />`.

## Traps in one line each
A 26: equal block counts only · B 44: misses XOXOXOXOX · D 64: doubles all six cases (32 x 2) · E 126: ignores the rule.

## Thumb
Chip "AMC 10 Practice", hook **"Never Three Alike"** ("Alike" red). Figure: nine slots, a few filled with X and O, "?" on the rest, plus a crossed `X X X`.
No brackets, no gap boxes, no choices, no 45.
Title: "5 X's and 4 O's, No Triples: How Many? | AMC 10 Counting" (56). Picked over "Nine Letters, One Rule: How Many Strings?" because it names the problem's own numbers.

## As built (Composition.tsx)
- Ways table (right, x 1330-1870) shows X/O cut counts for blocks 2-5 from sol1-cuts L2 on; the variant has its own table (X: -, 1, 6, x; O: 2, 1, -, -).
- sol1-cuts L2 draws "5 won't fit" (2 blocks hold 4 at most), then 2+2+1; L4 lists the four places of the 2 as four rows. sol1-equal L4 shows X-first and O-first strings, then `9 + 4 = 13` and `13 x 2 = 26` as two rows.
- sol2: board at y 320 (O tiles + 5 gap boxes), counts row at y 440, string row at y 540; formulas for L6/L7 sit below the board (y >= 540). L9 steps one X through the other three gaps (`1 0 0 2 2`, `2 0 0 1 2`, `2 0 0 2 1`), OOO ringed red.
- traps D card: L3 rows `9+4+3+12+1+3 = 32`, `32 x 2 = 64`; L4 replaces them with `3+12+1+3` with the x2 cancelled and XOOXXOOXX (X ends glowing).
- Thumb hook "Never / Three / Alike".
- sol2 L8: on "Two pairs" the board switches to `2 1 0 0 2` = XXOXOOOXX (3rd and 4th gap empty). L6: 2 + 2 + 2 = 6 is not struck.
