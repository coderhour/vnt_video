# Shuffle 1 to 6: How Many Cycles? | AMC 10 Expected Value

## The question

A random shuffle of a million numbers makes under fifteen loops, on average.

Six numbers: how many loops?

Hi, I'm Vantee.

Here's today's AMC 10-style puzzle. The numbers one to six are shuffled at random.

All seven hundred twenty shuffles are equally likely.

Each number gets an arrow to the number it's sent to.

Follow the arrows, and the numbers split into loops, called cycles.

For example, one goes to three, and three goes back to one. Two goes to itself.

So one and three form a cycle, and two alone forms another.

What is the expected number of cycles?

Choice A: two. Choice B: forty-nine over twenty. Choice C: five over two.

Choice D: three. Choice E: seven over two.

Expected means the average number of cycles over all seven hundred twenty shuffles.

The fewest is one big loop. The most is six, when every number points to itself.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Follow the arrows

Let's build the shuffle one arrow at a time, and watch for loops closing.

Start at one. Its arrow can point to any of the six numbers.

Just one choice closes a loop right away: pointing back to one.

So this first step closes a loop with a chance of one over six.

If it doesn't close, we land on a new number and draw its arrow.

Each number gets pointed at only once, so a used target is gone. Five targets are left.

Exactly one of them closes the loop: back to the start, one.

When a loop closes, we start again at the smallest number with no arrow yet.

Its arrow may point to itself, and that closes a loop too.

So at every step, exactly ONE free target closes a loop.

And the free targets shrink by one each step: six, five, four, three, two, one.

So the six steps close a loop with chances one over six, one over five, and so on, down to one over one.

Each closed loop is one cycle, so the cycles are exactly the closings.

Each step adds one closing or none, so the average count is the sum of the chances.

One, plus one over two, plus one over three, and so on, up to one over six.

In sixtieths: sixty, thirty, twenty, fifteen, twelve and ten.

That's one hundred forty-seven over sixty, which is forty-nine over twenty.

The answer is B: forty-nine over twenty.

Let's double-check with just three numbers. Here are all six shuffles.

Their cycles: three, two, two, two, one and one. That's eleven in all.

Eleven over six is one, plus one over two, plus one over three. It matches!

## Solution 2: Weigh each number

Here's a second way: give each number a weight, one over the length of its cycle.

In a cycle of three numbers, each weighs one over three, so the whole cycle weighs one.

Every cycle weighs exactly one. So the total weight equals the number of cycles.

Now follow number one alone. How long is its cycle?

Length one: its first arrow points back to one. Chance: one over six.

Length two: miss first, five over six, then close, one over five. That's one over six again!

Every length from one to six works this way: the chain of fractions cancels to one over six.

The average weight of number one is one over six, times one plus one over two, up to one over six.

All six numbers are alike, so the total is six times that. The sixes cancel: forty-nine over twenty again!

When would you pick this one? When you count groups, and one member is easy to follow.

## Common traps

Choice E, seven over two, is the average LENGTH of the cycle that holds number one.

One plus two, up to six, over six, is seven over two. It answers a different question.

Choice A, two, is the most likely count: two hundred seventy-four shuffles have two cycles.

But the most likely count is not the average.

Choice D, three, is what you'd get if every cycle were a pair. But cycles come in every size.

Choice C, five over two, is fifty over twenty. That's one over twenty too big.

## Your turn: a variant

Your turn! Shuffle just one to four at random. What's the expected number of cycles?

Pause the video and try it now!

*(Pause and try it: 5 s countdown)*

Follow the arrows: the chances are one over four, one over three, one over two and one.

In twelfths: three, four, six and twelve. Twenty-five over twelve cycles, on average.

## Recap

That's also the million-number fact: one plus one over two, up to one over a million, is just over fourteen.

Count groups by adding each step's chance to close one, or weigh members by one over their group size.

Keep that pencil moving!
