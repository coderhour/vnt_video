# Build brief: 2026-12-24-integers-total-forty
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-920`, Level 4. Answer **80** (E, index 4). Variant (total −30) answer **60**.
Parent (TWIN): `2026-12-24-integers-total-thousand` (total 1000). Same tiles and scenes with new numbers; sol1-small and the variant (a negative total) are new.

Prompt (verbatim): "A list of consecutive integers (negative numbers allowed) adds up to \(40\). What is the largest possible number of integers in the list?"
Choices: A 5, B 16, C 40, D 79, E 80.

## Global rules
- Line numbers are 1-based inside each scene. Stage above y = 860, numbers >= 48 px, equation rows >= 56 px, one equation per row, never chained. Shown == said.
- Full bank prompt and the choice row appear at question L1 (by ~8 s) and stay through try1. Later lines only highlight.
- try1 / try2: pause card, `<Countdown seconds={5}>`, the question still visible, nothing moving. The variant and try2 cards show no choices.
- Traps in error red #ef4343, correct answers in success #21c45d. The reveal line is its own beat, chime at its end.
- No bank figure. Nothing is drawn to scale before the pause, so nothing on screen can be measured.
## Must not show early
- Before the pause: no cancelling arcs, no strip crossing zero, no −39. Before sol1-big L5: no 80 as a count, no tick on E. L4 shows `39 + 1 + 40 = ?`.
- Before variant-answer L4: no 60. L3 shows `30 + 1 + 29 = ?`.

## Figure
A strip of number tiles (110 px, KaTeX >= 48 px), biggest on the left, stretching right as the list goes down: positives green #0cc281, zero grey, negatives violet #7b61ff. Long lists use an ellipsis tile and only the end tiles. A "total" counter and a "how many" counter sit under the strip. Cancelling = an arc joins a number and its opposite, both fade to 30% (they stay in the list and still count).

## Scenes
- intro L1: a strip of "?" tiles growing off both sides, total counter 40, "how many = ?".
- question L1: strip shrinks to the top, prompt card and chips below. L2: total highlighted. L3: small strip 5, 6, 7. L4: "(negative numbers allowed)" highlighted. L5: "largest possible number of integers" underlined. L6: chips light one by one.
- asked L1: "biggest number" crossed out, "most numbers" ticked.
- sol1-small L1: tiles 10, 9, 8, 7, 6 (read out from 6 up, light them in that order), total 40, how many 5. L2: a "+" at the low end. L3: tiles 5 down to −5 land. L4: arcs join each opposite pair, zero stays alone; total 40, how many 16.
- sol1-big L1: tiles 10 to 6 merge into a single tile 40 with "?" beside it. L2: tiles 40, 39, …, 0, …, −39. L3: arcs, only 40 stays bright. L4: `39 + 1 + 40 = ?` with labels negatives, zero, positives. L5: **80**, chip E ticks.
- sol1-why: a number line on top. L1: the leftover tiles "positive, total 40". L2: wall at 40. L3: a bottom end reaching as far as the top gives total 0, red. L4: second wall at −39. L5: our strip fills the space between the walls. (Number line schematic, zero marked.)
- sol2: two rows of tiles, the list forward (smallest first) and backward under it, first 3 and last 3 columns with an ellipsis. L1: rows land. L2: small +1 arrows on the top row, −1 on the bottom row. L3: columns ringed, "same sum", `40 + 40 = 80`. L4: `columns × column sum = 80`. L5: "column sum ≥ 1". L6: `columns ≤ 80`, next row `−39 + 40 = 1`. L7: tip card.
- traps L1: chip D, the zero tile missing, `39 + 40 = 79`. L2: zero tile drops back in. L3: chip C, "total 40" and "how many" shown as two different counters. L4: chip B, strip −5 to 10, "works, not the longest". L5: chip A, strip 6 to 10, same tag.
- variant L1: "?" strip, total −30. L2: "how many = ?".
- variant-answer L1: one bright tile −30. L2: tiles −30 … 29, arcs, only −30 stays. L3: `30 + 1 + 29 = ?`. L4: **60**. L5: the strip flips to 30 … −29 (every sign changes), total 30, "same reasoning": top at most 30, bottom at least −29.
- recap L1: arcs cancel, one tile left. L2: the zero tile glows, "count me". L3: `<SignOff text="Until next time!" />`.

## Traps
- A 5: 6 to 10, the longest all-positive list. B 16: −5 to 10, real but not longest. C 40: the total taken as the count. D 79: zero left out.

## Thumb
Chip "AMC 8 Practice", hook "Forty, But How Many?" (last word red). A strip of "?" tiles, total 40. No numbers on the tiles (6 to 10 would rule out choice A), no negatives, no zero, no count.
