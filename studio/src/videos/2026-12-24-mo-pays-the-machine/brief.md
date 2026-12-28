# Brief: 2026-12-24-mo-pays-the-machine

Question `amc_practice_amc8_counting_template:c1-660`. Answer **44, choice D (index 3)**. Variant (45 cents) answer **75**.
Parent `2026-11-29-snack-machine-coins` (35 cents, answer 26; its VARIANT is this question's 40 cents, so its variant scenes are not reused).
Reuse its coin tokens, slot rows, case cards and last-coin table. Lines are 1-based within each scene.

Prompt (verbatim): "A vending machine takes nickels, dimes and quarters, one coin at a time. In how many different orders can Mo put in exactly
\(40\) cents?"
Choices A–E: 7, 34, 41, 44, 55. No bank figure. No lengths anywhere, so nothing can act as a ruler.

## Shared visuals
- Tokens N (grey, 5¢), D (small, violet ring, 10¢), Q (big, green ring, 25¢). Coins of one kind look identical.
- Slots: a row of boxes with an arrow "into the machine". Slide ONE coin through the spots with small letterless rings as ghosts and a ×n counter, spot by spot.

## Not on screen too early
- Before try1 ends: no cases, no nickel units, no table, no full 40¢ row of coins.
- 34 first at sol1-noq L7, and its choice chip stays unlit. 44 first at sol1-q L5.
- The sol2 table ends at the 40¢ row; its value shows only `26 + 15 + 3` until sol2 L10. No 45¢ row before variant-answer.
- 75 only at variant-answer L4.

## Scenes
- **intro** L1: machine front, "40¢" on its display, tokens N, D, Q appear as named; one coin drops into the slot. "How many ways?".
- **question** L1: card and chips land together, name line. L2: Mark "one coin at a time". L3: Mark "different orders", "exactly 40 cents".
  L4: chips light as read.
- **asked** L1: values 5¢, 10¢, 25¢. L2: [D][N] ≠ [N][D].
- **try1**: pause card, 5 s.
- **sol1-split** L1: tokens relabel 1, 2, 5. L2: "need 8", 5 + 5 = 10 (two quarters) crossed; two case cards.
- **sol1-noq** (tally column "by dimes") L1: 8 N, tally 1. L2: D steps through 7 slots, tally 7. L3: 6 empty slots, 2 D and 4 N above fly in.
  L4: `6 × 5 = 30`, the two dimes in the row swap places, same order, `30 ÷ 2 = 15`. L5: 5 slots, 3 D + 2 N. L6: `5 × 4 = 20`, `20 ÷ 2 = 10`.
  L7: 4 D, tally 1; `1 + 7 + 15 + 10 + 1 = 34`.
- **sol1-q** (tally top right: Case 1: 34, Q N N N: 4, Q D N: 6; heading turns to "Both cases" at 34) L1: Q placed, "15¢ left" → [N][N][N] or [D][N]. L2: Q steps through 4 slots, ×4. L3: `3 × 2 × 1 = 6`, the six orders of Q, D, N grow coin by coin (3 columns, 2 rows, last coin).
  L4: `4 + 6 = 10`, `34 + 10`. L5: `= 44`, ✓ chip D, chime at line end.
- **sol2** L1: last slot glows. L2: branches N → 35¢ before, D → 30¢, Q → 15¢. L3: `ways(40) = ways(35) + ways(30) + ways(15)`.
  L4: rows 0¢ 1, 5¢ 1. L5: 10¢ 2, 15¢ 3. L6: 20¢ 5, 25¢ `5 + 3 + 1 = 9`. L7: 30¢ `9 + 5 + 1 = 15`. L8: 35¢ `15 + 9 + 2 = 26`
  (the 2 lit from the 10¢ row). L9: 40¢ `26 + 15 + 3`. L10: `= 44`, chime. L11: "Use it when:" next to the table.
- **traps** L1: chip 7, the seven piles (8N; 1D 6N; 2D 4N; 3D 2N; 4D; Q 3N; Q D N), five + two. L2: pile Q D N opens into orders.
  L3: chip 34, case 2 greyed. L4: chip 41, `34 + 4 + 3 = 41`, the 3 in red. L5: 3 spots for Q, D and N swap in each, 6 rows.
  L6: chip 55 "too many", `34 + 10 = 44`.
- **variant** L1: display "45¢", same tokens, [D][N] ≠ [N][D]. L2: "How many orders?". No choices. **try2**: pause card, 5 s.
- **variant-answer** L1: sol2 table returns with an empty 45¢ row. L2: arrows from the 40, 35 and 20 rows. L3: `44 + 26 + 5`. L4: `= 75`, chime.
- **recap** L1–L2: parent's recap cards; below, 3 D + 2 N step through their 10 orders, Q through its 4 spots. L3: SignOff "See you soon!".

## Traps
- 7: what you'd get if you counted piles of coins, not orders (5 without a quarter, 2 with one).
- 34: the quarter left out completely (bank note).
- 41: what you'd get if a quarter, a dime and a nickel had only 3 orders, not 6: 34 + 4 + 3.
- 55: no natural slip; too many, because the two cases already cover every order.

## Thumb
Hook "Which Coin First?". Machine slot, tokens N, D, Q in a queue, "40¢" display. No 44, no choices, no table.
