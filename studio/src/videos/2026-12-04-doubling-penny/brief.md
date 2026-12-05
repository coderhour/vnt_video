# Brief: 2026-12-04-doubling-penny (Fun Math short #4, short-only, EN + zh cut `2026-12-04-doubling-penny-zh`)

Question `math_fun_facts:m-004` (bank `banks/math_fun_facts.json`). Answer **the doubling penny**. Skill: `.claude/skills/math-fun-short/SKILL.md`.
Choices (bank order): $1,000,000 right now / The doubling penny / About the same.

## Condition (on screen in the hook chip and through the aha)
Day 1 = 1 penny (1¢); the penny doubles every day; "day 30" = the penny's value ON the 30th day (not the sum of all days).
The zh cut keeps US dollars and cents (美元 / 美分), so every number is the bank's.

## Numbers (value on day n = 2^(n−1) cents; checked with Python)
- day 1 = 1¢, day 2 = 2¢, day 3 = 4¢ (spoken in the aha).
- day 10 = 2^9 = 512¢ = **$5.12** (spoken; NOT in the verify script yet).
- day 20 = 2^19 = 524,288¢ = **$5,242.88** (bank).
- day 27 = 2^26¢ = $671,088.64 (under the line), day 28 = 2^27¢ = $1,342,177.28: the first day over $1,000,000 (the bar
  crosses the line on day 28; on screen only as the readout, NOT in the verify script yet).
- day 29 = 2^28¢ = $2,684,354.56 (readout only).
- day 30 = 2^29 = 536,870,912¢ = **$5,368,709.12** ("over five point three million", "more than five times the million": 5.37 > 5) (bank).
- bonus: days 1–29 together = 2^0 + … + 2^28 = 2^29 − 1 = 536,870,911¢ = **$5,368,709.11**, so day 30 alone beats all
  29 days before it combined **by exactly 1 cent** (bank says "each day is worth more than all before it"; the exact
  sum and the 1¢ gap are NOT in the verify script yet).
- Readouts: day counter and money readout only ever show whole days' exact values; the chart is linear, top = $5,368,709.12,
  the $1,000,000 line at 1e8 / 536,870,912 = 18.6% of the height.

```python
c = lambda n: 2 ** (n - 1)
assert (c(1), c(2), c(3), c(10), c(20), c(30)) == (1, 2, 4, 512, 524_288, 536_870_912)
assert c(27) < 100_000_000 < c(28) and c(28) == 134_217_728 and c(29) == 268_435_456
assert sum(c(k) for k in range(1, 30)) == 2 ** 29 - 1 == 536_870_911 and c(30) - sum(c(k) for k in range(1, 30)) == 1
```

## Visual
Hook: "Which is worth more?" and three stacked chips (bank order). Aha: a day counter + money readout over a 30-bar chart
with a "$1,000,000" line: coins for days 1–3, the counter ticks to day 10 ($5.12) and day 20 ($5,242.88) with bars too
small to see, then days 21–29 explode, the day-28 bar races past the line. Reveal: day 30 shoots to the top on "day thirty",
the penny chip pops (✓), then "About the same" ✕ with "× 5". Bonus: "day 30 = $5,368,709.12" vs "days 1–29 = $5,368,709.11"
(+1¢). Loop end = the hook grid. No CtaPill (it would break the loop frame).
