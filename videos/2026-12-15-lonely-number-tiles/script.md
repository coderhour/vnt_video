# Shuffle 1 to 10: Expected Lonely Numbers | AMC 10-Style Level 5

## The question

Every single number in Benedict's row of one to ten is lonely!

Hi, I'm Vantee.

Here's an AMC 10-style question. The numbers one to ten are put in a row in random order.

A number is lonely if no number next to it differs from it by one.

What is the expected number of lonely numbers?

Choice A: one hundred fifty-four over forty-five. Choice B: fifty-six over nine. Choice C: ninety-four over fifteen.

Choice D: two hundred ninety-six over forty-five. Choice E: three hundred four over forty-five.

Benedict's row goes two, four, six, eight, ten, one, three, five, seven, nine. No neighbors differ by one.

But a random row can have pairs like four next to five. Then neither of those two is lonely.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One number at a time

Welcome back! Expected is the average lonely count over all rows, over three million of them.

Instead, find each number's chance of being lonely, then add the ten chances. This adding still works when they're linked.

Start with number one. Its only danger is number two.

Pick the spots for one and two: forty-five pairs of spots, and nine of them sit side by side.

So one sits next to two with chance nine over forty-five, which is one over five.

That makes number one lonely with chance four over five. Ten works the same way, with nine as its danger.

Now a middle number, like five. It has two dangers: four and six.

First case: five lands at an end. That's two spots out of ten, a chance of one over five.

Then five has one neighbor, any of the other nine. Seven of them are safe: seven over nine.

Second case: five lands inside, with chance four over five. Now it has two neighbors.

They're a pair from the other nine numbers: thirty-six possible pairs.

Both must be safe: twenty-one pairs. Twenty-one over thirty-six is seven over twelve.

So five is lonely with chance one over five times seven over nine, plus four over five times seven over twelve.

That's seven over forty-five plus twenty-one over forty-five: twenty-eight over forty-five.

Two through nine all share that chance. Add four over five twice, plus eight times twenty-eight over forty-five.

That's seventy-two over forty-five plus two hundred twenty-four over forty-five. The expected number is…

Two hundred ninety-six over forty-five, choice D!

## Solution 2: Count the not lonely

Here's a second way. Five is NOT lonely if it sits next to four or six. Each has chance one over five.

But adding them counts some rows twice: four, five, six, or six, five, four.

Then five lands inside, with chance four over five, and its two neighbors are exactly four and six: one pair of thirty-six.

Four over five times one over thirty-six is one over forty-five.

So five is not lonely with chance one over five plus one over five, minus one over forty-five: seventeen over forty-five.

And lonely is forty-five minus seventeen: twenty-eight over forty-five. It matches!

Pick this way when the overlap is easy to spot: add the dangers, then fix the double count.

## Common traps

Choice A, one hundred fifty-four over forty-five, counts the numbers that are NOT lonely. Plus our answer, that's ten.

Choice B, fifty-six over nine, gives all ten numbers two dangers. But one and ten have only one.

Choice C, ninety-four over fifteen, forgets that five can land at an end. It uses seven over twelve for all eight.

Choice E, three hundred four over forty-five, says one sits next to two with chance one over nine.

That's only true at an end. Inside, it's two over nine, so one over five overall.

## Your turn: a variant

Your turn! Shuffle one to six into a row. What's the expected number of lonely numbers?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Now one sits next to two with chance five over fifteen, one over three. So one and six: two over three each.

For two through five: at an end, one over three, and three of five neighbors are safe. That's one over five.

Inside, two over three, and three of ten neighbor pairs are safe. One over five again, so two over five in all.

Four over three plus four times two over five is twenty over fifteen plus twenty-four over fifteen. That's…

Forty-four over fifteen!

## Recap

Big idea: add up each number's own chance. Split by end or inside when its neighbors change.

Lay out some number cards tonight, and spot the lonely ones. Talk soon!
