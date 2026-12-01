# Divisor Pairs of 720: Does One Divide the Other? | AMC 10-Style Level 5

## The question

Two divisors of seven hundred twenty: does one divide the other? Guess now!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: two different positive divisors of seven hundred twenty are chosen at random.

What is the probability that one of them divides the other?

Choice A: one over two. Choice B: eight over fifteen. Choice C: sixteen over twenty-nine.

Choice D: eighteen over twenty-nine. Choice E: two over three.

A divisor goes into seven hundred twenty evenly, like twelve, or forty-five.

Twelve and thirty-six: yes, twelve divides thirty-six. Twelve and forty-five: no.

So we count the yes pairs, and divide by all the pairs.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a divisor table

Welcome back! Let's make a table. First, let's count all the pairs.

Seven hundred twenty is sixteen times forty-five, and forty-five is odd.

So every divisor is a divisor of forty-five, times one, two, four, eight, or sixteen.

Forty-five has six divisors: one, three, five, nine, fifteen, and forty-five.

Six columns, five rows: all thirty divisors, each exactly once.

To pick two of them: thirty choices, then twenty-nine.

Each pair got counted twice, once in each order. Halve it: four hundred thirty-five pairs.

Now the yes pairs. Let the BIGGER number of each pair do the counting.

Twelve's divisors are one, two, three, four, six, and twelve. That's six.

All of them are in our table, so twelve has five partners below it.

So each number's partner count is its divisor count, minus one.

Let's write each number's divisor count in its cell, starting with the bottom row.

One, three, five, nine, fifteen, and forty-five have one, two, two, three, four, and six divisors. That's eighteen.

In the times-two row, each odd divisor comes times one or times two. That doubles the count.

In the times-four row: times one, times two, or times four. That triples it.

The times-eight row: four times. The times-sixteen row: five times.

So the rows add up to eighteen, thirty-six, fifty-four, seventy-two, and ninety. Two hundred seventy!

But each number also counted itself. Take away thirty: two hundred forty yes pairs.

So the probability is two hundred forty over four hundred thirty-five.

Divide both by fifteen. The answer is sixteen over twenty-nine!

That's about fifty-five percent. So yes wins, but only just!

## Solution 2: prime by prime

Now a faster way. Seven hundred twenty is two to the fourth, times three squared, times five.

So each divisor picks how many twos, threes, and fives it takes.

A number divides another exactly when it has no more twos, no more threes, and no more fives.

So from the small number to the big one, no count may go down.

Twos first. Small number with no twos? The big one has zero to four: five options.

Small number with one two? The big one has one to four: four options.

And so on: five plus four plus three plus two plus one. That's fifteen.

For the threes: three plus two plus one is six. For the fives: two plus one is three.

Fifteen times six times three is two hundred seventy.

That includes the thirty pairs of a number with itself. Minus thirty: two hundred forty again!

When would you pick this way? For big numbers, where a table gets huge.

## Common traps

Choice D, eighteen over twenty-nine, is two hundred seventy over four hundred thirty-five.

That's what you'd get if you forgot to remove the thirty pairs of a number with itself.

Choice E, two over three, is two hundred seventy over four hundred five.

That's what happens if you take the thirty away from the bottom, not the top.

Choice B, eight over fifteen, is two hundred forty over four hundred fifty.

That's thirty times thirty, over two. But the two divisors are different: thirty times twenty-nine.

Choice A, one over two, is what you'd guess if yes and no seemed equally likely.

But it's two hundred forty yes pairs against one hundred ninety-five no pairs.

## Your turn: seventy-two

Your turn! Two different divisors of seventy-two are chosen at random.

What is the probability that one divides the other?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Seventy-two: the answer

Seventy-two is two cubed times three squared. It has twelve divisors, so there are sixty-six pairs in all.

For the twos, four plus three plus two plus one is ten. For the threes, six. Ten times six is sixty.

Minus the twelve self-pairs: forty-eight. And forty-eight over sixty-six is eight over eleven!

## Recap

Here's the big idea.

For pairs where one divides the other, count prime by prime: no count may go down.

Then remove each number paired with itself.

You have got this!
