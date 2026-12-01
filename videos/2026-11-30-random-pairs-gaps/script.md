# Pair 8 Points at Random: Expected Gaps? | AMC 10 Probability

## The question

Join eight points in pairs.

Gap three is NEVER covered exactly twice!

Here's the AMC 10-style question. Points P one to P eight sit on a line, in order.

They're paired at random into four pairs. All one hundred five pairings are equally likely.

Each pair is joined by a segment. There are seven gaps between neighboring points.

What is the expected number of gaps covered by exactly two segments?

Choice A: twelve over seven. Choice B: seventy-two over thirty-five.

Choice C: seventy-four over thirty-five. Choice D: seventy-six over thirty-five. Choice E: twelve over five.

Hi, I'm Vantee.

A segment covers a gap when it passes over it. In this pairing, gaps two and four score.

Expected number means the average score over all one hundred five pairings.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Tally every gap

Welcome back! Let's keep a tally. Picture all one hundred five pairings drawn out.

In each one, put a tally mark on every gap covered exactly twice.

The average is the total number of marks, divided by one hundred five. Let's count gap by gap.

Look at gap three. Three points sit on its left.

A segment covers it when it joins a left point to a right point.

Left points that DON'T cross must pair with each other, two at a time.

They drop out in twos, so the crossing count is odd when the left side is odd.

Gaps one, three, five and seven have an odd left side, so they're never crossed exactly twice.

That's our surprise! Only gaps two, four and six can score.

Gap two has two points on its left, so it's crossed by zero or two segments.

Zero happens only when P one is paired with P two.

Now pair up the other six. The leftmost one has five partners to choose from.

The next free point has three, and the last two pair up: five times three, fifteen ways.

So gap two scores in one hundred five minus fifteen, that's ninety pairings.

By symmetry, the sixth gap scores in ninety pairings too.

Now the middle gap, gap four, with four points on each side.

Exactly two crossers means the other two left points pair with each other.

Choose that left pair: four choose two, that's six ways.

Choose a pair on the right side the same way: six more ways.

Then match the two left crossers with the two right crossers: two ways.

Six times six times two is seventy-two pairings.

Total marks: ninety, plus seventy-two, plus ninety, makes two hundred fifty-two.

Two hundred fifty-two over one hundred five simplifies to twelve over five.

The answer is E, twelve over five!

## Solution 2: Add the chances

Here's a faster way. Each gap adds one to the score when it's covered exactly twice.

So the expected score is just the sum of each gap's chance of scoring.

Gap two fails only if P one's partner is P two. P one has seven possible partners.

So gap two scores with chance six over seven. By the mirror, gap six does too.

For gap four, count the bad pairings instead.

All four left points cross: they match the right four in four factorial, twenty-four ways.

No point crosses: each side of four pairs up by itself.

P one picks one of three partners, and the other two pair up: three ways. Three times three is nine.

Good pairings: one hundred five minus twenty-four minus nine, that's seventy-two.

So the chance is seventy-two over one hundred five, which is twenty-four over thirty-five.

Add them: six over seven, plus twenty-four over thirty-five, plus six over seven. Twelve over five again!

Use this way when the bad cases are easier to count than the good ones.

## Common traps

Choice A, twelve over seven, adds only the two outer gaps and forgets the middle gap.

Choice B, seventy-two over thirty-five, forgets the two ways to match the middle crossers.

Choice C, seventy-four over thirty-five, is what you get if two of P one's partners seem bad.

One minus two over seven is five over seven, not six over seven.

Choice D, seventy-six over thirty-five, is what you'd get counting forty-eight middle pairings, not seventy-two.

## Your turn: a variant

Your turn! Six points on a line are paired at random. There are fifteen pairings.

What is the expected number of gaps covered by exactly ONE segment?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Parity first: gaps two and four have an even left side, so they're never crossed once.

Gaps one and five are always crossed exactly once. That's one each.

Gap three: pick a left pair in three ways. The leftover point joins one of three right points.

That's nine of fifteen pairings, so a chance of three over five.

Total: one plus one plus three over five is thirteen over five.

## Recap

Split the average into one gap at a time, and let odd and even rule out the impossible gaps.

Keep that pencil moving!
