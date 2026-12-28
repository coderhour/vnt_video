# 10 Coins in a Circle, No Heads Touch? | AMC 10 Probability

## The question

Ten coins in a circle, all flipped at once. How often are no two heads neighbors?

Ten fair coins are placed around a circle, so each coin has two neighbors. All ten are flipped.

What is the probability that no two neighboring coins are both heads? Here are the choices.

Hi, I'm Vantee.

Let's number the coins one to ten. Two neighbors can't BOTH be heads. Tails next to tails is fine.

And it's a circle, so coin ten is next to coin one!

Each coin has two results. That's two to the tenth, one thousand twenty-four patterns, all equally likely.

Our job: count the patterns where no two heads are neighbors.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: look at coin one

Welcome back! A circle has no start and no end. So let's pick coin one and look at it first.

If coin one is tails, it can never be part of a heads pair. We can set it aside.

Coins two to ten are left. Coins two and ten aren't neighbors, so that's a straight row of nine.

If coin one is heads, both of its neighbors, coins two and ten, must be tails.

Then coins three to nine are left: a straight row of seven.

So we need to count good straight rows. Let's start small.

A row of one: heads or tails, two ways.

A row of two: tails tails, tails heads, or heads tails. Three ways.

Now make a row longer. If it ends in tails, any good row can come before that tail.

If it ends in heads, the one before must be tails. Any good row can come before those two.

So each count is the sum of the two counts before it. Two plus three is five.

Then three plus five is eight, five plus eight is thirteen, and eight plus thirteen is twenty-one.

That's a row of six. For a row of seven, thirteen plus twenty-one is thirty-four.

For a row of eight, twenty-one plus thirty-four is fifty-five.

For a row of nine, thirty-four plus fifty-five is eighty-nine.

Now join the two cases. Coin one tails: eighty-nine patterns. Coin one heads: thirty-four patterns.

Eighty-nine plus thirty-four is one hundred twenty-three good patterns.

So the probability is one hundred twenty-three over one thousand twenty-four! Choice B.

The bottom is ten twos multiplied, and the top is odd. So this fraction can't be simplified.

## Solution 2: cut it open

Here's another way. Snip the circle between coin ten and coin one, and lay it flat.

Now it's a straight row of ten. Fifty-five plus eighty-nine is one hundred forty-four good rows.

Now tape the ends back together. Coins ten and one are neighbors again!

So drop the rows where both ends are heads. In those rows, coins two and nine must be tails.

Coins three to eight make a row of six. That's twenty-one rows to drop.

One hundred forty-four minus twenty-one is one hundred twenty-three. Same answer!

When would you pick this one? When you already know the straight-row count.

## Common traps

Choice C, nine over sixty-four, is one hundred forty-four over one thousand twenty-four, simplified.

That's the straight row of ten. It forgets that coins ten and one are neighbors.

Choice A, eighty-nine over one thousand twenty-four, is what you'd get if you only counted patterns with coin one tails.

But coin one can be HEADS, too. That's thirty-four more patterns.

Choice D, one hundred ninety-nine over one thousand twenty-four, is what you'd get if both rows were one coin too long.

Rows of ten and eight give one hundred forty-four plus fifty-five. We needed rows of nine and seven.

Choice E, two hundred thirty-three over one thousand twenty-four, is what you'd get if you went one step too far.

Eighty-nine plus one hundred forty-four is two hundred thirty-three. That's a straight row of ELEVEN coins.

So here's a great habit: on a circle, always check where the two ends meet.

## Your turn: eight coins

Your turn! Now eight fair coins are placed around a circle, and all eight are flipped.

What is the probability that no two neighboring coins are both heads?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Eight coins: the answer

Eight coins make two to the eighth, two hundred fifty-six patterns. Look at coin one first.

If coin one is tails, the other seven make a straight row: thirty-four ways.

If coin one is heads, its two neighbors are tails, leaving a row of five: thirteen ways.

Thirty-four plus thirteen is forty-seven. So it's forty-seven over two hundred fifty-six!

Let's check by cutting the circle open. A straight row of eight has fifty-five ways.

With heads at both ends, the middle four coins make a row of four: eight ways to drop.

Fifty-five minus eight is forty-seven. It matches!

## Recap

The big idea: to count around a circle, pick one coin and split into two cases.

Each case leaves a straight row, and you can build up the row counts step by step.

Keep that pencil moving!
