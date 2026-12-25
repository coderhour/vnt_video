# 2026-12-24-distinct-digits-total-nine (amc_practice_amc8_counting_template:c1-128)
**Answer:** 54, choice D (index 3). **Variant answer:** 192.

**Prompt (verbatim):** How many four-digit numbers have four different digits that add up to \(9\)?
**Choices:** A 18, B 24, C 36, D 54, E 72

**Parent:** 2026-11-29-even-digit-sum-nine (NEAR: other problem). Closest in method: 2026-12-22-digits-none-repeat-ten (sets, then orders, zero may not lead).

Conventions: line refs are scene:line, counted from 0. Digit tiles are rounded cards, one digit each.
Traps red (#ef4343), correct success green (#21c45d). Numbers at 48 px or more, stage above y = 860. No bank figure; nothing is drawn to scale.

## Scenes
Here zero tiles are amber, the other digits blue (no odd / even colours).
- intro:0 four empty tiles with + signs, `= 9`.
- question:0 card up; :1 underline "four different digits", "add up to 9"; :2 chips pulse.
- asked:0 tiles 2 2 4 1 = 9, the two 2s flash red, cross; :1 a 0 in the first slot bounces out.
- try1 pause card.
- sets:0 header "1. sets, 2. orders"; :1 tiles 1 2 3 4; :2 `= 10 > 9`, amber 0 locks in as one digit; :3 0 plus three empty tiles, "sum 9"; :4 biggest 7, 9 − 7 = 2, but 1 + 2 = 3, struck out;
  :5 row 0 1 2 6; :6 row 0 1 3 5; :7 row 0 2 3 4; :8 ghost 3 + 2 + 1 = 6 < 9, bracket "3 sets".
- orders:0 tiles 0 1 2 6; :1 slots 3, 3; :2 slots 2, 1, `3 × 3 × 2 × 1 = 18`; :3 18 beside each row; :4 `3 × 18 = ?`; :5 reveal 54, D.
- sol2:0 the 0 slides through all four slots; :1 4 × 3 × 2 × 1 = 24, 3 × 24 = 72; :2 tiles 0 1 2 6 lose the 0 and become 126; :3 0 _ _ _, 3 × 2 × 1 = 6, 3 × 6 = 18; :4 72 − 18 = 54; :5 card "one digit banned from the front".
- traps, one red card each: :0 E, 72 with zero leading; :1 A, one row only, 18; :2 C, two rows, 36; :3 B, one row with zero leading, 24.
- variant:0 five empty tiles, `= 12`. try2 pause.
- variant-answer:0 1 + 2 + 3 + 4 + 5 = 15 > 12, amber 0 locks in; :1 1 2 3 4 = 10, "2 more"; :2 rows 0 1 2 3 6 and 0 1 2 4 5; :3 raising 1 or 2 pushes 3 and 4, at least +3, struck out; :4 slots 4, 4, 3, 2, 1, `= 96`;
  :5 `2 × 96 = ?`; :6 reveal 192.
- recap:0 rows, then slots; :1 rows line up in order; :2 `<SignOff text="Thanks for counting with me!" />`.

## Traps
- A 18: one set only.
- B 24: one set, zero allowed to lead.
- C 36: one set missed.
- E 72: zero allowed to lead in all three sets (bank).

## Not on screen before
That zero is needed: sets:2. The three sets: sets:5 to sets:7. 18, 24, 72 as counts: orders:2, sol2:1. 54 as the answer: orders:5. 192: variant-answer:6. The choice chips themselves are always fine.

## Thumb
Chip "AMC 8 Practice", hook **"Sneaky Little Total?"**, figure: four tiles `? ? ? ?` with + signs and `= 9`. No answer, no choices, no list, no count.
