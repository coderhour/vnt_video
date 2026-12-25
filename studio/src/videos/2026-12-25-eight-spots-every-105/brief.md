# Build brief: 2026-12-25-eight-spots-every-105

Question `amc_practice_amc10_mock_test_template:c2-026` (AMC 10, level 4)
Prompt: For how many integers \(n\) with \(1\le n\le2024\) is \(n^2-1\) divisible by \(105\)?
Choices: A 39, B 152, C 153, D 154, E 160. **Answer 154 (D).** Variant (77 divides n² − 1, 1 ≤ n ≤ 500): **26**.
Core trick: (n − 1)(n + 1) with 105 = 3·5·7, so n is next to a multiple of each prime: 8 winners per block of 105, then full blocks plus the leftover 29.

Closest existing videos: `2026-12-21-three-gates-360` (prime powers, a squared factor, range = whole blocks), `2026-12-24-league-games-84-45` (two rules),
`2026-12-25-partners-add-to-221` (n² + 1, a sum). Judged not duplicates: here the work is the partial last block, and Solution 2 finds the winners by
sharing primes. Don't publish them back to back.

Hook pattern: **surprise** (34 is far from any multiple of 105, yet 34² − 1 = 105 × 11). Sign-off: "Keep that pencil moving!"
`narration.json` and `verify.py` are the contract: don't change maths or meaning. `caption_digits` is on and `captions` overrides hold the symbol forms.
Line numbers are 0-based (`at()` index). px on 1920×1080, y down, stage above y ≈ 860, maths ≥ 48 px (the small chart digits are the only exception).

## Global rules
- Prime colours everywhere: 3 = orange, 5 = violet `#7b61ff`, 7 = blue. Winners = green `#0cc281`. Red `#ef4343` only for traps and fails.
- "Next to" / "neighbor" = exactly 1 away. n is always drawn between n − 1 (left) and n + 1 (right).
- Never show 154 as a result (only as the neutral choice D) before sol1-left L4; until then show "152 + 2 = ?". Never show 160 as a count before sol2-over.
- Never show 8 as the count of winners before sol1-codes L5. Never show 152 as a count before sol1-blocks L2.
- Don't mark any winner except 34 (and 1, from `asked` L1) before sol1-left; 29, 1996 and 2024 stay unmarked until sol1-left L2 / L3.
  In particular the chart in sol1-codes has no other green cells: "8 winners" is only a count there.
- Never show 26 or any variant winner before its line in variant-sol.
- One idea per row, longest row ends before x ≈ 1880.

## Number chart (sol1-codes, sol2-share, sol2-over)
1–105 in 7 rows of 15. Cells 72×72, top-left (100, 230), so it spans x 100–1180, y 230–734. Number n is in row ⌊(n−1)/15⌋, column (n−1) mod 15 (from 0).
Digits 30 px grey; a winner's cell turns green with 40 px bold white digits. Winner centres (x, y):
1 (136, 266) · 29 (1072, 338) · 34 (352, 410) · 41 (856, 410) · 64 (352, 554) · 71 (856, 554) · 76 (136, 626) · 104 (1072, 698).
Two neighbors are often on the same row, but 15|16, 30|31, 75|76 … break across rows: draw neighbors in the right panel (x 1260–1860), not with arrows on the chart.

## Scenes
**intro** (2). Frame 0: number line 0 to 105 from (160, 420) to (1760, 420), ticks labelled 0 and 105, a dot at 34 (x = 160 + 34·1600/105 ≈ 678) labelled "34".
L0 the two distances glow: "34 away" and "71 away". L1 row below: `34^2-1=1155=105\times11`, ✓.

**question** (4). Full card from the first frame: "For how many integers n with 1 ≤ n ≤ 2024 is n² − 1 divisible by 105?" L0 underline "1 ≤ n ≤ 2024". L1 underline "n² − 1 divisible by 105".
L2 chips A–E enter as read, all neutral. L3 no change (name line, no wordmark).

**asked** (2). Card shrinks to the top. L0 flow n → n² → n² − 1 → "multiple of 105?", tag "yes = winner". L1 `1^2-1=0=105\times0`, "1" gets a green winner badge.

**try1** pause, hold 5, `<Countdown seconds={5}>`, question + choices visible.

**sol1-neighbors** (5). L0 `n^2-1=(n-1)(n+1)`. L1 three tiles n − 1 | n | n + 1, then 33 | 34 | 35 slide in below them. L2 `105=3\times5\times7` in prime colours, tag "needs all three".
L3 the chip "3" tries to break in half between the two neighbors and snaps back whole; then two arrows "or" to the left and right tile. L4 under 33: chip 3 (`33=3\times11`); under 35: chips 5, 7 (`35=5\times7`); 34 turns green.

**sol1-remainders** (3). L0 number line 0–9 with multiples of 3 (0, 3, 6, 9) as orange posts; the spots next to a post glow: 1, 2, 4, 5, 7, 8. L1 table row "÷ 3 : remainder 1 or 2".
L2 rows "÷ 5 : 1 or 4" and "÷ 7 : 1 or 6" on the words, each with its own small line (0–5: spots 1, 4; 0–7: spots 1, 6). Tag "1 more" / "1 less" on the two remainders. Tag the table "2 choices each".

**sol1-codes** (6). L0 three code slots (÷3, ÷5, ÷7) above the right panel. L1 `34 → (1, 4, 6)`, three ✓. L2 `3\times5\times7=105` codes. L3 the chart 1–105 appears, two cells pulse neutrally (use 10 and 52), "same code?".
L4 row "gap divisible by 3, 5 and 7 → gap ≥ 105"; beside it "biggest gap here: 105 − 1 = 104", ✗. L5 "105 numbers, 105 codes: each used once", then `2\times2\times2=8`, strong beat. No green cells except 1 and 34.

**sol1-blocks** (4). A long bar (1 to 2024) from x = 120 to 1800 at y = 420, drawn to scale: 19 blocks of 87.2 px, then a last piece of 24 px (29 numbers); the last piece also shown enlarged below.
L0 one block labelled "105 numbers, 8 winners"; a side note `34+105=139`, same code (1, 4, 6). L1 bracket over the 19 blocks: `19\times105=1995`. L2 `19\times8=152`, tag "so far". L3 enlarged piece "1996 … 2024", `2024-1995=29`,
aligned above "1 … 29" with "same codes".

**sol1-left** (5). Row of numbers 1–29 (cells 60 px, x 90–1830). L0 keep 1, 6, 8, 13, 15, 20, 22, 27, 29 (next to 0, 7, 14, 21, 28), others fade. L1 only 1, 6, 29 stay (next to 0, 5, 30).
L2 6 gets a red ✗ with `6=3\times2`, neighbors 5 and 7; 1 (next to 0) and 29 (next to 30) turn green. L3 they map to 1996 and 2024: `1995=105\times19`; `2023=7\times289`, `2025=3\times5\times135`. L4 `152+2=?`, then 154, chip D green, chime at line end.

**sol2-share** (7). Chart left, neighbor cards on the right "left | n | right". L0 chips 3, 5, 7 hover between two empty neighbor tiles. L1 cards 0 | 1 | 2 and 103 | 104 | 105 with all three chips on 0 / 105; cells 1 and 104 green.
L2 two chips on one tile, one on the other, "2 apart". L3 cards 33 | ? | 35 and 70 | ? | 72, chips 3 / 5·7. L4 the middles fill: 34, 71; cells green.
L5 multiples 21, 42, 63, 84; 42 pairs with 40, 63 with 65: 40 | 41 | 42 and 63 | 64 | 65; 21 (19, 23) and 84 (82, 86) fade. L6 multiples 15, 30, 45, 60, 75, 90; 28 | 29 | 30 and 75 | 76 | 77; the rest fade: 15 (13, 17), 45 (43, 47), 60 (58, 62), 90 (88, 92). Tally 8.
Tag for the scene: "inside block 1 to 105".

**sol2-over** (4). Same chart, now with 8 green cells, titled "last block: 1996 to 2100". L0 `20\times8=160`. L1 a cut after cell 29 (row 2, column 14); cells 30–105 grey out, the six winners 34, 41, 64, 71, 76, 104 get a strike and count 1–6.
L2 `160-6=154` ✓. L3 pill "Block cut short? Find where the winners sit".

**traps** (4). One red card per wrong choice, spoken card at full opacity, order A, B, C, E.
A 39: "1, 104, 106, 209, …", `20+19=39` (20 just above a multiple, 19 just below), missing "34" dashed. B 152: `19\times8=152`, leftovers 1996–2024 dashed. C 153: `152+1=153`, 2024 dashed.
E 160: `20\times8=160`, last block hatched after 2024.

**variant** (2). Card "For how many integers n with 1 ≤ n ≤ 500 is n² − 1 divisible by 77?" No choices, no factors.

**try2** pause, hold 5, `<Countdown seconds={5}>`, variant card visible.

**variant-sol** (5). L0 `77=7\times11`, `2\times2=4` per block. L1 `6\times77=462`, `6\times4=24`. L2 `500-462=38`, row 1–38, 1 green (next to 0). L3 chips 10, 12, 21, 23, 32, 34 enter on the words, with 11, 22, 33 between them.
L4 `35=5\times7` beside 34, green; the other five fade; `24+2=26`, green, chime at line end. (The real leftover winners are 463 and 496: small tag, optional.)

**recap** (3). L0 `105=3\times5\times7`, `2\times2\times2=8`. L1 the to-scale bar, full blocks then the leftover piece pulsing on "leftovers". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb
Chip "AMC 10 Practice". Hook, 96 px: **"Think It's 152?"** ("152?" in red `#ef4343`). Figure: three big tiles 33 | 34 | 35, the middle one green, with chip 3 under 33 and chips 5 and 7 under 35.
No 154, no choice row, no "8".

## Title / thumb pairs considered
1. **"n² − 1 Divisible by 105: How Many n? | AMC 10 Number Theory" + "Think It's 152?"** chosen
2. "When Does 105 Divide n² − 1? | AMC 10 Number Theory" + "Think It's 152?" (runner-up)
3. "Don't Forget the Last 29! | AMC 10 Remainders" + "152 or More?" (gives the C trap away)
4. "34 Works. Why? | AMC 10 Divisibility Problem" + "33 · 35 = ?" (gives the factoring away)
5. "Eight Winners in Every 105 | AMC 10 Number Theory" + "Which Eight?" (gives the key step away)
#1 beats #2: it says it is a counting question, so the trap number in the thumb makes sense at once.
Query test: "AMC 10 number theory divisibility problem", "n^2 - 1 divisible by 105", "AMC 10 remainders": key words are in the title or the first description lines.
