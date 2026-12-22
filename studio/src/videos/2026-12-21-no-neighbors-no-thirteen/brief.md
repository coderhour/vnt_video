# Builder brief: 2026-12-21-no-neighbors-no-thirteen

Question `amc_practice_amc10_counting_template:c2-062` (AMC 10, level 5). Answer **C, 239**. Variant answer **41**.
`verify.py` (asserts every number below) and `narration.json` (60 lines) are the contract. Hook pattern: which is bigger / guess first
("which rule is stricter?"; answered in `traps` L4). Sign-off: "Keep exploring!" (`SignOff` on `recap` L2, t ≈ 0.1).
Title: "No Neighbors, No Sum of 13: Count Subsets | AMC 10 Counting". **Thumb hook: "Which Rule Is Stricter?"**

## Global rules
- Never show **239** (or a 6-column table row total, or a 70/70/99 row) before `sol1-table` L4. Choice chips on the question card are fine.
- Fill the T/B/E table ONE row per line (rows appear on the line that says them). Never pre-draw later rows.
- Never show 377 < 729 / "no neighbors is stricter" before `traps` L4.
- Variant: never show 41 before `var-sol` L1; the answer chime goes on `var-sol` L3.
- Diagonal boxes (e.g. 1 top-col1 and 11 bottom-col2) do NOT touch and ARE allowed together. Keep a clear 20 px gap
  between all boxes so corners never meet; never draw any diagonal link.
- Colors: chosen box = primary green `#0cc281` fill; forbidden pair = red `#ef4343` link/outline; block outlines purple `#7b61ff`.

## The ladder (shared figure, used from `sol1-ladder` on)
6 columns × 2 rows of rounded boxes, 140×140, number at ≥ 64 px.
Column centres x = 460, 620, 780, 940, 1100, 1260 (pitch 160, 20 px gaps). Row centres y = 330 (top), 490 (bottom).
Top row: 1 2 3 4 5 6. Bottom row: 12 11 10 9 8 7 (so column k = (k, 13−k)). A small grey "13" under each column
(y ≈ 590) when `sol1-ladder` L2 says the sums. Right panel x 1400–1880 holds the table / rows. Stage stays above y 860.
Gaps for Solution 2 (7 of them): x = 380, 540, 700, 860, 1020, 1180, 1340, short vertical ticks spanning y 250–570, labelled nothing.

## Scenes
**intro** (figure from frame 0): one row of 12 small boxes 1…12 (y ≈ 330). L0: red arc over 3–4 tagged "+1" as "no two neighbors" is said,
then a red arc under 5–8 tagged "= 13" on "adding to thirteen"; two pills "No neighbors" | "No sum of 13" with a big "?" between them.
L1: "Guess now" pulses the "?"; no numbers revealed.
**question**: full question card by ~8 s (KaTeX prompt + 5 choice chips A 99, B 238, C 239, D 377, E 729), row of 12 above.
L3 "Hi, I'm Vantee." — no visual change needed.
**asked**: L0 highlight 3 & 4 together with red ✗, then 5 & 8 with red ✗ ("5 + 8 = 13"). L1: an empty-set chip "{ } = 1 subset" (green ✓).
**try1**: pause card, `<Countdown seconds={5}>`, question still visible.
**sol1-ladder** (the aha motion beat): L1 the row of 12 splits: 1–6 slide to the top row, 7–12 fly into the bottom row REVERSED
(12 under 1 … 7 under 6). L2 each column lights in turn with "1+12 = 13", "2+11 = 13" … "6+7 = 13" (or the grey 13 under each).
L3: one column gets a "pick ≤ 1" bracket; show a red ✗ joining 2 and 11 vertically.
**sol1-touch**: L0 red link between 1 and 2 (top, side by side), then sweep the other top pairs 2–3 … 5–6 faintly. L1 red link between 7 and 8
(bottom, columns 6 and 5), sweep 8–9 … 11–12. L2 6 and 7 (column 6) glow: already banned by the column rule. L3 caption card
"Never pick two boxes that touch" (side or above/below). Optionally a green ✓ on the diagonal 1 & 11 to show diagonals are fine.
L4 a "6 columns" label; ladder rails drawn faintly.
**sol1-first**: L0 column 1 cycles three states: 1 lit, 12 lit, nothing lit. L1 table header on the right: columns "Top | Bottom | Empty | Total",
row "1 col: 1 | 1 | 1 | 3".
**sol1-rule**: arrows from previous-row cells into the new cell. L0 Top ← Bottom + Empty (arrows), with a mini picture: column 2 top lit,
column 1 top shown red ✗. L1 Bottom ← Top + Empty. L2 Empty ← whole old Total. L3 row "2 cols: 2 | 2 | 3 | 7" (1+1 = 2, 1+1 = 2, 3).
**sol1-table**: one row per line: L0 "3: 5 | 5 | 7 | 17", L1 "4: 12 | 12 | 17 | 41", L2 "5: 29 | 29 | 41 | 99", L3 "6: 70 | 70 | 99" (total cell blank),
L4 total 239 pops in, answer badge "239" + chime at the END of L4. Ladder columns light up as the row count grows (column k on row k).
**sol1-pattern**: totals in a strip: 3, 7, 17, 41, 99, 239; arcs showing "2 × 99 + 41 = 239" (say-and-show; also faint 2×41+17 = 99 etc.).
**sol2-blocks**: L0 columns 1, 2, 3, 5, 6 get a purple column highlight (4 stays empty). L1 purple outlines group them into block A (cols 1–3)
and block B (cols 5–6); in block A, picks zigzag 1 (top), 11 (bottom), 3 (top). L2 block A alternates its other filling 12, 2, 10 and back,
"× 2"; block B shows 8 (bottom, col 5) then 6 (top, col 6) and its flip 5, 7, "× 2". Resulting subset chip {1, 3, 6, 8, 11} (valid).
L3 "× 2 × 2" next to the two blocks.
**sol2-gaps**: right panel tally rows "0 blocks: 1", "1 block: 21", "2 blocks: 35", "3 blocks: 7", one per line.
L0 empty ladder, "0 blocks: 1". L1 slide one purple block through all runs: length 1 (6 spots), 2 (5), … 6 (1), ghosts + counter,
"6+5+4+3+2+1 = 21". L2 draw the 7 gap ticks. L3 one block between two chosen gaps (gaps 0 and 3 → cols 1–3). L4 gaps {0, 2, 3, 6}
lit → blocks cols 1–2 and cols 4–6; show "C(7,4) = 35" (`\binom{7}{4} = 35`). L5 gaps {0,1,2,3,4,6} (gap 5 skipped) → blocks col 1, col 3,
cols 5–6; "7 ways".
**sol2-total**: L0 "1 + 21×2" L1 "+ 35×4 + 7×8" L2 "= 1 + 42 + 140 + 56 = 239" (green, matches badge). L3 two small cards
"Table: long ladders" / "Blocks: a check you can see".
**traps** (red cards, one per choice): L0 B: "239 − 1 = 238", the empty set chip crossed out. L1 D: "377: neighbor rule only", ladder with
5 and 8 (column 5) both lit, red ✗ link. L2 E: "729: thirteen rule only". L3 "3×3×3×3×3×3 = 3⁶ = 729", 1 and 2 both lit, red ✗ link.
L4 back to the hook pills: "No neighbors" 377 < 729 "No sum of 13", the "No neighbors" pill wins (stricter). L5 A: table cut after
row 5 (99) in red, "stopped one column early".
**var-q**: card "Subsets of {1, …, 8}: no two consecutive, no two with sum 9 (empty set counts)".
**try2**: pause card, `<Countdown seconds={5}>`.
**var-sol**: L0 4-column ladder: top 1 2 3 4, bottom 8 7 6 5, "= 9" under each. L1 totals 3, 7, 17, 41. L2 "1 + 10×2 + 5×4 = 41"
(5 gaps: C(5,2) = 10, C(5,4) = 5). L3 answer badge 41 + chime at end of line.
**recap**: L0 a row of numbers morphing into the ladder (small). L1 two labels: "sum 13 → columns", "neighbors → side by side".
L2 "count one column at a time", then `SignOff text="Keep exploring!"` at L2 t≈0.1.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Which Rule Is Stricter?" (96 px; "Stricter?" in red). Figure: the 2 × 6 ladder (1–6 over 12–7), big,
with two red links: between 3 and 4 (tag "+1") and between 5 and 8 vertically (tag "=13"). No answer, no table, no choices.
