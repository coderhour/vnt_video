# Brief: 2026-12-24-cubes-sum-by-seven

Question `amc_practice_amc8_mock_test_template:c2-232`. Answer **2, choice C (index 2)**. Variant answer **4**.
Parent `2026-11-12-sum-formulas` (NEAR: an AMC 10 formula video). No scene is reused as is; every label here says "AMC 8-style".
Lines are 0-based within each scene.

Prompt (verbatim): "What is the remainder when \(1^3 + 2^3 + 3^3 + \cdots + 100^3\) is divided by \(7\)?"
Choices A-E: 0, 1, 2, 3, 5.

No bank figure, nothing to scale. Key visual = **the remainder strip**: tiles n = 1, 2, 3..., with n³ above and its remainder below,
7 tiles to a row, so every row is one cycle. Remainder 0 grey, 1 green #0cc281, 6 violet #7b61ff.

## Not on screen too early
- "remainder = 2" not before sol1-add 6. The digit 2 may appear in "2³" and in the choice row, never as a total or "2 left over".
  At sol1-add 3-5 label the two tiles 99 and 100; don't write "2 cubes left".
- Variant: "remainder = 4" not before variant-answer 4. The 4 inside the cycle 1, 3, 2, 4, 0 is fine (it is spoken).

## Scenes
- intro 0: row 1³ + 2³ + 3³ + ... + 100³ big from frame 0; "÷ 7" lands on "seven"; "left over: ?" on "left".
- question 0-4: full card + choice row by 8 s. 2: sum terms light up. 3: mark "remainder" and "divided by 7". 4: chips pulse.
- asked 0: 3³ = 3 × 3 × 3 = 27. 1: 27 dots in rows of 7: three full rows, 6 left over.
- try1 0: pause card, prompt and choices visible, Countdown 5.
- sol1-cycle: 0: the huge sum fades, a "leftover" tray stays. 1: two bars (sevens + leftover) join; sevens fall away, leftovers add.
  2: tiles 1³ = 1 -> 1, 2³ = 8 = 7 + 1 -> 1. 3: 27 = 21 + 6 -> 6; 64 = 63 + 1 -> 1. 4: 125 = 119 + 6 -> 6; 216 = 210 + 6 -> 6.
  5: 343 = 49 × 7 -> 0. 6: 8 = 7 + 1, so 8 × 8 × 8 acts like 1 × 1 × 1; tile 8 drops under tile 1.
  7: row two fills with the same remainders 1 1 6 1 6 6 0.
- sol1-add: 0: 1 + 1 + 6 + 1 + 6 + 6 + 0 = 21. 1: 21 = 3 × 7, the row greys out, "leaves 0". 2: 14 rows stack (14 × 7 = 98).
  3: all 14 rows grey; tiles 99 and 100 stand alone. 4: they line up under tiles 1 and 2, remainders 1 and 1.
  5: 1 + 1, no total. 6: REVEAL "2", chip C, chime at the end.
- sol2 (idea from the parent's `proof-cubes`, formula 1³ + ... + n³ = (1 + ... + n)²):
  0: title "Sum of cubes". 1: 1³ + 2³ = 9 = (1 + 2)². 2: 1³ + 2³ + 3³ = 36 = (1 + 2 + 3)², then the general rule.
  3: pairs 1 + 100, 2 + 99, ..., 50 × 101 = 5050. 4: sum = 5050². 5: 7 × 721 = 5047, 5050 -> 3.
  6: 5050 = 5047 + 3, the 5047 (all sevens) greys out; 5050 × 5050 acts like 3 × 3 = 9 = 7 + 2 -> 2, check. 7: "when?" card.
- traps 0-4: one card per wrong choice, see below.
- variant 0-1: 1³ + 2³ + ... + 52³ divided by 5, "remainder = ?". try2 0: pause card.
- variant-answer: 0: 1, 8, 27, 64, 125 -> 1, 3, 2, 4, 0 (rows of 5). 1: sum 10 = 2 × 5, row greys out.
  2: 10 rows reach 50; 51 -> 1, 52 -> 3. 3: 1 + 3, no total. 4: REVEAL 4 on its own.
- recap 0: three chips "find the cycle", "add one cycle", "add what's left over". 1: SignOff "Go hunt for a cycle!".

## Traps
- A 0 (line 0): stops at 98³; leaves out 99³ and 100³.
- B 1 (1): keeps only 100³, forgets 99³.
- D 3 (2): what you'd get with no cubing: 1 + 2 + ... + 100 = 5050 = 5047 + 3.
- E 5 (3-4): what you'd get squaring: cycle 1 4 2 2 4 1 0 adds to 14 -> 0; 99² -> 1, 100² -> 4; 1 + 4 = 5.
The bank has notes for A and B only; the D and E stories are ours (checked in verify.py).

## Thumb
Hook "Too Big to Add?", the row 1³ + 2³ + ... + 100³ over a "÷ 7" tile and a "?". No remainders, no cycle.
