# Build brief: 2026-12-24-integers-total-thousand
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-876`, Level 4. Answer **2000** (E, index 4). Variant (total 300) answer **600**.
No parent: `2026-11-15-consecutive-sum-2025` and `2026-11-17-consecutive-sum-150` use positive integers only. Twin made from this one: `2026-12-24-integers-total-forty` (starts from 6 to 10 instead of a tiny total).

Prompt (verbatim): "A list of consecutive integers adds up to \(1000\). The list may include zero and negative numbers. What is the largest possible number of integers in the list?"
Choices: A 25, B 1000, C 1001, D 1999, E 2000.

## Global rules
- Line numbers are 1-based inside each scene. Stage above y = 860, numbers >= 48 px, equation rows >= 56 px, one equation per row, never chained. Shown == said.
- Full bank prompt and the choice row appear at question L1 (by ~8 s) and stay through try1. Later lines only highlight.
- try1 / try2: pause card, `<Countdown seconds={5}>`, the question still visible, nothing moving. The variant and try2 cards show no choices.
- Traps in error red #ef4343, correct answers in success #21c45d. The reveal line is its own beat, chime at its end.
- No bank figure. Nothing is drawn to scale before the pause, so nothing on screen can be measured.
## Must not show early
- Before the pause: no cancelling arcs, no strip crossing zero, no −999. Before sol1-big L4: no 2000 as a count, no tick on E. L3 shows `999 + 1 + 1000 = ?`.
- Before variant-answer L4: no 600. L3 shows `299 + 1 + 300 = ?`.

## Figure
A strip of number tiles (110 px, KaTeX >= 48 px), biggest on the left, stretching right as the list goes down: positives green #0cc281, zero grey, negatives violet #7b61ff. Long lists use an ellipsis tile and only the end tiles. A "total" counter and a "how many" counter sit under the strip. Cancelling = an arc joins a number and its opposite, both fade to 30% (they stay in the list and still count).

## Scenes
- intro L1: a strip of "?" tiles growing off both sides, total counter 1000, "how many = ?".
- question L1: strip shrinks to the top, prompt card and chips below. L2: total highlighted. L3: small strip 5, 6, 7. L4: the words about zero and negatives highlighted. L5: "largest possible number of integers" underlined. L6: chips light one by one.
- asked L1: "biggest number" crossed out, "most numbers" ticked.
- sol1-small L1: total counter 1000 swaps to 4. L2: `−1 + 1 = 0`. L3: tiles 4, 3, 2, 1, 0, −1, −2, −3 land one at a time. L4: arcs 3 and −3, 2 and −2, 1 and −1. L5: tile 4 glows, total 4, "how many" ticks to 8.
- sol1-big L1: tiles 1000, 999, …, 1, 0, −1, …, −999. L2: arcs from both sides, only 1000 stays bright. L3: count row `999 + 1 + 1000 = ?` with labels negatives, zero, positives. L4: **2000**, chip E ticks.
- sol1-why: a number line on top. L1: the leftover tiles "positive, total 1000". L2: wall at 1000. L3: a bottom end reaching as far as the top gives total 0, red. L4: second wall at −999. L5: our strip fills the space between the walls. (Number line schematic, zero marked.)
- sol2: two rows of tiles, the list forward (smallest first) and backward under it, first 3 and last 3 columns with an ellipsis. L1: rows land. L2: small +1 arrows on the top row, −1 on the bottom row. L3: columns ringed, "same sum", `1000 + 1000 = 2000`. L4: `columns × column sum = 2000`. L5: "column sum ≥ 1". L6: `columns ≤ 2000`, next row `−999 + 1000 = 1`. L7: tip card.
- traps L1: chip D, the zero tile missing, `999 + 1000 = 1999`. L2: zero tile drops back in. L3: chip B, strip 1 to 1000; chip C, strip 0 to 1000. L4: their total counter shoots past 1000 (no number shown). L5: chip A, strip 28 to 52, total 1000. L6: "works, not the longest".
- variant L1: "?" strip, total 300. L2: "how many = ?".
- variant-answer L1: tiles 300 … −299. L2: arcs, only 300 stays. L3: `299 + 1 + 300 = ?`. L4: **600**.
- recap L1: arcs cancel, one tile left. L2: the zero tile glows, "count me". L3: `<SignOff text="Bye for now!" />`.

## As built (differs from the plan above)
- question: card and chips are up at frame ~165-180. Chip pulses use fixed [start, length] pairs 0/28, 52/28, 98/38, 160/66, 242/28 (the speech segments, `question:5:segs`, checked against the waveform): words.json puts 1000 at 74 and 1999 at 173.
- sol1-small: a 1-8 count runs under the tiles before "how many = 8".
- sol1-why: L1 has the leftover tiles "? + ? + ? = 1000", L3 the bottom end as far down as the top.
- sol2: the rows are a general list ("first", blank, ..., "last"), because the argument is for any list; they turn into -999 ... 1000 at "our list hits that". A label says "any list (that adds up to 1000)", then "our list"; at "is one" the product row becomes `2000 columns × 1 = 2000`.
- traps: the zero tile leaves at "forgot" and drops back in L2; L3 "total" is an arrow shooting past a 1000 mark.
- recap L1/L2 use the tiny list 4 ... -3; L3 shows a "?" strip and "your own total = ?" before the sign-off.

## Traps
- A 25: 28 to 52, the longest all-positive list. B 1000: 1 to 1000. C 1001: 0 to 1000. D 1999: zero not counted.

## Thumb
Chip "AMC 8 Practice", hook "The Longest List?" (last word red). A strip of "?" tiles running off both edges, total 1000. No negatives, no zero, no count.
