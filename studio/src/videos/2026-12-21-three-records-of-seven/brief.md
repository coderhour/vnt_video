# Builder brief: 2026-12-21-three-records-of-seven

Question `amc_practice_amc10_counting_template:c2-030` (AMC 10, level 5). Answer **C, 29/90** (1624 / 5040).
`verify.py` checks everything below (brute force over all 5040 orders, both solutions, every trap, the variant, every
figure order); all asserts pass. `narration.json` (58 lines) is the contract: don't change maths or meaning.
Hook pattern: **which is bigger / guess first** (as assigned): "two records or three?" Payoff in `sol2-payoff` (1764 > 1624).
Sign-off: `<SignOff text="You've got this!" />` on recap line 2 (the last line).
Related video (same "tallest so far" idea, different trick): `2026-12-01-odd-number-of-leaders`; its runner/bar figure
can be reused for style, but here the person is a "record" and gets a **gold star**.

## Global visual language
- **People = 7 rounded vertical bars** (or simple person silhouettes) of heights 1..7, each with its height number
  (48 px+) on the body. Height h -> bar height 60 + 40*h px. Same palette for all: neutral slate `#94a3b8`; a record bar
  turns primary green `#0cc281` and gets a **gold star** (`#f5b301`) above it. Spot numbers "1 … 7" (48 px, grey) under the
  row = walk-in order (left = first in). The row walks in left to right one bar at a time (a short slide-in from the
  left door), the star pops when that bar lands, if it is tallest so far.
- Shortest person (height 1) in Solution 2 is highlighted secondary purple `#7b61ff`.
- Traps in red `#ef4343`, correct in success `#21c45d`.
- Stage stays above y = 860. KaTeX with `\dfrac`, ≥ 48 px.

## Never-before rules
- Never show 29/90, 1624 or "choice C" highlighted before `sol1-sum` line 4 (index 4, "Divide top and bottom by fifty-six").
  The running total in `sol1-sum` may show 1044, 342, 148 as they're said; 1624 appears on line 2 (index 2).
- Never show 1764 or "two records win" before `sol2-payoff` line 1 (index 1). The intro must not hint which is bigger.
- In the table (`sol2-table`), each row appears only on its line; don't pre-draw row 7.
- 7/20 (choice D) is never marked as "the two-record answer" before `traps` line 1.

## Scenes

**intro** (0:00, ≤ 8 s). Two rows of 7 bars side by side (left half / right half, each row ~800 px wide), already standing:
- Left row, label "2 records": order (4, 2, 1, 7, 3, 6, 5): stars on 4 and 7.
- Right row, label "3 records": order (3, 1, 5, 2, 4, 7, 6): stars on 3, 5, 7.
- Line 0: a big "?" between them / "Which is more likely?" (≥ 72 px). Line 1: "Guess now!" pill. Figure on screen from frame 0.

**question**. Question card (full prompt text, top), below it ONE row: order (3, 1, 5, 2, 4, 7, 6) walking in one by one
during lines 0–2, stars popping on 3, 5, 7 (on line 2, "The first person is always a record", pulse the first bar's star). Line 3: "exactly 3 records" highlighted in the prompt. Lines 4–5: choices row
A 7/48, B 5/16, C 29/90, D 7/20, E 3/7 (Tex chips, ≥ 48 px), each chip lights as it's read. Line 6 name line.

**asked**. Line 0: the row from the question again, "tallest so far" + gold star legend. Line 1: "5040 orders = 7 × 6 × 5 × 4 × 3 × 2 × 1"
(keep `7!` optional) and goal "exactly 3 ★".

**try1**. Pause card, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-ranks** (chapter "Solution 1: Rank on arrival"). Use a 3-person demo, order (2, 3, 1):
- Line 0: bar 2 walks in alone: tag "rank 1 of 1".
- Line 1: bar 3 walks in; two ghost slots next to the first bar labelled "shorter" / "taller" (2 options), "taller" lit.
- Line 2: bar 1 walks in; three ghost slots "shortest / middle / tallest" (3 options), "shortest" lit. Then a row of option
  counts under spots 1..7: "1, 2, 3, 4, 5, 6, 7" appears.
- Line 3: the product "1 × 2 × 3 × 4 × 5 × 6 × 7 = 5040" with a check mark, caption-side note "each order ↔ one list of ranks".

**sol1-stars**. Under spots 1..7 two rows of boxes:
- "★ (record)": 1 under every spot (line 0).
- "miss": spot 1 "—" (always a star), spots 2..7: **1, 2, 3, 4, 5, 6** (line 1, filling left to right as said).
- Line 2: spot 1 gets a permanent gold star; bracket over spots 2–7 "pick 2 more ★".

**sol1-example**.
- Line 0: stars on spots 1, 2, 3. Show a sample order under it: (2, 5, 7, 1, 6, 3, 4) (stars on 2, 5, 7; verify.py checks).
- Line 1: miss row with 1 and 2 crossed out (red strike), remaining 3, 4, 5, 6 glow: "3 × 4 × 5 × 6 = 360".
- Line 2: the shortcut as a rule card: "miss counts 1 2 3 4 5 6 → cross out the two star spots → multiply the rest".
  Mapping note on screen: "spot k misses in k − 1 ways".

**sol1-sum**. A triangle of 15 cells (row = smaller crossed-out number a, column = larger b), each cell = product of the other four
= 720 ÷ (a·b):
```
a=1: (1,2) 360  (1,3) 240  (1,4) 180  (1,5) 144  (1,6) 120   | row sum 1044
a=2: (2,3) 120  (2,4)  90  (2,5)  72  (2,6)  60               | 342
a=3: (3,4)  60  (3,5)  48  (3,6)  40                          | 148
a=4: (4,5)  36  (4,6)  30                                     | 66
a=5: (5,6)  24                                                | 24
```
Cell labels can be small pair tags "✕1,2" above a 48 px number. Line 0: cells fill in (not all at once: sweep row by row).
Line 1: row sums 1044, 342, 148 appear. Line 2: 66, 24, then the total **1624** (first time 1624 appears). Line 3:
"P = 1624 / 5040". Line 4: "÷ 56 → **29/90**", answer badge + chime at end of line, choice C chip turns green.

**sol2-shortest** (chapter "Solution 2: Grow a table"). Row of 7 bars with the **height-1 bar purple**.
- Line 0: the row, purple bar spotlighted. Line 1: case A order **(1, 4, 2, 7, 3, 6, 5)**: stars on 1, 4, 7. Line 2: the six other bars boxed and labelled
  "other 6: 2 ★" (stars on 4 and 7 stay exactly where they were when the purple bar fades out).
- Line 3: case B order **(3, 2, 5, 1, 4, 7, 6)**: purple bar at spot 4, no star, a grey "✗"; lift it out -> (3, 2, 5, 4, 7, 6),
  stars still on 3, 5, 7 (identical before/after).
- Line 4: six ghost positions for the purple bar (spots 2..7) with "× 6"; label "6 people, 3 ★".

**sol2-rule**. Line 0 equation (words + numbers on screen): "7 people, 3★ = (6 people, 2★) + 6 × (6 people, 3★)".
Line 1: a table cell diagram: new cell = up-left + (old group size) × above, arrows from both cells.

**sol2-table**. Table, rows = people 1..7, columns = 1★, 2★, 3★ (blank for impossible cells):
```
1: 1
2: 1     1
3: 2     3     1
4: 6     11    6
5: 24    50    35
6: 120   274   225
7: 720   1764  1624
```
Rows appear only on their line (line 0 rows 1–2, line 1 rows 3–4, line 2 row 5, line 3 row 6). On line 4 only the
**3★ cell of row 7** fills: arrows from 274 (up-left) and 225 (above), working "274 + 6 × 225". Line 5: "= 1624 ✓ same as Solution 1".
Leave the 1★ and 2★ cells of row 7 EMPTY until `sol2-payoff`.

**sol2-payoff**. Line 0: 2★ cell of row 7: arrows from 120 and 274, "120 + 6 × 274". Line 1: "= 1764" fills; then the intro's
two rows return small: "2 records: 1764 > 3 records: 1624" with the 2-records side glowing. (Leave the 1★ cell of row 7 (720) empty: it's never spoken.)
Line 2: a "when to use" card: "Big group? Many counts? → table".

**traps** (chapter "Common traps"). One red trap card per line, each with its sum:
- B: "5/16 = 225 / 720" with the table's row-6 3★ cell (225) highlighted, label "6 people, not 7".
- D: "7/20 = 1764 / 5040" with row-7 2★ cell, label "2 records, not 3".
- A: "7/48 = 735 / 5040", a 4★ column added to the table in grey: row 4: 1, row 5: 10, row 6: 85, row 7: 225 + 6 × 85 = 735;
  label "4 records, not 3".
- E: "3/7 = 3 records ÷ 7 people" crossed out, label "not a probability".
- Line 4: a checklist card "how many ★? how many people?".

**variant** (chapter "Your turn: a variant"). Six bars walking in, "exactly 2 ★?". Same card layout as the question.
**try2**. Pause card, `<Countdown seconds={5}>`.
**variant-answer**. Line 0: miss counts 1 2 3 4 5 (spots 2..6), one crossed out at a time. Line 1: the five products
"2·3·4·5 = 120, 60, 40, 30, 24" then "= 274". Line 2: "274 / 720 = **137/360**" (chime at end of line). Line 3: the 6-row of the
table with 274 glowing.

**recap** (chapter "Recap"). Line 0: key idea card: "Take out the shortest person → smaller case. Split: does it add a ★?"
Line 1: "Or: rank on arrival, multiply the ways." Line 2: `SignOff` "You've got this!".

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"Who Gets a Star?"** (shares no word with the title "Exactly 3 Records Among 7 People?").
- Figure: one big row of 7 bars, order (4, 2, 1, 7, 3, 6, 5), heights labelled, gold stars over 4 and 7, and a purple
  "?" star over the 3rd bar (the viewer's question: does it get one? it doesn't, but nothing on the thumb says so).
  Never show 29/90, 1624 or any choice. (This order has 2 stars, so it hints nothing about the answer.)

## Title pairs considered (meta.json)
1. **"Exactly 3 Records Among 7 People? | AMC 10 Probability" / "Who Gets a Star?"** (chosen: the number and "records"
   are search words, the puzzle reads in 40 chars, thumb adds the picture idea without repeating a word)
2. "7 People Walk In: Who's a Record? | AMC 10 Probability" / "Taller Than All?"
3. "Two Records or Three? Guess First | AMC 10 Probability" / "7 Walk In…"
4. "Taller Than Everyone Before? | AMC 10 Probability" / "Exactly 3 Stars?"
5. "The Shortest Person Trick | AMC 10 Counting" / "3 Records in 7?"
Runner-up 3 lost: it hides the actual question (exactly three of seven), which is what a searcher types.
