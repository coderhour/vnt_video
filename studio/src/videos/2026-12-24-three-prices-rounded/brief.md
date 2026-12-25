# Build brief: 2026-12-24-three-prices-rounded
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-140`, Level 4. Answer **$13.47** (C, index 2). Variant (5 items, rounded total $30) answer **$32.45**.
No parent: `2026-12-14-three-rounded-percents` and `2026-11-16-rounded-41-percent` only share the word "rounded". Everything is new.

Prompt (verbatim): "Jay buys \(3\) items. Each price is a whole number of cents. He rounds each price to the nearest dollar (an amount ending in exactly \(50\) cents rounds up) and the rounded prices add to \(\$12\). What is the greatest possible total, in dollars, of the actual prices?"
Choices: A 12.49, B 12.99, C 13.47, D 13.50, E 14.49 (show with a $ sign).

## Global rules
- Line numbers are 1-based inside each scene. Stage above y = 860, numbers >= 48 px, equation rows >= 56 px, one equation per row, never chained. Shown == said.
- Full bank prompt and the choice row appear at question L1 (by ~8 s) and stay through try1. Later lines only highlight.
- try1 / try2: pause card, `<Countdown seconds={5}>`, the question still visible, nothing moving. The variant and try2 cards show no choices.
- Traps in error red #ef4343, correct answers in success #21c45d. The reveal line is its own beat, chime at its end.
- No bank figure. Nothing is drawn to scale before the pause, so nothing on screen can be measured.
## Must not show early
- Before the pause: no 49, no split of the 12 into three prices. Before sol1-three L4: no $13.47, no tick on C. L3 shows `$12 + $1.47 = ?`.
- Before variant-answer L4: no $32.45. L3 shows `$30 + $2.45 = ?`.

## Figure
Three price tags in a row (rounded cards, 360 px wide, string hole at the left). Each has a big "real price" line ("$ ?") and a small grey "rounded" line. A receipt strip under them: "rounded total $12".

## Scenes
- intro L1: the three tags swing in, each "$ ?"; receipt "real bill = ?".
- question L1: tags shrink to the top, prompt card and chips below. L2: "3 items" glows. L3: "nearest dollar", small rule chip "50 cents rounds up". L4: receipt "rounded total $12", underline "greatest possible total". L5: chips light one by one.
- asked L1: up arrows on the three "$ ?". L2: receipt "$12" gets a lock.
- sol1-one: one big tag plus a price strip from $4.00 to $5.00 (100 cent ticks, to scale). L1: rounded $4. L2: marker at $4.10, then $4.40, both "→ $4". L3: marker at $4.49 "→ $4" green, steps one tick to $4.50 "→ $5" red. L4: bracket from $4.00 to $4.49, "49 cents". L5: the $4 becomes "any rounded price"; chip "at most 49 cents above".
- sol1-three L1: "+49 cents" on each of the three tags. L2: `3 × 49 = 147 cents`, next row `$1.47`. L3: `$12 + $1.47 = ?`. L4: **$13.47**, chip C ticks. L5: tags $4.49, $4.49, $4.49 with rounded $4 each, receipt 4 + 4 + 4 = 12. L6: tags step to $2.49, $4.49, $6.49 with rounded $2, $4, $6; total stays $13.47.
- sol2: choice ladder E, D, C from the top; right side three equal bins for the extra cents. L1: arrow at E. L2: `$14.49 − $12 = 249 cents`, next row `249 ÷ 3 = 83`. L3: limit line "49" on the bins, 83 is over it, cross on E. L4: `150 ÷ 3 = 50`. L5: 50 just over the line, "rounds up", cross on D. L6: `147 ÷ 3 = 49`, on the line, tick on C. L7: tip card. (A price may hide less if another hides more: say "at least one", never "every".)
- traps L1: chip D, three tags "+50". L2: $4.50 → $5, three times: $15, not $12. L3: chip A, one tag +49, two tags +0. L4: chip B, "$13" wall with $12.99 under it. L5: the wall drops away; the rounding arrows sit on tags, not on the total. L6: chip E, the 83 cent bins again, cross.
- variant L1: five "$ ?" tags. L2: rule chip. L3: receipt "rounded total $30", "greatest real total = ?".
- variant-answer L1: "+49 cents" on five tags. L2: `5 × 49 = 245 cents`, next row `$2.45`. L3: `$30 + $2.45 = ?`. L4: **$32.45**. L5: five tags $6.49, rounded $6 each, `5 × 6 = 30`.
- recap L1: "most for one × how many". L2: `<SignOff text="See you at the checkout!" />`.

## Traps
- A: 49 cents added to only one price. B: total kept just under $13. D: 50 cents each, but 50 rounds up. E: too high, 83 cents each.

## Thumb
Chip "AMC 8 Practice", hook "Real Total?" (last word red). Three tags "$ ?" over a receipt "rounded: $12". No 49, no $13.
