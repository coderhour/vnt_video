# Builder brief: 2026-12-25-coin-row-out-of-reach

Question `amc_practice_amc10_counting_template:c5-104` (AMC 10, level 4, no bank figure).
Prompt: "Eight coins lie in a row, all heads up. A move turns over three coins that are next to each other. How many of the 256 heads-and-tails patterns of the row can be reached using any number of moves?"
Choices A 8 / B 32 / **C 64** (correct_index 2) / D 128 / E 256.
Core trick: 6 moves, each used or not (2^6), and different sets give different patterns; or color the spots mod 3: the three tail counts are always all even or all odd.
Variant: 7 coins, turn over 4 → **16**. `verify.py` finds both answers by search and asserts every number and pattern below.
60 lines; `caption_digits` + `captions` map. App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the chapter lines from tts.py.
Hook pattern: **trap-first** (assigned). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Duplicate check: `2026-12-24-ten-coins-flip-three` uses the same kind of move but is a circle and asks for the fewest moves; this one counts reachable patterns (different question and method).
Bank note: the `choice_notes` text for 128 ("parity of the total number of tails") does not work, since every move changes that parity. The script uses a true story instead: matching only two of the three colors leaves 128.

Title: "8 Coins, Turn Over 3: What's Possible? | AMC 10 Counting". Thumb hook: **"Think It's 256?"** ("256?" in red `#ef4343`).
Pairs considered: (1) chosen; (2) "8 Coins in a Row: Which Patterns? | AMC 10 Counting" / "Not All 256!"; (3) "The Coin Pattern You Can't Make | AMC 10 Counting" / "Just One Tail?"; (4) "Turn 3 Coins at a Time | AMC 10 Counting" / "Every Pattern?"; (5) "Coin Detective: Which Moves? | AMC 10 Parity" / "Undo It!".
(1) beat (3): it states the whole setup in numbers, and the thumb carries the real trap (choice E).

## Global look
Line numbers are 0-based inside each scene, as in `at(scene, i, t)`.
- One reusable **Row** component (props: faces string like "TTHHHTHH", spot colors on/off, numbers on/off, highlighted coins, covered coins).
  Full width: coin k centre x = 260 + 200·(k−1) (260 … 1660), y = 330, r = 72. The variant's 7 coins: x = 360 + 200·(k−1).
- Heads = gold `#ffd23f` with "H"; tails = slate `#7d8fa9` with white "T" (letters ≥ 56 px, so color is never the only cue). A turn = quick horizontal squash (scaleX 1 → 0 → 1), face changes at 0. All coins of one move turn together.
- Coin numbers 1–8 at 48 px above the coins, y ≈ 215, from `sol1-moves` on.
- **Move bracket**: a rounded purple `#7b61ff` outline around exactly its three coins, with a tag "move k" under the row (y ≈ 450). Show ONE bracket at a time.
- **Spots** (sol2 only): a colored pad under each coin (y ≈ 425, 150 × 22) plus the word at 48 px in the count panel: orange `#f59e0b` = 1, 4, 7; blue `#3b82f6` = 2, 5, 8; purple `#7b61ff` = 3, 6. In sol2 draw move brackets in dark grey so purple only means the color.
- Work area for rows and tables: y 500–850. Maths ≥ 48 px. Nothing below y ≈ 860 (captions).

## Never show X before line Y
- 64 as "sets of moves": not before `sol1-order` line 3. "64 patterns", badge C or a highlighted choice: not before `sol1-answer` line 1. The plain choices row is fine earlier.
- In `sol1-detective` keep a move's used / not used chip as "?" until its own line. Do not list "moves 1, 3, 4" early.
- Spot colors: not before `sol2-paint` line 0. The words even / odd per color: not before `sol2-parity`.
- `sol2-reach`: coins 7 and 8 stay covered by "?" cards from line 1 until line 3.
- Variant: 16, "4 moves" and the move brackets: not before `variant-sol`. Never state its answer in try2.
- Only real patterns: during play, every row between two moves must be the true result (lists below).

## Scenes
- **intro**: frame 0 = the row of 8 heads. L0 big "256?" gets a red strike at "wrong". L1 the row cuts to the lone-tail pattern "HHHHTHHH" with a red "never" stamp. No count of patterns.
- **question**: full question text on a card (y 500–850) from L0, row of heads above. L0 row pulse; L1 a bracket on coins 2–4, no turning yet; L2 "256" and "any number of moves" marked in the text; L3–L4 choices A–E; L5 name line, calm.
- **asked**: L0 "2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 = 256", one factor per coin. L1 bracket on 2–4, they turn: "HTTTHHHH"; a finger on one lone coin gets a red cross. L2 back to all heads, tag "0 moves: this counts".
- **try1**: question and row stay visible, `<Countdown seconds={5}>`.
- **sol1-moves**: L0 numbers appear, bracket on 1, 2, 3, tag "move 1". L1 the bracket steps 1 → 2 → … → 6 spot by spot (no tween between spots, coins do not turn), counter ends "6 moves" on "six moves"; last bracket on 6, 7, 8.
- **sol1-order**: L0 one large coin turns twice: H → T → H. L1 two rows: "even: back to heads", "odd: tails". L2 "move 1, then move 3 = move 3, then move 1" (both give TTHTTHHH), then "move 1 twice = nothing" (strike the pair); six chips "move 1 … move 6", each with a used / not used switch. L3 "2 × 2 × 2 × 2 × 2 × 2 = 2⁶ = 64 sets of moves".
- **sol1-detective**: L0 two different move sets with arrows to one "same pattern?" row, "?". L1 pattern **TTHHHTHH**; six chips "move 1 … 6" all "?". L2 ring coin 1, chip 1 = used; undo → **HHTHHTHH**. L3 ring coin 2 (H), chip 2 = not used; dim coin 1 as settled. L4 ring coin 3, chip 3 = used; undo → **HHHTTTHH**. L5 ring coin 4, chip 4 = used; undo → **HHHHHHHH**. L6 ring coins 5 and 6, chips 5, 6 = not used.
  Coin 2 starts T and is H at L3: that change happens in the L2 undo and must be seen.
- **sol1-answer**: L0 row "one pattern → exactly one set of moves", small caption "always undo from the left". L1 "64 sets = 64 patterns", badge C: 64, chime at line end (the one strong motion beat).
- **sol2-paint**: L0 empty spots, coins lifted slightly. L1 pads color in one at a time, orange, blue, purple, repeating; a grey bracket steps over three different places, always one pad of each color. L2 the bracket's three coins turn: one per color, tags "1 orange, 1 blue, 1 purple".
- **sol2-parity**: count table orange | blue | purple. L0 0, 0, 0 with "even". L1 move 2 from all heads → HTTTHHHH: counts 1, 1, 1 "odd"; then move 3 → HTHHTHHH: counts 0, 2, 0 "even" (each count goes up or down by one). L2 rule card "all even or all odd", check.
- **sol2-count**: L0 only the orange coins 1, 4, 7 lit. L1 HHH (1 way), then TTH, THT, HTT (3 ways), "1 + 3 = 4". L2 blue "4", then purple HH, TT "2". L3 "all even: 4 × 4 × 2 = 32"; second row "all odd: 4 × 4 × 2 = 32" with small working "3 coins: 1 tail (3 ways) or 3 tails (1 way) = 4" and "2 coins: 1 tail = 2 ways". L4 "32 + 32 = 64".
- **sol2-reach**: L0 pattern **HTHHTTTT**, counts 1, 3, 1 (all odd). L1 move 2 → HHTTTTTT, move 3 → HHHHHTTT, move 6 → coins 1–6 heads; coins 7 and 8 go under "?" cards as move 6 lands. L2 purple coins 3 and 6 ringed, "0 tails: even", then "even" spreads to orange and blue. L3 orange coin 7 and blue coin 8 ringed: "1 tail = odd ✗", cards lift to H, H. L4 the moves run again from all heads: 6, 3, 2 → HHHHHTTT, HHTTTTTT, HTHHTTTT. L5 two pills: "Speed: count moves", "What's impossible: paint colors".
- **traps** (red cards, one per line): A "even / odd for 3 colors: 2 × 2 × 2 = 8 labels". B "all even = 32, all odd = 32 missing". D "orange matches blue, purple not checked: 256 ÷ 2 = 128", with "purple must match too: 128 ÷ 2 = 64". E L3 row HHHHTHHH with pads; L4 counts "0, 1, 0" (orange, blue, purple), blue ringed "odd", others "even", red cross.
- **variant / try2**: 7-coin row all heads, full variant text on the card, a bracket of width 4 with NO "move" tag on coins 2–5 (variant L1 only). try2 = `<Countdown seconds={5}>`, text still visible.
- **variant-sol**: L0 the width-4 bracket steps over coins 1–4, 2–5, 3–6, 4–7, "4 moves". L1 "2 × 2 × 2 × 2 = 2⁴ = 16 sets". L2 coins 1, 2, 3, 4 ringed in turn, each linked to its move chip. L3 "16 patterns", chime at line end.
- **recap**: L0 "order doesn't matter, repeats cancel → count sets of moves", then "no two sets match ✓". L1 the painted row with the three counts switching even ↔ odd together. L2 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook "Think It's 256?" at 96 px, "256?" red. Figure: the row of coins, large, showing coins 1–8 as HHTTTHHH (move 3 from all heads, a real pattern) with a thick purple bracket around the three tails; if 8 coins get too small, use two lines of thicker coins cropped at the right edge instead of shrinking. No 64, no choices, no spot colors.
