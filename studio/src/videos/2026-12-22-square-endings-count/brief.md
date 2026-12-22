# Builder brief: 2026-12-22-square-endings-count

Question `amc_practice_amc10_number_theory_template:c1-630` (AMC 10, level 4). Answer **22 (choice B)**.
Variant: endings of squares of ODD numbers, answer **11**. `verify.py` asserts every number below.
60 narration lines. `caption_digits` is on, with `captions` overrides for the endings ("00", "01", "09"), the algebra lines and the "a hundred" lines. Keep them.
Hook pattern: real-world setup (a broken calculator that only shows the last two digits).

## Title + thumb
- Title: "A Square's Last Two Digits: How Many? | AMC 10 Number Theory" (60 chars).
  Pairs considered: "How Many Endings Can a Square Have?" / "Squares Never End in 26?" (it hints at the trap and reads as the answer) /
  "100 Endings, Which Fit a Square?" / "Last Two Digits of a Perfect Square?". The chosen one wins because "last two digits" + "square" is exactly what a parent searches.
- **Thumb hook: "Think It's 26?"** (the 26 in red, `#ef4343`). It shares no word with the title. Chip "AMC 10 Practice".
  Figure: the broken-calculator display (grey LCD body, display shows `■■■■44` with only the last two cells lit), with "12²" on the key row,
  plus a small 10x10 endings board beside it in which ONLY the cells 44 and 69 are lit (green). Never light more cells and never show 22.

## Global rules
- One recurring visual: the **endings board**, a 10x10 grid of cells 00 to 99 (row = tens digit 0..9 going down, column = ones digit 0..9 going right).
  Cells light green as endings are proven possible. **Never show all 22 lit, or the number 22, before sol1-list line 4** ("So 26 roots, minus 4 extra copies, gives 22 endings").
  In sol1-list the board fills during lines 0..4 as the root cards are squared; the "22" counter appears only on line 4.
- Never write "22" or highlight choice B before sol1-list line 4. Answer chime at the END of sol1-list line 5 ("The answer is 22, choice B").
- Endings are always written with two digits: 00, 01, 04, 09 (never "0", "1").
- In the variant: never show 11 before variant-answer line 4.
- Board coordinates (suggested): board on the left, x 120 to 720, y 140 to 740 (cell 60 px, text 28 px inside cells is fine since cells are a pattern, but any ending that the voice SAYS must also appear at 48 px or more in a side list or card).

## Scenes
**intro** (L0-1): calculator LCD from frame 0, big, showing a square being typed: "12² =" then the display `■■■■44` (only the last two digits lit; the rest are dead segments). L1: the empty endings board slides in with "00 ... 99" and a "?" counter ("how many can appear?").

**question** (L0-3): question card: "The last two digits of a perfect square form a number from 00 to 99. How many of these 100 endings are possible?"
L2: choices row (A) 20 (B) 22 (C) 25 (D) 26 (E) 50, highlight each as read. L3 "Hi, I'm Vantee." no new visual.

**asked** (L0): show "12² = 144 → ending 44", light cell 44 on the board. L1: show "13² = 169", "63² = 3969", both arrows to ONE cell 69 (light 69), label "many squares, one ending". Goal pill: "count different endings".

**try1**: pause card, `<Countdown seconds={5}>`, question + board (44, 69 lit) still visible.

**sol1-cycle** (chapter "Solution 1: Shrink the list"):
- L0: "13² = 169". L1: "63² = 3969", underline 69 in both.
- L2: arrow "13 + 50 = 63", tag "same ending".
- L3: the expansion row: `63² = 13² + 100·13 + 2500` with each term under its value: 169 | 1300 | 2500 (sum 3969). Keep on one row, check it ends before x 1880.
- L4: highlight 1300 and 2500 in green, label "whole hundreds: last two digits 00", so 69 survives.
- L5: number strip 0 to 99 folding into 0..49 (two rows 0..49 and 50..99 stacked, with arrows r → r+50), label "repeat every 50". Dim 50..99.

**sol1-mirror**:
- L0: strip 0..49, arc linking 13 and 37, label "13 + 37 = 50".
- L1: row `37² = 2500 − 100·13 + 13²` = 2500 − 1300 + 169 = 1369.
- L2: highlight 2500 and 1300 as whole hundreds; "1369 → 69", same cell 69 pulses.
- L3: fold the strip at 25: arcs pairing 26↔24, 30↔20, 37↔13, 49↔1 (draw only a few arcs, faint), 25 sits on the fold with no partner; dim 26..49. Keep 0..25 bright.

**sol1-list** (the counting scene; the aha):
- L0: 26 root cards in a grid (three rows: 0-9, 10-19, 20-25), each card "r → ending" filling in left to right, roughly one per 0.15 s
  while the matching cell lights on the board. Values (verify.py):
  0-9: 00 01 04 09 16 25 36 49 64 81; 10-19: 00 21 44 69 96 25 56 89 24 61; 20-25: 00 41 84 29 76 25.
  A lit counter on the board must count DISTINCT lit cells (it ends this line at 22 only if shown; better: hide the counter until L4).
- L1: cards 0, 10, 20 ring in orange, all pointing to cell 00; label "00 ×3".
- L2: cards 5, 15, 25 ring in orange, all pointing to cell 25; label "25 ×3".
- L3: the other 20 cards get a small green check.
- L4: trap-card-style sum: "26 roots − 4 extra copies = 22 endings" (strike the second and third copy of 00 and of 25: 4 strikes). Counter "22" appears now.
- L5: answer badge "22  (B)" + chime at line end; choice B lights green.

**sol2-split** (chapter "Solution 2: Sort by last digit"):
- L0: root shown as `10a + b`, b labeled "last digit".
- L1: `(10a + b)² = 100a² + 20ab + b²`, three terms boxed.
- L2: grey out `100a²` with tag "whole hundreds".
- L3: `20ab` tag "= 2ab tens: an EVEN number of tens". Example underneath: a=3, b=4: 20·3·4 = 240, "24 tens".

**sol2-table**:
- L0: table of b = 0..9 with b²: 00 01 04 09 16 25 36 49 64 81 (two-digit form).
- L1: b = 0 row highlighted, "always 00". L2: b = 5 row highlighted, "20a·5 = 100a → always 25".
- L3: tens digits of the other b² marked: even ones (01, 04, 09, 49, 64, 81) green; 16 and 36 purple ("odd tens").
- L4: on the endings board: columns 1, 4, 9: only even rows (tens 0, 2, 4, 6, 8) are outlined as "possible spots"; the odd-tens cells in those columns get a faint red x.
- L5: column 6: only odd rows (10s 1, 3, 5, 7, 9) outlined; even-tens cells in column 6 get a faint x. Columns 2, 3, 7, 8 are already impossible (squares never end in those digits; show faint x on the whole columns at L0 or L4 — L0 of sol2-table is fine, since b² last digits are only 0,1,4,5,6,9).

**sol2-fill**:
- L1: list "1² → 01, 11² → 21, 21² → 41, 31² → 61, 41² → 81" at ≥48 px, each fills one outlined spot in column 1.
- L2: three more lists fill quickly (shown, not voiced in detail): 2,12,22,32,42 → 04 44 84 24 64 (column 4); 3,13,23,33,43 → 09 69 29 89 49 (column 9); 4,14,24,34,44 → 16 96 76 56 36 (column 6). Label "5 spots each".
- L3: tag "roots ending in 6, 7, 8, 9 → same rows, nothing new" (e.g. 9² = 81, 6² = 36 already lit).
- L4: sum card "5 + 5 + 5 + 5 = 20, + 00 + 25 = 22", board shows the same 22 cells lit (same set as Solution 1; let the two counts match visually).
- L5: tip pill "Asked WHICH endings? Sort by last digit."

**traps** (chapter "Common traps"): one red trap card per choice, each with its sum:
- L0 D 26: "roots 0 to 25 = 26, repeats not removed" (00 ×3, 25 ×3 shown).
- L1-2 E 50: "roots 0 to 49 = 50"; then 13 and 37 both → 69 (the pair collides).
- L3-4 C 25: "50 ÷ 2 = 25"; then the fold picture: 0 and 25 sit on themselves, so 0..25 = 26 roots.
- L5-6 A 20: "26 − 6 = 20" (all six copies of 00 and 25 thrown out); fix: "26 − 4 = 22" (keep one of each).

**variant** (chapter "Your turn: a variant"): card "How many endings are possible for the square of an ODD number?" (ODD in purple). **try2**: pause, `<Countdown seconds={5}>`.

**variant-answer** (chapter "The variant: the answer"):
- L0: "r + 50" and "50 − r": odd → odd tags.
- L1: odd roots 1, 3, ..., 25 as 13 cards.
- L2: 1→01, 3→09, 5→25, 7→49, 9→81, 11→21, 13→69. L3: 15→25, 17→89, 19→61, 21→41, 23→29, 25→25.
- L4: cards 5, 15, 25 ringed (25 ×3); sum "13 − 2 = 11"; answer badge 11 (soft chime at line end).
- L5: board check: column 1 rows even (01 21 41 61 81) + column 9 (09 29 49 69 89) + 25 = "5 + 5 + 1 = 11".

**recap** (chapter "Recap"): L0 rule card: "Endings repeat every 50 · r and 50 − r match". L1: "List 0 to 25, cross out repeats" with the 26-card mini grid. L2: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Figure checks
- Board orientation: tens digit = row going DOWN, ones = column going right; "column 1" = endings ending in 1. Every lit set must equal `ENDINGS` in verify.py.
- The fold picture must pair r with 50 − r (not 49 − r).
- Do not show the 20ab example with b = 5 or b = 0 (those are the special cases).
