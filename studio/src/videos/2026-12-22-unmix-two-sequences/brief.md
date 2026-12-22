# Builder brief: 2026-12-22-unmix-two-sequences

Question `amc_practice_amc10_mock_test_template:c1-271` (AMC 10, level 4): cₙ = aₙ + bₙ (a arithmetic, b geometric,
ratio ≠ 1), c₁..c₄ = 1, 4, 15, 50. Find c₅. Answer **157 (choice D)**. a = −1, −2, −3, −4, −5 (d = −1);
b = 2, 6, 18, 54, 162 (r = 3). Variant: 5, 9, 16, 29 → **54** (b = 3·2ⁿ⁻¹, a = n + 1). `verify.py` asserts all of it
(sympy solve: unique solution with r ≠ 1, plus a brute-force parameter grid). 60 narration lines, `caption_digits` + a
`captions` map (subscripts, minus signs, ×): keep both. app-first (`"mp4": "pending"`): no full render.

Hook pattern: **trap-first** ("The tempting answer is 162. It's wrong." 162 = the geometric part alone, bank choice E).
Title: "1, 4, 15, 50… What's Next? | AMC 10 Sequence Problem" (52 chars). **Thumb hook: "Think It's 162?"**
Pairs considered: (1) chosen; (2) "Think It's 162? Half the Story | AMC 10 Sequences" / "1, 4, 15, 50, ?" (trap in title loses
the searchable numbers); (3) "Arithmetic + Geometric: Find c₅" / "Unmix It?"; (4) "Two Sequences Mixed Into One" / "What's
Hiding?" (vague); (5) "Not ×3, Not +35: 1, 4, 15, 50, ?" / "Next Term?" (gives away two traps). Chosen: the problem's own
numbers lead the title, the trap rides on the thumb, no shared word.
Sign-off: `<SignOff text="You have got this!" />` on the last recap line.

## Global look
- No geometry figure. The "figure" = a row of 5 number tiles **1 · 4 · 15 · 50 · ?** (rounded squares ~150 px, digits 72 px),
  labelled `c₁ … c₅` (48 px) above. This row is on screen from frame 0; in the table scenes it IS row 0 of the difference table (same tiles, moved into place, not drawn twice).
- Colours: geometric part / ratio = secondary purple `#7b61ff`; arithmetic part = primary green `#0cc281`; the totals c = text
  `#333`; trap cards red `#ef4343`; correct = success `#21c45d`.
- **Difference table** (the core visual, used in sol1-table, sol1-ratio, sol2, variant-sol): the classic staggered pyramid.
  Row 0 (y ≈ 200) tiles at x = 360, 600, 840, 1080, (1320 = "?"); row 1 (y +170) centred between parents at x = 480, 720, 960, (1200);
  row 2 (y +340) at x = 600, 840, (1080). Little "−" V-connectors from each pair down to its child, drawn as the line says it.
  Keep everything above y ≈ 860.
- Never show **157** (or "107" / "72") before sol1-finish line "So c₅ = 162 − 5…" (157) / sol2 (72, 107). Never show 162 as
  "the answer" (it is only the trap and b₅). The "?" tile stays a "?" until sol1-finish.

## Scenes
- **intro** (L0–1): tile row 1, 4, 15, 50, ? from frame 0. L0: a red chip "162?" pops over the "?" tile, then gets a red ✗.
  L1: the chip splits in half visually (a "½" or a half-torn card) – "only half the story". No other numbers.
- **question** (L0–6): full question card by ~8 s: "cₙ = aₙ + bₙ", "aₙ arithmetic, bₙ geometric (ratio ≠ 1)",
  "c₁ = 1, c₂ = 4, c₃ = 15, c₄ = 50. c₅ = ?", choices row A 131 · B 150 · C 155 · D 157 · E 162 (Tex ≥ 48 px).
  L2 highlight "cₙ = aₙ + bₙ"; L3 highlight the four values; L4/L5 the choices light up in turn; L6 name line.
- **asked** (L0–2): two mini strips. L0 green strip "a: ▢ +d ▢ +d ▢ +d ▢" (step arrows labelled "+d").
  L1 purple strip "b: ▢ ×r ▢ ×r ▢ ×r ▢". L2: both strips stacked over the c tiles with a "+" between, the a and b boxes show "?".
- **try1**: pause card, `<Countdown seconds={5}>`, question card visible.
- **sol1-table** (chapter "Solution 1: unmix the two parts"): L0 build row 0 of the table (1, 4, 15, 50). L1 row 1 appears
  child by child with "4 − 1 = 3", "15 − 4 = 11", "50 − 15 = 35" each as a small note as it's said. L2 row 2: 8, 24
  ("11 − 3 = 8", "35 − 11 = 24"). L3: rows 1 and 2 get a soft "?" glow (why twice?).
- **sol1-why**: two small side-by-side tables (left green, right purple; table on the right half must end before x ≈ 1880).
  L0 left row 0: 5, 8, 11, 14. L1 row 1: 3, 3, 3 then row 2: 0, 0. L2 row 2 zeros flash and the whole left table fades a bit
  ("wiped out"). L3 right row 0: 1, 3, 9, 27. L4 row 1: 2, 6, 18 with "×3" arcs between neighbours. L5 row 2: 4, 12 with "×3".
  L6 the "×3" arcs pulse on all three rows of the right table.
- **sol1-ratio**: back to the main table. L0 row 2 (8, 24) turns purple, label "pure geometric". L1 "24 ÷ 8 = 3", ratio chip
  "r = 3" (purple). L2 a purple symbolic table: b, 3b, 9b, 27b. L3 its rows: 2b, 6b, 18b; then 4b, 12b. L4 the 4b sits next to the
  real 8: "4b = 8 → b = 2" (b chip).
- **sol1-finish**: three stacked rows aligned under the c tile columns: purple "b: 2, 6, 18, 54" (L0), c row 1, 4, 15, 50 (L1)
  with a "−" between; L2 green row "a: −1, −2, −3, −4" appears. L3 "−1" step arrows between the green tiles (check ✓).
  L4 fifth column: a₅ = −5 (green), b₅ = 162 (purple). L5 c₅ = 162 − 5 = 157 fills the "?" tile. L6 answer reveal: `Answer`
  D 157 with chime at the END of the line; the one strong motion beat.
- **sol2** (chapter "Solution 2: extend the table"): main table again. L0 the table returns, "?" column dashed. L1 row 2 gets a
  third purple tile 72 ("24 × 3"). L2 row 1 gets 107 ("35 + 72 = 107"), arrow up-left. L3 row 0 gets 157 ("50 + 107 = 157") ✓.
  L4 chip "need just the next term → extend". L5 chip "need the parts / a check → unmix".
- **traps** (chapter "Common traps"): one red card per choice, each with its sum:
  E (L0–1): "b₅ = 162, forgot a₅ = −5" (162 − 5 = 157 small in green). B (L2–3): "50 × 3 = 150" ✗, then "1 × 3 = 3 ≠ 4"
  under the 1, 4 tiles. C (L4–5): "50 + 3 × 35 = 155" ✗, then "3 × 3 = 9 ≠ 11" under the row-1 tiles 3, 11. A (L6):
  "131 − 50 = 81" vs the table's "107" (81 ≠ 107).
- **variant** (chapter "Your turn"): L0 "arithmetic + geometric, r ≠ 1"; L1 tiles 5, 9, 16, 29, ?.
- **try2**: pause card, `<Countdown seconds={5}>`, the variant tiles visible.
- **variant-sol**: table: L0 rows 4, 7, 13 and 3, 6, chip "r = 6 ÷ 3 = 2". L1 row 2 gains 12, row 1 gains 25 ("13 + 12").
  L2 row 0: "29 + 25 = 54" fills the "?". L3 purple row 3, 6, 12, 24, 48. L4 green row 2, 3, 4, 5, 6, and the column sums
  5, 9, 16, 29, 54 tick ✓ one by one. (Don't show 54 before L2.)
- **recap** (chapter "Recap"): L0 card "2 rounds of differences → arithmetic part gone" (green row fading to 0, 0).
  L1 "what's left → the ratio → everything else" (purple ×3 arrows). L2 `SignOff text="You have got this!"`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook "Think It's 162?" at 96 px with "162" in red. Figure: the big tile row **1 · 4 · 15 · 50 · ?** (purple "?" tile), with
a small "a + b" (green a, purple b) tag above the row. No 157, no table rows, no choices.
