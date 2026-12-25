# Script review: 2026-12-24-lamp-price-98-changes

Blind solve and coded variant agree with the bank and the script.

1. MUST | question L3 | "lowers the price by one half" can be heard as half a dollar on a price in dollars | Fix: "by one half of it"
2. MUST | traps L4 + brief | "cut the price by one third, instead of raising it", done as spoken on $99, gives 66, not 33; nothing said when to stop | Fix: "if the second change were a cut too, and you stopped there" (99 -> 49 1/2 -> 33); verify.py follows that story
3. MUST | sol1-end L1-L2 + brief | 48 pairs came from nowhere | Fix: start from 98 changes, minus the first cut = 97, which is 48 pairs plus one extra; assert added
4. NICE | brief Thumb | hook "Up, Down, Up..." but the first change is down | Fix: "Down, Up, Down..."
5. NICE | meta description | "down 1/2" on a dollar price is ambiguous | Fix: says of what each fraction is

## Fixed
1. "by one half of it"
2. "if the second change were a cut too, and you stopped there" (99 -> 49 1/2 -> 33); verify.py follows that story
3. start from 98 changes, minus the first cut = 97, which is 48 pairs plus one extra; assert added
4. "Down, Up, Down..."
5. says of what each fraction is
