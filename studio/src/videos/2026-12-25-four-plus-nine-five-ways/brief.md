# Builder brief: 2026-12-25-four-plus-nine-five-ways

Question `amc_practice_amc10_number_theory_template:c1-503` (AMC 10, level 4).
Prompt: What is the smallest positive integer \(N\) for which \(4x + 9y = N\) has exactly \(5\) solutions in positive integers?
Choices A 144, B 148, C 157, D 170, E 193. Answer **157 = choice C**. Variant (3- and 5-cent stamps, at least one of each, exactly 4 ways) = **53 cents**.
Core trick: nine 4s = four 9s = 36, so the solutions form one chain of trades; 5 solutions = 4 trades.
59 lines. `verify.py` asserts every number below. The bank has no figure.
Hook pattern: **trap-first**, as assigned (144). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

Nearest existing video: `2026-12-01-fives-sevens-two-ways` (how many n ≤ 100 give 5x + 7y exactly 2 nonnegative solutions; remainder grid and
number-line windows). It also trades, but it counts totals in a range with zeros allowed. This one asks for the smallest total with positive
values, and the zero trap is the point. Kept as not a duplicate. Don't reuse its grid or windows.

Title: "Think It's 144? 4x + 9y, Five Ways | AMC 10 Number Theory" (57). Thumb hook: **"Fair Trade?"**
Pairs considered: this one; "4x + 9y = N: Not 144! | AMC 10 Number Theory" + "Five Ways?"; "Why 144 Fails: 4x + 9y | AMC 10 Number Theory" + "Two Don't Count";
"Exactly Five Solutions? | AMC 10 Diophantine" + "4s and 9s"; "Nine 4s for Four 9s | AMC 10 Number Theory" + "Fair Trade?".
The winner beats "Why 144 Fails" because it holds the trap, the equation and the "five ways" goal, and doesn't say outright that 144 fails.

Line numbers below are 0-based, as in `at(scene, i)`. "4s" means strips of length 4, "9s" strips of length 9.

## Global rules
- Colours all video: 4-strips and x = green `#0cc281`; 9-strips and y = purple `#7b61ff`; traps = red `#ef4343`; correct = `#21c45d`.
- Strips are always to scale. A row = all 4-strips on the left, all 9-strips on the right, with thin white gaps drawn INSIDE each strip's own width.
- **Chain figure** (one component for `sol1-chain`, `sol1-finish`, `sol2*`, traps): 9 px per unit, left edge x = 120; 157 units end at x = 1533. Row i (0..4) at
  y = 170 + 110·i, height 64 (last row ends at y = 674). Right of it, a column x 1570..1880 with "x = …" green and "y = …" purple, ≥ 48 px, on one line.
  4s part of rows 0..4 in units: 148, 112, 76, 40, 4 (px 1332, 1008, 684, 360, 36). 9s part: 9, 45, 81, 117, 153.
  Every trade moves the green/purple border left by exactly 36 units (324 px). A strip is too narrow for a digit here: label parts "37 fours", "1 nine" instead.
- **36 means two things**: the trade LENGTH is 36 (nine 4s), and four trades use 36 STRIPS (4 × 9). Always write the unit: "length 36", "36 fours".
- Text ≥ 48 px, stage above y ≈ 860. Trades happen as one swap (nine 4s lift out, four 9s drop in), never as a half-swapped row.
- **Never before the line:**
  - 157 only as an unmarked choice until `sol1-finish` L1 (as the sum), and no green "C" before `sol1-finish` L6.
  - No trade (9 ↔ 4, or 36) before `sol1-trade` L1. The intro's list has no strips, so it doesn't give the trade away.
  - "zero" as the reason 144 fails: not named or highlighted before `traps` L1. In the intro the pairs are visible but no pair is marked.
  - 37 not before `sol1-chain` L4. 13 not before `sol2` L1.
  - Variant: 15, 16 and 53 not before `variant-solve` L0, L2 and L3.
- Captions with digits are overridden in `narration.json` (key = line text). If TTS makes you reword a line, reword its key too.

## Scenes
**intro** (figure at frame 0): big "144" at left; at right the list "4x + 9y = 144" with (36, 0), (27, 4), (18, 8), (9, 12), (0, 16), all in one plain colour.
L0: red X stamps on 144. L1: pill "5 solutions?", then "2 break a rule" with a "?". Mark no pair.

**question**: full prompt card from the first frame. L0 highlights "smallest" and the equation; L1 "exactly 5", then "positive integers". L2–L3: choice row, each
chip pulses as it is read, none stays lit. L4 name line.

**asked**: 60 px per unit, strips from x = 450.
- L0: one green strip labelled 4 (tag "x of these"), one purple strip labelled 9 ("y of these").
- L1: two 4s then one 9, laid end to end, x 450..1470, bracket "17". Below: `4·2 + 9·1 = 17`, "x = 2, y = 1".
- L2: pill "x ≥ 1 and y ≥ 1". L3: goal pill "shortest N with exactly 5 solutions".

**try1**: calm pause card, question + choices visible, `<Countdown seconds={5}>`.

**sol1-trade** (chapter): 40 px per unit, bars from x = 240 to 1680 (36 units), digits inside the strips.
- L0: one short example row with "solution → another solution?". Use a plain "x fours | y nines" schematic, no numbers.
- L1: top bar nine 4s (160 px each) `9 × 4 = 36`; then under it four 9s (360 px each) `4 × 9 = 36`. Ends align with dashed guides.
- L2: a ⇄ between the bars; tag "nine 4s ⇄ four 9s"; side note `x − 9, y + 4`.
- L3: ghost piece with "?" length: top edge "all 4s", bottom edge "all 9s".
- L4: multiples of 4: 4, 8, 12, …, 32, 36 and of 9: 9, 18, 27, 36. 36 lights in both. Then "36, 72, 108, …".
- L5: chip "36 = one trade, 72 = two trades, …".

**sol1-chain**: chain figure WITHOUT numbers in the label column and with the row ends unlabelled (N is still unknown; right edge tag "N = ?").
- L0: row 0, tag "most 4s". L1: rows 1..4 drop in, one trade each; the arrow between rows 0 and 1 says "−9 fours, +4 nines".
- L2: number the five rows 1..5, then the four gaps light up one by one as "trade 1..4". Pill "5 solutions = 4 trades".
- L3: `4 × 9 = 36 fours` with the note "36 strips, not length 36".
- L4: the single 4 in row 4 glows, "+ 1 left"; `36 + 1 = 37 fours` on row 0. L5: the 9 at the end of row 0 glows, "at least 1 nine".

**sol1-finish**: same figure.
- L0: row 0 labels "37 fours" and "1 nine". L1: `37 × 4 = 148`, then `148 + 9 = 157`; the right edge tag becomes "N = 157".
- L2: x column fills 37, 28, 19, 10, 1 in time with the words. L3: y column fills 1, 5, 9, 13, 17.
- L4: at row 4 the lone 4, with "a trade needs nine 4s ✗". L5: at row 0 the lone 9, with "trading back needs four 9s ✗"; five checks.
- L6: choice C goes green, Answer chime at line END. The strong motion beat.

**sol2** (chapter): chain figure re-sorted: in every row one 4 and one 9 move to the far left as the "set aside" pair.
Pair: x 120..156 (4) and 156..237 (9). Rest: x 237..1533 (144 units, 1296 px). Label the rest's length "?" until `sol2-finish` L0.
- L0: one row, one 4 and one 9 glow. L1: they slide to the left; bracket `4 + 9 = 13`.
- L2: "rest: any number of 4s and 9s, 0 is OK". L3: 9s in the rest grow by four per row; "+4" arrows between rows.
- L4: label column "nines in the rest" fills 0, 4, 8, 12, 16. (Starting at 1, 2 or 3 would end at 17, 18 or 19: small grey note "higher start = longer".)

**sol2-finish**: 9s part of the rest in units per row: 0, 36, 72, 108, 144 (px 0, 324, 648, 972, 1296).
- L0: bottom row all purple, `16 × 9 = 144`, and the rest's length tag becomes "144".
- L1: the 4s part of each row splits into blocks of length 36 (324 px); row totals 144, 108, 72, 36, 0 with "nine 4s" in a block.
- L2: a sixth ghost row with `20 × 9 = 180`, sticking out past the 144 edge, 324 px (it ends at x = 1857, so hide the label column), red, "too long". Then it leaves.
- L3: the pair joins again: `144 + 13 = 157`, "same answer".
- L4: tip card "Positive? Set one of each aside. Then 0 is allowed."

**traps** (chapter): red cards, one per choice.
- L0 A 144: list (36, 0), (27, 4), (18, 8), (9, 12), (0, 16), `16 × 9 = 144`. L1: (36, 0) struck on "no 9s", (0, 16) struck on "no 4s";
  "only 3 count". This closes the intro, so use the same list layout.
- L2 B 148: `144 + 4 = 148`, with a dashed "+ 9 forgotten". L3: (28, 4), (19, 8), (10, 12), (1, 16) and "4 solutions".
- L4 D 170: `144 + 13 + 13 = 170`; (38, 2), (29, 6), (20, 10), (11, 14), (2, 18), five checks, then `157 < 170`.
- L5 E 193: `157 + 36 = 193`; five gaps shown; (46, 1), (37, 5), (28, 9), (19, 13), (10, 17), (1, 21), "6 solutions".

**variant** (chapter): card: "You have 3-cent and 5-cent stamps, and must use at least one of each. What is the smallest total you can make in exactly 4 ways?"
A green 3¢ stamp and a purple 5¢ stamp. L1 highlights "exactly 4". L2: note "way = how many of each; order doesn't matter".

**try2**: pause card, variant visible, `<Countdown seconds={5}>`.

**variant-solve**: chain figure at 20 px per unit from x = 120 (53 units = 1060 px, ends at x = 1180), 4 rows. 3s part in units: 48, 33, 18, 3; 5s part: 5, 20, 35, 50.
- L0: small trade picture `5 × 3 = 3 × 5 = 15`. L1: four rows without numbers, three gaps lit, `3 × 5 = 15 threes` with the note "15 stamps, not 15 cents".
- L2: `15 + 1 = 16 threes`, "1 five" on row 0. L3: `48 + 5 = 53`, Answer chime at line END.
- L4: rows (16, 1), (11, 4), (6, 7), (1, 10) with checks; notes "1 three left" at the bottom, "1 five: can't trade back" at the top.

**recap** (chapter): L0 the nine 4s ⇄ four 9s bars with "length 36", then a small chain. L1 five dots with four gaps, "5 solutions, 4 trades", and
"≥ 1 of each" at both ends. L2 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook at 96 px on two lines: "Fair" / "Trade?" ("Trade?" in red). Figure, big, on the right: two bars of equal length, 612 px
(17 px per unit), 120 px high: top nine green strips (68 px each, digit 4), bottom four purple strips (153 px each, digit 9), with a round ⇄ badge between them.
No total, no 36, no 144 or 157. The digits must read at 0.25 scale, so set them at 56 px or more.

## Packaging
`videos/2026-12-25-four-plus-nine-five-ways/meta.json` is written, `"mp4": "pending"`. Replace the line `CHAPTERS` in the description with the lines from `tts.py`.
