# Divisor Pairs of 2025: Does One Divide the Other? | AMC 10-Style Level 4

## The question

Pick two divisors of two thousand twenty-five. They must be DIFFERENT.

Skip that one word, and you land on a wrong choice.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: two different positive divisors of two thousand twenty-five are chosen at random.

What is the probability that one of them divides the other?

Choice A: three over five. Choice B: two over three. Choice C: five over seven.

Choice D: three over four. Choice E: six over seven.

A divisor goes into two thousand twenty-five evenly, like fifteen, or twenty-seven.

Fifteen and forty-five: yes, fifteen divides forty-five. Fifteen and twenty-seven: no.

So we count the yes pairs, and divide by all the pairs.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a divisor table

Welcome back! Let's make a table. First, let's count all the pairs.

Two thousand twenty-five is eighty-one times twenty-five: four threes and two fives, multiplied.

So every divisor is one, three, nine, twenty-seven, or eighty-one, times one, five, or twenty-five.

Five columns, three rows: all fifteen divisors, each exactly once.

To pick two of them: fifteen choices, then fourteen.

Each pair got counted twice, once in each order. Halve it: one hundred five pairs.

Now the yes pairs. Let the BIGGER number of each pair do the counting.

Forty-five's divisors are one, three, five, nine, fifteen, and forty-five. That's six.

All of them are in our table, so forty-five has five partners below it.

So each number's partner count is its divisor count, minus one.

Let's write each number's divisor count in its cell, starting with the bottom row.

One, three, nine, twenty-seven, and eighty-one have one, two, three, four, and five divisors. That's fifteen.

In the times-five row, each of those divisors comes times one or times five. That doubles the count.

In the times-twenty-five row: times one, times five, or times twenty-five. That triples it.

So the rows add up to fifteen, thirty, and forty-five. That's ninety!

But each number also counted itself. Take away fifteen: seventy-five yes pairs.

So the probability is seventy-five over one hundred five.

Divide both by fifteen. The answer is five over seven!

That's about seventy-one percent. So yes wins easily!

## Solution 2: prime by prime

Now a faster way. Two thousand twenty-five is three to the fourth, times five squared.

So each divisor picks how many threes and how many fives it takes.

A number divides another exactly when it has no more threes and no more fives.

So from the small number to the big one, no count may go down.

Threes first. Small number with no threes? The big one has zero to four: five options.

Small number with one three? The big one has one to four: four options.

And so on: five plus four plus three plus two plus one. That's fifteen.

For the fives: three plus two plus one is six. Fifteen times six is ninety.

That includes the fifteen pairs of a number with itself. Minus fifteen: seventy-five again!

When would you pick this way? For big numbers, where a table gets huge.

## Common traps

Choice E, six over seven, is ninety over one hundred five.

That's what you'd get if you forgot to remove the fifteen pairs of a number with itself.

Choice D, three over four, is ninety over one hundred twenty.

That keeps those fifteen pairs on the top AND the bottom. But the two divisors are different.

Choice B, two over three, uses fifteen times fifteen, over two, for all the pairs.

That's one hundred twelve and a half pairs! The second pick has only fourteen choices.

Choice A, three over five, is fifteen over twenty-five. It checks only the threes.

But the fives must fit too, and either number can be the small one.

## Your turn: one thousand

Your turn! Two different divisors of one thousand are chosen at random.

What is the probability that one divides the other?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## One thousand: the answer

One thousand is two cubed times five cubed. That makes sixteen divisors, and one hundred twenty pairs in all.

For the twos, four plus three plus two plus one is ten. The fives give ten too. Ten times ten is one hundred.

Minus the sixteen self-pairs: eighty-four. And eighty-four over one hundred twenty is seven over ten!

## Recap

Here's the big idea.

For pairs where one divides the other, count prime by prime: no count may go down.

Then remove each number paired with itself.

Now go try the variant again without me!
