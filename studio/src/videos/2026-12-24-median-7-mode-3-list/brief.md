# Brief: 2026-12-24-median-7-mode-3-list
Question `amc_practice_amc8_mixed_template:c1-205`, AMC 8-style, no bank figure. Answer **17 = choice D (index 3)**. Variant answer **18**.
Parent: `2026-11-18-median-after-adding` (numbered seats). `narration.json` + `verify.py` are the contract. Lines are 1-based per scene.

Prompt (verbatim): "A list of nine positive whole numbers has median 7 and only one mode, 3. When 23 is added to the list, the mean of the ten
numbers is 8. What is the greatest possible value of the largest number in the original list?"  Choices: A 14, B 15, C 16, D 17, E 20.

## Look
Seat row = parent's seat cards, now 9 cards with plates `seat 1` … `seat 9`. Colours: middle seat (7) violet `#7b61ff`; every **3** (the mode)
orange `#f59e0b`; other front numbers blue-grey; back numbers dark; the largest (seat 9) green. Shown == said.
Brackets: `front` = seats 1–4, `next four` = seats 5–8 (includes the 7), seat 9 = `largest`.
No figure is measurable (all seats the same size, values `?`), so nothing can be used as a ruler.

## Must not be on screen before
- Before the pause: total 80 / 57, any filled seat except the 7. The 7 may sit in the middle card from frame 0; no 3s in seats.
- 17 only as choice D until `sol1-cases` L9. 40 not before L8. Case three's row shows `?` in seat 9 until L9.
- Variant: 43, 26, 25 and filled seats only in `variant-answer`; 18 not before its L5.

## Scenes
- **intro** (parent intro): 9 cards, all `?` but a violet 7 in seat 5; chips `median 7`, `only mode 3`. A green `how big?` over seat 9.
- **question** (parent question card, new text): L1 mark `nine`, `median 7`, `only one mode, 3`; L2 mark `23`, `mean … 8`; L3 mark the goal; L4 choice row; L5 name.
- **asked**: tally picture: `3` with a tall stack of ticks, another number `?` with a shorter one; tag `no ties`. No counts.
- **try1**: parent pause card, question + choices visible.
- **sol1-total** (parent sol1-total rows + seat row): L1 `10 × 8 = 80`; L2 `80 − 23 = 57`, chip `total 57` stays to the end of traps; L3 arrows: seats 1–8 ↓,
  seat 9 ↑; L4 ▼ middle on seat 5 = 7; L5 bracket seats 1–4 "the 3s live here", `at most four 3s`; L6 three empty case tabs: `four 3s`, `two 3s`, `three 3s`.
- **sol1-cases** (new: a 3-row case table; each row = 9 small seats + sum of the other 8 + largest):
  - L1–L3 row four 3s: `3 3 3 3` (= 12), `7 7 7 8` (= 29), `12 + 29 = 41`, `57 − 41 = 16`. Tag `others ≤ 3 times`.
  - L4–L6 row two 3s: `1 2 3 3` (= 9), `7 8 9 10` (= 34), `9 + 34 = 43`, `57 − 43 = 14`. Tag `others once`.
  - L7–L8 row three 3s: `1 3 3 3` (= 10), `7 7 8 8` (= 30), `10 + 30 = 40`, `57 − 40 = ?`. Tag `others ≤ 2 times`.
  - L9 `?` → **17** green, chime at line end, choice D lights. L10 the list `1 3 3 3 7 7 8 8 17` large, three ✓: middle 7, only mode 3, total 57.
- **sol2** (new; seat row + a small ledger `front` / `next four` / `other eight`): L1 `3 3 3 3 | 7 7 7 8`, other eight 41. L2 one 3 flips to 1: front −2.
  L3 `7 7 7` vs `3 3 3` tie flashes red, one 7 flips to 8: back +1 → `7 7 8 8`. L4 other eight `41 − 2 + 1 = 40`, largest +1 (16 → 17 may show).
  L5 another 3 flips to 2 (ghost `1` crossed out: `1 1` ties `3 3`). L6 front −1; back `7 7 8 8` → `7 8 9 10`, `30 → 34`. L7 `save 1, pay 4` ✗; small tag `one 3 alone` ✗; the row flips back; 17.
  L8 pill "pick it when: small numbers fight the no-ties rule".
- **traps** (parent red trap cards): L1 A; L2 C; L3–L4 B; L5–L6 E (list per card, see below).
- **variant** (parent variant card): 7 cards, violet 6 in seat 4; chips `only mode 2`, `add 13 → mean 7`. **try2**: pause card over it.
- **variant-answer**: L1 `8 × 7 = 56`, `56 − 13 = 43`; L2 seat 4 = 6, tabs `two 2s`, `three 2s`; L3 `1 2 2 | 6 7 8`, `5 + 21 = 26`, `43 − 26 = 17`;
  L4 `2 2 2 | 6 6 7`, `6 + 19 = 25`, `43 − 25 = ?`; L5 **18** green, chime.
- **recap**: L1 three chips `total` → `others low` → `test each count of the mode`; L2 `<SignOff text="Hide a mode of your own!" />`.

## Traps
- A 14: only two 3s (`1 2 3 3 7 8 9 10`). C 16: four 3s (`3 3 3 3 7 7 7 8`), never tried a 1.
- B 15: 7 used once: `1 3 3 3` + `7 8 8 9` = 10 + 32 = 42; 57 − 42 = 15. E 20: `1 2 3 3` + `7 7 7 7` = 37; 57 − 37 = 20, but 7 would be the mode.

## Thumb
Chip "AMC 8 Practice". Hook: **"Threes Must Win!"** (last word red). Figure: 9 seat cards, violet 7 in seat 5, all others `?`,
green `?` with ↑ on seat 9. No filled list, no 17, no other choice value, no choice row.

## As built (differs from the plan above)
- **asked**: two bars ("3" taller than "any other") instead of tick stacks; question, choices and seat row stay on the left.
- **sol1-total** L1–L2: ten cards (nine `?` + a 23 that leaves). **sol1-cases**: choice row on top; L10 swaps the table for the big list + three ✓.
- **sol2**: ledger is a table (four / three / two 3s × front, next four, other eight, largest); the `1 1` tie is a red chip, not a ghost card.
- **traps**: each card = the filled seat row, its two sums and a red ✗ chip. **variant-answer** reuses the case rows. **recap**: three numbered steps over the answer list.
- Review: seat 9 in **sol2** is `?` during a trade; losing case rows fade at the reveal; chips say one 3 (or one 2) alone ties; orange text is `#b45309`.
